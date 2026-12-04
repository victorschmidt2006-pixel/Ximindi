// Arte provisória da categoria ESCRITÓRIO / GAMER (src/catalog/items/escritorio.js).
import items from '../../../src/catalog/items/escritorio.js';
import { saveCategory } from './iso.mjs';
import { dark, cabinet, chair, table, screen, shelves, frame } from './kit/kit.mjs';

function gamerChair(S, col, alt) {
  S.cyl(0.5, 0.5, 0.25, 0, 3, 'ink'); S.box(0.47, 0.53, 0.47, 0.53, 3, 16, 'smoke');
  S.box(0.2, 0.8, 0.25, 0.8, 16, 22, col);
  S.box(0.22, 0.78, 0.18, 0.3, 22, 72, col);
  S.box(0.38, 0.62, 0.17, 0.3, 30, 70, alt);
  S.box(0.15, 0.22, 0.4, 0.75, 22, 34, 'ink'); S.box(0.78, 0.85, 0.4, 0.75, 22, 34, 'ink');
}
function rgb(S, on, a0, a1, b, z) { const cols = on ? ['red', 'gold', 'green', 'sky', 'violet'] : ['smoke']; const n = 10; for (let k = 0; k < n; k++) S.line([a0 + (k * (a1 - a0)) / n, b, z], [a0 + ((k + 1) * (a1 - a0)) / n, b, z], cols[k % cols.length]); }

