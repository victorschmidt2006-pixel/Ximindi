// Tela de pixels simples para desenhar sprites isométricos por código.
// Convenção isométrica 2:1: 1 tile = 32 unidades de mundo em X e em Y,
// que viram um losango de 64x32 px na tela (veja iso()).
import { hexToRgb, C } from './palette.js';

export class PixelCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  set(x, y, hex, alpha = 255) {
    x |= 0;
    y |= 0;
    if (!this.inside(x, y) || !hex) return;
    const [r, g, b] = hexToRgb(hex);
    const i = (y * this.width + x) * 4;
    this.data[i] = r;
    this.data[i + 1] = g;
    this.data[i + 2] = b;
    this.data[i + 3] = alpha;
  }

  alphaAt(x, y) {
    if (!this.inside(x, y)) return 0;
    return this.data[(y * this.width + x) * 4 + 3];
  }

  get(x, y) {
    if (!this.inside(x, y)) return null;
    const i = (y * this.width + x) * 4;
    if (this.data[i + 3] === 0) return null;
    const h = (v) => v.toString(16).padStart(2, '0');
    return `#${h(this.data[i])}${h(this.data[i + 1])}${h(this.data[i + 2])}`;
  }

  clear(x, y) {
    if (!this.inside(x, y)) return;
    this.data[(y * this.width + x) * 4 + 3] = 0;
  }

  rect(x, y, w, h, hex) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, hex);
  }

  /** Preenche um polígono (amostra no centro do pixel). fn(x,y) pode devolver a cor por pixel. */
  poly(points, hexOrFn) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const x0 = Math.floor(Math.min(...xs));
    const x1 = Math.ceil(Math.max(...xs));
    const y0 = Math.floor(Math.min(...ys));
    const y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (pointInPoly(x + 0.5, y + 0.5, points)) {
          const c = typeof hexOrFn === 'function' ? hexOrFn(x, y) : hexOrFn;
          if (c) this.set(x, y, c);
        }
      }
    }
  }

  line(x0, y0, x1, y1, hex) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, hex);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  /** Linha isométrica limpa no padrão 2:1 (2 px de lado, 1 px de altura). */
  isoLine(x0, y0, steps, dirX, dirY, hex) {
    for (let i = 0; i < steps; i++) {
      this.set(x0 + i * dirX, y0 + Math.floor(i / 2) * dirY, hex);
    }
  }

  circle(cx, cy, r, hex) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, hex);
  }

  ellipse(cx, cy, rx, ry, hex) {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++)
        if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) this.set(cx + x, cy + y, hex);
  }

  /** Contorno externo de 1 px em volta de tudo que é opaco (o "contorno escuro" do estilo). */
  outline(hex = C.ink) {
    const marks = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.alphaAt(x, y) > 0) continue;
        if (
          this.alphaAt(x + 1, y) > 0 ||
          this.alphaAt(x - 1, y) > 0 ||
          this.alphaAt(x, y + 1) > 0 ||
          this.alphaAt(x, y - 1) > 0
        )
          marks.push([x, y]);
      }
    }
    for (const [x, y] of marks) this.set(x, y, hex);
  }

  /** Copia outra tela por cima desta. */
  blit(src, ox, oy) {
    for (let y = 0; y < src.height; y++)
      for (let x = 0; x < src.width; x++) {
        const i = (y * src.width + x) * 4;
        if (src.data[i + 3] === 0) continue;
        const tx = ox + x;
        const ty = oy + y;
        if (!this.inside(tx, ty)) continue;
        const j = (ty * this.width + tx) * 4;
        this.data.set(src.data.subarray(i, i + 4), j);
      }
  }

  /** Recorta uma região para uma nova tela. */
  crop(x, y, w, h) {
    const out = new PixelCanvas(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!this.inside(x + i, y + j)) continue;
        const s = ((y + j) * this.width + x + i) * 4;
        out.data.set(this.data.subarray(s, s + 4), (j * w + i) * 4);
      }
    return out;
  }
}

export function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Projeta um ponto 3D de mundo (x, y, z) para a tela, com origem (ox, oy). */
export function iso(ox, oy, x, y, z = 0) {
  return [ox + (x - y), oy + (x + y) / 2 - z];
}

/**
 * Desenha uma caixa isométrica. Faces visíveis: topo, face "Y" (frente-esquerda)
 * e face "X" (frente-direita). Cada face aceita cor ou função (x,y)=>cor.
 */
export function isoBox(cv, ox, oy, x, y, z, sx, sy, sz, { top, left, right }) {
  const P = (a, b, c) => iso(ox, oy, a, b, c);
  // face esquerda (y = y+sy)
  if (left)
    cv.poly([P(x, y + sy, z), P(x + sx, y + sy, z), P(x + sx, y + sy, z + sz), P(x, y + sy, z + sz)], left);
  // face direita (x = x+sx)
  if (right)
    cv.poly([P(x + sx, y, z), P(x + sx, y + sy, z), P(x + sx, y + sy, z + sz), P(x + sx, y, z + sz)], right);
  if (top)
    cv.poly([P(x, y, z + sz), P(x + sx, y, z + sz), P(x + sx, y + sy, z + sz), P(x, y + sy, z + sz)], top);
}

/** Ruído determinístico (para textura de madeira, tecido etc.). */
export function hash(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Xadrez 50% para dithering. */
export function dither(x, y) {
  return (x + y) % 2 === 0;
}
