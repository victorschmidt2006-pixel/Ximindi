// Inventário do jogador (itens guardados), salvo no navegador. { id: quantidade }
// Por enquanto o catálogo é grátis: pegar do catálogo não gasta nada.
const KEY = 'ximindi:inventario';

function store() { try { return globalThis.localStorage ?? null; } catch { return null; } }
export function readInventory() {
  try { return JSON.parse(store()?.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
}
function write(inv) { try { store()?.setItem(KEY, JSON.stringify(inv)); } catch { /* sem storage */ } }

export function addToInventory(id, n = 1) {
  const inv = readInventory();
  inv[id] = (inv[id] ?? 0) + n;
  write(inv);
}

/** Tira 1 do inventário; devolve false se não tinha. */
export function takeFromInventory(id) {
  const inv = readInventory();
  if (!inv[id]) return false;
  inv[id] -= 1;
  if (inv[id] <= 0) delete inv[id];
  write(inv);
  return true;
}

export function inventoryList() {
  return Object.entries(readInventory()).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n }));
}
