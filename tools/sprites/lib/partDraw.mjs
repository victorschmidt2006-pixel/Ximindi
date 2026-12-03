// Pequena biblioteca de desenho por "partes" para os sprites dos avatares.
// Cada parte é uma máscara preenchida com uma rampa (sombra/base/luz) da
// paleta Resurrect 64, com sombreamento automático (luz vindo de cima à
// esquerda) e contorno escuro automático em volta da camada.
// Sem dependências: o PNG é codificado com zlib do próprio Node.
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';

// ---- Paleta Resurrect 64 (Lospec) ----------------------------------------
export const R64 = [
  '2e222f', '3e3546', '625565', '966c6c', 'ab947a', '694f62', '7f708a', '9babb2',
  'c7dcd0', 'ffffff', '6e2727', 'b33831', 'ea4f36', 'f57d4a', 'ae2334', 'e83b3b',
  'fb6b1d', 'f79617', 'f9c22b', '7a3045', '9e4539', 'cd683d', 'e6904e', 'fbb954',
  '4c3e24', '676633', 'a2a947', 'd5e04b', 'fbff86', '165a4c', '239063', '1ebc73',
  '91db69', 'cddf6c', '313638', '374e4a', '547e64', '92a984', 'b2ba90', '0b5e65',
  '0b8a8f', '0eaf9b', '30e1b9', '8ff8e2', '323353', '484a77', '4d65b4', '4d9be6',
  '8fd3ff', '45293f', '6b3e75', '905ea9', 'a884f3', 'eaaded', '753c54', 'a24b6f',
  'cf657f', 'ed8099', '831c5d', 'c32454', 'f04f78', 'f68181', 'fca790', 'fdcbb0',
];
const R64SET = new Set(R64);

// ---- Máscaras --------------------------------------------------------------
export class Mask {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Uint8Array(w * h); }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.a[y * this.w + x] === 1; }
  set(x, y, v = 1) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = v; return this; }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.a[y * this.w + x]) fn(x, y); }
  count() { let n = 0; for (const v of this.a) n += v; return n; }
  clone() { const m = new Mask(this.w, this.h); m.a.set(this.a); return m; }
  or(o) { const m = this.clone(); for (let i = 0; i < m.a.length; i++) m.a[i] |= o.a[i]; return m; }
  sub(o) { const m = this.clone(); for (let i = 0; i < m.a.length; i++) if (o.a[i]) m.a[i] = 0; return m; }
  and(o) { const m = this.clone(); for (let i = 0; i < m.a.length; i++) m.a[i] &= o.a[i]; return m; }
  shift(dx, dy) { const m = new Mask(this.w, this.h); this.each((x, y) => m.set(x + dx, y + dy)); return m; }
}

// W, H: tamanho real do frame em pixels. k: escala do desenho — as formas
// recebem coordenadas "de projeto" (grade 40x64) e são rasterizadas em k vezes
// a resolução, com curvas e contornos finos de 1 pixel real.
export function makeShapes(W, H, k = 1) {
  const S = {
    k,
    empty: () => new Mask(W, H),
    rect(x0, y0, x1, y1) {
      const m = new Mask(W, H);
      const ax = Math.min(x0, x1) * k, bx = Math.max(x0, x1) * k + k - 1;
      const ay = Math.min(y0, y1) * k, by = Math.max(y0, y1) * k + k - 1;
      for (let y = Math.round(ay); y <= Math.round(by); y++) for (let x = Math.round(ax); x <= Math.round(bx); x++) m.set(x, y);
      return m;
    },
    // elipse pelo centro (aceita .5) e raios
    ellipse(cx, cy, rx, ry) {
      const m = new Mask(W, H);
      cx *= k; cy *= k; rx *= k; ry *= k;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) m.set(x, y);
      }
      return m;
    },
    // retângulo com cantos arredondados (inclusivo)
    rrect(x0, y0, x1, y1, r) {
      const m = new Mask(W, H);
      x0 = Math.round(x0 * k); y0 = Math.round(y0 * k); x1 = Math.round(x1 * k + k - 1); y1 = Math.round(y1 * k + k - 1); r *= k;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + r * 0.6) m.set(x, y);
      }
      return m;
    },
    poly(pts) {
      const m = new Mask(W, H);
      pts = pts.map(([a, b]) => [a * k, b * k]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const px = x + 0.5, py = y + 0.5; let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) m.set(x, y);
      }
      return m;
    },
    line(x0, y0, x1, y1) {
      const m = new Mask(W, H);
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * k;
      for (let i = 0; i <= n; i++) m.set(Math.round((x0 + ((x1 - x0) * i) / n) * k), Math.round((y0 + ((y1 - y0) * i) / n) * k));
      return m;
    },
    pts(list) { const m = new Mask(W, H); for (const [x, y] of list) for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) m.set(x * k + i, y * k + j); return m; },
  };
  return S;
}

