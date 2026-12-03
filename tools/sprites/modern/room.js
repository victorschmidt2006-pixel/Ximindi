// Casca do quarto (maquete cortada) e decoração de parede do tema Moderno — v2 (tile 128x64).
//
// Convenção de encaixe de TODAS as peças deste arquivo: a imagem tem uma âncora que
// corresponde ao vértice de cima do losango do tile (gx, gy) indicado, ou seja,
// room.toScreen(gx, gy) + (0, -32). O manifest guarda origin normalizada e offset {0,-32}.
import { PixelCanvas, iso, isoBox, hash, dither } from '../lib/canvas.js';
import { RAMPS, outlineSelective, roundOff, rampAt, darker } from '../lib/shade.js';

export const WALL_H = 240; // altura da parede em px
export const WALL_T = 12; // espessura da parede (unidades de mundo)
export const SLAB = 28; // espessura do piso (px)
const U = 64;

/** Tela grande com âncora; no fim recortamos para o conteúdo. */
function piece(w = 320, h = 420, ax = 160, ay = 300) {
  const cv = new PixelCanvas(w, h);
  const P = (x, y, z = 0) => iso(ax, ay, x, y, z);
  const box = (x, y, z, sx, sy, sz, faces) => isoBox(cv, ax, ay, x, y, z, sx, sy, sz, faces);
  /** Recorta para o conteúdo e devolve { cv, origin }. */
  const done = () => {
    let x0 = w,
      y0 = h,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (cv.alphaAt(x, y) > 0) {
          x0 = Math.min(x0, x);
          y0 = Math.min(y0, y);
          x1 = Math.max(x1, x);
          y1 = Math.max(y1, y);
        }
    if (x1 < 0) return { cv: new PixelCanvas(1, 1), origin: { x: 0, y: 0 } };
    // mantém a âncora dentro da imagem para o Phaser não se perder
    x0 = Math.min(x0, ax);
    x1 = Math.max(x1, ax);
    y0 = Math.min(y0, ay);
    y1 = Math.max(y1, ay);
    const out = cv.crop(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    return { cv: out, origin: { x: (ax - x0) / out.width, y: (ay - y0) / out.height } };
  };
  return { cv, P, box, done, ax, ay };
}

/** Coordenadas de mundo (x,y) de um pixel do piso relativo ao vértice de cima. */
function floorWorld(px, py) {
  return [py + px / 2, py - px / 2];
}

// ---------------------------------------------------------------- piso

/** Taco de madeira 128x64 em tons de marrom-ameixa, com juntas, veios e brilho. */
export function floorTile(variant = 0) {
  const cv = new PixelCanvas(128, 64);
  const ramp = ['#ab947a', '#966c6c', '#694f62', '#45293f'];
  cv.poly(
    [
      [64, 0],
      [128, 32],
      [64, 64],
      [0, 32],
    ],
    (x, y) => {
      const [wx, wy] = floorWorld(x + 0.5 - 64, y + 0.5);
      const row = Math.floor(wy / 16);
      const inRow = wy - row * 16;
      const offset = ((row * 3 + variant * 5) % 4) * 32;
      const along = (wx + offset + 256) % 128;
      const plank = row * 31 + Math.floor((wx + offset + 256) / 128) + variant * 7;
      if (inRow < 1) return ramp[3]; // junta longa
      if (along < 1.5) return ramp[3]; // junta de topo
      if (along < 2.5) return ramp[2];
      const tone = hash(plank, 1, 3);
      let base = tone < 0.25 ? ramp[2] : ramp[1];
      // brilho na borda de cima da tábua (luz vem de trás)
      if (inRow < 2.2) return base === ramp[1] ? ramp[0] : ramp[1];
      if (inRow > 14.5) return ramp[2];
      // veios longos e nós
      const g = Math.sin(wx * 0.18 + plank * 1.7 + Math.sin(wx * 0.05) * 2) + (inRow - 8) * 0.12;
      if (Math.abs(g) < 0.08) return base === ramp[1] ? ramp[2] : ramp[3];
      if (hash(Math.floor(wx / 2), Math.floor(inRow), plank) > 0.985) return ramp[0];
      return base;
    },
  );
  return cv;
}

// ---------------------------------------------------------------- paredes

const WALL = {
  right: { main: '#7f708a', light: '#9babb2', shade: '#625565', panel: '#694f62', panelL: '#7f708a', panelD: '#45293f' },
  left: { main: '#694f62', light: '#7f708a', shade: '#45293f', panel: '#45293f', panelL: '#694f62', panelD: '#2e222f' },
};

/** Cor da parede num ponto (t ao longo da parede 0..64, z altura). */
function wallColor(side, t, z, x, y, cell) {
  const c = WALL[side];
  const H = WALL_H;
  if (z < 3) return c.panelD; // encontro com o piso
  if (z < 14) return z < 5 ? '#45293f' : z > 12 ? '#7f708a' : '#625565'; // rodapé
  if (z < 84) {
    // lambri ripado na parte de baixo
    const s = Math.floor(t + cell * 64) % 8;
    if (z > 80) return z > 82 ? c.light : c.panelL; // moldura do lambri
    if (s === 0) return c.panelD;
    if (s === 1) return c.panelL;
    return z < 20 ? c.panelD : c.panel;
  }
  if (z > H - 10) return z > H - 3 ? c.shade : c.light; // sanca
  // reboco com textura bem sutil e luz que desce da sanca
  const n = hash(Math.floor((t + cell * 64) / 2), Math.floor(z / 2), side === 'right' ? 3 : 4);
  if (z > H - 40 && dither(x, y) && z > H - 26) return c.light;
  if (n > 0.93) return c.shade;
  if (n > 0.88 && dither(x, y)) return c.light;
  return c.main;
}

/** Célula de parede (com espessura no topo, como maquete cortada). */
export function wallCell(side, cell = 0) {
  const p = piece();
  const { cv, P } = p;
  const H = WALL_H;
  const T = WALL_T;
  const face =
    side === 'right'
      ? [P(0, 0, 0), P(U, 0, 0), P(U, 0, H), P(0, 0, H)]
      : [P(0, 0, 0), P(0, U, 0), P(0, U, H), P(0, 0, H)];
  cv.poly(face, (x, y) => {
    const t = side === 'right' ? x - p.ax : p.ax - x;
    const z = p.ay + t / 2 - y;
    return wallColor(side, t, z, x, y, cell);
  });
  // topo cortado da parede
  const cap =
    side === 'right'
      ? [P(-(cell === 0 ? T : 0), 0, H), P(U, 0, H), P(U, -T, H), P(-(cell === 0 ? T : 0), -T, H)]
      : [P(0, 0, H), P(0, U, H), P(-T, U, H), P(-T, 0, H)];
  cv.poly(cap, '#3e3546');
  // filete de luz na quina interna do corte
  cv.poly(
    side === 'right'
      ? [P(0, 0, H), P(U, 0, H), P(U, -1.5, H), P(0, -1.5, H)]
      : [P(0, 0, H), P(0, U, H), P(-1.5, U, H), P(-1.5, 0, H)],
    '#625565',
  );
  return p.done();
}

/** Ponta da parede (corte transversal) no fim da parede direita (x = W*64) ou esquerda (y = D*64). */
export function wallEnd(side) {
  const p = piece();
  const { cv, P } = p;
  const H = WALL_H;
  const T = WALL_T;
  if (side === 'right') {
    // face voltada para +x em x=64 (do tile), de y=-T a 0
    cv.poly([P(U, -T, -SLAB), P(U, 0, -SLAB), P(U, 0, H), P(U, -T, H)], (x, y) => (y % 7 === 0 ? '#3e3546' : '#45293f'));
  } else {
    cv.poly([P(-T, U, -SLAB), P(0, U, -SLAB), P(0, U, H), P(-T, U, H)], (x, y) => (y % 7 === 0 ? '#45293f' : '#694f62'));
  }
  return p.done();
}

/** Borda do piso (espessura da maquete) na frente: side 'left' (y = 64) ou 'right' (x = 64). */
export function slabEdge(side, withWall = false) {
  const p = piece();
  const { cv, P } = p;
  const T = withWall ? WALL_T : 0;
  const plankLine = (z) => z > -3;
  if (side === 'left') {
    cv.poly([P(-T, U, -SLAB), P(U, U, -SLAB), P(U, U, 0), P(-T, U, 0)], (x, y) => {
      const z = p.ay + (x - p.ax) / 2 + U - y; // aproximado
      if (plankLine(-(p.ay - y + (x - p.ax) / 2 - U))) return '#966c6c';
      return dither(x, y) && y % 3 === 0 ? '#694f62' : '#45293f';
    });
    // linha clara do taco na borda
    for (let x = -T; x < U; x++) {
      const [a, b] = P(x, U, 0);
      cv.set(a, b, '#ab947a');
      cv.set(a, b + 1, '#966c6c');
      cv.set(a, b + 2, '#694f62');
    }
  } else {
    cv.poly([P(U, -T, -SLAB), P(U, U, -SLAB), P(U, U, 0), P(U, -T, 0)], (x, y) =>
      dither(x, y) && y % 3 === 0 ? '#45293f' : '#2e222f',
    );
    for (let y = -T; y < U; y++) {
      const [a, b] = P(U, y, 0);
      cv.set(a, b, '#966c6c');
      cv.set(a, b + 1, '#694f62');
      cv.set(a, b + 2, '#45293f');
    }
  }
  return p.done();
}

// ---------------------------------------------------------------- janela com cortinas

const WIN = { x0: 26, x1: 104, z0: 96, z1: 196 };

/** Vista da janela (2 células na parede direita). night=false dia, true noite. Emissiva. */
export function windowView(night) {
  const p = piece();
  const { cv, P } = p;
  const { x0, x1, z0, z1 } = WIN;
  const bld = (t) => {
    // silhuetas de prédios em 2 planos
    const far = [22, 30, 18, 36, 26, 40, 20, 32, 28][Math.floor(t / 9) % 9];
    const near = [10, 16, 8, 22, 14, 12, 18][Math.floor((t + 4) / 12) % 7];
    return { far, near };
  };
  cv.poly([P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)], (x, y) => {
    const t = x - p.ax - x0;
    const z = p.ay + (x - p.ax) / 2 - y - z0; // 0 embaixo
    const k = z / (z1 - z0);
    const { far, near } = bld(t);
    if (!night) {
      if (z < near) {
        if (Math.floor(t) % 5 === 1 && Math.floor(z) % 4 === 2) return '#c7dcd0';
        return '#9babb2';
      }
      if (z < far) return Math.floor(t) % 6 === 2 && Math.floor(z) % 5 === 1 ? '#ffffff' : '#c7dcd0';
      // céu: rosado perto do horizonte, azul em cima, nuvens
      const cloud = Math.sin(t * 0.25) * 3 + Math.sin(t * 0.09 + 1) * 4;
      if (Math.abs(z - 70 - cloud) < 3 && t > 10 && t < 60) return '#ffffff';
      if (Math.abs(z - 74 - cloud) < 2 && t > 16 && t < 48) return '#ffffff';
      return rampAt(['#eaaded', '#8fd3ff', '#8fd3ff', '#4d9be6'], k, x, y);
    }
    // noite
    if (z < near) {
      const lit = hash(Math.floor(t / 3), Math.floor(z / 3), 9) > 0.62 && Math.floor(t) % 3 !== 0 && Math.floor(z) % 3 !== 0;
      if (lit) return hash(Math.floor(t / 3), Math.floor(z / 3), 2) > 0.5 ? '#f9c22b' : '#fbb954';
      return '#2e222f';
    }
    if (z < far) {
      const lit = hash(Math.floor(t / 2), Math.floor(z / 3), 5) > 0.75 && Math.floor(t) % 2 === 0 && Math.floor(z) % 3 === 1;
      if (lit) return hash(Math.floor(t / 2), Math.floor(z / 3), 6) > 0.6 ? '#8fd3ff' : '#f68181';
      return '#3e3546';
    }
    // letreiro neon rosa num prédio
    const moon = (t - 58) ** 2 + ((z - 82) * 1.1) ** 2;
    if (moon < 30) return moon < 14 ? '#fbff86' : '#f9c22b';
    if (hash(Math.floor(t), Math.floor(z), 77) > 0.975 && k > 0.45) return '#ffffff';
    return rampAt(['#a24b6f', '#6b3e75', '#45293f', '#323353', '#2e222f'], Math.min(1, k * 1.2), x, y);
  });
  return p.done();
}

