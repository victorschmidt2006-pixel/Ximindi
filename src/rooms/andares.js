// Vários ANDARES num quarto do construtor (etapa 4b). Sem Phaser, testável.
//
// O andar 0 é o próprio RoomDef (heightmap, floors, stairs, items, wallItems).
// Os de cima ficam em def.andares = [{ heightmap, floors, stairs, items, wallItems }, ...].
// Cada andar k fica k * andarHeight(def) níveis acima do chão (a altura das paredes),
// como uma maquete empilhada. andarView(def, k) devolve um objeto com a mesma cara de
// um RoomDef (lê/grava no andar k, e as opções gerais — piso padrão, parede, base — no def).
//
// Ligações entre andares:
//   - degraus normais (escada/rampa de 1 nível) que chegam na altura do andar de cima;
//   - CONECTORES: escada espiral ('espiral') ou escada de mão ('mao') no andar k, no tile
//     de baixo; dir aponta para o tile de chegada no andar k+1 (que precisa ter piso).
import { emptyRows } from './storage.js';
import { STAIR_DELTA } from '../iso/Room.js';

export const SUB_KEYS = ['heightmap', 'floors', 'stairs', 'items', 'wallItems'];
export const CONNECTORS = ['espiral', 'mao'];
export const MAX_ANDARES = 4;
export const isConnector = (st) => !!st && CONNECTORS.includes(st.kind);

export function andarCount(def) { return 1 + (def.andares?.length ?? 0); }

/** Altura de um andar em níveis (= altura das paredes, mínimo 3). */
export function andarHeight(def) { return Math.max(3, def.wall?.height ?? 4); }

export function andarView(def, k) {
  if (!k) return def;
  const sub = def.andares[k - 1];
  const v = {};
  for (const key of Object.keys(def)) {
    if (SUB_KEYS.includes(key) || key === 'andares') continue;
    Object.defineProperty(v, key, { enumerable: true, configurable: true, get: () => def[key], set: (x) => { def[key] = x; } });
  }
  for (const key of SUB_KEYS) {
    Object.defineProperty(v, key, { enumerable: true, configurable: true, get: () => sub[key], set: (x) => { sub[key] = x; } });
  }
  // propriedades próprias do andar (só leitura na prática)
  for (const [key, val] of Object.entries({ door: null, spawn: null, noDoor: true, andar: k, baseZ: k * andarHeight(def) })) {
    Object.defineProperty(v, key, { enumerable: true, configurable: true, writable: true, value: val });
  }
  return v;
}

/** Novo andar em cima: começa com a mesma planta do andar de baixo (piso reto no nível 0). */
export function addAndar(def) {
  if (andarCount(def) >= MAX_ANDARES) return 'no máximo 4 andares';
  def.andares ??= [];
  const below = andarView(def, andarCount(def) - 1);
  const rows = below.heightmap.map((r) => r.replace(/[0-9]/g, '0'));
  def.andares.push({ heightmap: rows.length ? rows : emptyRows(), floors: {}, stairs: {}, items: [], wallItems: [] });
  return true;
}

/** Apaga o andar k (k >= 1). Devolve os ids dos móveis que estavam nele. */
export function removeAndar(def, k) {
  if (!k || !def.andares?.[k - 1]) return false;
  const [sub] = def.andares.splice(k - 1, 1);
  if (!def.andares.length) delete def.andares;
  return [...(sub.items ?? []), ...(sub.wallItems ?? [])].map((e) => e.id);
}

/**
 * Conector (escada espiral / de mão) no tile (gx, gy) do andar k, subindo para k+1.
 * Gira entre as direções possíveis a cada clique. Devolve true ou mensagem.
 */
export function placeConnector(def, k, gx, gy, kind) {
  if (k + 1 >= andarCount(def)) return 'crie um andar em cima primeiro (aba planta)';
  const here = andarView(def, k); const up = andarView(def, k + 1);
  const has = (d, x, y) => (d.heightmap[y]?.[x] ?? 'x') !== 'x';
  if (!has(here, gx, gy)) return 'precisa de piso aqui';
  const dirs = Object.keys(STAIR_DELTA).filter((d) => {
    const [dx, dy] = STAIR_DELTA[d];
    return has(up, gx + dx, gy + dy);
  });
  if (!dirs.length) return 'precisa de piso no andar de cima, ao lado deste tile';
  here.stairs ??= {};
  const key = `${gx},${gy}`;
  const cur = here.stairs[key];
  const dir = cur?.kind === kind ? dirs[(dirs.indexOf(cur.dir) + 1) % dirs.length] : dirs[0];
  if (cur?.kind === kind && cur.dir === dir) return false;
  here.stairs[key] = { dir, kind };
  return true;
}
