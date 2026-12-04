// Móveis do catálogo dentro de um quarto do construtor: desenha, bloqueia a passagem,
// liga o menu de clique (sentar, deitar, ligar, girar, mover, guardar) e cuida do
// modo de colocação (fantasma verde/vermelho seguindo o mouse).
import { gridToScreen, depthFor } from '../iso/IsoMath.js';
import { P } from '../art/palette.js';
import { ITEM_BY_ID, itemFrame, footprint, itemKey } from './index.js';
import { canPlace, canPlaceWall, wallSidesAt, frontTile, blockedTiles, newUid, dropInvalid } from './placement.js';
import { addToInventory, takeFromInventory } from './inventory.js';
import { FLOOR_DEPTH } from '../rooms/RoomShell.js';
import { furnitureClickable } from '../furniture/menu.js';
import { saveRoom } from '../rooms/storage.js';
import { sfx } from '../ui/retro.js';

const LIE_ALONG_GY = Math.atan2(2, 1);

export class ItemLayer {
  /** room = mapa do andar; view() = RoomDef do andar (ver src/rooms/andares.js). */
  constructor(scene, room, view) {
    this.scene = scene;
    this._room = room;
    this.view = view ?? (() => scene.roomDef);
    this.objs = [];
    this.placing = null;
    this.ghost = null;
  }

  get def() { return this.view(); }
  get room() { return this._room ?? this.scene.room; }

  save() { if (this.scene.roomDef.theme === 'construtor') saveRoom(this.scene.roomDef); }

  setVisible(v) { this.visible = v; for (const o of this.objs) o.setVisible(v); }

  // ------------------------------------------------------------ desenho
  rebuild() {
    const s = this.scene;
    // quem estava sentado num móvel levanta (os assentos são recriados)
    for (const a of [s.avatars?.owner, s.avatars?.girlfriend]) if (a?.seat && a.andar === (this.room.andar ?? 0)) a.leaveSeat();
    for (const o of this.objs) o.destroy();
    this.objs = [];
    this.def.items ??= [];
    this.def.wallItems ??= [];
    const lost = dropInvalid(this.def, this.room);
    if (lost.length) { lost.forEach((id) => addToInventory(id)); this.save(); s.events.emit('items-dropped', lost); }
    this.room.blocked = blockedTiles(this.def.items);
    for (const e of this.def.items) this.addFloorItem(e);
    if (!this.def.wall?.hidden) for (const e of this.def.wallItems) this.addWallItem(e);
    if (this.visible === false) this.setVisible(false);
  }

  /** Posição na tela e profundidade de um móvel de chão. */
  floorPose(it, gx, gy, dir, z) {
    const front = frontTile({ id: it.id, gx, gy, dir });
    const h = this.room.heightAt(gx, gy);
    const p = gridToScreen(front.gx, front.gy, h);
    const sum = front.gx + front.gy;
    const depth = it.place === 'flat'
      ? (h > 0 ? depthFor(front.gx, front.gy, 6) : FLOOR_DEPTH + 600 + sum) + z * 0.01
      : depthFor(front.gx, front.gy, 30) + Math.min(z, 190) / 10;
    const { fw, ox } = itemFrame(it, dir);
    return { x: p.x, y: p.y + 32 - z, depth, originX: ox / fw };
  }

  wallPose(it, gx, gy, side, y) {
    const c = gridToScreen(gx, gy, this.room.heightAt(gx, gy));
    const half = (it.w - 1) / 2;
    const left = side === 'left';
    const x = left ? c.x - 32 - half * 64 : c.x + 32 + half * 64;
    const yy = c.y - 16 + half * 32 - y;
    const { fh, oy } = itemFrame(it);
    return { x, y: yy, depth: depthFor(gx, gy, 0) - 45, originY: oy / fh };
  }