/** Moldura, peitoril, vasinho, varão com argolas e cortinas com dobras. */
export function windowFrame() {
  const p = piece();
  const { cv, P, box } = p;
  const { x0, x1, z0, z1 } = WIN;
  const fr = { top: '#c7dcd0', left: '#9babb2', right: '#7f708a' };
  // moldura e travessas (face y=0..3)
  const bar = (xa, xb, za, zb) => box(xa, 0, za, xb - xa, 3, zb - za, fr);
  bar(x0 - 5, x1 + 5, z1, z1 + 5);
  bar(x0 - 5, x0, z0, z1);
  bar(x1, x1 + 5, z0, z1);
  bar((x0 + x1) / 2 - 2, (x0 + x1) / 2 + 2, z0, z1);
  bar(x0, x1, z0 + 48, z0 + 51);
  // peitoril
  box(x0 - 9, 0, z0 - 6, x1 - x0 + 18, 10, 6, fr);
  // vasinho com suculenta no peitoril
  box(x0 + 8, 2, z0, 8, 7, 9, { top: '#cf657f', left: '#a24b6f', right: '#753c54' });
  const [px, py] = P(x0 + 12, 5, z0 + 9);
  const leaves = [
    [-5, -2],
    [5, -2],
    [-3, -6],
    [3, -6],
    [0, -9],
    [-7, -5],
    [7, -5],
  ];
  leaves.forEach(([dx, dy], i) => {
    cv.ellipse(px + dx, py + dy, 3, 2, i % 2 ? '#91db69' : '#1ebc73');
    cv.set(px + dx - 1, py + dy - 1, '#cddf6c');
  });
  outlineSelective(cv);

  // cortinas (por cima da moldura): duas folhas com dobras verticais
  const curtain = new PixelCanvas(cv.width, cv.height);
  const ramp = RAMPS.purple.slice(1); // a884f3 905ea9 6b3e75 45293f
  const cp = (x, y, z) => iso(p.ax, p.ay, x, y, z);
  const rodZ = z1 + 18;
  const panel = (xa, xb, flip) => {
    curtain.poly([cp(xa, 6, 10), cp(xb, 6, 10), cp(xb, 6, rodZ - 2), cp(xa, 6, rodZ - 2)], (x, y) => {
      const t = x - p.ax - xa; // 0..largura
      const z = p.ay + (x - p.ax) / 2 - 3 - y;
      const w = xb - xa;
      // dobras: seno com período ~7 px, mais fundas embaixo
      const fold = Math.sin((t / w) * Math.PI * 4.5 + (flip ? 1 : 0)) * 0.5 + 0.5;
      let v = 0.15 + fold * 0.6;
      if (z < 16) v += 0.15; // barra mais escura
      if (flip ? t < 3 : t > w - 3) v += 0.25; // borda interna em sombra
      // estrelinhas bordadas
      if (hash(Math.floor(t / 4), Math.floor(z / 5), 3) > 0.94 && (Math.floor(t) + Math.floor(z)) % 3 === 0) return '#eaaded';
      return rampAt(ramp, Math.min(1, v), x, y);
    });
  };
  panel(x0 - 22, x0 + 10, false);
  panel(x1 - 10, x1 + 22, true);
  // franzido em cima: corta pixels alternados na borda de cima
  roundOff(curtain, 1, 3);
  outlineSelective(curtain);
  cv.blit(curtain, 0, 0);
  // varão com argolas e ponteiras
  for (let x = x0 - 30; x <= x1 + 30; x++) {
    const [a, b] = P(x, 7, rodZ);
    cv.set(a, b, '#7a3045');
    cv.set(a, b + 1, '#45293f');
    cv.set(a, b - 1, '#9e4539');
  }
  for (const xe of [x0 - 32, x1 + 32]) {
    const [a, b] = P(xe, 7, rodZ);
    cv.circle(a, b, 2, '#e6904e');
    cv.set(a - 1, b - 1, '#fbb954');
  }
  const rings = [];
  for (let i = 0; i < 4; i++) rings.push(x0 - 20 + i * 9, x1 - 7 + i * 9);
  for (const xr of rings) {
    const [a, b] = P(xr, 7, rodZ);
    for (const [dx, dy] of [
      [-2, 0],
      [-1, -2],
      [1, -2],
      [2, 0],
      [-1, 2],
      [1, 2],
      [0, -2],
      [0, 2],
    ])
      cv.set(a + dx, b + dy, dy < 0 ? '#c7dcd0' : '#9babb2');
  }
  return p.done();
}

