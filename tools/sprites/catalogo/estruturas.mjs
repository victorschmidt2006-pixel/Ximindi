// Arte provisória da categoria ESTRUTURAS (src/catalog/items/estruturas.js).
import items from '../../../src/catalog/items/estruturas.js';
import { saveCategory } from './iso.mjs';
import { dark, column, fence, flame } from './kit/kit.mjs';

function wallPiece(S, z, col, { bricks } = {}) { S.box(0.02, 1.98, 0.35, 0.65, 0, z, col); if (bricks) for (let zz = 8; zz < z; zz += 8) { S.line([0.02, 0.65, zz], [1.98, 0.65, zz], dark(col)); for (let a = ((zz / 8) % 2) * 0.12 + 0.12; a < 1.95; a += 0.24) S.line([a, 0.65, zz - 8], [a, 0.65, zz], dark(col)); } }
function door(S, open, col, glass) { S.rect(0.12, 0.88, 0, 116, 'brownDark'); if (open) { S.rect(0.16, 0.84, 0, 112, 'ink'); S.rect(0.16, 0.3, 0, 112, col); return; } S.rect(0.16, 0.84, 0, 112, col); if (glass) S.rect(0.24, 0.76, 10, 104, 'skyLight'); else { S.rect(0.24, 0.76, 64, 104, dark(col)); S.rect(0.24, 0.76, 10, 54, dark(col)); } S.rect(0.72, 0.78, 54, 60, 'gold'); }

