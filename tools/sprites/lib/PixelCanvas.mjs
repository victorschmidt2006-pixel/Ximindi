// Mini "tela de pixels" para desenhar sprites por código e salvar em PNG.
// Toda cor passa por checagem: só cores da Resurrect 64 são aceitas.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { hexToRgb, inPalette, HEX } from '../../../src/art/palette.js';

/** Aceita nome da paleta ('red') ou '#rrggbb'. */
export function color(c) {
  const hex = c.startsWith('#') ? c : HEX[c];
  if (!hex) throw new Error(`Cor desconhecida: ${c}`);
  if (!inPalette(hex)) throw new Error(`Cor fora da Resurrect 64: ${hex}`);
  return hex.toLowerCase();
}

export class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Array(w * h).fill(null); // null = transparente
  }

  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inside(x, y) ? this.px[y * this.w + x] : null; }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (this.inside(x, y)) this.px[y * this.w + x] = c === null ? null : color(c);
  }
  clear(x, y) { if (this.inside(x, y)) this.px[y * this.w + x] = null; }

  fillRect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
  }

  /** Elipse preenchida. fn(x,y,nx,ny) opcional devolve a cor por pixel (para sombreamento). */
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) {
          const col = typeof c === 'function' ? c(x, y, nx, ny) : c;
          if (col) this.set(x, y, col);
        }
      }
    }
  }

  /** Polígono preenchido (regra par-ímpar, amostrando o centro do pixel). */
  polygon(points, c) {
    const ys = points.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = 0; x < this.w; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        let inside = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i];
          const [xj, yj] = points[j];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
      }
    }
  }

  /** Linha de 1px (Bresenham). */
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** Desenha um mapa ASCII: cada caractere vira uma cor via legenda ('.' = pula). */
  stamp(x, y, rows, legend) {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (ch === '.' || ch === ' ') return;
        const c = legend[ch];
        if (c === undefined) throw new Error(`Legenda sem '${ch}'`);
        if (c === null) this.clear(x + i, y + j); else this.set(x + i, y + j, c);
      });
    });
  }

  /** Contorno externo: pinta de c todo pixel vazio vizinho (4 ou 8 direções) de um pixel cheio. */
  outline(c, diagonal = false) {
    const add = [];
    const n = diagonal
      ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
      : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y)) continue;
        if (n.some(([dx, dy]) => this.get(x + dx, y + dy))) add.push([x, y]);
      }
    }
    add.forEach(([x, y]) => this.set(x, y, c));
  }

  /** Copia outro canvas para dentro deste. */
  blit(src, ox, oy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const c = src.get(x, y);
      if (c) this.px[(oy + y) * this.w + (ox + x)] = c;
    }
  }

  clone() {
    const c = new PixelCanvas(this.w, this.h);
    c.px = this.px.slice();
    return c;
  }

  /** Amplia por fator inteiro (pixel perfeito). */
  scaled(f) {
    const c = new PixelCanvas(this.w * f, this.h * f);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.px[y * c.w + x] = this.get(Math.floor(x / f), Math.floor(y / f));
    return c;
  }

  toPNG() {
    const png = new PNG({ width: this.w, height: this.h });
    this.px.forEach((c, i) => {
      const o = i * 4;
      if (!c) { png.data[o + 3] = 0; return; }
      const [r, g, b] = hexToRgb(c);
      png.data[o] = r; png.data[o + 1] = g; png.data[o + 2] = b; png.data[o + 3] = 255;
    });
    return PNG.sync.write(png);
  }

  save(file) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, this.toPNG());
  }
}

/** Junta frames lado a lado numa spritesheet horizontal. */
export function sheet(frames) {
  const w = frames[0].w;
  const h = frames[0].h;
  const out = new PixelCanvas(w * frames.length, h);
  frames.forEach((f, i) => out.blit(f, i * w, 0));
  return out;
}
