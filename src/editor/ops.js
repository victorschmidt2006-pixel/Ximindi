// Operações do editor de quartos sobre um RoomDef (sem Phaser, testáveis).
// Todas mudam o def no lugar e devolvem true se algo mudou.
import { Room, STAIR_DELTA, isConnectorStair } from '../iso/Room.js';
import { wallEdges } from '../rooms/RoomShell.js';
import { GRID, SIZES, shapeRows, defaultDoor } from '../rooms/storage.js';
import { STAIR_DIRS } from '../rooms/buildCatalog.js';

const k = (gx, gy) => `${gx},${gy}`;
const inside = (gx, gy) => gx >= 0 && gy >= 0 && gx < GRID && gy < GRID;

function charAt(def, gx, gy) { return def.heightmap[gy]?.[gx] ?? 'x'; }
function setChar(def, gx, gy, ch) {
  const r = def.heightmap[gy];
  def.heightmap[gy] = r.slice(0, gx) + ch + r.slice(gx + 1);
}
export const hasFloor = (def, gx, gy) => charAt(def, gx, gy) !== 'x';
export const heightOf = (def, gx, gy) => (hasFloor(def, gx, gy) ? Number(charAt(def, gx, gy)) || 0 : 0);

/** Conserta a porta (precisa estar na parede) e o ponto de chegada. */
export function fixDoor(def) {
  if (def.noDoor) { fixStairs(def); return; } // andares de cima não têm porta
  const room = new Room(def);
  const ok = def.door && wallEdges(room).some((e) => e.gx === def.door.gx && e.gy === def.door.gy);
  if (!ok) def.door = defaultDoor(def.heightmap);
  def.spawn = def.door ? { ...def.door } : { gx: 0, gy: 0 };
  fixStairs(def);
}

/** Escadas que perderam o piso ou o degrau de cima somem (conectores só precisam do piso). */
export function fixStairs(def) {
  for (const key of Object.keys(def.stairs ?? {})) {
    const [gx, gy] = key.split(',').map(Number);
    const st = def.stairs[key];
    const ok = isConnectorStair(st) ? hasFloor(def, gx, gy) : validStairDirs(def, gx, gy).includes(st.dir);
    if (!ok) delete def.stairs[key];
  }
}

/** Põe (on) ou tira piso. */
export function setFloor(def, gx, gy, on) {
  if (!inside(gx, gy) || hasFloor(def, gx, gy) === on) return false;
  if (!on && countFloors(def) <= 1) return false; // o quarto precisa de pelo menos 1 piso
  setChar(def, gx, gy, on ? '0' : 'x');
  if (!on) { delete def.floors?.[k(gx, gy)]; delete def.stairs?.[k(gx, gy)]; }
  fixDoor(def);
  return true;
}

export function countFloors(def) { return def.heightmap.reduce((n, r) => n + [...r].filter((c) => c !== 'x').length, 0); }

/** Altura do piso (0 a 9). */
export function setHeight(def, gx, gy, h) {
  if (!hasFloor(def, gx, gy)) return false;
  const v = Math.max(0, Math.min(9, h));
  if (heightOf(def, gx, gy) === v) return false;
  setChar(def, gx, gy, String(v));
  fixDoor(def);
  return true;
}

/** Pinta um tile com outro piso (o piso geral do quarto não precisa ficar guardado). */
export function paintFloor(def, gx, gy, id) {
  if (!hasFloor(def, gx, gy)) return false;
  def.floors ??= {};
  const cur = def.floors[k(gx, gy)] ?? def.floor;
  if (cur === id) return false;
  if (id === def.floor) delete def.floors[k(gx, gy)]; else def.floors[k(gx, gy)] = id;
  return true;
}

/** Pinta o quarto todo (limpa a pintura por tile). */
export function paintAll(def, id) {
  if (def.floor === id && !Object.keys(def.floors ?? {}).length) return false;
  def.floor = id; def.floors = {};
  return true;
}

/** Direções em que uma escada neste tile pode subir (vizinho exatamente 1 nível acima). */
export function validStairDirs(def, gx, gy) {
  if (!hasFloor(def, gx, gy)) return [];
  const h = heightOf(def, gx, gy);
  return STAIR_DIRS.filter((d) => {
    const [dx, dy] = STAIR_DELTA[d];
    return hasFloor(def, gx + dx, gy + dy) && heightOf(def, gx + dx, gy + dy) === h + 1;
  });
}

/**
 * Escada ou rampa: põe virada para o vizinho mais alto; clicar de novo gira
 * entre as direções possíveis. Devolve true, ou uma mensagem de erro.
 */
export function placeStair(def, gx, gy, kind) {
  const dirs = validStairDirs(def, gx, gy);
  if (!dirs.length) return 'precisa de um piso 1 nível mais alto ao lado';
  def.stairs ??= {};
  const cur = def.stairs[k(gx, gy)];
  if (isConnectorStair(cur)) delete def.stairs[k(gx, gy)];
  let dir = dirs[0];
  if (cur && cur.kind === kind) dir = dirs[(dirs.indexOf(cur.dir) + 1) % dirs.length];
  if (cur && cur.kind === kind && cur.dir === dir) return false;
  def.stairs[k(gx, gy)] = { dir, kind };
  return true;
}

export function removeStair(def, gx, gy) {
  if (!def.stairs?.[k(gx, gy)]) return false;
  delete def.stairs[k(gx, gy)];
  return true;
}

/** Porta: só em tiles com parede. */
export function setDoor(def, gx, gy) {
  const room = new Room(def);
  if (!wallEdges(room).some((e) => e.gx === gx && e.gy === gy)) return 'a porta fica num piso encostado na parede';
  if (def.door?.gx === gx && def.door?.gy === gy) return false;
  def.door = { gx, gy };
  def.spawn = { gx, gy };
  return true;
}

/** Refaz a planta com um tamanho e uma forma prontos. */
export function applyShape(def, size, shape) {
  const s = SIZES.find((z) => z.id === size) ?? SIZES[1];
  def.heightmap = shapeRows(shape, s.w, s.h);
  def.floors = {};
  def.stairs = {};
  def.door = null;
  fixDoor(def);
  return true;
}
