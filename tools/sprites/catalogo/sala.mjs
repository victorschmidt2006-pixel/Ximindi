// Arte provisória da categoria SALA. Um desenho por id de src/catalog/items/sala.js.
// S.box(a0, a1, b0, b1, z0, z1, cor): a = comprimento (0..w), b = profundidade (0..h), z = altura px.
// "Frente" do móvel = lado b = h (onde a pessoa senta/olha).
import items from '../../../src/catalog/items/sala.js';
import { saveCategory, dark } from './iso.mjs';

function sofa(S, col, w) {
  S.box(0.05, w - 0.05, 0.1, 0.95, 0, 10, dark(col, 2)); // base
  S.box(0.05, w - 0.05, 0.1, 0.95, 10, 22, col); // assento
  S.box(0.05, w - 0.05, 0.05, 0.35, 10, 52, col); // encosto
  S.box(0.0, 0.18, 0.05, 0.95, 10, 34, dark(col)); // braço esq.
  S.box(w - 0.18, w, 0.05, 0.95, 10, 34, dark(col)); // braço dir.
  for (let a = 1; a < w; a++) S.line([a, 0.4, 22], [a, 0.95, 22], dark(col));
}

const art = {
  'sala-sofa-vermelho': (S) => sofa(S, 'red', 2),
  'sala-poltrona-verde': (S) => sofa(S, 'green', 1),
  'sala-mesa-centro': (S) => {
    for (const [a, b] of [[0.2, 0.25], [1.75, 0.25], [0.2, 0.8], [1.75, 0.8]]) S.box(a, a + 0.06, b, b + 0.06, 0, 14, 'brownDark');
    S.box(0.1, 1.9, 0.15, 0.9, 14, 18, 'wood');
    S.box(0.4, 0.7, 0.35, 0.6, 18, 20, 'sand'); // livrinho
    S.cyl(1.4, 0.5, 0.06, 18, 26, 'red'); // caneca
  },
  'sala-tapete-listrado': (S) => {
    S.poly([[0.1, 0.1, 0], [1.9, 0.1, 0], [1.9, 1.9, 0], [0.1, 1.9, 0]], 'beige');
    for (let i = 0; i < 4; i++) S.poly([[0.1, 0.3 + i * 0.4, 0], [1.9, 0.3 + i * 0.4, 0], [1.9, 0.45 + i * 0.4, 0], [0.1, 0.45 + i * 0.4, 0]], i % 2 ? 'teal' : 'red');
  },
  'sala-estante-livros': (S) => {
    S.box(0.1, 0.9, 0.1, 0.5, 0, 118, 'brown');
    const cols = ['red', 'blue', 'gold', 'green', 'violet', 'coral', 'sky'];
    for (let r = 0; r < 4; r++) {
      S.box(0.12, 0.88, 0.45, 0.5, 8 + r * 28, 10 + r * 28, 'brownDark');
      for (let k = 0; k < 6; k++) S.box(0.16 + k * 0.12, 0.25 + k * 0.12, 0.5, 0.52, 10 + r * 28, 30 + r * 28 - (k % 3) * 3, cols[(r * 3 + k) % cols.length]);
    }
  },
  'sala-abajur-chao': (S, on) => {
    S.cyl(0.5, 0.5, 0.18, 0, 4, 'smoke');
    S.box(0.48, 0.52, 0.48, 0.52, 4, 84, 'dusk');
    S.cyl(0.5, 0.5, 0.22, 80, 106, on ? 'gold' : 'beige');
  },
  'sala-quadro-gato': (S) => {
    S.rect(0.12, 0.88, 0, 64, 'brownDark');
    S.rect(0.18, 0.82, 6, 58, 'skyLight');
    S.rect(0.3, 0.7, 10, 34, 'ink'); // corpo do gato
    S.rect(0.42, 0.62, 30, 46, 'ink'); // cabeça
    S.rect(0.43, 0.47, 46, 52, 'ink'); S.rect(0.57, 0.61, 46, 52, 'ink'); // orelhas
    S.rect(0.4, 0.64, 40, 43, 'red'); // fone
  },
  'sala-cortina-vinho': (S) => {
    S.rect(0.0, 1.0, 138, 142, 'gold'); // varão
    for (let k = 0; k < 6; k++) S.rect(k / 6, (k + 1) / 6, 0, 138, k % 2 ? 'redDark' : 'crimson');
    S.rect(0.0, 0.16, 50, 56, 'gold'); S.rect(0.84, 1.0, 50, 56, 'gold'); // prendedores
  },
};

export default function generate(out) { return saveCategory(out, 'sala', items, art); }
