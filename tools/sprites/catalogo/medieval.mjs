// Arte provisória do tema MEDIEVAL (src/catalog/items/medieval.js).
import items from '../../../src/catalog/items/medieval.js';
import { saveCategory } from './iso.mjs';
import { dark, table, bed, shelves, flame, legs } from './kit/kit.mjs';

const banner = (col, sym) => (S) => { S.rect(0.15, 0.85, 110, 114, 'gold'); S.rect(0.22, 0.78, 20, 110, col); S.c.polygon([S.P(0.22, 20), S.P(0.5, 4), S.P(0.78, 20)], col); S.rect(0.4, 0.6, 50, 80, sym); S.rect(0.3, 0.7, 70, 74, sym); };

const art = {
  'medieval-trono': (S) => { S.box(0.1, 0.9, 0.1, 0.9, 0, 8, 'smoke'); S.box(0.2, 0.8, 0.2, 0.8, 8, 24, 'gold'); S.box(0.25, 0.75, 0.35, 0.8, 24, 27, 'red'); S.box(0.2, 0.8, 0.15, 0.3, 24, 100, 'gold'); S.box(0.3, 0.7, 0.29, 0.31, 34, 92, 'red'); S.box(0.15, 0.25, 0.3, 0.8, 24, 44, 'amber'); S.box(0.75, 0.85, 0.3, 0.8, 24, 44, 'amber'); for (const a of [0.25, 0.5, 0.75]) S.dot(a, 0.22, 104, 'red'); },
  'medieval-bau-tesouro': (S, open) => { S.box(0.15, 0.85, 0.25, 0.75, 0, 22, 'brown'); S.box(0.15, 0.85, 0.25, 0.75, 8, 11, 'gold'); if (open) { S.disc(0.5, 0.5, 0.25, 22, 'gold'); S.dot(0.45, 0.45, 24, 'red'); S.dot(0.6, 0.55, 24, 'cyan'); S.box(0.15, 0.85, 0.2, 0.27, 22, 40, 'brownDark'); } else { S.box(0.13, 0.87, 0.23, 0.77, 22, 30, 'brownDark'); S.box(0.46, 0.54, 0.75, 0.77, 14, 24, 'gold'); } },
  'medieval-armadura': (S) => { S.box(0.25, 0.75, 0.25, 0.75, 0, 6, 'brown'); const [x, y] = S.P(0.5, 0.5, 6); const c = S.c; c.fillRect(x - 7, y - 40, 5, 40, 'fog'); c.fillRect(x + 2, y - 40, 5, 40, 'fog'); c.fillRect(x - 11, y - 76, 22, 38, 'mist'); c.fillRect(x - 15, y - 74, 4, 30, 'fog'); c.fillRect(x + 11, y - 74, 4, 30, 'fog'); c.ellipse(x, y - 88, 9, 11, 'mist'); c.fillRect(x - 6, y - 90, 12, 2, 'ink'); c.fillRect(x - 1, y - 102, 3, 6, 'red'); c.fillRect(x - 11, y - 60, 22, 3, 'gold'); },
  'medieval-mesa-banquete': (S) => { table(S, { a0: 0.05, a1: 2.95, b0: 0.15, b1: 0.85, z: 28, top: 'brown', thick: 6 }); S.box(0.3, 2.7, 0.3, 0.7, 28, 29, 'red'); S.disc(0.8, 0.5, 0.15, 29, 'mist'); S.disc(0.8, 0.5, 0.1, 30, 'amber'); S.cyl(1.5, 0.5, 0.08, 29, 36, 'gold'); flame(S, 1.5, 0.5, 36, 0.5); S.disc(2.2, 0.5, 0.15, 29, 'mist'); S.disc(2.2, 0.5, 0.06, 30, 'red'); },
  'medieval-banco-pedra': (S) => { S.box(0.2, 0.45, 0.25, 0.75, 0, 14, 'fog', { front: 'dusk', side: 'smoke' }); S.box(1.55, 1.8, 0.25, 0.75, 0, 14, 'fog', { front: 'dusk', side: 'smoke' }); S.box(0.1, 1.9, 0.2, 0.8, 14, 18, 'mist', { front: 'fog', side: 'dusk' }); },
  'medieval-braseiro': (S, on) => { for (const [a, b] of [[0.3, 0.35], [0.7, 0.35], [0.5, 0.75]]) S.line([a, b, 0], [0.5, 0.5, 36], 'ink'); S.cyl(0.5, 0.5, 0.25, 36, 44, 'ink'); S.disc(0.5, 0.5, 0.2, 44, on ? 'orange' : 'smoke'); flame(S, 0.5, 0.5, 44, 1.2, on); },
  'medieval-estante-pergaminhos': (S) => shelves(S, { col: 'brownDark', kind: 'objs', items: ['sand', 'beige', 'mist'] }),
  'medieval-suporte-armas': (S) => { S.box(0.15, 0.85, 0.35, 0.65, 0, 8, 'brown'); S.box(0.15, 0.85, 0.45, 0.55, 50, 54, 'brown'); for (const a of [0.3, 0.5, 0.7]) { S.box(a - 0.02, a + 0.02, 0.48, 0.52, 8, 70, 'mist'); S.box(a - 0.06, a + 0.06, 0.47, 0.53, 52, 55, 'gold'); S.box(a - 0.02, a + 0.02, 0.48, 0.52, 55, 66, 'brown'); } },
  'medieval-cama-real': (S) => { for (const [a, b] of [[0.02, 0.02], [1.9, 0.02], [0.02, 1.9], [1.9, 1.9]]) S.box(a, a + 0.08, b, b + 0.08, 0, 136, 'gold'); bed(S, { frame: 'brownDark', blanket: 'redDark', pillow: 'gold', head: 70, stripes: 'gold' }); S.box(0.02, 1.98, 0.02, 1.98, 126, 136, 'red'); S.box(0.02, 0.12, 0.1, 1.9, 60, 126, 'bloodDark'); },
  'medieval-estandarte-vermelho': banner('red', 'gold'),
  'medieval-estandarte-azul': banner('blue', 'white'),
  'medieval-escudo': (S) => { S.line([0.15, 6], [0.85, 54], 'mist'); S.line([0.85, 6], [0.15, 54], 'mist'); const [x, y] = S.P(0.5, 30); S.c.polygon([[x - 14, y - 16], [x + 14, y - 16], [x + 14, y], [x, y + 18], [x - 14, y]], 'gold'); S.c.polygon([[x - 11, y - 13], [x + 11, y - 13], [x + 11, y - 1], [x, y + 14], [x - 11, y - 1]], 'red'); S.c.fillRect(x - 1, y - 12, 3, 24, 'gold'); },
  'medieval-tocha': (S, on) => { S.rect(0.4, 0.6, 6, 12, 'ink'); S.rect(0.46, 0.54, 10, 36, 'brown'); S.rect(0.42, 0.58, 34, 38, 'ink'); if (on) { const [x, y] = S.P(0.5, 38); S.c.ellipse(x, y - 6, 6, 10, 'orange'); S.c.ellipse(x, y - 4, 3, 6, 'gold'); } },
};

export default function generate(out) { return saveCategory(out, 'medieval', items, art); }