// ---------------------------------------------------------------- parede esquerda: mural, quadros

/** Desenha num retângulo da parede esquerda (face x=0): fn(u, v) com u 0..w ao longo de y, v 0..h para cima. */
function leftWallRect(p, y0, z0, w, h, fn, dx = 0.5) {
  const { cv, P } = p;
  cv.poly([P(dx, y0, z0), P(dx, y0 + w, z0), P(dx, y0 + w, z0 + h), P(dx, y0, z0 + h)], (x, y) => {
    const u = p.ax - x - 0.5 - y0;
    const v = p.ay - (p.ax - x) / 2 - y - z0;
    return fn(u, v, x, y);
  });
}

/** Mural de cortiça com bilhetes, alfinetes e uma foto (parede esquerda, 2 células). */
export function corkBoard() {
  const p = piece();
  const { cv } = p;
  const y0 = 10,
    z0 = 116,
    w = 96,
    h = 62;
  const notes = [
    { u: 8, v: 36, w: 16, h: 16, c: ['#fbff86', '#f9c22b'] },
    { u: 28, v: 40, w: 14, h: 14, c: ['#ed8099', '#cf657f'] },
    { u: 12, v: 10, w: 15, h: 15, c: ['#8ff8e2', '#30e1b9'] },
    { u: 66, v: 34, w: 18, h: 20, c: ['#ffffff', '#c7dcd0'], lines: true },
    { u: 46, v: 8, w: 16, h: 14, c: ['#f9c22b', '#f79617'] },
    { u: 70, v: 8, w: 14, h: 15, c: ['#a884f3', '#905ea9'] },
  ];
  leftWallRect(p, y0, z0, w, h, (u, v, x, y) => {
    if (u < 3 || u > w - 3 || v < 3 || v > h - 3) return u < 1.5 || v > h - 1.5 ? '#9e4539' : '#7a3045'; // moldura
    // foto polaroide do casal
    if (u > 44 && u < 62 && v > 28 && v < 52) {
      if (u < 46 || u > 60 || v < 33 || v > 50) return '#ffffff';
      const cu = u - 53;
      const cv2 = v - 41;
      // ele (cabelo castanho cacheado) e ela (cabelo preto longo)
      if (cu < 0) {
        if ((cu + 4) ** 2 + (cv2 - 2) ** 2 < 9) return '#7a3045';
        if ((cu + 4) ** 2 + (cv2 + 2) ** 2 < 7) return '#e6904e';
      } else {
        if ((cu - 3) ** 2 + (cv2 - 2) ** 2 < 9 || (Math.abs(cu - 3) < 4 && cv2 < 1 && cv2 > -7)) return '#2e222f';
        if ((cu - 3) ** 2 + (cv2 + 1) ** 2 < 6) return '#fdcbb0';
      }
      return cv2 > 0 ? '#8fd3ff' : '#91db69';
    }
    for (const n of notes) {
      if (u >= n.u && u < n.u + n.w && v >= n.v && v < n.v + n.h) {
        if (Math.abs(u - n.u - n.w / 2) < 1 && v > n.v + n.h - 3) return '#e83b3b'; // alfinete
        if (n.lines && Math.floor(v) % 3 === 0 && u > n.u + 2 && u < n.u + n.w - 2) return '#9babb2';
        if (!n.lines && Math.floor(v) % 4 === 1 && u > n.u + 3 && u < n.u + n.w - 5) return n.c[1];
        return v < n.v + 2 ? n.c[1] : n.c[0];
      }
    }
    const k = hash(Math.floor(u), Math.floor(v), 4);
    return k > 0.85 ? '#9e4539' : k > 0.6 ? '#cd683d' : '#e6904e';
  });
  outlineSelective(cv, 1);
  return p.done();
}

