// Arte provisória da categoria COZINHA (src/catalog/items/cozinha.js).
import items from '../../../src/catalog/items/cozinha.js';
import { saveCategory } from './iso.mjs';
import { dark, cabinet, chair, table, roundTable, stool, frame } from './kit/kit.mjs';

const counter = (S, w, col = 'mist', top = 'smoke') => cabinet(S, { a0: 0.05, a1: w - 0.05, b0: 0.12, b1: 0.9, z1: 34, col, doors: Math.round(w * 2), top });

const art = {
  'cozinha-geladeira': (S) => { cabinet(S, { a0: 0.12, a1: 0.88, b0: 0.15, b1: 0.85, z1: 120, col: 'mist' }); S.line([0.14, 0.85, 80], [0.86, 0.85, 80], 'fog'); S.line([0.75, 0.85, 86], [0.75, 0.85, 110], 'smoke'); S.line([0.75, 0.85, 50], [0.75, 0.85, 74], 'smoke'); S.box(0.3, 0.4, 0.85, 0.86, 96, 104, 'red'); },
  'cozinha-geladeira-retro': (S) => { S.box(0.15, 0.85, 0.15, 0.85, 0, 6, 'ink'); S.box(0.15, 0.85, 0.15, 0.85, 6, 110, 'red'); S.cyl(0.5, 0.5, 0.35, 106, 114, 'red'); S.line([0.17, 0.85, 76], [0.83, 0.85, 76], 'redDark'); S.box(0.7, 0.74, 0.85, 0.88, 50, 70, 'mist'); S.box(0.7, 0.74, 0.85, 0.88, 82, 98, 'mist'); },
  'cozinha-fogao': (S, on) => {
    cabinet(S, { a0: 0.1, a1: 0.9, b0: 0.12, b1: 0.9, z1: 34, col: 'mist', top: 'ink' });
    S.poly([[0.2, 0.9, 6], [0.8, 0.9, 6], [0.8, 0.9, 24], [0.2, 0.9, 24]], 'smoke');
    S.box(0.1, 0.9, 0.1, 0.18, 34, 44, 'fog');
    for (const [a, b] of [[0.3, 0.35], [0.7, 0.35], [0.3, 0.7], [0.7, 0.7]]) { S.disc(a, b, 0.11, 37, 'smoke'); if (on) S.disc(a, b, 0.07, 37, (a + b) > 1 ? 'orange' : 'sky'); }
  },
  'cozinha-pia': (S) => { counter(S, 1); S.disc(0.5, 0.5, 0.25, 37, 'fog'); S.disc(0.5, 0.52, 0.18, 37, 'dusk'); S.box(0.47, 0.53, 0.15, 0.22, 37, 52, 'fog'); S.box(0.47, 0.53, 0.15, 0.4, 50, 54, 'fog'); },
  'cozinha-balcao': (S) => { counter(S, 1, 'beige', 'mist'); S.cyl(0.35, 0.45, 0.08, 37, 50, 'red'); },
  'cozinha-balcao-longo': (S) => { counter(S, 2, 'beige', 'mist'); S.box(1.2, 1.6, 0.3, 0.6, 37, 39, 'wood'); S.cyl(0.4, 0.5, 0.06, 37, 46, 'sky'); },
  'cozinha-ilha': (S) => { cabinet(S, { a0: 0.05, a1: 1.95, b0: 0.1, b1: 0.9, z1: 34, col: 'navy', drawers: 2, top: 'mist' }); S.cyl(1.5, 0.5, 0.15, 37, 42, 'gold'); S.disc(1.45, 0.45, 0.04, 42, 'red'); S.disc(1.55, 0.52, 0.04, 42, 'leaf'); },
  'cozinha-armario-alto': (S) => cabinet(S, { a0: 0.1, a1: 0.9, b0: 0.15, b1: 0.85, z1: 120, col: 'beige', doors: 2, top: 'wood' }),
  'cozinha-lava-loucas': (S) => { cabinet(S, { a0: 0.1, a1: 0.9, b0: 0.12, b1: 0.9, z1: 34, col: 'fog', top: 'smoke' }); S.box(0.15, 0.85, 0.9, 0.91, 26, 30, 'smoke'); S.dot(0.75, 0.91, 28, 'cyan'); },
  'cozinha-mesa-jantar': (S) => { table(S, { z: 26, top: 'wood', b0: 0.15, b1: 0.85 }); S.disc(0.6, 0.5, 0.12, 26, 'white'); S.disc(1.4, 0.5, 0.12, 26, 'white'); S.cyl(1.0, 0.5, 0.05, 26, 36, 'leaf'); },
  'cozinha-mesa-jantar-grande': (S) => { table(S, { z: 26, top: 'brown' }); S.box(0.4, 1.6, 0.4, 1.6, 26, 27, 'mist'); for (const [a, b] of [[0.6, 0.6], [1.4, 0.6], [0.6, 1.4], [1.4, 1.4]]) S.disc(a, b, 0.12, 27, 'white'); S.cyl(1, 1, 0.1, 27, 34, 'gold'); },
  'cozinha-mesa-redonda': (S) => { roundTable(S, { z: 26, top: 'mist', leg: 'smoke' }); S.cyl(0.5, 0.5, 0.06, 26, 34, 'pinkRed'); },
  'cozinha-cadeira-madeira': (S) => chair(S, 'wood', { back: 48 }),
  'cozinha-cadeira-branca': (S) => chair(S, 'mist', { leg: 'smoke', cushion: 'red' }),
  'cozinha-banqueta-alta': (S) => { stool(S, 'red', { z: 30, r: 0.2 }); },
  'cozinha-micro-ondas': (S, on) => { S.box(0.15, 0.85, 0.25, 0.8, 0, 18, 'smoke'); S.poly([[0.2, 0.8, 3], [0.6, 0.8, 3], [0.6, 0.8, 15], [0.2, 0.8, 15]], on ? 'sand' : 'ink'); S.box(0.65, 0.8, 0.8, 0.81, 4, 14, 'dusk'); },
  'cozinha-lixeira': (S) => { S.cyl(0.5, 0.5, 0.2, 0, 22, 'fog'); S.cyl(0.5, 0.5, 0.21, 22, 25, 'green'); },
  'cozinha-armario-parede': (S) => { S.rect(0.06, 0.94, 0, 48, 'beige'); S.ledge(0.06, 0.94, 48, 8, 'wood'); S.line([0.5, 2], [0.5, 46], 'wood'); S.rect(0.43, 0.46, 18, 26, 'gold'); S.rect(0.54, 0.57, 18, 26, 'gold'); },
  'cozinha-coifa': (S) => { S.rect(0.38, 0.62, 30, 60, 'fog'); S.rect(0.1, 0.9, 0, 30, 'mist'); S.ledge(0.1, 0.9, 0, 12, 'fog'); S.rect(0.15, 0.85, 4, 8, 'smoke'); },
  'cozinha-prateleira-temperos': (S) => { S.ledge(0.1, 0.9, 4, 8, 'wood'); ['red', 'gold', 'green', 'coral', 'sand'].forEach((c, k) => { const s = 0.17 + k * 0.15; S.rect(s, s + 0.08, 4, 18, 'mist'); S.rect(s, s + 0.08, 4, 12, c); S.rect(s, s + 0.08, 18, 22, 'brownDark'); }); },
  'cozinha-relogio': (S) => { frame(S, { s0: 0.25, s1: 0.75, y0: 2, y1: 36, border: 'red', bg: 'white', inner: (W, s0, s1, y0, y1) => { W.line([0.5, 19], [0.5, 30], 'ink'); W.line([0.5, 19], [0.62, 19], 'ink'); } }); },
};

export default function generate(out) { return saveCategory(out, 'cozinha', items, art); }
