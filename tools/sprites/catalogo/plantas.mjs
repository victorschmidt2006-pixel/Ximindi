// Arte provisória da categoria PLANTAS (src/catalog/items/plantas.js).
import items from '../../../src/catalog/items/plantas.js';
import { saveCategory } from './iso.mjs';
import { plant } from './kit/kit.mjs';

const art = {
  'plantas-samambaia': (S) => { plant(S, { pot: 'beige', kind: 'folhas', size: 1.2 }); },
  'plantas-costela-adao': (S) => { plant(S, { pot: 'mist', leaf: 'greenDark', kind: 'folhas', size: 1.5 }); },
  'plantas-cacto': (S) => plant(S, { pot: 'orange', leaf: 'green', kind: 'cacto', size: 1.3 }),
  'plantas-cacto-mini': (S) => plant(S, { pot: 'pink', leaf: 'leaf', kind: 'cacto', size: 0.6, flower: 'red' }),
  'plantas-suculenta': (S) => { plant(S, { pot: 'sky', leaf: 'cyan', kind: 'redonda', size: 0.5 }); },
  'plantas-palmeira': (S) => plant(S, { pot: 'brown', leaf: 'green', kind: 'palmeira', size: 1.2 }),
  'plantas-bambu': (S) => { S.cyl(0.5, 0.5, 0.22, 0, 14, 'ink'); const [x, y] = S.P(0.5, 0.5, 14); for (const [dx, h] of [[-6, 86], [0, 94], [6, 80]]) { S.c.fillRect(x + dx - 1, y - h, 3, h, 'oliveLight'); for (let k = 12; k < h; k += 14) S.c.fillRect(x + dx - 2, y - k, 5, 1, 'olive'); S.c.ellipse(x + dx + 4, y - h + 4, 5, 2, 'green'); } },
  'plantas-vaso-flores-vermelhas': (S) => plant(S, { pot: 'gold', kind: 'flores', flower: 'red', size: 1.2 }),
  'plantas-vaso-flores-amarelas': (S) => plant(S, { pot: 'blue', kind: 'flores', flower: 'gold', size: 1.2 }),
  'plantas-girassol': (S) => { S.cyl(0.5, 0.5, 0.18, 0, 16, 'brown'); const [x, y] = S.P(0.5, 0.5, 16); S.c.fillRect(x - 1, y - 60, 3, 60, 'green'); S.c.ellipse(x - 6, y - 30, 6, 3, 'green'); S.c.ellipse(x, y - 66, 12, 12, 'gold'); S.c.ellipse(x, y - 66, 5, 5, 'brownDark'); },
  'plantas-bonsai': (S) => { S.box(0.25, 0.75, 0.3, 0.7, 0, 8, 'navy'); const [x, y] = S.P(0.5, 0.5, 8); S.c.line(x, y, x + 4, y - 10, 'brown'); S.c.line(x + 4, y - 10, x - 3, y - 18, 'brown'); S.c.ellipse(x - 5, y - 20, 9, 5, 'green'); S.c.ellipse(x + 7, y - 13, 6, 4, 'greenDark'); },
  'plantas-arvore-vaso': (S) => { S.cyl(0.5, 0.5, 0.22, 0, 18, 'mist'); const [x, y] = S.P(0.5, 0.5, 18); S.c.fillRect(x - 1, y - 40, 3, 40, 'brown'); S.c.ellipse(x, y - 56, 22, 22, (px, py, nx, ny) => (nx + ny > 0.5 ? 'greenDark' : 'green')); for (const [dx, dy] of [[-8, -60], [8, -50], [2, -66]]) S.c.ellipse(x + dx, y + dy, 2, 2, 'orange'); },
  'plantas-trepadeira': (S) => { for (let k = 0; k < 5; k++) { const s = 0.15 + k * 0.17; for (let y = 4; y < 116; y += 7) { const ss = s + Math.sin(y / 12 + k) * 0.04; S.rect(ss, ss + 0.04, y, y + 5, (y + k) % 3 ? 'green' : 'leaf'); } } },
  'plantas-vaso-suspenso': (S) => { S.line([0.3, 66], [0.5, 30], 'beige'); S.line([0.7, 66], [0.5, 30], 'beige'); S.rect(0.35, 0.65, 20, 32, 'orange'); for (let k = 0; k < 5; k++) S.rect(0.3 + k * 0.1, 0.34 + k * 0.1, 0 + (k % 2) * 6, 24, 'green'); },
  'plantas-jardim-vertical': (S) => { S.rect(0.05, 1.95, 0, 86, 'brownDark'); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) S.rect(0.1 + i * 0.2, 0.26 + i * 0.2, 4 + j * 12, 14 + j * 12, ((i * 7 + j * 3) % 4 === 0) ? 'leaf' : ((i + j) % 2 ? 'green' : 'greenDark')); S.rect(0.5, 0.56, 50, 56, 'pink'); S.rect(1.3, 1.36, 30, 36, 'gold'); },
};

export default function generate(out) { return saveCategory(out, 'plantas', items, art); }