/** Quadros na parede esquerda: paisagem, foto do casal e pôster do Ximindi TV (2 células). */
export function frames() {
  const p = piece();
  const { cv } = p;
  // paisagem (montanhas e sol)
  leftWallRect(p, 6, 120, 34, 26, (u, v) => {
    if (u < 2 || u > 32 || v < 2 || v > 24) return '#2e222f';
    if ((u - 22) ** 2 + (v - 17) ** 2 < 10) return '#f9c22b';
    const m1 = 4 + Math.abs(((u * 1.3) % 20) - 10) * -0.8 + 10;
    if (v < 6) return '#239063';
    if (v < m1 * 0.9) return u % 2 ? '#7f708a' : '#694f62';
    return v > 18 ? '#a884f3' : '#eaaded';
  });
  // foto de nós dois (moldura dourada)
  leftWallRect(p, 46, 132, 22, 28, (u, v) => {
    if (u < 2 || u > 20 || v < 2 || v > 26) return u < 1 || v > 27 ? '#f9c22b' : '#f79617';
    const a = u - 7,
      b = u - 15;
    if ((a ** 2 + (v - 15) ** 2 < 14) && v > 12) return '#7a3045'; // cabelo dele
    if (a ** 2 + (v - 12) ** 2 < 10) return '#e6904e';
    if ((b ** 2 + (v - 15) ** 2 < 14) || (Math.abs(b) < 4 && v > 6 && v < 15)) return '#2e222f'; // cabelo dela
    if (b ** 2 + (v - 12) ** 2 < 9) return '#fdcbb0';
    if (v < 8) return u < 11 ? '#ab947a' : '#676633';
    return '#eaaded';
  });
  // pôster Ximindi TV
  leftWallRect(p, 76, 112, 36, 52, (u, v) => {
    if (u < 2 || u > 34 || v < 2 || v > 50) return '#2e222f';
    const cu = u - 18,
      cv2 = v - 30;
    if (v < 12) {
      const G = { T: ['111', '010', '010', '010', '010'], V: ['101', '101', '101', '101', '010'] };
      const gz = Math.floor((10 - v) / 1.6);
      const gu = Math.floor((u - 10) / 2);
      if (gz >= 0 && gz < 5 && gu >= 0 && gu < 3 && G.T[gz][gu] === '1') return '#ffffff';
      if (gz >= 0 && gz < 5 && gu >= 4 && gu < 7 && G.V[gz][gu - 4] === '1') return '#ffffff';
      return '#ae2334';
    }
    const head = (cu / 11) ** 2 + (cv2 / 9) ** 2 < 1;
    const ear = cv2 > 5 && cv2 < 15 && Math.abs(Math.abs(cu) - 7) < 4 - (cv2 - 5) * 0.4;
    const band = Math.abs((cu / 13) ** 2 + ((cv2 - 1) / 11) ** 2 - 1) < 0.16 && cv2 > -1;
    const cup = Math.abs(Math.abs(cu) - 12) < 3 && Math.abs(cv2 + 1) < 5;
    if (cup || band) return cup && cv2 > 1 ? '#f68181' : '#e83b3b';
    if (head || ear) {
      if (Math.abs(cv2) < 1.6 && Math.abs(Math.abs(cu) - 4) < 1.6) return '#e83b3b';
      if (Math.abs(cv2 + 4) < 0.8 && Math.abs(cu) < 1) return '#9babb2';
      return ear && Math.abs(Math.abs(cu) - 7) < 1.5 && cv2 < 12 ? '#ae2334' : '#3e3546';
    }
    return Math.floor((Math.atan2(cv2, cu) + Math.PI) * 4) % 2 ? '#45293f' : '#6b3e75';
  });
  outlineSelective(cv, 1);
  return p.done();
}

