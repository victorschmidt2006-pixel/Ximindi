// Arte provisória do tema PLATAFORMA (src/catalog/items/plataforma.js).
import items from '../../../src/catalog/items/plataforma.js';
import { saveCategory } from './iso.mjs';
import { dark } from './kit/kit.mjs';

const block = (S, top, front, side) => S.box(0, 1, 0, 1, 0, 62, top, { front, side });

const art = {
  'plataforma-bloco-tijolo': (S) => { block(S, 'orange', 'rust', 'bloodDark'); for (let z = 15; z < 62; z += 15) { S.line([0, 1, z], [1, 1, z], 'bloodDark'); S.line([1, 0, z], [1, 1, z], 'ink'); } for (let z = 0; z < 60; z += 15) { const o = (z / 15) % 2 ? 0.25 : 0.5; S.line([o, 1, z], [o, 1, z + 15], 'bloodDark'); } },
  'plataforma-bloco-surpresa': (S, used) => { block(S, used ? 'wood' : 'gold', used ? 'brown' : 'amber', used ? 'brownDark' : 'orange'); if (!used) { const [x, y] = S.P(0.5, 1, 30); const pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10; const ang = -Math.PI / 2 + (k * Math.PI) / 5; pts.push([x - 4 + Math.cos(ang) * r, y - 6 + Math.sin(ang) * r]); } S.c.polygon(pts, 'white'); } for (const [a, z] of [[0.08, 54], [0.92, 54], [0.08, 6], [0.92, 6]]) S.dot(a, 1, z, 'ink'); },
  'plataforma-bloco-grama': (S) => { block(S, 'green', 'brown', 'brownDark'); S.box(0, 1, 0, 1, 50, 62, 'green', { front: 'greenDark', side: 'tealDark' }); for (let a = 0.1; a < 1; a += 0.2) S.line([a, 1, 50], [a + 0.05, 1, 44], 'greenDark'); },
  'plataforma-bloco-pedra': (S) => { block(S, 'fog', 'dusk', 'smoke'); S.line([0.1, 1, 40], [0.5, 1, 30], 'smoke'); S.line([0.5, 1, 30], [0.7, 1, 50], 'smoke'); S.line([1, 0.3, 20], [1, 0.7, 10], 'night'); },
  'plataforma-moeda': (S) => { const [x, y] = S.P(0.5, 0.5, 28); S.c.ellipse(x, y, 12, 16, 'amber'); S.c.ellipse(x - 1, y, 10, 14, 'gold'); S.c.fillRect(x - 2, y - 8, 3, 16, 'amber'); S.c.set(x - 6, y - 8, 'white'); },
  'plataforma-cano': (S) => { S.cyl(0.5, 0.5, 0.3, 0, 52, 'teal'); S.cyl(0.5, 0.5, 0.36, 52, 66, 'cyan'); S.disc(0.5, 0.5, 0.26, 66, 'ink'); S.line([0.3, 0.75, 4], [0.3, 0.75, 50], 'cyan'); },
  'plataforma-bandeira': (S) => { S.box(0.35, 0.65, 0.35, 0.65, 0, 12, 'fog'); S.box(0.48, 0.52, 0.48, 0.52, 12, 150, 'mist'); const [x, y] = S.P(0.5, 0.5, 150); S.c.ellipse(x, y - 3, 4, 4, 'gold'); S.c.polygon([[x, y + 4], [x - 34, y + 16], [x, y + 28]], 'red'); S.c.ellipse(x - 12, y + 16, 5, 5, 'white'); },
  'plataforma-mola': (S) => { S.box(0.25, 0.75, 0.25, 0.75, 0, 4, 'smoke'); for (let z = 4; z < 22; z += 4) S.cyl(0.5, 0.5, 0.18, z, z + 2, 'fog'); S.box(0.25, 0.75, 0.25, 0.75, 22, 28, 'red'); },
  'plataforma-estrela': (S, on) => { const [x, y] = S.P(0.5, 0.5, 26); const pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 17; const ang = -Math.PI / 2 + (k * Math.PI) / 5; pts.push([x + Math.cos(ang) * r, y + Math.sin(ang) * r]); } S.c.polygon(pts, on ? 'gold' : 'amber'); S.c.fillRect(x - 4, y - 3, 2, 4, 'ink'); S.c.fillRect(x + 3, y - 3, 2, 4, 'ink'); },
  'plataforma-cogumelo': (S) => { S.cyl(0.5, 0.5, 0.15, 0, 40, 'beige'); const [x, y] = S.P(0.5, 0.5, 44); S.c.ellipse(x, y, 34, 16, 'violet'); S.c.ellipse(x - 12, y - 4, 6, 4, 'gold'); S.c.ellipse(x + 12, y - 2, 6, 4, 'gold'); S.c.ellipse(x, y - 9, 6, 3, 'gold'); S.c.fillRect(x - 4, y + 18, 2, 5, 'ink'); S.c.fillRect(x + 3, y + 18, 2, 5, 'ink'); },
  'plataforma-espinhos': (S) => { S.poly([[0.1, 0.1, 0], [0.9, 0.1, 0], [0.9, 0.9, 0], [0.1, 0.9, 0]], 'smoke'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = 0.25 + i * 0.25; const b = 0.25 + j * 0.25; const [x, y] = S.P(a, b, 0); S.c.polygon([[x - 5, y], [x + 5, y], [x, y - 12]], 'fog'); } },
  'plataforma-nuvem': (S) => { const [x, y] = S.P(1, 0.5, 30); const c = S.c; for (const [dx, dy, r] of [[-40, 0, 16], [-18, -10, 22], [10, -8, 20], [36, 2, 16], [0, 6, 20]]) c.ellipse(x + dx, y + dy, r, r * 0.8, 'mist'); for (const [dx, dy, r] of [[-20, -14, 14], [8, -12, 14], [-40, -4, 10]]) c.ellipse(x + dx, y + dy, r, r * 0.7, 'white'); c.fillRect(x - 8, y - 4, 2, 4, 'ink'); c.fillRect(x + 4, y - 4, 2, 4, 'ink'); },
};

export default function generate(out) { return saveCategory(out, 'plataforma', items, art); }
