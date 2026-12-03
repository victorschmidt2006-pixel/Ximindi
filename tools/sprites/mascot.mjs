// Gatinho mascote do Ximindi (gato preto com fone gamer vermelho).
// Referência: docs/referencias/mascote-gato-gamer.png
// Gera public/assets/sprites/mascot/mascot.png — spritesheet 48x48, 6 frames:
//   0 parado (LED normal)   1 parado (LED aceso)
//   2 piscando (LED normal) 3 piscando (LED aceso)
//   4 orelha mexendo (LED normal) 5 orelha mexendo (LED aceso)
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';

const S = 48;
const CX = 23.5; // eixo de simetria

function mirrorX(x) { return 2 * CX - x; }

function drawEar(c, side, twitch) {
  // side: -1 esquerda, +1 direita. twitch inclina a ponta para fora.
  const m = (x) => (side < 0 ? x : mirrorX(x));
  const tipX = 7 - (twitch ? 2 : 0);
  const tipY = 3 + (twitch ? 1 : 0);
  c.polygon([[m(tipX), tipY], [m(4), 19], [m(20), 11]].map(([x, y]) => [x, y]), 'night');
  // Parte interna vermelha, com borda escura e brilho na ponta
  c.polygon([[m(tipX + 1.5), tipY + 4], [m(7), 16], [m(15.5), 11.5]], 'redDark');
  c.polygon([[m(tipX + 2), tipY + 5.5], [m(8), 15], [m(14), 11.5]], 'red');
  // Tufo de pelo saindo da orelha
  c.set(m(10), 14, 'night'); c.set(m(11), 13, 'night'); c.set(m(9), 15, 'smoke');
}

function drawHead(c) {
  c.ellipse(CX, 22.5, 15.5, 12.5, (x, y, nx, ny) => {
    if (ny > 0.72) return 'ink';
    const d = nx * nx + ny * ny;
    if (d > 0.78 && ny < 0.1 && nx < 0.3) return 'smoke'; // luz de cima-esquerda (borda)
    if (d > 0.55 && d <= 0.78 && ny < -0.5 && nx < -0.1 && (x + y) % 2 === 0) return 'smoke'; // dither
    return 'night';
  });
  // Bochechas felpudas (zigue-zague)
  for (const s of [-1, 1]) {
    const m = (x) => (s < 0 ? x : mirrorX(x));
    c.polygon([[m(9), 25], [m(5), 31], [m(10), 30], [m(8), 34], [m(14), 32], [m(13), 27]], 'night');
  }
  // Tufo no topo da cabeça
  c.polygon([[20, 11], [22, 7], [23, 11]], 'night');
  c.polygon([[24, 11], [26, 8], [27, 11]], 'night');
  c.set(22, 9, 'smoke'); c.set(26, 10, 'smoke');
}

function drawHoodie(c) {
  // Ombros/moletom preto
  c.polygon([[2, 48], [6, 39], [15, 34.5], [32, 34.5], [41, 39], [45, 48]], (x, y) => {
    if (x < 9 && y > 41) return 'ink';
    if (x > 38 && y > 41) return 'ink';
    return 'night';
  });
  // Borda vermelha do capuz (contorna o pescoço)
  c.line(6, 40, 15, 35, 'red');
  c.line(mirrorX(6), 40, mirrorX(15), 35, 'red');
  c.line(7, 40, 15, 36, 'redDark');
  c.line(mirrorX(7), 40, mirrorX(15), 36, 'redDark');
  // Gola em V
  c.line(15, 35, 21, 40, 'red');
  c.line(mirrorX(15), 35, mirrorX(21), 40, 'red');
  c.line(15, 36, 21, 41, 'redDark');
  c.line(mirrorX(15), 36, mirrorX(21), 41, 'redDark');
  c.line(22, 40, 25, 40, 'red');
  // Pelo do peito dentro do V
  c.polygon([[17, 35], [30, 35], [23.5, 40]], 'night');
  c.set(21, 36, 'smoke'); c.set(23, 37, 'smoke'); c.set(25, 36, 'smoke');
  // Cordões do capuz
  for (const x of [20, 27]) {
    c.fillRect(x, 41, 1, 4, 'red');
    c.set(x, 45, 'mist');
  }
  // Dobras do tecido
  c.line(9, 44, 12, 47, 'ink');
  c.line(mirrorX(9), 44, mirrorX(12), 47, 'ink');
}

