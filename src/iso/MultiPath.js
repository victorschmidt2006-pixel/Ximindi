// Caminho entre ANDARES: A* sobre (andar, gx, gy). Usado quando o quarto tem mais de um andar.
// Passos entre andares:
//   - vizinhos de andares diferentes cuja altura absoluta é igual, ou 1 nível de diferença
//     com degrau (escada/rampa) no tile de baixo apontando para o de cima;
//   - conectores (escada espiral / de mão): do tile do conector no andar k para o tile
//     de chegada no andar k+1, e de volta.
import { STAIR_DELTA, isConnectorStair } from './Room.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (n) => `${n.k}:${n.gx}:${n.gy}`;

/** Passo entre dois tiles vizinhos (podem estar em andares diferentes) é permitido? */
export function canStepAbs(ra, a, rb, b) {
  const ha = ra.heightAt(a.gx, a.gy); const hb = rb.heightAt(b.gx, b.gy);
  if (ha === hb) return true;
  if (Math.abs(ha - hb) !== 1) return false;
  const [lowR, low, high] = ha < hb ? [ra, a, b] : [rb, b, a];
  const s = lowR.stepAt(low.gx, low.gy);
  if (!s) return false;
  const [dx, dy] = STAIR_DELTA[s.dir];
  return low.gx + dx === high.gx && low.gy + dy === high.gy;
}

/** Vizinhos de um nó: [{ k, gx, gy, cost, connector? }]. */
export function neighbors(rooms, n, isFree) {
  const out = [];
  const r = rooms[n.k];
  for (const [dx, dy] of D4) {
    const gx = n.gx + dx; const gy = n.gy + dy;
    for (let k = 0; k < rooms.length; k++) {
      const rk = rooms[k];
      if (!rk.hasFloor(gx, gy) || !isFree(k, gx, gy)) continue;
      if (k !== n.k && Math.abs(k - n.k) > 1) continue;
      if (canStepAbs(r, n, rk, { gx, gy })) out.push({ k, gx, gy, cost: 1 });
    }
  }
  // conector subindo (estou no pé dele)
  const st = r.stairAt(n.gx, n.gy);
  if (isConnectorStair(st) && rooms[n.k + 1]) {
    const [dx, dy] = STAIR_DELTA[st.dir];
    const t = { k: n.k + 1, gx: n.gx + dx, gy: n.gy + dy };
    if (rooms[t.k].hasFloor(t.gx, t.gy) && isFree(t.k, t.gx, t.gy)) out.push({ ...t, cost: 3, connector: true });
  }
  // conector descendo (estou no tile de chegada de um conector do andar de baixo)
  const below = rooms[n.k - 1];
  if (below) {
    for (const [d, [dx, dy]] of Object.entries(STAIR_DELTA)) {
      const sx = n.gx - dx; const sy = n.gy - dy;
      const s = below.stairAt(sx, sy);
      if (isConnectorStair(s) && s.dir === d && isFree(n.k - 1, sx, sy)) out.push({ k: n.k - 1, gx: sx, gy: sy, cost: 3, connector: true });
    }
  }
  return out;
}

/**
 * A* entre andares. start/goal = { k, gx, gy }. isFree(k, gx, gy) = tile andável.
 * Devolve o caminho SEM o nó inicial ([] se não houver).
 */
export function findPathMulti(rooms, start, goal, isFree, maxNodes = 20000) {
  const gk = key(goal);
  if (!rooms[goal.k]?.hasFloor(goal.gx, goal.gy) || !isFree(goal.k, goal.gx, goal.gy)) return [];
  const h = (n) => Math.abs(n.gx - goal.gx) + Math.abs(n.gy - goal.gy) + Math.abs(n.k - goal.k) * 2;
  const open = [{ ...start, g: 0, f: h(start) }];
  const came = new Map(); const best = new Map([[key(start), 0]]);
  let seen = 0;
  while (open.length && seen++ < maxNodes) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0];
    const ck = key(cur);
    if (ck === gk) {
      const path = [];
      let k = ck; let node = cur;
      while (came.has(k)) { path.push({ k: node.k, gx: node.gx, gy: node.gy, connector: node.connector }); node = came.get(k); k = key(node); }
      return path.reverse();
    }
    for (const nb of neighbors(rooms, cur, isFree)) {
      const g = cur.g + nb.cost;
      const nk = key(nb);
      if (g >= (best.get(nk) ?? Infinity)) continue;
      best.set(nk, g);
      came.set(nk, cur);
      open.push({ ...nb, g, f: g + h(nb) });
    }
  }
  return [];
}