// ---------------------------------------------------------------- prateleiras (parede direita)

const SHELF_WOOD = { top: '#e6904e', left: '#cd683d', right: '#9e4539' };
const F3 = (r) => ({ top: r[0], left: r[1], right: r[2] });

/** Livros em pé numa prateleira (face y). */
function books(p, x, z, n, seed, maxH = 22) {
  const cols = ['#a24b6f', '#4d65b4', '#239063', '#f79617', '#6b3e75', '#cf657f', '#0b8a8f', '#e83b3b'];
  let cx = x;
  for (let i = 0; i < n; i++) {
    const w = 3 + Math.floor(hash(i, seed, 1) * 2);
    const h = maxH - 6 + Math.floor(hash(i, seed, 2) * 6);
    const c = cols[Math.floor(hash(i, seed, 3) * cols.length)];
    p.box(cx, 2, z, w, 12, h, { top: c, left: c, right: darker(c) });
    // lombada com faixa
    const [a, b] = p.P(cx + w / 2, 14, z + h - 5);
    p.cv.set(Math.round(a), Math.round(b), '#fbb954');
    cx += w;
  }
  return cx;
}

/** Ursinho de pelúcia sentado (centro em px,py na tela). */
function teddy(cv, px, py) {
  const R = ['#e6904e', '#cd683d', '#9e4539', '#7a3045'];
  cv.ellipse(px, py - 6, 7, 6, R[1]); // corpo
  cv.ellipse(px - 1, py - 7, 4, 4, R[0]);
  cv.ellipse(px, py - 16, 7, 6, R[1]); // cabeça
  cv.ellipse(px - 2, py - 17, 4, 3, R[0]);
  cv.circle(px - 6, py - 22, 2, R[2]); // orelhas
  cv.circle(px + 6, py - 22, 2, R[2]);
  cv.ellipse(px, py - 13, 3, 2, '#fdcbb0'); // focinho
  cv.set(px, py - 14, '#2e222f');
  cv.set(px - 3, py - 17, '#2e222f');
  cv.set(px + 3, py - 17, '#2e222f');
  cv.ellipse(px - 5, py - 1, 3, 2, R[2]); // pés
  cv.ellipse(px + 5, py - 1, 3, 2, R[2]);
  cv.rect(px - 3, py - 11, 7, 2, '#e83b3b'); // lacinho
}