function drawHeadband(c) {
  for (let y = 4; y < 20; y++) {
    for (let x = 3; x < 45; x++) {
      const nx = (x + 0.5 - (CX + 0.5)) / 17.5;
      const ny = (y + 0.5 - 23) / 16;
      const d = Math.hypot(nx, ny);
      if (d >= 0.9 && d <= 1.04) {
        const col = d > 1.0 ? 'coral' : d < 0.95 ? 'redDark' : 'red';
        c.set(x, y, col);
      }
    }
  }
}

function drawEarcup(c, side, ledColor) {
  const cx = side < 0 ? 6 : mirrorX(6);
  const cy = 23.5;
  c.ellipse(cx, cy, 4.6, 7, (x, y, nx, ny) => {
    const d = Math.hypot(nx, ny);
    if (d > 0.82) return nx * side > 0.2 ? 'redDark' : (ny < -0.4 ? 'coral' : 'red');
    if (d > 0.66) return 'ink';
    if (d > 0.48) return 'red';
    return 'ink';
  });
  // LED no centro do fone
  c.fillRect(Math.round(cx) - 1, cy - 1, 2, 2, ledColor);
  if (ledColor === 'coral') c.set(Math.round(cx) - 1, cy - 1, 'white');
}

const EYE = [
  'OOO......',
  'OWWOOOO..',
  '.OWRRRDOO',
  '.OWRRKRWO',
  '..OODDOO.',
  '....OO...',
];
const EYE_CLOSED = [
  '.........',
  'OOO......',
  '..OOOOO..',
  '.....OOOO',
  '.........',
  '.........',
];

function mirrorRows(rows) { return rows.map((r) => [...r].reverse().join('')); }

function drawFace(c, blink) {
  const eye = blink ? EYE_CLOSED : EYE;
  const legend = { O: 'ink', W: 'mist', R: 'red', D: 'redDark', K: 'ink' };
  c.stamp(11, 18, eye, legend);
  c.stamp(28, 18, mirrorRows(eye), legend);
  if (!blink) { c.set(14, 20, 'white'); c.set(31, 20, 'white'); } // brilho no olho
  // Nariz
  c.stamp(22, 26, ['OOOO', '.OO.'], { O: 'ink' });
  c.set(22, 26, 'smoke');
  // Boca "w" e presinha
  c.stamp(18, 28, [
    'O....OO....O',
    '.OOOO..OOOO.',
    '...W........',
    '...M........',
  ], { O: 'ink', W: 'white', M: 'mist' });
  // Bigodes
  c.line(16, 26, 12, 25, 'fog');
  c.line(16, 27, 12, 28, 'fog');
  c.line(mirrorX(16), 26, mirrorX(12), 25, 'fog');
  c.line(mirrorX(16), 27, mirrorX(12), 28, 'fog');
}

function drawMic(c) {
  // Haste saindo do fone direito até a boca
  c.line(39, 30, 36, 33, 'ink');
  c.line(36, 33, 32, 34, 'ink');
  c.stamp(28, 33, ['ORRR', 'ODDO'], { O: 'ink', R: 'red', D: 'redDark' });
  c.set(29, 33, 'coral');
}

function frame({ blink = false, twitch = false, led = false } = {}) {
  const c = new PixelCanvas(S, S);
  drawHoodie(c);
  drawEar(c, -1, twitch);
  drawEar(c, 1, false);
  drawHead(c);
  drawHeadband(c);
  drawFace(c, blink);
  const ledColor = led ? 'coral' : 'pinkRed';
  drawEarcup(c, -1, ledColor);
  drawEarcup(c, 1, ledColor);
  drawMic(c);
  c.outline('ink');
  return c;
}

/** Versão "adesivo": contorno branco extra (como no logo do canal). */
function sticker(c) {
  const s = new PixelCanvas(c.w + 2, c.h + 2);
  s.blit(c, 1, 1);
  s.outline('white');
  return s;
}

export default function generate(out) {
  const frames = [
    frame({}), frame({ led: true }),
    frame({ blink: true }), frame({ blink: true, led: true }),
    frame({ twitch: true }), frame({ twitch: true, led: true }),
  ];
  sheet(frames).save(`${out}/mascot/mascot.png`);
  sheet(frames.map(sticker)).save(`${out}/mascot/mascot-sticker.png`);
  frames[0].save(`${out}/mascot/favicon.png`);
  frames[0].scaled(8).save(`${out}/mascot/preview-x8.png`);
  return ['mascot/mascot.png (48x48 x6)', 'mascot/mascot-sticker.png (50x50 x6)'];
}