// ---- Camada ----------------------------------------------------------------
// Rampa: { d: escuro extra (opcional), s: sombra, b: base, l: luz, h: brilho (opcional) }
export class Layer {
  // w, h: pixels reais. scale: dot/detail recebem coordenadas de projeto e
  // pintam um bloco scale x scale; fdot/fdetail pintam um pixel real (detalhe fino).
  constructor(w, h, { outline = '2e222f', scale = 1 } = {}) {
    this.k = scale;
    this.w = w; this.h = h; this.px = new Array(w * h).fill(null);
    this.union = new Mask(w, h); this.outlineColor = outline;
    this.noOutline = new Mask(w, h); // pixels que não recebem contorno
    this.ramp = new Array(w * h).fill(null); // rampa de cada pixel (para o contorno seletivo)
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : null; }
  fdot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return this;
    this.px[y * this.w + x] = c; this.union.set(x, y); return this;
  }
  // pinta pixels sem entrar na silhueta (sem gerar contorno ao redor)
  fdetail(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; this.px[y * this.w + x] = c; return this; }
  dot(x, y, c) { const k = this.k; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.fdot(x * k + i, y * k + j, c); return this; }
  detail(x, y, c) { const k = this.k; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.fdetail(x * k + i, y * k + j, c); return this; }
  fill(mask, c) { mask.each((x, y) => this.fdot(x, y, c)); return this; }
  paint(mask, c) { mask.each((x, y) => { if (this.get(x, y)) this.fdetail(x, y, c); }); return this; }
  // parte com sombreamento automático
  // soft: segunda faixa de sombra pontilhada (dither) nas partes grandes,
  // para o volume ficar suave em vez de "chapado".
  // Com escala 2: faixa de luz (topo/esquerda), base, sombra larga embaixo/à
  // direita com transição pontilhada, e sombra profunda na borda: 4 tons.
  part(mask, ramp, { light = true, shade = true, deep = true, soft = mask.count() > 30 * this.k * this.k } = {}) {
    const k = this.k;
    const out = (x, y) => !mask.has(x, y);
    mask.each((x, y) => {
      let c = ramp.b;
      const outR = out(x + 1, y), outB = out(x, y + 1);
      const outL = out(x - 1, y), outT = out(x, y - 1);
      const nearR = (n) => out(x + n, y) || out(x, y + n);
      const nearL = (n) => out(x - n, y) || out(x, y - n);
      const chk = (x + y) % 2 === 0;
      if (soft && shade && ramp.s && nearR(k + 1) && chk) c = ramp.s;
      if (soft && light && ramp.l && nearL(k + 1) && !nearR(k + 1) && chk) c = ramp.l;
      if (light && ramp.l && (k > 1 ? nearL(k) && !nearR(2) : (outL || outT))) c = ramp.l;
      if (shade && ramp.s && (k > 1 ? nearR(k) : (outR || outB))) c = ramp.s;
      if (deep && ramp.d && (k > 1 ? (outR || outB) && !(outL || outT) : outR && outB)) c = ramp.d;
      this.fdot(x, y, c);
      this.ramp[y * this.w + x] = ramp;
    });
    return this;
  }
  finalize() {
    if (!this.outlineColor) return this;
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.union.has(x, y)) continue;
      if (this.union.has(x + 1, y) || this.union.has(x - 1, y) || this.union.has(x, y + 1) || this.union.has(x, y - 1)) {
        let ok = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.union.has(x + dx, y + dy) && !this.noOutline.has(x + dx, y + dy)) ok = true;
        if (ok) add.push([x, y]);
      }
    }
    // Contorno seletivo: do lado iluminado (em cima/à esquerda da forma) usa o
    // tom mais escuro da rampa vizinha; embaixo/à direita fica o contorno escuro.
    for (const [x, y] of add) {
      let c = this.outlineColor;
      const below = this.union.has(x, y + 1) ? this.ramp[(y + 1) * this.w + x] : null;
      const right = this.union.has(x + 1, y) ? this.ramp[y * this.w + x + 1] : null;
      const lit = below || right;
      const dark = this.union.has(x, y - 1) || this.union.has(x - 1, y);
      if (lit && lit.d && !dark) c = lit.d;
      this.px[y * this.w + x] = c;
    }
    return this;
  }
  // desenha outra camada por cima
  over(o, dx = 0, dy = 0) {
    dx *= this.k; dy *= this.k;
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
      const c = o.px[y * o.w + x]; if (c) { const tx = x + dx, ty = y + dy; if (tx >= 0 && ty >= 0 && tx < this.w && ty < this.h) this.px[ty * this.w + tx] = c; }
    }
    return this;
  }
  mirrored() {
    const m = new Layer(this.w, this.h, { outline: null, scale: this.k });
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) m.px[y * this.w + (this.w - 1 - x)] = this.px[y * this.w + x];
    return m;
  }
}

// ---- Folha de sprites ------------------------------------------------------
export class Sheet {
  constructor(fw, fh, cols, rows) {
    this.fw = fw; this.fh = fh; this.cols = cols; this.rows = rows;
    this.w = fw * cols; this.h = fh * rows; this.px = new Array(this.w * this.h).fill(null);
  }
  put(layer, col, row) {
    for (let y = 0; y < layer.h; y++) for (let x = 0; x < layer.w; x++) {
      const c = layer.px[y * layer.w + x]; if (c) this.px[(row * this.fh + y) * this.w + col * this.fw + x] = c;
    }
  }
  isEmpty() { return this.px.every((c) => !c); }
  save(file, scale = 1) {
    for (const c of this.px) if (c && !R64SET.has(c)) throw new Error(`Cor fora da Resurrect 64: #${c} em ${file}`);
    writePNG(file, this.w, this.h, this.px, scale);
  }
}

export function writePNG(file, w, h, px, scale = 1) {
  const W = w * scale, H = h * scale;
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 4 + 1)] = 0;
    for (let x = 0; x < W; x++) {
      const c = px[Math.floor(y / scale) * w + Math.floor(x / scale)];
      const o = y * (W * 4 + 1) + 1 + x * 4;
      if (c) { raw[o] = parseInt(c.slice(0, 2), 16); raw[o + 1] = parseInt(c.slice(2, 4), 16); raw[o + 2] = parseInt(c.slice(4, 6), 16); raw[o + 3] = 255; }
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}
