// Arte provisória da categoria ILUMINAÇÃO (src/catalog/items/iluminacao.js). Estado 1 = ligado.
import items from '../../../src/catalog/items/iluminacao.js';
import { saveCategory } from './iso.mjs';
import { dark, tableLamp, flame } from './kit/kit.mjs';

const art = {
  'iluminacao-abajur-mesa': (S, on) => tableLamp(S, { a: 0.5, b: 0.5, on, shade: 'coral', base: 'gold', size: 1.1 }),
  'iluminacao-luminaria-arco': (S, on) => { S.cyl(0.25, 0.75, 0.15, 0, 6, 'ink'); const pts = [[0.25, 0.75, 6], [0.25, 0.7, 70], [0.3, 0.6, 110], [0.45, 0.45, 124], [0.65, 0.3, 120], [0.75, 0.25, 112]]; for (let k = 0; k < pts.length - 1; k++) S.line(pts[k], pts[k + 1], 'fog'); S.cyl(0.75, 0.25, 0.12, 98, 112, on ? 'gold' : 'smoke'); },
  'iluminacao-luminaria-tripe': (S, on) => { for (const [a, b] of [[0.2, 0.3], [0.8, 0.35], [0.5, 0.85]]) S.line([a, b, 0], [0.5, 0.5, 70], 'wood'); S.box(0.48, 0.52, 0.48, 0.52, 70, 86, 'wood'); S.cyl(0.5, 0.5, 0.22, 84, 108, on ? 'gold' : 'white'); },
  'iluminacao-lampada-lava': (S, on) => { S.cyl(0.5, 0.5, 0.14, 0, 10, 'fog'); S.cyl(0.5, 0.5, 0.1, 10, 34, on ? 'pinkRed' : 'violet'); const [x, y] = S.P(0.5, 0.5, 0); S.c.ellipse(x - 1, y - 20, 3, 4, on ? 'gold' : 'pink'); S.c.ellipse(x + 2, y - 28, 2, 3, on ? 'gold' : 'pink'); S.cyl(0.5, 0.5, 0.08, 34, 40, 'fog'); },
  'iluminacao-poste': (S, on) => { S.cyl(0.5, 0.5, 0.2, 0, 8, 'ink'); S.box(0.46, 0.54, 0.46, 0.54, 8, 130, 'ink'); S.box(0.4, 0.6, 0.4, 0.6, 130, 134, 'ink'); S.box(0.42, 0.58, 0.42, 0.58, 134, 150, on ? 'sand' : 'fog'); S.box(0.38, 0.62, 0.38, 0.62, 150, 155, 'ink'); },
  'iluminacao-lampiao': (S, on) => { S.box(0.35, 0.65, 0.35, 0.65, 0, 4, 'ink'); S.box(0.37, 0.63, 0.37, 0.63, 4, 26, on ? 'sand' : 'smoke'); flame(S, 0.5, 0.5, 8, 0.7, on); S.box(0.35, 0.65, 0.35, 0.65, 26, 30, 'ink'); S.line([0.4, 0.5, 30], [0.5, 0.5, 38], 'ink'); S.line([0.6, 0.5, 30], [0.5, 0.5, 38], 'ink'); },
  'iluminacao-vela': (S, on) => { S.cyl(0.5, 0.5, 0.14, 0, 3, 'gold'); S.cyl(0.5, 0.5, 0.07, 3, 18, 'mist'); S.dot(0.5, 0.5, 19, 'ink'); flame(S, 0.5, 0.5, 19, 0.6, on); },
  'iluminacao-candelabro': (S, on) => { S.cyl(0.5, 0.5, 0.15, 0, 3, 'gold'); S.box(0.48, 0.52, 0.48, 0.52, 3, 34, 'gold'); S.box(0.2, 0.8, 0.48, 0.52, 30, 34, 'gold'); for (const a of [0.22, 0.5, 0.78]) { S.box(a - 0.03, a + 0.03, 0.47, 0.53, 34, 46, 'mist'); flame(S, a, 0.5, 46, 0.5, on); } },
  'iluminacao-luz-neon-azul': (S, on) => { S.cyl(0.5, 0.5, 0.12, 0, 4, 'ink'); S.box(0.46, 0.54, 0.46, 0.54, 4, 96, on ? 'skyLight' : 'indigo'); if (on) S.box(0.48, 0.52, 0.48, 0.52, 6, 94, 'white'); },
  'iluminacao-cubo-led': (S, on) => S.box(0.3, 0.7, 0.3, 0.7, 0, 26, on ? 'cyan' : 'mist', on ? { side: 'teal', front: 'ice' } : {}),
  'iluminacao-arandela': (S, on) => { S.rect(0.42, 0.58, 4, 20, 'gold'); S.ledge(0.42, 0.58, 18, 6, 'gold'); S.rect(0.35, 0.65, 18, 36, on ? 'gold' : 'beige'); },
  'iluminacao-tocha-parede': (S, on) => { S.rect(0.44, 0.56, 0, 14, 'smoke'); S.rect(0.46, 0.54, 8, 30, 'brown'); if (on) { const [x, y] = S.P(0.5, 32); S.c.ellipse(x, y - 4, 5, 9, 'orange'); S.c.ellipse(x, y - 2, 3, 5, 'gold'); } },
  'iluminacao-fita-led': (S, on) => { const cols = on ? ['lilac', 'pinkRed', 'cyan', 'gold'] : ['dusk']; for (let k = 0; k < 16; k++) S.rect(k / 8, (k + 1) / 8, 2, 6, cols[k % cols.length]); },
  'iluminacao-neon-gato': (S, on) => { const c = on ? 'red' : 'redDark'; S.rect(0.25, 0.75, 4, 8, c); S.rect(0.25, 0.3, 4, 36, c); S.rect(0.7, 0.75, 4, 36, c); S.c.polygon([S.P(0.25, 36), S.P(0.3, 50), S.P(0.4, 36)], c); S.c.polygon([S.P(0.6, 36), S.P(0.7, 50), S.P(0.75, 36)], c); S.rect(0.38, 0.44, 22, 26, c); S.rect(0.56, 0.62, 22, 26, c); },
  'iluminacao-neon-coracao': (S, on) => { const c = on ? 'pinkRed' : 'crimson'; const [x, y] = S.P(0.5, 22); S.c.ellipse(x - 7, y - 6, 9, 8, c); S.c.ellipse(x + 7, y - 6, 9, 8, c); S.c.polygon([[x - 16, y - 4], [x + 16, y - 4], [x, y + 16]], c); S.c.ellipse(x - 7, y - 6, 4, 3, on ? 'pink' : 'redDark'); },
};

export default function generate(out) { return saveCategory(out, 'iluminacao', items, art); }
