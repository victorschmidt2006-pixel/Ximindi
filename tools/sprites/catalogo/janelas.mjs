// Arte provisória da categoria CORTINAS E JANELAS (src/catalog/items/janelas.js).
// Cortinas com 2 estados: 0 = fechada, 1 = aberta. Persiana: 0 = fechada, 1 = aberta.
import items from '../../../src/catalog/items/janelas.js';
import { saveCategory } from './iso.mjs';
import { windowPane, curtain } from './kit/kit.mjs';

const pair = (a, b) => (S, open) => curtain(S, { tall: 150, cols: [a, b], open });

const art = {
  'janelas-dia': (S) => windowPane(S, { view: 'dia' }),
  'janelas-noite': (S) => windowPane(S, { view: 'noite', frame: 'beige' }),
  'janelas-mar': (S) => windowPane(S, { view: 'mar', frame: 'white' }),
  'janelas-cidade': (S) => windowPane(S, { view: 'cidade', frame: 'smoke', bars: 'vertical' }),
  'janelas-grande': (S) => windowPane(S, { s0: 0.1, s1: 1.9, y1: 104, view: 'jardim', frame: 'white', bars: 'cruz' }),
  'janelas-redonda': (S) => { const [x, y] = S.P(0.5, 34); S.c.ellipse(x, y, 24, 28, 'gold'); S.c.ellipse(x, y, 19, 23, 'skyLight'); S.c.fillRect(x - 19, y - 1, 38, 3, 'gold'); S.c.fillRect(x - 1, y - 23, 3, 46, 'gold'); },
  'janelas-vitral': (S) => { windowPane(S, { view: 'vitral', frame: 'smoke', y1: 100, bars: 'cruz' }); const [x, y] = S.P(0.5, 100); S.c.ellipse(x, y, 20, 8, 'smoke'); },
  'janelas-cortina-vermelha': pair('redDark', 'red'),
  'janelas-cortina-azul': pair('blue', 'sky'),
  'janelas-cortina-verde': pair('greenDark', 'green'),
  'janelas-cortina-rosa': pair('pink', 'pinkRed'),
  'janelas-cortina-dupla': (S, open) => curtain(S, { w: 2, tall: 160, cols: ['purple', 'violet'], open, folds: 5 }),
  'janelas-persiana': (S, open) => { windowPane(S, { view: 'dia', frame: 'mist', y1: 92 }); const n = open ? 3 : 14; for (let k = 0; k < n; k++) S.rect(0.14, 0.86, 86 - k * 6, 90 - k * 6, k % 2 ? 'mist' : 'fog'); S.rect(0.12, 0.88, 90, 96, 'fog'); },
  'janelas-cortina-contas': (S) => { S.rect(0, 1, 120, 124, 'brown'); const cols = ['red', 'gold', 'sky', 'pink', 'leaf']; for (let k = 0; k < 12; k++) for (let j = 0; j < 20; j++) S.dot(0.04 + k * 0.08, 118 - j * 6, cols[(k + j) % cols.length]); },
  'janelas-janela-cortina': (S) => { windowPane(S, { view: 'dia', frame: 'white' }); S.rect(0.08, 0.92, 84, 96, 'red'); for (let k = 0; k < 8; k++) S.dot(0.12 + k * 0.1, 86, 'white'); },
};

export default function generate(out) { return saveCategory(out, 'janelas', items, art); }
