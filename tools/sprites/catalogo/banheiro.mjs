// Arte provisória da categoria BANHEIRO (src/catalog/items/banheiro.js).
import items from '../../../src/catalog/items/banheiro.js';
import { saveCategory } from './iso.mjs';
import { dark, cabinet, rug, frame } from './kit/kit.mjs';

function tub(S, col, feet) {
  const z0 = feet ? 8 : 0;
  if (feet) for (const [a, b] of [[0.2, 0.25], [1.75, 0.25], [0.2, 0.7], [1.75, 0.7]]) S.box(a, a + 0.06, b, b + 0.06, 0, z0, 'gold');
  S.box(0.08, 1.92, 0.1, 0.9, z0, z0 + 24, col);
  S.poly([[0.2, 0.22, z0 + 24], [1.8, 0.22, z0 + 24], [1.8, 0.78, z0 + 24], [0.2, 0.78, z0 + 24]], 'sky');
  S.poly([[0.25, 0.25, z0 + 24], [1.0, 0.25, z0 + 24], [1.0, 0.4, z0 + 24], [0.25, 0.4, z0 + 24]], 'skyLight');
  S.box(0.12, 0.18, 0.45, 0.55, z0 + 24, z0 + 30, 'fog');
}

const art = {
  'banheiro-vaso': (S) => { S.box(0.3, 0.7, 0.1, 0.3, 14, 40, 'white'); S.box(0.38, 0.62, 0.3, 0.6, 0, 14, 'mist'); S.cyl(0.5, 0.58, 0.2, 10, 18, 'white'); S.disc(0.5, 0.58, 0.13, 18, 'sky'); S.box(0.55, 0.6, 0.15, 0.2, 40, 42, 'fog'); },
  'banheiro-pia': (S) => { cabinet(S, { a0: 0.12, a1: 0.88, b0: 0.2, b1: 0.85, z1: 32, col: 'wood', doors: 2, top: 'mist' }); S.disc(0.5, 0.52, 0.2, 35, 'white'); S.disc(0.5, 0.55, 0.13, 35, 'skyLight'); S.box(0.47, 0.53, 0.2, 0.3, 35, 42, 'fog'); },
  'banheiro-pia-coluna': (S) => { S.box(0.42, 0.58, 0.42, 0.58, 0, 26, 'white'); S.cyl(0.5, 0.5, 0.28, 26, 32, 'white'); S.disc(0.5, 0.52, 0.2, 32, 'skyLight'); S.box(0.47, 0.53, 0.22, 0.3, 32, 38, 'fog'); },
  'banheiro-banheira': (S) => tub(S, 'white'),
  'banheiro-banheira-pes': (S) => tub(S, 'pink', true),
  'banheiro-chuveiro': (S, on) => {
    S.box(0.05, 0.95, 0.05, 0.95, 0, 4, 'mist');
    S.box(0.05, 0.1, 0.05, 0.95, 4, 136, 'skyLight'); S.box(0.05, 0.95, 0.05, 0.1, 4, 136, 'skyLight');
    S.box(0.45, 0.5, 0.1, 0.15, 90, 120, 'fog'); S.box(0.45, 0.5, 0.15, 0.4, 116, 120, 'fog'); S.disc(0.48, 0.42, 0.08, 114, 'smoke');
    if (on) for (let k = 0; k < 7; k++) S.line([0.4 + k * 0.03, 0.38 + (k % 3) * 0.03, 110], [0.38 + k * 0.035, 0.45 + (k % 3) * 0.04, 8], 'skyLight');
    S.box(0.9, 0.95, 0.05, 0.95, 4, 136, 'ice');
  },
  'banheiro-cesto-roupa': (S) => { S.cyl(0.5, 0.5, 0.22, 0, 24, 'beige'); for (let z = 4; z < 24; z += 6) S.line([0.3, 0.72, z], [0.7, 0.72, z], 'wood'); S.disc(0.5, 0.5, 0.15, 24, 'sky'); S.disc(0.45, 0.48, 0.08, 26, 'red'); },
  'banheiro-balanca': (S) => { S.box(0.25, 0.75, 0.25, 0.75, 0, 3, 'mist'); S.box(0.4, 0.6, 0.3, 0.38, 3, 4, 'ink'); },
  'banheiro-tapete': (S) => rug(S, { shape: 'round', col: 'sky', alt: 'skyLight', pattern: 'circulos' }),
  'banheiro-armario': (S) => { cabinet(S, { a0: 0.15, a1: 0.85, b0: 0.25, b1: 0.75, z1: 86, col: 'mist', doors: 1, drawers: 0 }); S.box(0.2, 0.8, 0.7, 0.75, 60, 64, 'fog'); S.box(0.22, 0.4, 0.72, 0.76, 64, 76, 'coral'); S.box(0.45, 0.63, 0.72, 0.76, 64, 76, 'skyLight'); },
  'banheiro-espelho': (S) => { S.rect(0.18, 0.82, 0, 52, 'gold'); S.rect(0.24, 0.76, 5, 47, 'skyLight'); S.line([0.35, 15], [0.5, 40], 'white'); },
  'banheiro-espelho-armario': (S) => { S.rect(0.12, 0.88, 0, 56, 'mist'); S.ledge(0.12, 0.88, 0, 8, 'fog'); S.rect(0.18, 0.82, 4, 52, 'skyLight'); S.line([0.3, 15], [0.45, 42], 'white'); },
  'banheiro-toalheiro': (S) => { S.rect(0.15, 0.85, 34, 38, 'fog'); S.rect(0.25, 0.75, 4, 36, 'teal'); S.rect(0.25, 0.75, 8, 12, 'ice'); },
  'banheiro-porta-papel': (S) => { S.rect(0.4, 0.6, 6, 14, 'fog'); S.rect(0.42, 0.58, 2, 12, 'white'); },
};

export default function generate(out) { return saveCategory(out, 'banheiro', items, art); }
