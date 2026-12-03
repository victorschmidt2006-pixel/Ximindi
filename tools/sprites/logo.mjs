// Logo "XIMINDI" em pixel art: letras grossas vermelhas com brilho,
// extrusão 3D escura, contorno escuro e borda branca de adesivo.
import { PixelCanvas } from './lib/PixelCanvas.mjs';

// Fonte própria 6x8 (traço de 2px) — só as letras que o logo usa.
const GLYPHS = {
  X: [
    'XX..XX',
    'XX..XX',
    '.XXXX.',
    '..XX..',
    '..XX..',
    '.XXXX.',
    'XX..XX',
    'XX..XX',
  ],
  I: [
    'XXXX',
    '.XX.',
    '.XX.',
    '.XX.',
    '.XX.',
    '.XX.',
    '.XX.',
    'XXXX',
  ],
  M: [
    'XX...XX',
    'XXX.XXX',
    'XXXXXXX',
    'XX.X.XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
  ],
  N: [
    'XX..XX',
    'XXX.XX',
    'XXX.XX',
    'XXXXXX',
    'XX.XXX',
    'XX.XXX',
    'XX..XX',
    'XX..XX',
  ],
  D: [
    'XXXXX.',
    'XX..XX',
    'XX..XX',
    'XX..XX',
    'XX..XX',
    'XX..XX',
    'XX..XX',
    'XXXXX.',
  ],
};

const SCALE = 4;      // cada pixel da fonte vira 3x3
const GAP = 1;        // espaço entre letras (em pixels da fonte)
const DEPTH = 4;      // extrusão 3D em pixels finais

export function renderWord(word) {
  const glyphs = [...word].map((ch) => GLYPHS[ch]);
  const wFont = glyphs.reduce((a, g) => a + g[0].length + GAP, -GAP);
  const hFont = 8;
  const pad = 3;
  const W = wFont * SCALE + pad * 2;
  const H = hFont * SCALE + DEPTH + pad * 2;
  const mask = new PixelCanvas(W, H);
  let ox = 0;
  for (const g of glyphs) {
    g.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === 'X') mask.fillRect(pad + (ox + x) * SCALE, pad + y * SCALE, SCALE, SCALE, 'red');
    }));
    ox += g[0].length + GAP;
  }
  const c = new PixelCanvas(W, H);
  // Extrusão (camadas deslocadas para baixo)
  for (let d = DEPTH; d >= 1; d--) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (mask.get(x, y)) c.set(x, y + d, d === DEPTH ? 'plum' : 'bloodDark');
    }
  }
  // Face das letras com degradê vertical em faixas (sem cores fora da paleta)
  const faceTop = pad;
  const faceH = hFont * SCALE;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!mask.get(x, y)) continue;
    const t = (y - faceTop) / faceH;
    let col = t < 0.15 ? 'coral' : t < 0.55 ? 'red' : t < 0.85 ? 'redDark' : 'crimson';
    // brilho diagonal
    if ((x - y) % 11 === 0 && t < 0.6) col = 'peach';
    c.set(x, y, col);
  }
  c.outline('ink', true);
  c.outline('white');
  return c;
}

export default function generate(out) {
  const word = renderWord('XIMINDI');
  word.save(`${out}/logo/logo.png`);
  word.scaled(4).save(`${out}/logo/preview-x4.png`);
  return [`logo/logo.png (${word.w}x${word.h})`];
}
