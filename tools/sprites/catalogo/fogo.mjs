// Arte provisória do tema FOGO (src/catalog/items/fogo.js).
import items from '../../../src/catalog/items/fogo.js';
import { saveCategory } from './iso.mjs';
import { dark, flame, sofa } from './kit/kit.mjs';

const rock = (S, a, b, rx, h, col = 'night') => { const [x, y] = S.P(a, b, 0); S.c.ellipse(x, y - h / 2, rx, h / 2, (px, py, nx, ny) => (nx + ny > 0.4 ? 'ink' : ny < -0.4 && nx < 0 ? 'smoke' : col)); };

const art = {
  'fogo-poca-lava': (S, hot) => { S.disc(1, 1, 1.15, 0, 'ink'); S.disc(1, 1, 1.0, 0, hot ? 'orange' : 'rust'); S.disc(0.8, 0.9, 0.45, 0, hot ? 'gold' : 'orange'); S.disc(1.3, 1.25, 0.2, 0, hot ? 'sand' : 'amber'); for (const [a, b] of [[0.6, 1.3], [1.4, 0.7]]) S.disc(a, b, 0.08, 2, 'red'); },
  'fogo-braseiro': (S, on) => { S.cyl(0.5, 0.5, 0.3, 0, 24, 'ink'); S.cyl(0.5, 0.5, 0.33, 24, 28, 'smoke'); S.disc(0.5, 0.5, 0.26, 28, on ? 'orange' : 'rust'); if (on) { flame(S, 0.45, 0.5, 28, 1.1); flame(S, 0.6, 0.45, 28, 0.8); } },
  'fogo-chao-rachado': (S, hot) => { S.poly([[0.02, 0.02, 0], [0.98, 0.02, 0], [0.98, 0.98, 0], [0.02, 0.98, 0]], 'night'); const c = hot ? 'gold' : 'orange'; for (const [p, q] of [[[0.1, 0.3, 0], [0.5, 0.5, 0]], [[0.5, 0.5, 0], [0.9, 0.4, 0]], [[0.5, 0.5, 0], [0.6, 0.9, 0]], [[0.3, 0.1, 0], [0.4, 0.45, 0]]]) S.line(p, q, c); },
  'fogo-rocha-vulcanica': (S) => { rock(S, 0.5, 0.5, 26, 44); const [x, y] = S.P(0.5, 0.5, 0); S.c.line(x - 8, y - 30, x + 2, y - 14, 'orange'); S.c.line(x + 2, y - 14, x + 10, y - 22, 'orange'); },
  'fogo-trono-obsidiana': (S) => { S.box(0.1, 0.9, 0.1, 0.9, 0, 10, 'ink'); S.box(0.2, 0.8, 0.2, 0.8, 10, 24, 'night'); S.box(0.2, 0.8, 0.15, 0.3, 24, 96, 'night'); const T = S.P(0.5, 0.22, 106); const L = S.P(0.2, 0.22, 96); const R = S.P(0.8, 0.22, 96); S.c.polygon([L, T, R], 'night'); S.line([0.35, 0.3, 30], [0.4, 0.3, 80], 'orange'); S.line([0.65, 0.3, 40], [0.6, 0.3, 90], 'red'); S.box(0.25, 0.75, 0.35, 0.8, 24, 26, 'redDark'); },
  'fogo-fogueira': (S, on) => { for (let k = 0; k < 6; k++) { const ang = (k / 6) * Math.PI * 2; S.disc(0.5 + Math.cos(ang) * 0.32, 0.5 + Math.sin(ang) * 0.32, 0.09, 0, 'fog'); } S.line([0.3, 0.4, 2], [0.7, 0.6, 8], 'brown'); S.line([0.3, 0.6, 2], [0.7, 0.4, 8], 'brownDark'); flame(S, 0.5, 0.5, 6, on ? 2.2 : 0, on); if (!on) S.disc(0.5, 0.5, 0.12, 4, 'smoke'); },
  'fogo-cristal-magma': (S, on) => { const [x, y] = S.P(0.5, 0.5, 0); const c = S.c; const col = on ? 'red' : 'crimson'; c.polygon([[x - 8, y], [x - 10, y - 40], [x - 2, y - 60], [x + 4, y - 36], [x + 2, y]], col); c.polygon([[x + 2, y], [x + 6, y - 30], [x + 14, y - 42], [x + 14, y - 6]], on ? 'orange' : 'redDark'); c.polygon([[x - 6, y - 4], [x - 7, y - 36], [x - 3, y - 50], [x - 2, y - 6]], on ? 'gold' : 'red'); rock(S, 0.5, 0.55, 18, 10); },
  'fogo-mesa-basalto': (S) => { S.box(0.3, 0.6, 0.3, 0.7, 0, 22, 'night'); S.box(1.4, 1.7, 0.3, 0.7, 0, 22, 'night'); S.box(0.05, 1.95, 0.1, 0.9, 22, 28, 'smoke', { front: 'night', side: 'ink' }); S.line([0.4, 0.9, 24], [1.2, 0.9, 26], 'orange'); },
  'fogo-sofa-brasa': (S) => { sofa(S, 'night', { cushion: 'orange' }); S.line([0.3, 0.95, 4], [1.7, 0.95, 4], 'red'); },
  'fogo-vulcaozinho': (S, on) => { const L = S.P(0.1, 1.9, 0); const R = S.P(1.9, 0.1, 0); const B = S.P(1.9, 1.9, 0); const T1 = S.P(0.75, 0.9, 72); const T2 = S.P(1.15, 1.1, 72); S.c.polygon([L, B, T2, T1], 'smoke'); S.c.polygon([B, R, T2], 'night'); const [x, y] = S.P(1, 1, 74); S.c.ellipse(x, y, 14, 5, on ? 'orange' : 'rust'); if (on) { S.c.line(x - 4, y, x - 18, y + 40, 'orange'); S.c.line(x - 3, y, x - 16, y + 40, 'gold'); S.c.ellipse(x, y - 10, 5, 8, 'orange'); S.c.ellipse(x - 6, y - 20, 3, 3, 'smoke'); } },
  'fogo-tocha-chamas': (S, on) => { S.rect(0.4, 0.6, 4, 12, 'night'); S.rect(0.44, 0.56, 10, 38, 'smoke'); S.rect(0.38, 0.62, 36, 42, 'night'); if (on) { const [x, y] = S.P(0.5, 42); S.c.ellipse(x, y - 7, 7, 12, 'red'); S.c.ellipse(x, y - 5, 5, 8, 'orange'); S.c.ellipse(x, y - 3, 2, 4, 'gold'); } },
};

export default function generate(out) { return saveCategory(out, 'fogo', items, art); }