const art = {
  'estruturas-coluna-classica': (S) => { column(S, { col: 'mist', z: 146 }); },
  'estruturas-coluna-tijolo': (S) => { column(S, { col: 'rust', z: 146, round: false }); for (let z = 16; z < 138; z += 8) S.line([0.22, 0.78, z], [0.78, 0.78, z], 'bloodDark'); },
  'estruturas-coluna-madeira': (S) => { S.box(0.3, 0.7, 0.3, 0.7, 0, 146, 'wood'); S.box(0.25, 0.75, 0.25, 0.75, 0, 6, 'brown'); S.box(0.25, 0.75, 0.25, 0.75, 140, 146, 'brown'); },
  'estruturas-meia-parede': (S) => { wallPiece(S, 44, 'mist'); S.box(0.0, 2.0, 0.3, 0.7, 44, 46, 'wood'); },
  'estruturas-parede-inteira': (S) => { wallPiece(S, 126, 'beige'); S.box(0.02, 1.98, 0.64, 0.66, 0, 8, 'brown'); },
  'estruturas-biombo': (S) => { for (let k = 0; k < 4; k++) { const a = 0.1 + k * 0.45; const b = k % 2 ? 0.6 : 0.4; S.box(a, a + 0.45, b - 0.03, b + 0.03, 4, 86, 'brownDark'); S.poly([[a + 0.04, b + 0.03, 10], [a + 0.41, b + 0.03, 10], [a + 0.41, b + 0.03, 80], [a + 0.04, b + 0.03, 80]], 'sand'); S.dot(a + 0.2, b + 0.03, 50, 'pinkRed'); } },
  'estruturas-divisoria-vidro': (S) => { S.box(0.02, 1.98, 0.45, 0.55, 0, 6, 'fog'); S.box(0.05, 1.95, 0.48, 0.52, 6, 106, 'skyLight', { front: 'skyLight', side: 'sky' }); S.line([0.3, 0.52, 30], [0.6, 0.52, 80], 'white'); S.box(0.02, 1.98, 0.45, 0.55, 104, 108, 'fog'); },
  'estruturas-grade-ferro': (S) => { fence(S, { col: 'ink', z: 56, posts: 14, rails: 2, kind: 'grade' }); for (let k = 0; k < 15; k++) S.dot(0.05 + k * 0.135, 0.5, 58, 'gold'); },
  'estruturas-guarda-corpo': (S) => { S.box(0.02, 1.98, 0.45, 0.55, 0, 34, 'skyLight', { front: 'skyLight', side: 'sky' }); S.box(0.0, 2.0, 0.43, 0.57, 34, 38, 'fog'); },
  'estruturas-corrimao': (S) => fence(S, { col: 'brown', z: 36, posts: 6, rails: 1 }),
  'estruturas-cerca-viva': (S) => { S.box(0.05, 1.95, 0.25, 0.75, 0, 44, 'green', { front: 'greenDark', side: 'tealDark' }); for (let k = 0; k < 12; k++) S.dot(0.1 + k * 0.15, 0.75, 10 + ((k * 13) % 30), 'leaf'); },
  'estruturas-portao': (S) => { for (const a of [0.02, 1.86]) S.box(a, a + 0.12, 0.42, 0.58, 0, 68, 'smoke'); fence(S, { col: 'ink', z: 54, posts: 10, rails: 2, kind: 'grade' }); S.box(0.98, 1.02, 0.45, 0.55, 0, 56, 'smoke'); },
  'estruturas-arco': (S) => { S.box(0.02, 0.32, 0.35, 0.65, 0, 136, 'mist'); S.box(1.68, 1.98, 0.35, 0.65, 0, 136, 'mist'); S.box(0.02, 1.98, 0.35, 0.65, 110, 136, 'mist'); S.poly([[0.32, 0.65, 110], [0.6, 0.65, 110], [0.32, 0.65, 90]], 'mist'); S.poly([[1.68, 0.65, 110], [1.4, 0.65, 110], [1.68, 0.65, 90]], 'mist'); },
  'estruturas-porta': (S, open) => door(S, open, 'brown'),
  'estruturas-porta-vidro': (S, open) => door(S, open, 'fog', true),
  'estruturas-degrau': (S) => S.box(0.02, 0.98, 0.02, 0.98, 0, 16, 'beige'),
  'estruturas-plataforma': (S) => { S.box(0.02, 1.98, 0.02, 1.98, 0, 32, 'wood'); for (let b = 0.4; b < 2; b += 0.4) S.line([0.02, b, 32], [1.98, b, 32], 'brown'); },
  'estruturas-escada-decorativa': (S) => { for (let k = 3; k >= 0; k--) S.box(0.05, 0.95, Math.max(0.05, 2 - (k + 1) * 0.48), 1.97 - k * 0.48, 0, 16 * (k + 1), k % 2 ? 'beige' : 'sand'); },
  'estruturas-escada-espiral': (S) => { S.cyl(1, 1, 0.08, 0, 146, 'fog'); for (let k = 0; k < 12; k++) { const ang = (k / 12) * Math.PI * 2 * 1.2 + Math.PI / 2; const z = 10 + k * 11; const a1 = 1 + Math.cos(ang) * 0.85; const b1 = 1 + Math.sin(ang) * 0.85; const a2 = 1 + Math.cos(ang + 0.5) * 0.85; const b2 = 1 + Math.sin(ang + 0.5) * 0.85; S.poly([[1, 1, z], [a1, b1, z], [a2, b2, z]], k % 2 ? 'wood' : 'beige'); S.line([a1, b1, z], [a1, b1, z + 30], 'smoke'); } },
  'estruturas-escada-mao': (S) => { S.box(0.25, 0.3, 0.35, 0.42, 0, 116, 'wood'); S.box(0.7, 0.75, 0.35, 0.42, 0, 116, 'wood'); for (let z = 12; z < 116; z += 14) S.box(0.3, 0.7, 0.36, 0.41, z, z + 3, 'beige'); },
  'estruturas-lareira': (S, on) => { S.box(0.05, 1.95, 0.2, 0.75, 0, 96, 'rust'); for (let z = 10; z < 96; z += 10) S.line([0.05, 0.75, z], [1.95, 0.75, z], 'bloodDark'); S.box(0.0, 2.0, 0.15, 0.85, 56, 62, 'mist'); S.poly([[0.5, 0.75, 4], [1.5, 0.75, 4], [1.5, 0.75, 44], [0.5, 0.75, 44]], 'ink'); S.box(0.7, 1.3, 0.55, 0.7, 4, 8, 'brown'); if (on) { flame(S, 0.85, 0.7, 8, 1.2); flame(S, 1.1, 0.7, 8, 1.5); } },
};

export default function generate(out) { return saveCategory(out, 'estruturas', items, art); }