/** Prateleira acima do rack da TV: ursinho, relógio digital, livros em pé e deitados, plantinha. */
export function shelfTv() {
  const p = piece();
  const { cv, P, box } = p;
  const z = 168;
  // suportes
  for (const x of [14, 104]) box(x, 0, z - 10, 2, 8, 10, F3(['#3e3546', '#2e222f', '#2e222f']));
  box(4, 0, z, 116, 16, 4, SHELF_WOOD); // tábua
  // livros em pé + deitados
  const end = books(p, 8, z + 4, 6, 11);
  box(end + 2, 2, z + 4, 16, 12, 3, F3(RAMPS.blue));
  box(end + 3, 3, z + 7, 14, 10, 3, F3(RAMPS.gold));
  box(end + 2, 2, z + 10, 15, 11, 3, F3(RAMPS.pink));
  // relógio digital (os dígitos acesos são desenhados no jogo)
  box(58, 3, z + 4, 22, 9, 13, F3(['#3e3546', '#2e222f', '#2e222f']));
  box(59, 12, z + 6, 20, 1, 9, { left: '#2e222f' });
  // ursinho sentado na ponta
  const [tx, ty] = P(96, 8, z + 4);
  teddy(cv, Math.round(tx), Math.round(ty));
  // plantinha
  box(108, 3, z + 4, 9, 9, 9, F3(RAMPS.white));
  const [qx, qy] = P(112, 7, z + 13);
  for (const [dx, dy, c] of [
    [-4, -2, '#1ebc73'],
    [4, -3, '#239063'],
    [0, -6, '#91db69'],
    [-2, -9, '#1ebc73'],
    [3, -8, '#91db69'],
  ])
    cv.ellipse(qx + dx, qy + dy, 3, 2, c);
  outlineSelective(cv);
  const out = p.done();
  // área do visor do relógio (para o jogo desenhar a hora), relativa à âncora
  const [cx0, cy0] = P(59.5, 12.5, z + 14.5);
  out.clock = { x: Math.round(cx0 - p.ax), y: Math.round(cy0 - p.ay), w: 20, h: 9 };
  return out;
}

