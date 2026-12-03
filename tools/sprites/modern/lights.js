// Manchas de luz em faixas (estilo pixel art), usadas com mistura aditiva.
import { PixelCanvas, dither } from '../lib/canvas.js';
import { C } from '../lib/palette.js';

const TONES = {
  warm: [C.cream, C.yellow, C.amber],
  cool: [C.white, C.sky, C.blue2],
  white: [C.white, C.white, C.grey4],
  pink: ['#eaaded', '#ed8099', '#cf657f'],
};

/** Losango achatado 2:1 (como o piso) com 4 faixas de intensidade. */
export function lightBlob(r, tone) {
  const w = r * 2;
  const h = r;
  const cv = new PixelCanvas(w, h);
  const [c0, c1, c2] = TONES[tone];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - r) / r;
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= 1) continue;
      // alfa em degraus (sem gradiente liso)
      let a;
      let col;
      if (d < 0.25) [a, col] = [200, c0];
      else if (d < 0.5) [a, col] = [140, c1];
      else if (d < 0.75) [a, col] = [80, c2];
      else if (d < 0.9 || dither(x, y)) [a, col] = [36, c2];
      else continue;
      cv.set(x, y, col, a);
    }
  return cv;
}
