// Regras de colocação dos móveis do catálogo (sem Phaser, testáveis).
// Quarto guarda:
//   def.items     = [{ uid, id, gx, gy, z, dir, state }]   móveis de chão e planos (z = px acima do piso)
//   def.wallItems = [{ uid, id, gx, gy, side, y, state }]  itens de parede (side 'left' | 'right', y = px acima do piso)
import { ITEM_BY_ID, footprint } from './index.js';
import { wallEdges } from '../rooms/RoomShell.js';

export const newUid = () => `i${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/** Tiles ocupados por um móvel colocado. */
export function itemTiles(entry) {
  const it = ITEM_BY_ID[entry.id];
  if (!it) return [];
  const f = footprint(it, entry.dir);
  const out = [];
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) out.push({ gx: entry.gx + x, gy: entry.gy + y });
  return out;
}

/** Tile da frente (o mais perto da câmera) da pegada: usado para a profundidade de desenho. */
export function frontTile(entry) {
  const it = ITEM_BY_ID[entry.id];
  const f = footprint(it, entry.dir);
  return { gx: entry.gx + f.w - 1, gy: entry.gy + f.h - 1 };
}

/** Mapa "gx,gy" -> lista de móveis que cobrem o tile. */
export function coverMap(items, ignoreUid) {
  const m = new Map();
  for (const e of items ?? []) {
    if (e.uid === ignoreUid) continue;
    for (const t of itemTiles(e)) {
      const k = `${t.gx},${t.gy}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(e);
    }
  }
  return m;
}

/** Tiles onde não dá para andar (móveis de chão; tapetes não contam). */
export function blockedTiles(items) {
  const s = new Set();
  for (const e of items ?? []) {
    if (ITEM_BY_ID[e.id]?.place !== 'floor') continue;
    for (const t of itemTiles(e)) s.add(`${t.gx},${t.gy}`);
  }
  return s;
}

/**
 * Pode colocar o item `it` com origem (gx, gy) e direção dir?
 * Devolve { ok, z, reason }. z = altura em px (empilhado em cima de outro móvel).
 * occupied = Set "gx,gy" com personagens (móvel de chão não pode cair em cima deles).
 */
export function canPlace(def, room, it, gx, gy, dir, { ignoreUid, occupied } = {}) {
  const f = footprint(it, dir);
  const cover = coverMap(def.items, ignoreUid);
  let h0 = null; let z = 0;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const tx = gx + x; const ty = gy + y;
    if (!room.hasFloor(tx, ty)) return { ok: false, reason: 'fora do piso' };
    if (room.stairAt(tx, ty)) return { ok: false, reason: 'em cima de escada não dá' };
    const h = room.heightAt(tx, ty);
    if (h0 === null) h0 = h; else if (h !== h0) return { ok: false, reason: 'o piso precisa estar no mesmo nível' };
    const under = cover.get(`${tx},${ty}`) ?? [];
    if (it.place === 'flat') {
      if (under.some((e) => ITEM_BY_ID[e.id]?.place !== 'flat')) return { ok: false, reason: 'tem um móvel aí' };
      z = Math.max(z, ...under.map((e) => (e.z ?? 0) + 1));
      continue;
    }
    if (occupied?.has(`${tx},${ty}`)) return { ok: false, reason: 'tem alguém aí' };
    for (const e of under) {
      const u = ITEM_BY_ID[e.id];
      if (!u) continue;
      if (u.place === 'flat') { z = Math.max(z, (e.z ?? 0) + 1); continue; }
      if (u.top == null) return { ok: false, reason: 'não dá para empilhar aqui' };
      z = Math.max(z, (e.z ?? 0) + u.top);
    }
  }
  return { ok: true, z };
}

/** Lados de parede disponíveis num tile ('left' e/ou 'right'). */
export function wallSidesAt(room, gx, gy) {
  return wallEdges(room).filter((e) => e.gx === gx && e.gy === gy).map((e) => e.side);
}

/** Item de parede cabe ali? (todos os w tiles ao longo da parede precisam ter parede do mesmo lado) */
export function canPlaceWall(room, it, gx, gy, side, { checkHidden = true } = {}) {
  if (checkHidden && room.def.wall?.hidden) return { ok: false, reason: 'as paredes estão escondidas' };
  for (let k = 0; k < it.w; k++) {
    const tx = side === 'left' ? gx : gx + k; const ty = side === 'left' ? gy + k : gy;
    if (!wallSidesAt(room, tx, ty).includes(side)) return { ok: false, reason: 'precisa de parede' };
  }
  return { ok: true };
}

/** Tira do quarto os móveis que ficaram sem piso (o editor mudou a planta). Devolve os ids tirados. */
export function dropInvalid(def, room) {
  const removed = [];
  def.items = (def.items ?? []).filter((e) => {
    const ok = itemTiles(e).every((t) => room.hasFloor(t.gx, t.gy) && !room.stairAt(t.gx, t.gy))
      && new Set(itemTiles(e).map((t) => room.heightAt(t.gx, t.gy))).size === 1;
    if (!ok) removed.push(e.id);
    return ok;
  });
  def.wallItems = (def.wallItems ?? []).filter((e) => {
    const it = ITEM_BY_ID[e.id];
    const ok = it && canPlaceWall(room, it, e.gx, e.gy, e.side, { checkHidden: false }).ok;
    if (!ok) removed.push(e.id);
    return ok;
  });
  return removed;
}
