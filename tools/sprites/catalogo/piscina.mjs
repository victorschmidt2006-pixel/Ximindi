// Arte provisória da categoria PISCINA (src/catalog/items/piscina.js).
import items from '../../../src/catalog/items/piscina.js';
import { saveCategory } from './iso.mjs';
import { dark, legs, table, plant } from './kit/kit.mjs';

function lounger(S, col) { legs(S, 0.2, 0.8, 0.15, 1.85, 12, 'fog'); S.box(0.18, 0.82, 0.6, 1.85, 12, 16, col); for (let b = 0.7; b < 1.8; b += 0.15) S.line([0.2, b, 16], [0.8, b, 16], dark(col)); S.poly([[0.18, 0.15, 36], [0.82, 0.15, 36], [0.82, 0.6, 16], [0.18, 0.6, 16]], col); S.poly([[0.82, 0.15, 36], [0.82, 0.6, 16], [0.84, 0.6, 14], [0.84, 0.15, 34]], dark(col, 2)); }
function umbrella(S, a, b, z, cols) { S.box(a - 0.02, a + 0.02, b - 0.02, b + 0.02, 0, z, 'mist'); const [x, y] = S.P(a, b, z); for (let k = 0; k < 6; k++) S.c.polygon([[x, y - 12], [x - 46 + k * 15.3, y + 12 + (k === 0 || k === 5 ? 0 : 6)], [x - 46 + (k + 1) * 15.3, y + 12 + (k === 4 ? 0 : 6)]], cols[k % cols.length]); }

const art = {
  'piscina-espreguicadeira': (S) => lounger(S, 'mist'),
  'piscina-espreguicadeira-azul': (S) => lounger(S, 'sky'),
  'piscina-boia-rosquinha': (S) => { S.cyl(0.5, 0.5, 0.4, 0, 8, 'pink'); S.disc(0.5, 0.5, 0.18, 8, 'skyLight'); for (const [a, b, c] of [[0.3, 0.4, 'gold'], [0.6, 0.25, 'cyan'], [0.7, 0.6, 'white'], [0.35, 0.7, 'red']]) S.dot(a, b, 8, c); },
  'piscina-boia-pato': (S) => { S.cyl(0.5, 0.55, 0.35, 0, 10, 'gold'); S.disc(0.5, 0.55, 0.16, 10, 'sand'); const [x, y] = S.P(0.5, 0.2, 10); S.c.ellipse(x, y - 12, 7, 9, 'gold'); S.c.ellipse(x, y - 24, 6, 6, 'gold'); S.c.fillRect(x - 10, y - 24, 5, 3, 'orange'); S.c.set(x - 3, y - 26, 'ink'); },
  'piscina-trampolim': (S) => { S.box(0.25, 0.75, 0.05, 0.4, 0, 20, 'fog'); S.box(0.35, 0.65, 0.1, 1.95, 20, 24, 'sky'); S.box(0.35, 0.65, 1.7, 1.95, 22, 25, 'skyLight'); },
  'piscina-escadinha': (S) => { for (const a of [0.25, 0.7]) { S.box(a, a + 0.05, 0.3, 0.35, 0, 40, 'mist'); S.box(a, a + 0.05, 0.3, 0.7, 40, 44, 'mist'); } for (let z = 8; z < 40; z += 10) S.box(0.25, 0.75, 0.3, 0.4, z, z + 3, 'fog'); },
  'piscina-ducha': (S, on) => { S.box(0.2, 0.8, 0.2, 0.8, 0, 3, 'fog'); S.box(0.47, 0.53, 0.2, 0.26, 3, 112, 'mist'); S.box(0.47, 0.53, 0.2, 0.5, 108, 112, 'mist'); S.disc(0.5, 0.5, 0.08, 106, 'fog'); if (on) for (let k = 0; k < 6; k++) S.line([0.44 + k * 0.025, 0.48, 104], [0.4 + k * 0.04, 0.5 + (k % 2) * 0.1, 4], 'skyLight'); },
  'piscina-salva-vidas': (S) => { legs(S, 0.15, 0.85, 0.15, 0.85, 66, 'white'); for (let z = 16; z < 66; z += 14) S.box(0.15, 0.85, 0.8, 0.85, z, z + 3, 'white'); S.box(0.15, 0.85, 0.15, 0.85, 66, 70, 'red'); S.box(0.15, 0.85, 0.15, 0.22, 70, 100, 'red'); S.box(0.35, 0.65, 0.2, 0.22, 80, 92, 'white'); },
  'piscina-toalha': (S) => { S.poly([[0.15, 0.1, 0], [0.85, 0.1, 0], [0.85, 1.9, 0], [0.15, 1.9, 0]], 'orange'); for (let b = 0.3; b < 1.9; b += 0.4) S.poly([[0.15, b, 0], [0.85, b, 0], [0.85, b + 0.15, 0], [0.15, b + 0.15, 0]], 'gold'); },
  'piscina-bola-praia': (S) => { const [x, y] = S.P(0.5, 0.5, 0); S.c.ellipse(x, y - 10, 10, 10, (px, py, nx) => (nx < -0.4 ? 'red' : nx < 0.2 ? 'white' : nx < 0.6 ? 'sky' : 'gold')); },
  'piscina-guarda-sol-listrado': (S) => umbrella(S, 0.5, 0.5, 100, ['red', 'white']),
  'piscina-bar-tropical': (S) => { S.box(0.1, 1.9, 0.3, 0.9, 0, 34, 'beige'); for (let a = 0.2; a < 1.9; a += 0.15) S.line([a, 0.9, 2], [a, 0.9, 32], 'wood'); S.box(0.05, 1.95, 0.25, 0.95, 34, 38, 'wood'); for (const a of [0.15, 1.8]) S.box(a, a + 0.06, 0.3, 0.36, 38, 86, 'wood'); S.box(0.0, 2.0, 0.1, 0.6, 86, 96, 'sand'); S.box(0.0, 2.0, 0.55, 0.62, 80, 90, 'gold'); S.cyl(0.6, 0.6, 0.06, 38, 48, 'orange'); S.cyl(1.2, 0.6, 0.06, 38, 48, 'pinkRed'); },
  'piscina-hidromassagem': (S, on) => { S.cyl(1, 1, 0.85, 0, 26, 'wood'); S.disc(1, 1, 0.72, 26, 'cyan'); S.disc(1, 1, 0.5, 26, on ? 'ice' : 'teal'); if (on) for (const [a, b] of [[0.7, 0.8], [1.2, 0.9], [0.9, 1.3], [1.3, 1.3]]) S.disc(a, b, 0.06, 26, 'white'); },
};

export default function generate(out) { return saveCategory(out, 'piscina', items, art); }
