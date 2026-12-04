// Arte provisória da categoria JARDIM (src/catalog/items/jardim.js).
import items from '../../../src/catalog/items/jardim.js';
import { saveCategory } from './iso.mjs';
import { dark, legs, table, fence, plant, flame, crate } from './kit/kit.mjs';

function tree(S, kind) {
  const [x, y] = S.P(0.5, 0.5, 0); const c = S.c;
  c.fillRect(x - 4, y - 60, 8, 60, 'brown'); c.fillRect(x + 1, y - 60, 3, 60, 'brownDark');
  if (kind === 'pinheiro') { for (let k = 0; k < 4; k++) { const w = 38 - k * 8; const yy = y - 46 - k * 26; c.polygon([[x - w, yy], [x + w, yy], [x, yy - 40]], k % 2 ? 'greenDark' : 'tealDark'); } return; }
  c.ellipse(x, y - 100, 44, 44, (px, py, nx, ny) => (nx + ny > 0.5 ? 'greenDark' : ny < -0.4 && nx < 0 ? 'leaf' : 'green'));
  for (const [dx, dy] of [[-20, -110], [15, -120], [10, -90], [-12, -86]]) c.ellipse(x + dx, y + dy, 3, 3, 'red');
}

const art = {
  'jardim-banco-praca': (S) => { for (const a of [0.2, 1.7]) { S.box(a, a + 0.1, 0.2, 0.85, 0, 18, 'ink'); S.box(a, a + 0.1, 0.15, 0.25, 18, 44, 'ink'); } for (let k = 0; k < 3; k++) S.box(0.1, 1.9, 0.3 + k * 0.18, 0.44 + k * 0.18, 16, 20, 'wood'); for (let k = 0; k < 2; k++) S.box(0.1, 1.9, 0.18, 0.24, 26 + k * 10, 32 + k * 10, 'wood'); },
  'jardim-mesa-piquenique': (S) => { table(S, { a0: 0.2, a1: 1.8, b0: 0.6, b1: 1.4, z: 28, top: 'wood' }); S.box(0.2, 1.8, 0.15, 0.4, 14, 18, 'wood'); S.box(0.2, 1.8, 1.6, 1.85, 14, 18, 'wood'); legs(S, 0.3, 1.7, 0.2, 0.35, 14, 'brown'); legs(S, 0.3, 1.7, 1.65, 1.8, 14, 'brown'); S.poly([[0.4, 0.7, 28], [1.6, 0.7, 28], [1.6, 1.3, 28], [0.4, 1.3, 28]], 'red'); for (let a = 0.55; a < 1.6; a += 0.3) S.line([a, 0.7, 28], [a, 1.3, 28], 'white'); },
  'jardim-churrasqueira': (S, on) => { S.box(0.15, 0.85, 0.2, 0.8, 0, 34, 'red'); S.box(0.15, 0.85, 0.2, 0.8, 34, 36, 'smoke'); for (let a = 0.25; a < 0.8; a += 0.1) S.line([a, 0.25, 37], [a, 0.75, 37], 'fog'); if (on) { flame(S, 0.4, 0.5, 36, 1); flame(S, 0.6, 0.5, 36, 0.8); } S.box(0.3, 0.7, 0.2, 0.3, 36, 66, 'red'); S.box(0.4, 0.6, 0.22, 0.28, 60, 68, 'smoke'); },
  'jardim-rede': (S) => { S.box(0.05, 0.15, 0.45, 0.55, 0, 56, 'wood'); S.box(1.85, 1.95, 0.45, 0.55, 0, 56, 'wood'); for (let k = 0; k < 8; k++) { const a = 0.2 + k * 0.2; const z = 40 - Math.sin((k / 7) * Math.PI) * 22; S.box(a - 0.02, a + 0.2, 0.3, 0.7, z - 3, z, k % 2 ? 'orange' : 'gold'); } S.line([0.15, 0.5, 50], [0.2, 0.5, 40], 'beige'); S.line([1.85, 0.5, 50], [1.8, 0.5, 40], 'beige'); },
  'jardim-balanco': (S) => { for (const a of [0.1, 1.82]) { S.box(a, a + 0.08, 0.1, 0.18, 0, 96, 'brown'); S.box(a, a + 0.08, 0.82, 0.9, 0, 96, 'brown'); } S.box(0.1, 1.9, 0.45, 0.55, 92, 98, 'brownDark'); S.line([0.8, 0.5, 92], [0.8, 0.5, 24], 'beige'); S.line([1.2, 0.5, 92], [1.2, 0.5, 24], 'beige'); S.box(0.75, 1.25, 0.35, 0.65, 18, 22, 'red'); },
  'jardim-guarda-sol': (S) => { S.cyl(0.5, 0.5, 0.25, 18, 22, 'mist'); S.box(0.48, 0.52, 0.48, 0.52, 0, 96, 'fog'); const [x, y] = S.P(0.5, 0.5, 96); S.c.polygon([[x - 46, y + 12], [x, y - 12], [x + 46, y + 12], [x, y + 20]], 'green'); S.c.polygon([[x - 46, y + 12], [x, y - 12], [x - 15, y + 17]], 'leaf'); S.c.polygon([[x + 46, y + 12], [x, y - 12], [x + 15, y + 17]], 'leaf'); },
  'jardim-cerca-branca': (S) => fence(S, { col: 'white', z: 38, posts: 6, kind: 'estaca' }),
  'jardim-cerca-madeira': (S) => fence(S, { col: 'wood', z: 36, posts: 3, rails: 3 }),
  'jardim-fonte': (S) => { S.cyl(1, 1, 0.85, 0, 16, 'fog'); S.disc(1, 1, 0.75, 16, 'sky'); S.disc(0.8, 0.9, 0.2, 16, 'skyLight'); S.box(0.92, 1.08, 0.92, 1.08, 16, 40, 'fog'); S.cyl(1, 1, 0.35, 40, 46, 'fog'); S.disc(1, 1, 0.28, 46, 'sky'); S.box(0.96, 1.04, 0.96, 1.04, 46, 62, 'fog'); const [x, y] = S.P(1, 1, 64); S.c.ellipse(x, y, 4, 5, 'skyLight'); for (let k = -1; k <= 1; k += 2) S.c.line(x, y, x + k * 16, y + 18, 'skyLight'); },
  'jardim-caixa-correio': (S) => { S.box(0.47, 0.53, 0.47, 0.53, 0, 36, 'wood'); S.box(0.3, 0.7, 0.35, 0.65, 36, 50, 'blue'); S.cyl(0.5, 0.5, 0.2, 46, 54, 'blue'); S.box(0.68, 0.71, 0.4, 0.44, 44, 56, 'red'); },
  'jardim-anao': (S) => { const [x, y] = S.P(0.5, 0.5, 0); const c = S.c; c.fillRect(x - 6, y - 14, 12, 14, 'blue'); c.fillRect(x - 5, y - 4, 4, 4, 'brownDark'); c.fillRect(x + 1, y - 4, 4, 4, 'brownDark'); c.ellipse(x, y - 18, 5, 5, 'skinLight'); c.ellipse(x, y - 14, 5, 4, 'white'); c.polygon([[x - 7, y - 20], [x + 7, y - 20], [x, y - 37]], 'red'); c.set(x - 2, y - 19, 'ink'); c.set(x + 2, y - 19, 'ink'); },
  'jardim-carrinho-mao': (S) => { S.box(0.2, 0.7, 0.25, 0.75, 10, 24, 'green'); S.box(0.25, 0.65, 0.3, 0.7, 22, 24, 'brownDark'); S.cyl(0.8, 0.5, 0.1, 0, 12, 'ink'); S.box(0.1, 0.2, 0.3, 0.35, 0, 20, 'wood'); S.box(0.1, 0.2, 0.65, 0.7, 0, 20, 'wood'); },
  'jardim-canteiro': (S) => { S.box(0.05, 1.95, 0.15, 0.85, 0, 12, 'brown'); S.box(0.1, 1.9, 0.2, 0.8, 12, 13, 'brownDark'); for (let k = 0; k < 7; k++) plant(S, { a: 0.25 + k * 0.25, b: 0.5, pot: 'brownDark', size: 0.45, kind: 'flores', z0: 6, flower: ['red', 'gold', 'pink', 'violet'][k % 4] }); },
  'jardim-horta': (S) => { S.box(0.05, 1.95, 0.05, 1.95, 0, 8, 'wood'); S.box(0.1, 1.9, 0.1, 1.9, 8, 9, 'brownDark'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [x, y] = S.P(0.3 + i * 0.45, 0.3 + j * 0.45, 9); S.c.ellipse(x, y - 4, 5, 4, j % 2 ? 'leaf' : 'green'); if (j === 1) S.c.fillRect(x - 1, y - 2, 3, 5, 'orange'); if (j === 3) S.c.ellipse(x, y - 4, 2, 2, 'red'); } },
  'jardim-arvore': (S) => tree(S),
  'jardim-pinheiro': (S) => tree(S, 'pinheiro'),
  'jardim-pedra': (S) => { const [x, y] = S.P(0.5, 0.5, 0); S.c.ellipse(x, y - 10, 30, 18, (px, py, nx, ny) => (nx + ny > 0.4 ? 'smoke' : ny < -0.4 ? 'fog' : 'dusk')); S.c.ellipse(x - 8, y - 18, 6, 3, 'green'); },
  'jardim-caminho-pedras': (S) => { for (const [a, b, r] of [[0.25, 0.3, 0.15], [0.7, 0.35, 0.13], [0.4, 0.75, 0.16], [0.8, 0.8, 0.12]]) { S.disc(a, b, r * 1.3, 0, 'dusk'); S.disc(a - 0.02, b - 0.02, r, 0, 'fog'); } },
  'jardim-arbusto': (S) => { const [x, y] = S.P(0.5, 0.5, 0); S.c.ellipse(x, y - 20, 28, 22, (px, py, nx, ny) => (nx + ny > 0.5 ? 'greenDark' : ny < -0.5 && nx < 0 ? 'leaf' : 'green')); },
};

export default function generate(out) { return saveCategory(out, 'jardim', items, art); }
