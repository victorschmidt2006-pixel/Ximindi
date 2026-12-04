// Arte provisória da categoria PETS (src/catalog/items/pets.js).
import items from '../../../src/catalog/items/pets.js';
import { saveCategory } from './iso.mjs';
import { dark } from './kit/kit.mjs';

const bowl = (S, inside) => { S.cyl(0.5, 0.5, 0.18, 0, 6, 'red'); S.disc(0.5, 0.5, 0.13, 6, inside); };

const art = {
  'pets-caminha-gato': (S) => { S.cyl(0.5, 0.5, 0.36, 0, 12, 'red'); S.disc(0.5, 0.5, 0.27, 12, 'ink'); S.disc(0.5, 0.5, 0.22, 10, 'coral'); const [x, y] = S.P(0.45, 0.25, 12); S.c.ellipse(x, y - 4, 6, 4, 'ink'); S.c.polygon([[x - 5, y - 5], [x - 3, y - 11], [x, y - 6]], 'ink'); S.c.polygon([[x + 5, y - 5], [x + 3, y - 11], [x, y - 6]], 'ink'); },
  'pets-caminha-redonda': (S) => { S.cyl(0.5, 0.5, 0.36, 0, 12, 'beige'); S.disc(0.5, 0.5, 0.26, 12, 'mist'); S.disc(0.5, 0.5, 0.2, 10, 'white'); },
  'pets-arranhador': (S) => { S.box(0.1, 0.9, 0.1, 0.9, 0, 6, 'beige'); S.cyl(0.35, 0.5, 0.1, 6, 60, 'sand'); for (let z = 10; z < 60; z += 5) S.line([0.27, 0.6, z], [0.43, 0.6, z], 'amber'); S.box(0.15, 0.6, 0.25, 0.75, 60, 66, 'beige'); S.cyl(0.65, 0.4, 0.1, 6, 100, 'sand'); S.box(0.45, 0.88, 0.2, 0.62, 100, 104, 'beige'); S.line([0.3, 0.75, 60], [0.3, 0.75, 50], 'red'); S.dot(0.3, 0.75, 49, 'red'); },
  'pets-casinha-cachorro': (S) => { S.box(0.15, 0.85, 0.15, 0.85, 0, 40, 'wood'); const L = S.P(0.15, 0.85, 40); const R = S.P(0.85, 0.85, 40); const T = S.P(0.5, 0.85, 60); const Rb = S.P(0.85, 0.15, 40); const Tb = S.P(0.5, 0.15, 60); S.c.polygon([R, Rb, Tb, T], 'red'); S.c.polygon([L, R, T], 'beige'); S.poly([[0.38, 0.85, 0], [0.62, 0.85, 0], [0.62, 0.85, 26], [0.38, 0.85, 26]], 'ink'); },
  'pets-tigela-racao': (S) => { bowl(S, 'brown'); for (const [a, b] of [[0.45, 0.45], [0.55, 0.5], [0.48, 0.56]]) S.dot(a, b, 7, 'amber'); },
  'pets-tigela-agua': (S) => bowl(S, 'sky'),
  'pets-caixa-areia': (S) => { S.box(0.15, 0.85, 0.2, 0.8, 0, 12, 'teal'); S.poly([[0.2, 0.25, 12], [0.8, 0.25, 12], [0.8, 0.75, 12], [0.2, 0.75, 12]], 'sand'); S.line([0.3, 0.4, 12], [0.6, 0.5, 12], 'amber'); },
  'pets-aquario-peixes': (S) => { S.box(0.15, 0.85, 0.3, 0.7, 0, 4, 'ink'); S.box(0.17, 0.83, 0.32, 0.68, 4, 36, 'skyLight', { front: 'sky', side: 'blue' }); S.box(0.15, 0.85, 0.3, 0.7, 36, 38, 'ink'); for (const [a, z, c] of [[0.35, 14, 'orange'], [0.6, 24, 'gold'], [0.5, 10, 'red']]) S.box(a, a + 0.06, 0.68, 0.69, z, z + 3, c); S.box(0.7, 0.73, 0.68, 0.69, 4, 22, 'green'); },
  'pets-gaiola': (S) => { S.cyl(0.5, 0.5, 0.12, 0, 3, 'gold'); S.box(0.48, 0.52, 0.48, 0.52, 3, 40, 'gold'); S.cyl(0.5, 0.5, 0.22, 40, 44, 'gold'); const [x, y] = S.P(0.5, 0.5, 44); for (let k = -12; k <= 12; k += 4) S.c.line(x + k, y, x + k * 0.4, y - 40, 'gold'); S.c.ellipse(x, y - 40, 6, 3, 'gold'); S.c.ellipse(x + 2, y - 16, 4, 4, 'gold'); S.c.ellipse(x + 2, y - 16, 4, 4, 'sand'); S.c.set(x + 4, y - 17, 'ink'); S.c.fillRect(x - 6, y - 12, 12, 1, 'brown'); },
  'pets-bolinha-la': (S) => { const [x, y] = S.P(0.5, 0.5, 0); S.c.ellipse(x, y - 5, 6, 6, 'red'); S.c.line(x - 4, y - 7, x + 3, y - 2, 'coral'); S.c.line(x + 5, y - 3, x + 18, y + 2, 'red'); },
  'pets-osso': (S) => { S.box(0.38, 0.62, 0.47, 0.53, 0, 3, 'white'); for (const a of [0.36, 0.64]) for (const b of [0.45, 0.55]) S.cyl(a, b, 0.04, 0, 4, 'white'); },
  'pets-prateleira-gato': (S) => { S.ledge(0.15, 0.85, 10, 16, 'wood'); S.rect(0.15, 0.85, 6, 10, 'brown'); S.rect(0.2, 0.8, 10, 12, 'beige'); },
};

export default function generate(out) { return saveCategory(out, 'pets', items, art); }