  addFloorItem(e) {
    const it = ITEM_BY_ID[e.id];
    if (!it) return;
    const s = this.scene;
    const pose = this.floorPose(it, e.gx, e.gy, e.dir ?? 0, e.z ?? 0);
    const spr = s.add.sprite(pose.x, pose.y, itemKey(it.id), (e.state ?? 0) * 2 + (e.dir ?? 0))
      .setOrigin(pose.originX, 1).setDepth(pose.depth);
    this.objs.push(spr);
    const ctx = { gx: e.gx, gy: e.gy, room: this.room, sprite: spr, def: { id: e.uid, name: it.name }, entry: e };
    const f = footprint(it, e.dir ?? 0);
    const seats = [];
    const pose2 = it.seat != null ? 'sit' : it.bed != null ? 'lie' : null;
    if (pose2) {
      for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) {
        seats.push({
          pose: pose2,
          at: { gx: i, gy: j },
          z: (pose2 === 'sit' ? it.seat : it.bed) + (e.z ?? 0),
          facing: e.dir ? 'SE' : 'SW',
          approach: e.dir ? { gx: f.w, gy: j } : { gx: i, gy: f.h },
          layer: 1,
          rotation: pose2 === 'lie' && e.dir ? LIE_ALONG_GY : undefined,
        });
      }
      ctx.seats = seats;
    }
    ctx.actions = () => this.itemActions(e, it);
    furnitureClickable(s, ctx);
  }

  addWallItem(e) {
    const it = ITEM_BY_ID[e.id];
    if (!it) return;
    const pose = this.wallPose(it, e.gx, e.gy, e.side, e.y ?? it.y ?? 64);
    const spr = this.scene.add.sprite(pose.x, pose.y, itemKey(it.id), (e.state ?? 0) * 2 + (e.side === 'right' ? 1 : 0))
      .setOrigin(0.5, pose.originY).setDepth(pose.depth);
    this.objs.push(spr);
    const ctx = { gx: e.gx, gy: e.gy, room: this.room, sprite: spr, def: { id: e.uid, name: it.name }, entry: e };
    ctx.actions = () => this.itemActions(e, it, true);
    furnitureClickable(this.scene, ctx);
  }

  // ------------------------------------------------------------ menu do móvel
  itemActions(e, it, wall = false) {
    const list = [];
    if ((it.states ?? 1) > 1) {
      list.push({ label: e.state ? 'desligar' : 'ligar', icon: 'ligar', run: () => { e.state = ((e.state ?? 0) + 1) % it.states; this.changed(); } });
    }
    if (wall) {
      list.push({ label: 'subir', icon: 'subir', run: () => { e.y = Math.min(200, (e.y ?? it.y ?? 64) + 16); this.changed(); return 'keep'; } });
      list.push({ label: 'descer', icon: 'descer', run: () => { e.y = Math.max(0, (e.y ?? it.y ?? 64) - 16); this.changed(); return 'keep'; } });
    } else {
      list.push({ label: 'girar', icon: 'girar', run: () => this.rotate(e) });
    }
    list.push({ label: 'mover', icon: 'mover', run: () => { this.startPlacing({ id: e.id, move: e, wall }); } });
    list.push({ label: 'guardar no inventário', icon: 'caixa', run: () => { this.remove(e, wall); addToInventory(e.id); sfx.play(this.scene, 'fechar', 0.3); } });
    return list;
  }

  rotate(e) {
    const it = ITEM_BY_ID[e.id];
    const dir = e.dir ? 0 : 1;
    const res = canPlace(this.def, this.room, it, e.gx, e.gy, dir, { ignoreUid: e.uid, occupied: this.occupied() });
    if (!res.ok) return res.reason;
    e.dir = dir; e.z = res.z;
    this.changed();
    return 'keep';
  }

  remove(e, wall) {
    const key = wall ? 'wallItems' : 'items';
    this.def[key] = this.def[key].filter((x) => x.uid !== e.uid);
    this.changed();
  }

  changed() { this.save(); this.rebuild(); }

  occupied() {
    const s = new Set();
    for (const a of [this.scene.avatars?.owner, this.scene.avatars?.girlfriend]) {
      if (!a || a.seat || a.andar !== (this.room.andar ?? 0)) continue;
      const t = a.currentTile; s.add(`${t.gx},${t.gy}`);
    }
    return s;
  }

  // ------------------------------------------------------------ colocação
  /**
   * Entra no modo de colocar. opts = { id, from: 'catalog' | 'inventory', move: entrada existente, wall }
   */
  startPlacing(opts) {
    const it = ITEM_BY_ID[opts.id];
    if (!it) return;
    this.cancelPlacing();
    const s = this.scene;
    this.placing = { ...opts, it, dir: opts.move?.dir ?? 0, side: 'left', spot: null };
    if (opts.move) {
      // some do lugar enquanto move (volta se cancelar)
      const key = it.place === 'wall' ? 'wallItems' : 'items';
      this.placing.backup = JSON.stringify(this.def[key]);
      this.def[key] = this.def[key].filter((x) => x.uid !== opts.move.uid);
      this.rebuild();
    }
    this.ghost = s.add.sprite(0, 0, itemKey(it.id), 0).setAlpha(0.75).setVisible(false);
    this.ghost.setData('emissive', true);
    s.events.emit('placing', this.placing);
  }

  cancelPlacing() {
    if (!this.placing) return;
    const p = this.placing;
    this.placing = null;
    this.ghost?.destroy(); this.ghost = null;
    if (p.move) {
      const key = p.it.place === 'wall' ? 'wallItems' : 'items';
      this.def[key] = JSON.parse(p.backup);
      this.changed();
    }
    this.scene.events.emit('placing', null);
  }

  rotateGhost() {
    if (!this.placing || this.placing.it.place === 'wall') return;
    this.placing.dir = this.placing.dir ? 0 : 1;
    if (this.placing.cell) this.hover(this.placing.cell, this.placing.ptr);
  }

  /** Mouse sobre um tile durante a colocação. */
  hover(cell, ptr) {
    const p = this.placing;
    if (!p || !this.ghost) return;
    p.cell = cell; p.ptr = ptr;
    if (!cell) { this.ghost.setVisible(false); p.spot = null; return; }
    const it = p.it;
    if (it.place === 'wall') {
      const sides = wallSidesAt(this.room, cell.gx, cell.gy);
      if (!sides.length) { this.ghost.setVisible(false); p.spot = null; return; }
      let side = sides[0];
      if (sides.length > 1 && ptr) side = ptr.worldX < gridToScreen(cell.gx, cell.gy).x ? 'left' : 'right';
      const res = canPlaceWall(this.room, it, cell.gx, cell.gy, side);
      const y = p.move?.y ?? it.y ?? 64;
      const pose = this.wallPose(it, cell.gx, cell.gy, side, y);
      this.ghost.setFrame(side === 'right' ? 1 : 0).setOrigin(0.5, pose.originY).setPosition(pose.x, pose.y)
        .setDepth(pose.depth + 1).setVisible(true).setTint(res.ok ? 0xffffff : P.coral);
      p.spot = { ...cell, side, y, ok: res.ok, reason: res.reason };
      return;
    }
    const f = footprint(it, p.dir);
    // o mouse fica no meio da pegada
    const gx = cell.gx - Math.floor((f.w - 1) / 2); const gy = cell.gy - Math.floor((f.h - 1) / 2);
    const res = canPlace(this.def, this.room, it, gx, gy, p.dir, { occupied: this.occupied() });
    const z = res.ok ? res.z : 0;
    if (!this.room.hasFloor(gx, gy)) { this.ghost.setVisible(false); p.spot = { ok: false, reason: res.reason }; return; }
    const pose = this.floorPose(it, gx, gy, p.dir, z);
    this.ghost.setFrame(p.dir).setOrigin(pose.originX, 1).setPosition(pose.x, pose.y).setDepth(pose.depth + 0.5)
      .setVisible(true).setTint(res.ok ? 0xa8ffa8 : P.coral);
    p.spot = { gx, gy, z, ok: res.ok, reason: res.reason };
  }

  /** Clique durante a colocação. Devolve mensagem de erro ou null. */
  commit() {
    const p = this.placing;
    if (!p?.spot) return null;
    if (!p.spot.ok) { sfx.play(this.scene, 'erro', 0.3); return p.spot.reason ?? 'não cabe aqui'; }
    if (p.from === 'inventory' && !p.move && !takeFromInventory(p.id)) { this.cancelPlacing(); return 'acabou no inventário'; }
    const it = p.it;
    if (it.place === 'wall') {
      const base = p.move ?? { uid: newUid(), id: it.id, state: 0 };
      this.def.wallItems.push({ ...base, gx: p.spot.gx, gy: p.spot.gy, side: p.spot.side, y: p.spot.y });
    } else {
      const base = p.move ?? { uid: newUid(), id: it.id, state: 0 };
      this.def.items.push({ ...base, gx: p.spot.gx, gy: p.spot.gy, z: p.spot.z, dir: p.dir });
    }
    sfx.play(this.scene, 'clique', 0.4);
    this.placing = null; // não restaura o backup
    this.ghost?.destroy(); this.ghost = null;
    this.changed();
    this.scene.events.emit('placing', null);
    return null;
  }
}