/** Globo de neve com casinha. */
function snowGlobe(p, x, y, z) {
  const { cv, P, box } = p;
  box(x, y, z, 10, 10, 4, F3(RAMPS.wood));
  const [gx, gy] = P(x + 5, y + 5, z + 12);
  cv.circle(gx, gy, 7, '#8ff8e2');
  cv.circle(gx, gy + 1, 6, '#30e1b9');
  cv.rect(gx - 2, gy, 5, 3, '#cf657f'); // casinha
  cv.set(gx - 3, gy, '#a24b6f');
  cv.set(gx + 3, gy, '#a24b6f');
  cv.rect(gx - 1, gy - 1, 3, 1, '#a24b6f');
  cv.set(gx - 3, gy - 4, '#ffffff');
  cv.set(gx + 2, gy - 3, '#ffffff');
  cv.set(gx - 4, gy - 3, '#ffffff'); // brilho do vidro
  cv.set(gx - 4, gy - 2, '#ffffff');
}

/** Prateleiras acima da mesa do PC: porta-retrato, globo de neve, livros, jiboia pendente. */
export function shelfDesk() {
  const p = piece();
  const { cv, P, box } = p;
  const z1 = 150,
    z2 = 190;
  for (const z of [z1, z2]) {
    for (const x of [16, 76]) box(x, 0, z - 10, 2, 8, 10, F3(['#3e3546', '#2e222f', '#2e222f']));
    box(6, 0, z, 84, 16, 4, SHELF_WOOD);
  }
  // prateleira de baixo: porta-retrato + globo de neve + livros deitados
  box(10, 3, z1 + 4, 16, 4, 20, F3(RAMPS.gold));
  box(12, 7, z1 + 6, 12, 1, 16, { left: '#eaaded' });
  const [fx, fy] = P(18, 8, z1 + 13);
  cv.ellipse(fx - 2, fy, 2, 3, '#7a3045');
  cv.ellipse(fx + 2, fy, 2, 3, '#2e222f');
  snowGlobe(p, 34, 3, z1 + 4);
  box(56, 2, z1 + 4, 18, 12, 3, F3(RAMPS.purple));
  box(57, 3, z1 + 7, 16, 10, 3, F3(RAMPS.teal));
  // prateleira de cima: livros em pé, bonequinho do gato e vaso com jiboia
  const end = books(p, 10, z2 + 4, 7, 5, 24);
  // gatinho (bonequinho)
  const [kx, ky] = P(end + 8, 8, z2 + 4);
  const k = (dx, dy, c) => cv.set(Math.round(kx) + dx, Math.round(ky) + dy, c);
  for (let yy = -9; yy <= -1; yy++) for (let xx = -3; xx <= 3; xx++) k(xx, yy, '#3e3546');
  k(-3, -10, '#3e3546');
  k(3, -10, '#3e3546');
  k(-2, -7, '#e83b3b');
  k(2, -7, '#e83b3b');
  for (let yy = -9; yy <= -5; yy++) {
    k(-4, yy, '#e83b3b');
    k(4, yy, '#e83b3b');
  }
  for (let xx = -3; xx <= 3; xx++) k(xx, -11, '#ae2334');
  // vaso com jiboia (folhas descendo pela frente da prateleira)
  box(70, 3, z2 + 4, 12, 11, 11, F3(RAMPS.rose));
  const [vx, vy] = P(76, 9, z2 + 15);
  for (let i = 0; i < 4; i++) cv.ellipse(vx - 6 + i * 4, vy - 3, 3, 2, i % 2 ? '#1ebc73' : '#239063');
  const vines = [
    [0, 36],
    [8, 52],
    [-8, 24],
  ];
  vines.forEach(([dx, len], vi) => {
    for (let s = 0; s < len; s++) {
      const px = Math.round(vx + dx + Math.sin(s / 5 + vi) * 2);
      const py = Math.round(vy + s);
      cv.set(px, py, '#165a4c');
      if (s % 6 === 3) {
        cv.ellipse(px + (s % 12 === 3 ? 3 : -3), py, 2, 2, s % 12 === 3 ? '#1ebc73' : '#91db69');
      }
    }
  });
  outlineSelective(cv);
  return p.done();
}

