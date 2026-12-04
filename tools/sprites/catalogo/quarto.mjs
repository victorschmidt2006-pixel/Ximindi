// Arte provisória da categoria QUARTO (src/catalog/items/quarto.js).
import items from '../../../src/catalog/items/quarto.js';
import { saveCategory } from './iso.mjs';
import { dark, bed, cabinet, chair, table, tableLamp, legs } from './kit/kit.mjs';

function wardrobe(S, col, mirror) {
  cabinet(S, { a0: 0.06, a1: 1.94, b0: 0.2, b1: 0.9, z1: 126, col, doors: 2, top: dark(col) });
  S.box(0.06, 1.94, 0.9, 0.92, 0, 10, dark(col, 2));
  if (mirror) S.poly([[0.2, 0.9, 30], [0.8, 0.9, 30], [0.8, 0.9, 110], [0.2, 0.9, 110]], 'skyLight').line([0.3, 0.9, 50], [0.5, 0.9, 90], 'white');
}

const art = {
  'quarto-cama-solteiro-azul': (S) => bed(S, { frame: 'wood', blanket: 'blue', stripes: 'sky' }),
  'quarto-cama-solteiro-rosa': (S) => bed(S, { frame: 'mist', blanket: 'pink', stripes: 'pinkRed' }),
  'quarto-cama-casal-vermelha': (S) => bed(S, { frame: 'brown', blanket: 'red', head: 60 }),
  'quarto-cama-casal-verde': (S) => bed(S, { frame: 'beige', blanket: 'green', stripes: 'leaf', head: 60 }),
  'quarto-cama-dossel': (S) => {
    for (const [a, b] of [[0.02, 0.02], [1.9, 0.02], [0.02, 1.9], [1.9, 1.9]]) S.box(a, a + 0.08, b, b + 0.08, 0, 136, 'brownDark');
    bed(S, { frame: 'brown', blanket: 'violet', head: 58, pillow: 'pink' });
    S.box(0.02, 1.98, 0.02, 1.98, 128, 136, 'crimson');
    S.box(0.02, 0.2, 0.02, 1.98, 70, 128, 'pinkRed');
  },
  'quarto-beliche': (S) => {
    for (const [a, b] of [[0.04, 0.04], [0.88, 0.04], [0.04, 1.88], [0.88, 1.88]]) S.box(a, a + 0.08, b, b + 0.08, 0, 106, 'wood');
    bed(S, { frame: 'wood', blanket: 'sky', head: 30 });
    S.box(0.05, 0.95, 0.05, 1.95, 66, 72, 'wood');
    S.box(0.08, 0.92, 0.15, 1.9, 72, 78, 'mist');
    S.box(0.08, 0.92, 0.9, 1.9, 74, 80, 'orange');
    S.box(0.15, 0.85, 0.2, 0.42, 78, 84, 'white');
    for (let z = 20; z < 70; z += 12) S.box(0.9, 0.96, 1.5, 1.9, z, z + 3, 'brown');
  },
  'quarto-futon': (S) => { S.box(0.05, 1.95, 0.05, 1.95, 0, 6, 'brownDark'); S.box(0.1, 1.9, 0.1, 1.9, 6, 12, 'beige'); S.box(0.1, 1.9, 0.8, 1.9, 10, 14, 'indigo'); S.box(0.2, 0.9, 0.15, 0.6, 12, 18, 'white'); S.box(1.1, 1.8, 0.15, 0.6, 12, 18, 'white'); },
  'quarto-criado-mudo': (S) => cabinet(S, { a0: 0.2, a1: 0.8, b0: 0.25, b1: 0.8, z1: 32, col: 'wood', drawers: 2, top: 'brown' }),
  'quarto-criado-mudo-abajur': (S, on) => { const z = cabinet(S, { a0: 0.2, a1: 0.8, b0: 0.25, b1: 0.8, z1: 32, col: 'wood', drawers: 2, top: 'brown' }); tableLamp(S, { a: 0.5, b: 0.5, z0: z, on }); },
  'quarto-guarda-roupa': (S) => wardrobe(S, 'brown'),
  'quarto-guarda-roupa-branco': (S) => wardrobe(S, 'mist', true),
  'quarto-comoda': (S) => cabinet(S, { a0: 0.1, a1: 1.9, b0: 0.25, b1: 0.85, z1: 44, col: 'beige', drawers: 3, top: 'wood' }),
  'quarto-penteadeira': (S) => {
    table(S, { a0: 0.1, a1: 0.9, b0: 0.3, b1: 0.85, z: 30, top: 'mist' });
    S.box(0.25, 0.75, 0.3, 0.36, 30, 88, 'pink');
    S.poly([[0.3, 0.36, 36], [0.7, 0.36, 36], [0.7, 0.36, 84], [0.3, 0.36, 84]], 'skyLight');
    S.cyl(0.25, 0.65, 0.04, 30, 36, 'pinkRed'); S.cyl(0.4, 0.7, 0.03, 30, 34, 'gold');
  },
  'quarto-bau': (S) => { S.box(0.12, 0.88, 0.2, 0.8, 0, 22, 'brown'); S.box(0.1, 0.9, 0.18, 0.82, 22, 26, 'brownDark'); S.box(0.47, 0.53, 0.8, 0.82, 12, 20, 'gold'); },
  'quarto-cabideiro': (S) => { S.cyl(0.5, 0.5, 0.18, 0, 3, 'brownDark'); S.box(0.47, 0.53, 0.47, 0.53, 3, 100, 'brown'); S.box(0.3, 0.42, 0.45, 0.6, 50, 92, 'red'); S.box(0.56, 0.7, 0.45, 0.55, 60, 96, 'navy'); S.cyl(0.62, 0.5, 0.1, 94, 102, 'gold'); },
  'quarto-espelho-chao': (S) => { S.box(0.2, 0.8, 0.4, 0.5, 0, 108, 'gold'); S.poly([[0.26, 0.5, 6], [0.74, 0.5, 6], [0.74, 0.5, 102], [0.26, 0.5, 102]], 'skyLight'); S.line([0.35, 0.5, 30], [0.6, 0.5, 80], 'white'); S.box(0.3, 0.4, 0.5, 0.75, 0, 3, 'gold'); },
  'quarto-pufe-rosa': (S) => { S.cyl(0.5, 0.5, 0.3, 0, 16, 'pink'); S.disc(0.5, 0.5, 0.12, 16, 'pinkRed'); },
  'quarto-pufe-roxo': (S) => { S.cyl(0.5, 0.5, 0.3, 0, 16, 'violet'); S.disc(0.5, 0.5, 0.12, 16, 'lilac'); },
  'quarto-sapateira': (S) => {
    S.box(0.15, 0.85, 0.3, 0.8, 0, 40, 'wood');
    for (let r = 0; r < 3; r++) { const z = 4 + r * 12; S.box(0.2, 0.8, 0.78, 0.8, z, z + 9, 'brownDark'); S.box(0.25, 0.42, 0.79, 0.8, z, z + 5, ['red', 'sky', 'gold'][r]); S.box(0.55, 0.72, 0.79, 0.8, z, z + 5, ['ink', 'pink', 'green'][r]); }
  },
  'quarto-escrivaninha': (S) => { table(S, { a0: 0.1, a1: 1.9, b0: 0.2, b1: 0.85, z: 28, top: 'beige' }); cabinet(S, { a0: 1.4, a1: 1.85, b0: 0.25, b1: 0.8, z1: 24, col: 'wood', drawers: 2 }); S.box(0.3, 0.6, 0.3, 0.55, 28, 31, 'sky'); S.cyl(0.9, 0.4, 0.05, 28, 36, 'red'); },
  'quarto-cadeira-estudo': (S) => chair(S, 'sky', { leg: 'smoke', back: 48 }),
  'quarto-ursao': (S) => {
    const c = S.c; const [x, y] = S.P(0.5, 0.5, 0);
    c.ellipse(x, y - 14, 13, 13, 'brown'); c.ellipse(x, y - 34, 10, 9, 'brown');
    c.ellipse(x - 8, y - 42, 4, 4, 'brown'); c.ellipse(x + 8, y - 42, 4, 4, 'brown');
    c.ellipse(x, y - 31, 4, 3, 'sand'); c.set(x - 4, y - 36, 'ink'); c.set(x + 4, y - 36, 'ink'); c.set(x, y - 32, 'ink');
    c.ellipse(x - 12, y - 4, 5, 4, 'brown'); c.ellipse(x + 12, y - 4, 5, 4, 'brown'); c.ellipse(x, y - 14, 6, 7, 'sand');
    c.fillRect(x - 6, y - 26, 12, 2, 'red');
  },
};

export default function generate(out) { return saveCategory(out, 'quarto', items, art); }
