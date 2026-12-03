// Gatinho mascote do Ximindi (gato preto com fone gamer vermelho).
// Feito A PARTIR da arte oficial do canal (docs/referencias/mascote-gato-gamer.png):
// a imagem é reduzida para pixel art, as cores são presas a uma rampa curta da
// Resurrect 64 (preto, vermelho e brancos), e depois o contorno é limpo.
// Saídas em public/assets/sprites/mascot/:
//   mascot.png        — busto pixel art, frame 0 parado, frame 1 piscando
//   mascot-glow.png   — máscara do LED/aros do fone (o jogo faz pulsar)
//   favicon.png       — 32x32
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';
import { HEX, hexToRgb } from '../../src/art/palette.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const REF = path.join(ROOT, 'docs/referencias/mascote-gato-gamer.png');

/** Tamanho do busto em pixels (altura). Exibido ampliado x3/x4 no jogo. */
const SIZE = 128;

// Rampa permitida no mascote (4 tons de preto, 4 de vermelho, 3 claros)
const RAMP = ['ink', 'night', 'smoke', 'dusk', 'bloodDark', 'redDark', 'red', 'coral', 'fog', 'mist', 'white'];
const RAMP_RGB = RAMP.map((n) => [n, hexToRgb(HEX[n])]);

function nearest([r, g, b]) {
  let best = null; let bd = Infinity;
  for (const [n, [R, G, B]] of RAMP_RGB) {
    // distância "redmean": mais próxima da percepção humana que RGB puro
    const rm = (r + R) / 2;
    const d = (2 + rm / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - rm) / 256) * (b - B) ** 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

function loadRef() {
  const src = PNG.sync.read(fs.readFileSync(REF));
  let x0 = Infinity; let y0 = Infinity; let x1 = 0; let y1 = 0;
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
    if (src.data[(y * src.width + x) * 4 + 3] > 40) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return { src, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/**
 * O preto da arte original é quase todo igual; para ganhar 3–4 tons de pelo
 * em pixel art, os tons escuros são "abertos" antes de quantizar.
 */
function liftShadows([r, g, b]) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const isRed = r > g * 1.8 && r > 90;
  if (isRed || lum > 110) return [r, g, b];
  const k = 1.75;
  return [Math.min(255, r * k + 14), Math.min(255, g * k + 10), Math.min(255, b * k + 18)];
}

/** Reduz por média de área (com alfa pré-multiplicado) e quantiza na rampa. */
function pixelize({ src, x0, y0, w, h }) {
  const scale = h / SIZE;
  const W = Math.ceil(w / scale);
  const c = new PixelCanvas(W + 4, SIZE + 4);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < W; x++) {
    let r = 0; let g = 0; let b = 0; let a = 0; let n = 0;
    const sx0 = Math.floor(x0 + x * scale); const sx1 = Math.floor(x0 + (x + 1) * scale);
    const sy0 = Math.floor(y0 + y * scale); const sy1 = Math.floor(y0 + (y + 1) * scale);
    for (let sy = sy0; sy < sy1; sy++) for (let sx = sx0; sx < sx1; sx++) {
      if (sx >= src.width || sy >= src.height) continue;
      const o = (sy * src.width + sx) * 4;
      const al = src.data[o + 3] / 255;
      r += src.data[o] * al; g += src.data[o + 1] * al; b += src.data[o + 2] * al; a += al; n++;
    }
    if (!n || a / n < 0.5) continue;
    c.set(x + 2, y + 2, nearest(liftShadows([r / a, g / a, b / a])));
  }
  return c;
}

/** Remove pixels soltos (ruído) trocando pela cor da maioria dos vizinhos. */
function despeckle(c) {
  const out = c.clone();
  for (let y = 1; y < c.h - 1; y++) for (let x = 1; x < c.w - 1; x++) {
    const me = c.get(x, y);
    if (!me) continue;
    const n = [c.get(x + 1, y), c.get(x - 1, y), c.get(x, y + 1), c.get(x, y - 1)];
    if (n.every((v) => v !== me)) {
      const count = {};
      n.forEach((v) => { if (v) count[v] = (count[v] ?? 0) + 1; });
      const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] >= 3) out.px[y * c.w + x] = top[0];
    }
  }
  return out;
}

/** Contorno forte: borda externa sempre ink, depois anel branco de adesivo. */
function strongOutline(c) {
  const ink = HEX.ink;
  const edge = [];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (!c.get(x, y)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !c.get(x + dx, y + dy))) edge.push([x, y]);
  }
  edge.forEach(([x, y]) => { c.px[y * c.w + x] = ink; });
  c.outline('white'); // anel de adesivo, como no logo do canal
  return c;
}

// Caixas dos olhos em coordenadas da imagem de referência (1254x1254)
const EYES_REF = [
  { x0: 480, y0: 480, x1: 660, y1: 610 },
  { x0: 770, y0: 560, x1: 930, y1: 660 },
];

function blinkFrame(base, ref) {
  const scale = ref.h / SIZE;
  const f = base.clone();
  for (const e of EYES_REF) {
    const bx0 = Math.round((e.x0 - ref.x0) / scale) + 2;
    const bx1 = Math.round((e.x1 - ref.x0) / scale) + 2;
    const by0 = Math.round((e.y0 - ref.y0) / scale) + 2;
    const by1 = Math.round((e.y1 - ref.y0) / scale) + 2;
    const lid = [];
    for (let x = bx0; x <= bx1; x++) {
      let lowest = -1;
      for (let y = by0; y <= by1; y++) {
        const v = f.get(x, y);
        if (v === HEX.red || v === HEX.redDark || v === HEX.mist || v === HEX.white || v === HEX.fog || v === HEX.coral || v === HEX.bloodDark) {
          f.px[y * f.w + x] = HEX.night;
          lowest = y;
        }
      }
      if (lowest >= 0) lid.push([x, lowest]);
    }
    // pálpebra fechada: linha curva escura com reflexo
    lid.forEach(([x, y]) => { f.set(x, y, 'ink'); f.set(x, y - 1, 'ink'); f.set(x, y - 2, 'smoke'); });
  }
  return f;
}

/** Máscara de brilho: só os pixels vermelho-claros dos fones (lado esquerdo e direito). */
function glowMask(base) {
  const g = new PixelCanvas(base.w, base.h);
  for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) {
    const v = base.get(x, y);
    const isEarcup = (x < base.w * 0.33 || x > base.w * 0.78) && y > base.h * 0.25 && y < base.h * 0.68;
    if (isEarcup && (v === HEX.red || v === HEX.coral)) g.set(x, y, 'coral');
  }
  return g;
}

export default function generate(out) {
  const ref = loadRef();
  const base = strongOutline(despeckle(pixelize(ref)));
  const blink = blinkFrame(base, ref);
  sheet([base, blink]).save(`${out}/mascot/mascot.png`);
  glowMask(base).save(`${out}/mascot/mascot-glow.png`);
  // favicon 32x32: reduz o busto pegando o pixel central de cada bloco
  const fav = new PixelCanvas(32, 32);
  const k = base.h / 32;
  const off = Math.floor((base.w - base.h) / 2);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const v = base.get(Math.floor(off + x * k + k / 2), Math.floor(y * k + k / 2));
    if (v) fav.set(x, y, v);
  }
  fav.save(`${out}/mascot/favicon.png`);
  base.scaled(4).save(`${out}/mascot/preview-x4.png`);
  return [`mascot/mascot.png (${base.w}x${base.h} x2)`, 'mascot/mascot-glow.png', 'mascot/favicon.png'];
}
