// Arte provisória do tema RÚSTICO (src/catalog/items/rustico.js).
import items from '../../../src/catalog/items/rustico.js';
import { saveCategory } from './iso.mjs';
import { dark, cabinet, chair, table, rug, flame, frame } from './kit/kit.mjs';

function log(S, a0, a1, b, z, r = 0.12) { S.box(a0, a1, b - r, b + r, z, z + r * 80, 'brown'); const [x, y] = S.P(a1, b, z + r * 40); S.c.ellipse(x + 3, y, r * 40, r * 45, 'sand'); S.c.ellipse(x + 3, y, r * 18, r * 20, 'amber'); }

const art = {
  'rustico-balcao-madeira': (S) => { cabinet(S, { a0: 0.05, a1: 1.95, b0: 0.15, b1: 0.85, z1: 34, col: 'brown', doors: 3, handle: 'ink', top: 'wood' }); for (let a = 0.3; a < 1.9; a += 0.3) S.line([a, 0.85, 2], [a, 0.85, 32], 'brownDark'); },
  'rustico-pia-pedra': (S) => { S.box(0.1, 0.9, 0.15, 0.85, 0, 34, 'fog', { front: 'dusk', side: 'smoke' }); for (const [a, z] of [[0.3, 10], [0.6, 22], [0.2, 26], [0.75, 8]]) S.dot(a, 0.85, z, 'smoke'); S.disc(0.5, 0.5, 0.25, 34, 'dusk'); S.disc(0.5, 0.52, 0.18, 34, 'smoke'); S.box(0.47, 0.53, 0.15, 0.22, 34, 42, 'gold'); },
  'rustico-fogao-lenha': (S, on) => { S.box(0.05, 1.95, 0.15, 0.85, 0, 32, 'mist'); S.box(0.05, 1.95, 0.15, 0.85, 32, 36, 'ink'); S.poly([[0.3, 0.85, 6], [0.9, 0.85, 6], [0.9, 0.85, 22], [0.3, 0.85, 22]], on ? 'orange' : 'ink'); if (on) flame(S, 0.6, 0.85, 8, 0.8); S.disc(1.3, 0.5, 0.15, 36, 'smoke'); S.disc(1.65, 0.5, 0.12, 36, 'smoke'); S.box(0.15, 0.35, 0.2, 0.4, 36, 86, 'ink'); },
  'rustico-mesa-tronco': (S) => { log(S, 0.3, 0.6, 0.5, 0, 0.12); log(S, 1.4, 1.7, 0.5, 0, 0.12); S.box(0.05, 1.95, 0.1, 0.9, 20, 26, 'wood'); for (let a = 0.4; a < 1.9; a += 0.4) S.line([a, 0.1, 26], [a, 0.9, 26], 'brown'); },
  'rustico-banco-tronco': (S) => { log(S, 0.1, 1.9, 0.5, 0, 0.2); },
  'rustico-cadeira-palha': (S) => { chair(S, 'wood', { cushion: 'sand', back: 50 }); for (let z = 24; z < 50; z += 5) S.line([0.22, 0.25, z], [0.78, 0.25, z], 'sand'); },
  'rustico-cadeira-balanco': (S) => { const r = (b) => 6 - Math.sin(b * Math.PI) * 6; for (const a of [0.2, 0.75]) for (let b = 0.05; b < 0.95; b += 0.05) S.box(a, a + 0.05, b, b + 0.05, r(b), r(b) + 3, 'brownDark'); chair(S, 'brown', { seat: 22, back: 56, cushion: 'red' }); },
  'rustico-barril': (S) => { S.cyl(0.5, 0.5, 0.3, 0, 36, 'wood'); for (const z of [6, 30]) S.cyl(0.5, 0.5, 0.31, z, z + 3, 'smoke'); S.disc(0.5, 0.5, 0.26, 36, 'brown'); },
  'rustico-lenha': (S) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) log(S, 0.15, 0.8, 0.3 + k * 0.22 + r * 0.11, r * 9, 0.1); },
  'rustico-cesto-palha': (S) => { S.cyl(0.5, 0.5, 0.25, 0, 18, 'sand'); for (let z = 3; z < 18; z += 4) S.line([0.28, 0.72, z], [0.72, 0.72, z], 'amber'); S.disc(0.5, 0.5, 0.2, 18, 'brownDark'); S.disc(0.45, 0.45, 0.06, 20, 'red'); S.disc(0.55, 0.52, 0.06, 20, 'leaf'); },
  'rustico-armario-louca': (S) => { cabinet(S, { a0: 0.1, a1: 0.9, b0: 0.2, b1: 0.8, z1: 50, col: 'brown', doors: 2, top: 'wood' }); S.box(0.12, 0.88, 0.2, 0.5, 53, 116, 'brown'); S.poly([[0.16, 0.5, 58], [0.84, 0.5, 58], [0.84, 0.5, 110], [0.16, 0.5, 110]], 'skyLight'); for (const z of [62, 84]) for (let k = 0; k < 4; k++) S.dot(0.25 + k * 0.17, 0.5, z + 6, k % 2 ? 'sky' : 'white'); },
  'rustico-tapete-trancado': (S) => { rug(S, { shape: 'round', col: 'sand', alt: 'brown', pattern: 'circulos' }); },
  'rustico-ferradura': (S) => { const [x, y] = S.P(0.5, 14); S.c.ellipse(x, y, 10, 10, 'fog'); S.c.ellipse(x, y, 6, 6, null); for (let yy = y - 6; yy <= y + 10; yy++) for (let xx = x - 6; xx <= x + 6; xx++) if ((xx - x) ** 2 + (yy - y) ** 2 < 36 || (yy > y && Math.abs(xx - x) < 6)) S.c.clear(xx, yy); },
  'rustico-panelas-penduradas': (S) => { S.rect(0.05, 0.95, 42, 46, 'ink'); for (const [s, c, r] of [[0.25, 'orange', 8], [0.55, 'smoke', 10], [0.82, 'rust', 6]]) { S.line([s, 42], [s, 30], 'ink'); const [x, y] = S.P(s, 22); S.c.ellipse(x, y, r, r, c); } },
};

export default function generate(out) { return saveCategory(out, 'rustico', items, art); }
