// Arte provisória da categoria FESTA (src/catalog/items/festa.js).
import items from '../../../src/catalog/items/festa.js';
import { saveCategory } from './iso.mjs';
import { dark, table, flame } from './kit/kit.mjs';

function gift(S, s, col, ribbon) { S.box(0.5 - s, 0.5 + s, 0.5 - s, 0.5 + s, 0, s * 80, col); S.box(0.47, 0.53, 0.5 - s - 0.01, 0.5 + s + 0.01, 0, s * 80 + 1, ribbon); S.box(0.5 - s - 0.01, 0.5 + s + 0.01, 0.47, 0.53, 0, s * 80 + 1, ribbon); const [x, y] = S.P(0.5, 0.5, s * 80); S.c.ellipse(x - 4, y - 3, 4, 3, ribbon); S.c.ellipse(x + 4, y - 3, 4, 3, ribbon); }
function balloon(c, x, y, col) { c.ellipse(x, y, 7, 9, col); c.set(x - 3, y - 4, 'white'); c.set(x, y + 10, dark(col)); }

const art = {
  'festa-bolo': (S, on) => { S.cyl(0.5, 0.5, 0.32, 0, 3, 'mist'); S.cyl(0.5, 0.5, 0.26, 3, 15, 'pink'); S.cyl(0.5, 0.5, 0.18, 15, 25, 'white'); S.disc(0.5, 0.5, 0.18, 25, 'pinkRed'); for (const a of [0.42, 0.5, 0.58]) { S.box(a - 0.01, a + 0.01, 0.5, 0.52, 25, 31, 'sky'); flame(S, a, 0.51, 31, 0.5, on); } },
  'festa-baloes': (S) => { const [x, y] = S.P(0.5, 0.5, 0); const c = S.c; c.fillRect(x - 3, y - 4, 6, 4, 'smoke'); const pts = [[-14, -96, 'red'], [10, -104, 'gold'], [-2, -112, 'sky'], [16, -84, 'pink'], [-16, -78, 'leaf']]; for (const [dx, dy] of pts) c.line(x, y - 4, x + dx, y + dy + 9, 'fog'); for (const [dx, dy, col] of pts) balloon(c, x + dx, y + dy, col); },
  'festa-caixa-som': (S, on) => { S.box(0.2, 0.8, 0.3, 0.75, 0, 66, 'ink'); for (const [z, r] of [[18, 0.2], [48, 0.12]]) { const [x, y] = S.P(0.5, 0.75, z); S.c.ellipse(x, y, r * 64, r * 64, 'smoke'); S.c.ellipse(x, y, r * 30, r * 30, on ? 'red' : 'night'); } },
  'festa-mesa-dj': (S, on) => { S.box(0.1, 1.9, 0.3, 0.9, 0, 34, 'ink'); S.poly([[0.15, 0.9, 6], [1.85, 0.9, 6], [1.85, 0.9, 28], [0.15, 0.9, 28]], on ? 'violet' : 'night'); S.box(0.15, 1.85, 0.3, 0.85, 34, 38, 'smoke'); for (const a of [0.5, 1.5]) { S.disc(a, 0.55, 0.22, 38, 'ink'); S.disc(a, 0.55, 0.06, 38, on ? 'red' : 'dusk'); } S.box(0.9, 1.1, 0.4, 0.7, 38, 41, 'dusk'); if (on) for (let k = 0; k < 4; k++) S.dot(0.93 + k * 0.05, 0.6, 41, ['red', 'gold', 'green', 'sky'][k]); },
  'festa-globo-espelhado': (S, on) => { S.cyl(0.5, 0.5, 0.15, 0, 3, 'ink'); S.box(0.48, 0.52, 0.48, 0.52, 3, 110, 'smoke'); const [x, y] = S.P(0.5, 0.5, 128); S.c.ellipse(x, y, 16, 16, (px, py) => ((px + py) % 4 === 0 ? 'white' : (px * 3 + py) % 5 === 0 ? (on ? 'gold' : 'mist') : 'fog')); },
  'festa-pista-led': (S, on) => { const cols = on ? ['pinkRed', 'cyan', 'gold', 'lilac'] : ['night', 'ink', 'night', 'ink']; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.poly([[0.05 + i * 0.45, 0.05 + j * 0.45, 0], [0.5 + i * 0.45, 0.05 + j * 0.45, 0], [0.5 + i * 0.45, 0.5 + j * 0.45, 0], [0.05 + i * 0.45, 0.5 + j * 0.45, 0]], cols[i * 2 + j]); },
  'festa-mesa-doces': (S) => { table(S, { z: 26, top: 'white', b0: 0.15, b1: 0.85, solid: true, leg: 'pink' }); for (let k = 0; k < 6; k++) { const a = 0.3 + k * 0.25; S.disc(a, 0.5, 0.06, 26, ['bloodDark', 'pink', 'gold', 'bloodDark', 'white', 'pinkRed'][k]); } S.cyl(1.5, 0.45, 0.14, 26, 36, 'pink'); S.disc(1.5, 0.45, 0.1, 36, 'white'); },
  'festa-presente': (S) => gift(S, 0.25, 'red', 'gold'),
  'festa-presente-grande': (S) => gift(S, 0.38, 'sky', 'pinkRed'),
  'festa-pinhata': (S) => { S.box(0.1, 0.16, 0.45, 0.55, 0, 116, 'wood'); S.box(0.1, 0.55, 0.47, 0.53, 112, 116, 'wood'); S.line([0.5, 0.5, 112], [0.5, 0.5, 88], 'beige'); const [x, y] = S.P(0.5, 0.5, 74); const c = S.c; for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 5; c.polygon([[x, y], [x + Math.cos(ang - 0.35) * 8, y + Math.sin(ang - 0.35) * 8], [x + Math.cos(ang) * 18, y + Math.sin(ang) * 18], [x + Math.cos(ang + 0.35) * 8, y + Math.sin(ang + 0.35) * 8]], ['gold', 'pink', 'sky', 'leaf', 'orange'][k]); } c.ellipse(x, y, 7, 7, 'gold'); },
  'festa-microfone-karaoke': (S) => { S.cyl(0.5, 0.5, 0.18, 0, 3, 'ink'); S.box(0.48, 0.52, 0.48, 0.52, 3, 56, 'fog'); S.cyl(0.5, 0.5, 0.06, 54, 66, 'mist'); S.disc(0.5, 0.5, 0.05, 66, 'fog'); S.box(0.3, 0.7, 0.6, 0.9, 0, 18, 'violet'); S.poly([[0.34, 0.9, 4], [0.66, 0.9, 4], [0.66, 0.9, 14], [0.34, 0.9, 14]], 'navy'); },
  'festa-maquina-fumaca': (S, on) => { S.box(0.25, 0.75, 0.3, 0.7, 0, 16, 'ink'); S.box(0.4, 0.6, 0.7, 0.8, 6, 12, 'smoke'); if (on) { const [x, y] = S.P(0.5, 0.85, 10); for (let k = 0; k < 4; k++) S.c.ellipse(x - k * 5, y + k * 2 - 12 - k * 5, 6 + k * 2, 5 + k, 'fog'); } },
  'festa-bandeirinhas': (S) => { S.line([0.0, 24], [2.0, 24], 'beige'); const cols = ['red', 'gold', 'sky', 'green', 'pink', 'violet']; for (let k = 0; k < 10; k++) { const s = 0.05 + k * 0.19; S.c.polygon([S.P(s, 24), S.P(s + 0.14, 24), S.P(s + 0.07, 6)], cols[k % cols.length]); } },
  'festa-faixa-parabens': (S) => { S.rect(0.1, 1.9, 4, 30, 'pinkRed'); S.rect(0.1, 1.9, 8, 26, 'pink'); for (let k = 0; k < 8; k++) S.rect(0.25 + k * 0.2, 0.37 + k * 0.2, 12, 22, ['red', 'violet', 'blue', 'green', 'gold', 'orange', 'red', 'violet'][k]); },
  'festa-pisca-pisca': (S, on) => { S.line([0.0, 14], [1.0, 14], 'greenDark'); const cols = on ? ['red', 'gold', 'cyan', 'pink'] : ['redDark', 'amber', 'teal', 'violet']; for (let k = 0; k < 8; k++) { const s = 0.06 + k * 0.12; S.rect(s, s + 0.05, 6 + (k % 2) * 4, 12 + (k % 2) * 4, cols[k % 4]); } },
};

export default function generate(out) { return saveCategory(out, 'festa', items, art); }
