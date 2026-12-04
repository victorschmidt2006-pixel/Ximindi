// Quartos criados pelo jogador, salvos no navegador (localStorage).
// Formato pronto para ir para um servidor depois: cada quarto é um RoomDef em JSON
// (ver PLANO_EDITOR.md, "Formato do quarto"). Nada aqui depende do Phaser.
import { SHELL_DEFAULTS } from './RoomShell.js';

export const STORAGE_KEY = 'ximindi:quartos';
export const CURRENT_KEY = 'ximindi:quarto-atual';
export const GRID = 20; // área editável: 20 x 20 tiles

export const SIZES = [
  { id: 'pequeno', name: 'pequeno', w: 6, h: 6 },
  { id: 'medio', name: 'médio', w: 10, h: 10 },
  { id: 'grande', name: 'grande', w: 14, h: 14 },
  { id: 'enorme', name: 'enorme', w: 20, h: 20 },
];

export const SHAPES = [
  { id: 'quadrado', name: 'quadrado' },
  { id: 'L', name: 'em L' },
  { id: 'U', name: 'em U' },
  { id: 'corredor', name: 'corredor' },
  { id: 'ilhas', name: 'ilhas' },
  { id: 'livre', name: 'livre' },
];

/** Grade vazia GRID x GRID ('x' = sem piso). */
export function emptyRows() { return Array.from({ length: GRID }, () => 'x'.repeat(GRID)); }

/** Heightmap de uma forma pronta dentro de w x h. */
export function shapeRows(shape, w, h) {
  const has = (x, y) => {
    if (x >= w || y >= h) return false;
    const tw = Math.max(2, Math.floor(w / 3)); const th = Math.max(2, Math.floor(h / 3));
    switch (shape) {
      case 'L': return x < tw + 1 || y >= h - th - 1;
      case 'U': return x < tw || x >= w - tw || y >= h - th;
      case 'corredor': return y >= Math.floor(h / 2) - 1 && y <= Math.floor(h / 2);
      case 'ilhas': {
        const a = x < Math.ceil(w / 2) - 1 && y < Math.ceil(h / 2) - 1;
        const b = x > Math.floor(w / 2) && y > Math.floor(h / 2);
        const bridge = (x === Math.floor(w / 2) - 1 || x === Math.floor(w / 2)) && y === Math.floor(h / 2) - 1;
        return a || b || bridge || (y === Math.floor(h / 2) && x >= Math.floor(w / 2) - 1 && x <= Math.floor(w / 2));
      }
      case 'livre': return x < 3 && y < 3;
      default: return true;
    }
  };
  return Array.from({ length: GRID }, (_, y) => Array.from({ length: GRID }, (_, x) => (has(x, y) ? '0' : 'x')).join(''));
}

/** Primeiro tile de parede esquerda (meio da borda) para a porta. */
export function defaultDoor(rows) {
  const list = [];
  rows.forEach((r, y) => { const x = r.search(/[0-9]/); if (x >= 0) list.push({ gx: x, gy: y }); });
  return list[Math.floor(list.length / 2)] ?? null;
}

export function newRoomDef({ name = 'Meu quarto', size = 'medio', shape = 'quadrado' } = {}) {
  const s = SIZES.find((z) => z.id === size) ?? SIZES[1];
  const rows = shapeRows(shape, s.w, s.h);
  const door = defaultDoor(rows);
  return {
    id: `q${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    name,
    theme: 'construtor',
    version: 1,
    heightmap: rows,
    door,
    spawn: door ? { ...door } : { gx: 0, gy: 0 },
    floor: SHELL_DEFAULTS.floor,
    floors: {},
    stairs: {},
    wall: { ...SHELL_DEFAULTS.wall },
    base: { ...SHELL_DEFAULTS.base },
    grid: false,
    furniture: [],
  };
}

// ------------------------------------------------------------ localStorage
function safeStore() { try { return globalThis.localStorage ?? null; } catch { return null; } }

function readAll() {
  const ls = safeStore();
  if (!ls) return {};
  try { return JSON.parse(ls.getItem(STORAGE_KEY) ?? '{}') ?? {}; } catch { return {}; }
}
function writeAll(all) {
  try { safeStore()?.setItem(STORAGE_KEY, JSON.stringify(all)); return true; } catch { return false; }
}

/** Lista resumida: [{ id, name, updated }], mais recentes primeiro. */
export function listRooms() {
  return Object.values(readAll()).map((r) => ({ id: r.id, name: r.name, updated: r.updated ?? 0 }))
    .sort((a, b) => b.updated - a.updated);
}
export function loadRoom(id) { const r = readAll()[id]; return r ? structuredClone(r) : null; }
export function saveRoom(def) {
  const all = readAll();
  all[def.id] = { ...structuredClone(def), updated: Date.now() };
  return writeAll(all);
}
export function deleteRoom(id) { const all = readAll(); delete all[id]; writeAll(all); }

export function setCurrentRoomId(id) { try { safeStore()?.setItem(CURRENT_KEY, id ?? ''); } catch { /* sem storage */ } }
export function currentRoomId() { try { return safeStore()?.getItem(CURRENT_KEY) || null; } catch { return null; } }