/** Tomada dupla perto do rodapé (side = parede). */
export function socket(side) {
  const p = piece();
  const { cv } = p;
  const at = (a, z) => (side === 'right' ? p.P(a, 0.5, z) : p.P(0.5, a, z));
  cv.poly([at(20, 22), at(34, 22), at(34, 36), at(20, 36)], '#c7dcd0');
  for (const [a, z] of [
    [24, 31],
    [30, 31],
    [24, 27],
    [30, 27],
  ]) {
    const [x, y] = at(a, z);
    cv.set(x, y, '#625565');
  }
  outlineSelective(cv, 1);
  return p.done();
}

// ---------------------------------------------------------------- luz

/** Feixe de sol entrando pela janela e batendo no chão (para brilho aditivo de dia). */
export function sunbeam() {
  const p = piece(480, 420, 200, 120);
  const { cv, P } = p;
  const { x0, x1 } = WIN;
  // projeção da janela no piso, esticada para dentro do quarto (+y) e um pouco para +x
  const quad = [P(x0 + 10, 4, 0), P(x1 + 10, 4, 0), P(x1 + 70, 150, 0), P(x0 + 70, 150, 0)];
  cv.poly(quad, (x, y) => {
    const [, wy] = [0, y];
    void wy;
    // faixas da travessa e do montante da janela
    const t = (x - p.ax) - (y - p.ay) * 0.8;
    if (Math.abs(((t - 46) % 78) - 0) < 3) return null;
    return dither(x, y) || (x + y) % 3 === 0 ? '#fbb954' : null;
  });
  return p.done();
}

/** Vinheta para escurecer os cantos (alfa em degraus), 320x180 esticada no jogo. */
export function vignette() {
  const w = 320,
    h = 180;
  const cv = new PixelCanvas(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2);
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const d = Math.sqrt(dx * dx * 0.9 + dy * dy * 1.1);
      if (d < 0.62) continue;
      const a = Math.min(220, Math.floor((d - 0.62) * 420));
      const step = Math.floor(a / 30) * 30;
      if (step > 0) cv.set(x, y, '#2e222f', step);
    }
  return cv;
}