const art = {
  'escritorio-mesa': (S) => { table(S, { z: 30, top: 'beige', b0: 0.15, b1: 0.85 }); cabinet(S, { a0: 1.45, a1: 1.85, b0: 0.2, b1: 0.8, z1: 26, col: 'wood', drawers: 3 }); S.box(0.3, 0.7, 0.3, 0.6, 30, 32, 'white'); },
  'escritorio-mesa-gamer': (S, on) => { table(S, { z: 30, top: 'ink', leg: 'smoke', b0: 0.15, b1: 0.85 }); rgb(S, on, 0.1, 1.9, 0.85, 26); S.box(0.5, 1.2, 0.5, 0.7, 30, 32, 'smoke'); rgb(S, on, 0.5, 1.2, 0.7, 32); S.box(1.4, 1.55, 0.55, 0.7, 30, 32, 'dusk'); },
  'escritorio-mesa-l': (S) => { table(S, { a0: 0.1, a1: 1.9, b0: 0.1, b1: 0.8, z: 30, top: 'wood' }); S.box(1.2, 1.9, 0.8, 1.9, 26, 30, 'wood'); legs(S, 1.25, 1.85, 1.2, 1.85, 26, 'brown'); },
  'escritorio-cadeira-gamer': (S) => gamerChair(S, 'ink', 'red'),
  'escritorio-cadeira-gamer-azul': (S) => gamerChair(S, 'blue', 'skyLight'),
  'escritorio-cadeira-giratoria': (S) => { S.cyl(0.5, 0.5, 0.25, 0, 3, 'smoke'); S.box(0.47, 0.53, 0.47, 0.53, 3, 16, 'fog'); S.box(0.2, 0.8, 0.25, 0.8, 16, 22, 'navy'); S.box(0.22, 0.78, 0.2, 0.28, 24, 54, 'navy'); },
  'escritorio-arquivo': (S) => cabinet(S, { a0: 0.2, a1: 0.8, b0: 0.2, b1: 0.8, z1: 60, col: 'fog', drawers: 4, handle: 'smoke' }),
  'escritorio-monitor': (S, on) => { S.box(0.35, 0.65, 0.35, 0.55, 0, 2, 'ink'); S.box(0.47, 0.53, 0.42, 0.48, 2, 12, 'ink'); screen(S, { a0: 0.1, a1: 0.9, bb: 0.55, z0: 10, z1: 38, col: on ? 'sky' : 'navy', glow: on ? 'skyLight' : null }); },
  'escritorio-notebook': (S, on) => { S.box(0.2, 0.8, 0.35, 0.75, 0, 2, 'fog'); S.box(0.25, 0.75, 0.45, 0.7, 2, 3, 'smoke'); S.box(0.2, 0.8, 0.3, 0.35, 2, 18, 'fog'); S.poly([[0.24, 0.35, 4], [0.76, 0.35, 4], [0.76, 0.35, 16], [0.24, 0.35, 16]], on ? 'skyLight' : 'navy'); },
  'escritorio-impressora': (S) => { S.box(0.2, 0.8, 0.25, 0.75, 0, 14, 'mist'); S.box(0.3, 0.7, 0.2, 0.3, 14, 20, 'white'); S.box(0.3, 0.7, 0.75, 0.8, 4, 6, 'white'); S.dot(0.7, 0.75, 10, 'green'); },
  'escritorio-console-retro': (S) => { S.box(0.25, 0.75, 0.3, 0.7, 0, 8, 'fog'); S.box(0.3, 0.6, 0.35, 0.55, 8, 9, 'smoke'); S.dot(0.68, 0.7, 4, 'red'); S.box(0.55, 0.7, 0.75, 0.9, 0, 4, 'dusk'); S.dot(0.6, 0.82, 4, 'red'); },
  'escritorio-fliperama': (S, on) => {
    S.box(0.15, 0.85, 0.2, 0.8, 0, 120, 'purple');
    S.box(0.15, 0.85, 0.8, 0.95, 40, 50, 'violet'); S.dot(0.35, 0.88, 51, 'red'); S.dot(0.55, 0.88, 51, 'gold'); S.dot(0.65, 0.88, 51, 'sky');
    S.poly([[0.22, 0.8, 58], [0.78, 0.8, 58], [0.78, 0.8, 96], [0.22, 0.8, 96]], on ? 'navy' : 'ink');
    if (on) { S.dot(0.5, 0.8, 66, 'red'); S.dot(0.4, 0.8, 86, 'cyan'); S.dot(0.6, 0.8, 80, 'gold'); S.line([0.3, 0.8, 70], [0.36, 0.8, 70], 'leaf'); }
    S.poly([[0.2, 0.8, 102], [0.8, 0.8, 102], [0.8, 0.8, 116], [0.2, 0.8, 116]], on ? 'gold' : 'amber');
  },
  'escritorio-microfone': (S) => { S.cyl(0.5, 0.5, 0.18, 0, 3, 'ink'); S.box(0.48, 0.52, 0.48, 0.52, 3, 44, 'smoke'); S.cyl(0.5, 0.5, 0.09, 42, 60, 'ink'); S.disc(0.5, 0.5, 0.06, 60, 'smoke'); S.box(0.4, 0.6, 0.58, 0.6, 50, 54, 'red'); },
  'escritorio-ring-light': (S, on) => { S.cyl(0.5, 0.5, 0.2, 0, 3, 'ink'); S.box(0.48, 0.52, 0.48, 0.52, 3, 70, 'smoke'); const [x, y] = S.P(0.5, 0.5, 86); S.c.ellipse(x, y, 16, 16, on ? 'white' : 'fog'); S.c.ellipse(x, y, 11, 11, null); for (let yy = y - 11; yy <= y + 11; yy++) for (let xx = x - 11; xx <= x + 11; xx++) if ((xx - x) ** 2 + (yy - y) ** 2 < 110) S.c.clear(xx, yy); S.c.fillRect(x - 3, y + 2, 6, 9, 'ink'); },
  'escritorio-estante-colecao': (S) => { shelves(S, { col: 'ink', kind: 'objs', items: ['red', 'gold', 'cyan', 'pink', 'leaf'] }); },
  'escritorio-quadro-branco': (S) => { S.rect(0.1, 1.9, 0, 64, 'fog'); S.rect(0.14, 1.86, 4, 60, 'white'); S.line([0.3, 40], [0.8, 40], 'blue'); S.line([0.3, 34], [1.1, 34], 'blue'); S.line([1.2, 20], [1.6, 46], 'red'); S.ledge(0.3, 1.7, 0, 5, 'fog'); },
  'escritorio-mural-cortica': (S) => { frame(S, { s0: 0.1, s1: 0.9, y0: 0, y1: 52, border: 'wood', bg: 'sand', inner: (W) => { W.rect(0.2, 0.42, 26, 44, 'white'); W.rect(0.5, 0.75, 10, 30, 'gold'); W.rect(0.25, 0.4, 8, 20, 'skyLight'); W.dot(0.3, 42, 'red'); W.dot(0.62, 28, 'red'); } }); },
  'escritorio-poster-gamer': (S) => { frame(S, { s0: 0.18, s1: 0.82, y0: 0, y1: 68, border: 'ink', bg: 'navy', inner: (W) => { W.rect(0.42, 0.58, 14, 30, 'fog'); W.rect(0.35, 0.65, 14, 20, 'red'); W.rect(0.46, 0.54, 8, 14, 'orange'); W.dot(0.3, 50, 'white'); W.dot(0.7, 44, 'white'); W.rect(0.3, 0.7, 54, 60, 'gold'); } }); },
  'escritorio-neon-ximindi-tv': (S, on) => { const c = on ? 'red' : 'redDark'; S.rect(0.1, 1.9, 4, 44, 'ink'); for (let k = 0; k < 7; k++) { const s = 0.22 + k * 0.17; S.rect(s, s + 0.08, 14, 34, c); } S.rect(1.45, 1.8, 10, 38, on ? 'white' : 'fog'); S.rect(1.5, 1.75, 14, 34, 'ink'); S.rect(1.55, 1.7, 22, 26, c); },
};
import { legs } from './kit/kit.mjs';

export default function generate(out) { return saveCategory(out, 'escritorio', items, art); }
