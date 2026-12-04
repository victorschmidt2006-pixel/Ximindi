// Arte provisória da categoria QUADROS E DECORAÇÃO DE PAREDE (src/catalog/items/quadros.js).
import items from '../../../src/catalog/items/quadros.js';
import { saveCategory } from './iso.mjs';
import { frame, wallShelf } from './kit/kit.mjs';

const art = {
  'quadros-paisagem': (S) => frame(S, { y1: 56, inner: (W, s0, s1, y0, y1) => { W.rect(s0, s1, y0, y0 + 16, 'green'); W.c.polygon([W.P(s0, y0 + 16), W.P(s0 + 0.25, y1 - 10), W.P(s0 + 0.5, y0 + 16)], 'fog'); W.rect(s1 - 0.18, s1 - 0.08, y1 - 14, y1 - 6, 'gold'); } }),
  'quadros-por-do-sol': (S) => frame(S, { y1: 56, border: 'ink', bg: 'orange', inner: (W, s0, s1, y0, y1) => { W.rect(s0, s1, y1 - 14, y1, 'pinkRed'); W.rect(s0 + 0.2, s1 - 0.2, y0 + 12, y0 + 24, 'gold'); W.rect(s0, s1, y0, y0 + 14, 'navy'); } }),
  'quadros-abstrato': (S) => frame(S, { y1: 68, border: 'white', bg: 'mist', inner: (W, s0, s1, y0, y1) => { W.rect(s0 + 0.05, s0 + 0.3, y0 + 30, y1 - 4, 'red'); W.rect(s0 + 0.32, s1 - 0.05, y0 + 4, y0 + 26, 'blue'); W.rect(s0 + 0.4, s1 - 0.12, y0 + 34, y1 - 10, 'gold'); } }),
  'quadros-grande-mar': (S) => frame(S, { s0: 0.1, s1: 1.9, y1: 66, border: 'beige', bg: 'skyLight', inner: (W, s0, s1, y0, y1) => { W.rect(s0, s1, y0, y0 + 26, 'blue'); W.rect(s0, s1, y0 + 24, y0 + 27, 'white'); W.rect(s0, s0 + 0.5, y0, y0 + 8, 'sand'); W.rect(1.4, 1.5, y0 + 27, y0 + 36, 'white'); } }),
  'quadros-retrato-duda': (S) => frame(S, { y1: 62, border: 'gold', bg: 'pink', inner: (W) => { W.rect(0.35, 0.65, 4, 22, 'violet'); W.rect(0.4, 0.6, 22, 44, 'skinLight'); W.rect(0.32, 0.68, 36, 54, 'brownDark'); W.rect(0.32, 0.4, 14, 40, 'brownDark'); W.rect(0.6, 0.68, 14, 40, 'brownDark'); W.dot(0.45, 34, 'ink'); W.dot(0.55, 34, 'ink'); } }),
  'quadros-foto-casal': (S) => frame(S, { y1: 46, border: 'white', bg: 'skyLight', inner: (W) => { W.rect(0.28, 0.45, 6, 30, 'skinTan'); W.rect(0.28, 0.45, 28, 36, 'ink'); W.rect(0.55, 0.72, 6, 30, 'skinLight'); W.rect(0.53, 0.74, 24, 38, 'brownDark'); W.rect(0.47, 0.53, 30, 34, 'red'); } }),
  'quadros-disco-ouro': (S) => frame(S, { y1: 56, border: 'ink', bg: 'night', inner: (W) => { const [x, y] = W.P(0.5, 30); W.c.ellipse(x, y, 13, 13, 'gold'); W.c.ellipse(x, y, 4, 4, 'red'); W.rect(0.25, 0.75, 6, 10, 'gold'); } }),
  'quadros-placa-play': (S) => frame(S, { y1: 62, border: 'fog', bg: 'mist', inner: (W) => { W.rect(0.32, 0.68, 22, 46, 'red'); W.c.polygon([W.P(0.44, 26), W.P(0.44, 42), W.P(0.58, 34)], 'white'); W.rect(0.25, 0.75, 8, 12, 'ink'); } }),
  'quadros-relogio-gato': (S) => { const [x, y] = S.P(0.5, 44); const c = S.c; c.ellipse(x, y, 13, 13, 'ink'); c.polygon([[x - 12, y - 6], [x - 9, y - 20], [x - 3, y - 11]], 'ink'); c.polygon([[x + 12, y - 6], [x + 9, y - 20], [x + 3, y - 11]], 'ink'); c.ellipse(x, y + 1, 9, 9, 'white'); c.line(x, y + 1, x, y - 5, 'ink'); c.line(x, y + 1, x + 4, y + 1, 'red'); c.fillRect(x - 1, y + 14, 3, 18, 'ink'); c.ellipse(x - 4, y - 4, 1, 1, 'gold'); },
  'quadros-espelho-sol': (S) => { const [x, y] = S.P(0.5, 30); const c = S.c; for (let k = 0; k < 12; k++) { const ang = (k / 12) * Math.PI * 2; c.line(x, y, x + Math.cos(ang) * 26, y + Math.sin(ang) * 26, 'gold'); } c.ellipse(x, y, 15, 15, 'gold'); c.ellipse(x, y, 11, 11, 'skyLight'); c.line(x - 4, y + 4, x + 3, y - 5, 'white'); },
  'quadros-prateleira-livros': (S) => { S.ledge(0.1, 0.9, 6, 10, 'wood'); ['red', 'blue', 'gold', 'green', 'violet', 'coral', 'sky'].forEach((c, k) => S.rect(0.15 + k * 0.1, 0.23 + k * 0.1, 6, 20 + (k % 3) * 3, c)); },
  'quadros-prateleira-plantas': (S) => { wallShelf(S, { y: 8, col: 'mist', items: ['orange', 'pink', 'sky'] }); for (const s of [0.18, 0.5, 0.82]) S.rect(s - 0.06, s + 0.06, 22, 30, 'green'); },
  'quadros-tv-parede': (S, on) => { S.rect(0.1, 1.9, 4, 60, 'ink'); S.rect(0.15, 1.85, 8, 56, on ? 'sky' : 'night'); if (on) { S.rect(0.3, 0.9, 16, 40, 'skyLight'); S.rect(1.1, 1.6, 20, 30, 'gold'); S.rect(0.3, 1.7, 10, 12, 'red'); } },
  'quadros-mapa-mundi': (S) => frame(S, { s0: 0.1, s1: 1.9, y1: 60, border: 'wood', bg: 'sky', inner: (W) => { W.rect(0.3, 0.65, 26, 48, 'green'); W.rect(0.45, 0.6, 10, 28, 'green'); W.rect(0.85, 1.1, 30, 50, 'oliveLight'); W.rect(0.9, 1.15, 12, 32, 'green'); W.rect(1.25, 1.7, 30, 48, 'green'); W.rect(1.5, 1.7, 10, 18, 'leaf'); W.dot(0.55, 30, 'red'); } }),
  'quadros-calendario': (S) => { S.rect(0.25, 0.75, 4, 46, 'white'); S.rect(0.25, 0.75, 34, 46, 'red'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) S.dot(0.32 + i * 0.12, 10 + j * 6, 'smoke'); S.dot(0.56, 22, 'red'); },
  'quadros-guitarra': (S) => { const [x, y] = S.P(0.5, 0); const c = S.c; c.ellipse(x, y - 20, 13, 15, 'red'); c.ellipse(x, y - 38, 10, 10, 'red'); c.ellipse(x, y - 26, 4, 4, 'ink'); c.fillRect(x - 2, y - 84, 5, 50, 'brown'); c.fillRect(x - 4, y - 92, 9, 10, 'ink'); c.fillRect(x - 6, y - 16, 13, 3, 'mist'); },
  'quadros-chapeus': (S) => { S.rect(0.1, 0.9, 20, 26, 'wood'); for (const [s, col] of [[0.25, 'ink'], [0.5, 'red'], [0.75, 'sand']]) { S.rect(s - 0.12, s + 0.12, 8, 11, col); S.rect(s - 0.07, s + 0.07, 11, 22, col); } },
};

export default function generate(out) { return saveCategory(out, 'quadros', items, art); }
