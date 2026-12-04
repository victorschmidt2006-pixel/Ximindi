// A* na grade isométrica. Puro JS, sem Phaser, para ser testável no Node.

const SQRT2 = Math.SQRT2;
const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIRS8 = [...DIRS4, [1, 1], [1, -1], [-1, 1], [-1, -1]];

class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(node) {
    const a = this.items;
    a.push(node);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].f < a[m].f) m = l;
        if (r < a.length && a[r].f < a[m].f) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

/**
 * Encontra o caminho mais curto entre dois tiles.
 * @param {(gx:number, gy:number) => boolean} isWalkable
 * @param {{gx:number, gy:number}} start
 * @param {{gx:number, gy:number}} goal
 * @param {{diagonal?: boolean, maxNodes?: number, canStep?: (a, b) => boolean}} [opts]
 *   canStep: regra extra para passar de um tile ao vizinho (ex.: só sobe de nível por escada)
 * @returns {{gx:number, gy:number}[]} caminho SEM o tile inicial; [] se não houver.
 */
export function findPath(isWalkable, start, goal, opts = {}) {
  const diagonal = opts.diagonal ?? true;
  const maxNodes = opts.maxNodes ?? 10000;
  if (start.gx === goal.gx && start.gy === goal.gy) return [];
  if (!isWalkable(goal.gx, goal.gy)) return [];

  const key = (x, y) => `${x},${y}`;
  const h = (x, y) => {
    const dx = Math.abs(x - goal.gx);
    const dy = Math.abs(y - goal.gy);
    return diagonal ? (dx + dy) + (SQRT2 - 2) * Math.min(dx, dy) : dx + dy;
  };

  const open = new MinHeap();
  const g = new Map([[key(start.gx, start.gy), 0]]);
  const came = new Map();
  const closed = new Set();
  open.push({ x: start.gx, y: start.gy, f: h(start.gx, start.gy) });
  let expanded = 0;

  while (open.size > 0 && expanded < maxNodes) {
    const cur = open.pop();
    const ck = key(cur.x, cur.y);
    if (closed.has(ck)) continue;
    closed.add(ck);
    expanded++;

    if (cur.x === goal.gx && cur.y === goal.gy) {
      const path = [];
      let k = ck;
      while (came.has(k)) {
        const [x, y] = k.split(',').map(Number);
        path.push({ gx: x, gy: y });
        k = came.get(k);
      }
      return path.reverse();
    }

    for (const [dx, dy] of diagonal ? DIRS8 : DIRS4) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!isWalkable(nx, ny)) continue;
      if (opts.canStep && !opts.canStep({ gx: cur.x, gy: cur.y }, { gx: nx, gy: ny })) continue;
      // Sem "cortar quina": diagonal só se os dois vizinhos retos estiverem livres.
      if (dx !== 0 && dy !== 0) {
        if (!isWalkable(cur.x + dx, cur.y) || !isWalkable(cur.x, cur.y + dy)) continue;
        // com alturas: diagonal só se as duas quinas estiverem no mesmo nível
        const c0 = { gx: cur.x, gy: cur.y };
        if (opts.canStep && (!opts.canStep(c0, { gx: cur.x + dx, gy: cur.y }) || !opts.canStep(c0, { gx: cur.x, gy: cur.y + dy }))) continue;
      }
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const cost = g.get(ck) + (dx !== 0 && dy !== 0 ? SQRT2 : 1);
      if (cost < (g.get(nk) ?? Infinity)) {
        g.set(nk, cost);
        came.set(nk, ck);
        open.push({ x: nx, y: ny, f: cost + h(nx, ny) });
      }
    }
  }
  return [];
}
