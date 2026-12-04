// Arte provisória do tema AQUÁTICO (src/catalog/items/aquatico.js).
import items from '../../../src/catalog/items/aquatico.js';
import { saveCategory } from './iso.mjs';
import { dark, rug, frame } from './kit/kit.mjs';

function shell(S, w, col) { S.box(0.1, w - 0.1, 0.25, 0.9, 0, 18, dark(col)); S.box(0.15, w - 0.15, 0.3, 0.88, 14, 18, col); const L = S.P(0.1, 0.3, 18); const R = S.P(w - 0.1, 0.3, 18); const T = S.P(w / 2, 0.2, 56); S.c.polygon([L, R, T], col); for (let k = 1; k < 5 * w; k++) { const P = S.P(0.1 + (k * (w - 0.2)) / (5 * w), 0.3, 18); S.c.line(P[0], P[1], T[0], T[1], dark(col)); } }

const art = {
  'aquatico-aquario-grande': (S) => { S.box(0.05, 1.95, 0.2, 0.8, 0, 14, 'ink'); S.box(0.08, 1.92, 0.22, 0.78, 14, 74, 'skyLight', { front: 'sky', side: 'blue' }); S.box(0.05, 1.95, 0.2, 0.8, 74, 78, 'ink'); for (const [a, z, c] of [[0.4, 30, 'orange'], [1.0, 50, 'gold'], [1.5, 24, 'red'], [0.7, 60, 'pink']]) { S.box(a, a + 0.1, 0.78, 0.79, z, z + 5, c); S.dot(a + 0.12, 0.79, z + 2, c); } for (const a of [0.2, 1.7]) S.box(a, a + 0.04, 0.78, 0.79, 14, 50, 'green'); S.box(0.08, 1.92, 0.78, 0.79, 14, 18, 'sand'); },
  'aquatico-cadeira-concha': (S) => shell(S, 1, 'pink'),
  'aquatico-sofa-concha': (S) => shell(S, 2, 'peach'),
  'aquatico-alga': (S) => { S.disc(0.5, 0.5, 0.2, 0, 'sand'); const [x, y] = S.P(0.5, 0.5, 0); for (const [dx, h, c] of [[-6, 90, 'green'], [2, 96, 'greenDark'], [8, 70, 'leaf']]) for (let yy = 0; yy < h; yy++) S.c.fillRect(x + dx + Math.round(Math.sin(yy / 8) * 3), y - yy, 3, 1, c); },
  'aquatico-coral': (S) => { S.disc(0.5, 0.5, 0.25, 0, 'sand'); const [x, y] = S.P(0.5, 0.5, 0); const br = (x0, y0, ang, len, d) => { if (d > 3) return; const x1 = x0 + Math.cos(ang) * len; const y1 = y0 + Math.sin(ang) * len; S.c.line(x0, y0, x1, y1, 'pinkRed'); S.c.line(x0 + 1, y0, x1 + 1, y1, 'coral'); br(x1, y1, ang - 0.5, len * 0.75, d + 1); br(x1, y1, ang + 0.5, len * 0.75, d + 1); }; br(x, y, -Math.PI / 2, 18, 0); },
  'aquatico-bau-pirata': (S) => { S.box(0.2, 0.8, 0.3, 0.7, 0, 20, 'brownDark'); S.box(0.18, 0.82, 0.28, 0.72, 20, 28, 'brown'); S.box(0.2, 0.8, 0.3, 0.7, 6, 9, 'gold'); S.box(0.46, 0.54, 0.7, 0.72, 12, 22, 'gold'); S.disc(0.3, 0.75, 0.08, 0, 'gold'); S.box(0.6, 0.7, 0.25, 0.35, 20, 22, 'green'); },
  'aquatico-ancora': (S) => { const [x, y] = S.P(0.5, 0.5, 0); const c = S.c; c.fillRect(x - 2, y - 70, 5, 66, 'smoke'); c.ellipse(x, y - 72, 5, 5, 'smoke'); c.ellipse(x, y - 72, 2, 2, null); c.clear(x, y - 72); c.fillRect(x - 12, y - 56, 25, 4, 'smoke'); for (let k = -16; k <= 16; k++) c.fillRect(x + k, y - 6 - Math.round(Math.sqrt(256 - k * k) * 0.6) + 10, 3, 3, 'smoke'); },
  'aquatico-bolhas': (S, on) => { S.cyl(0.5, 0.5, 0.18, 0, 6, 'tealDark'); const [x, y] = S.P(0.5, 0.5, 6); const n = on ? 12 : 5; for (let k = 0; k < n; k++) S.c.ellipse(x + Math.round(Math.sin(k * 1.7) * 6), y - 8 - k * 9, 2 + (k % 3), 2 + (k % 3), k % 2 ? 'skyLight' : 'ice'); },
  'aquatico-estrela-mar': (S) => { const [x, y] = S.P(0.5, 0.5, 0); const pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 16; const ang = -Math.PI / 2 + (k * Math.PI) / 5; pts.push([x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.55]); } S.c.polygon(pts, 'orange'); S.c.ellipse(x, y, 3, 2, 'gold'); },
  'aquatico-mesa-agua-viva': (S, on) => { const [x, y] = S.P(0.5, 0.5, 0); for (let k = -3; k <= 3; k++) for (let yy = 0; yy < 24; yy++) S.c.set(x + k * 4 + Math.round(Math.sin((yy + k * 3) / 4) * 2), y - yy, on ? 'pink' : 'violet'); S.c.ellipse(x, y - 30, 24, 12, on ? 'pink' : 'lilac'); S.c.ellipse(x, y - 33, 16, 6, on ? 'white' : 'pink'); },
  'aquatico-tapete-areia': (S) => { rug(S, { col: 'sand', alt: 'beige', pattern: 'bolinhas', m: 0.05 }); S.disc(1.4, 0.6, 0.12, 0, 'pink'); S.disc(0.6, 1.3, 0.1, 0, 'white'); },
  'aquatico-janela-submarino': (S) => { const [x, y] = S.P(0.5, 34); const c = S.c; c.ellipse(x, y, 24, 28, 'fog'); c.ellipse(x, y, 19, 23, 'blue'); c.ellipse(x + 4, y + 6, 4, 2, 'orange'); c.ellipse(x - 6, y - 8, 2, 2, 'skyLight'); c.ellipse(x - 2, y - 14, 1, 1, 'skyLight'); for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2; c.set(Math.round(x + Math.cos(ang) * 22), Math.round(y + Math.sin(ang) * 26), 'smoke'); } },
  'aquatico-rede-pesca': (S) => { for (let k = 0; k <= 8; k++) { S.line([0.1 + k * 0.225, 4], [0.1 + k * 0.225, 74], 'beige'); S.line([0.1, 4 + k * 8.75], [1.9, 4 + k * 8.75], 'beige'); } for (const [s, yy] of [[0.5, 30], [1.3, 50]]) { const [x, y] = S.P(s, yy); S.c.ellipse(x, y, 8, 5, 'orange'); } S.rect(1.6, 1.75, 10, 20, 'gold'); },
};

export default function generate(out) { return saveCategory(out, 'aquatico', items, art); }
