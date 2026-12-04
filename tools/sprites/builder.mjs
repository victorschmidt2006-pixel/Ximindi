// Arte provisória do CONSTRUTOR de quartos (etapa 3 do PLANO_EDITOR.md):
//   cenario/pisos/<id>.png        tile de piso 128x64 (animados: folha com 4 quadros)
//   cenario/pisos/lado.png        faces laterais de 1 degrau (32 px): 0 esquerda, 1 direita (neutras, o jogo tinge)
//   cenario/paredes/<id>.png      papel de parede em faixas de 32 px: 16 quadros 64x64
//                                 (0-7 parede esquerda, de cima para baixo; 8-15 parede direita)
//   cenario/paredes/topo.png      topo da parede (espessura): 0 esq fina, 1 dir fina, 2 esq grossa, 3 dir grossa
//   cenario/paredes/porta.png     porta: 0 na parede esquerda, 1 na direita (64x160)
//   cenario/escadas/escada.png    escada de 1 nível: 16 quadros 128x96 = 4 estilos (madeira, pedra,
//                                 metal, vidro) x 4 direções (sobe para NE, NW, SE, SW); quadro = estilo*4 + dir
//   cenario/escadas/espiral.png   escada espiral entre andares: 1 quadro 128x96 = 1 nível (o jogo empilha)
//   cenario/escadas/mao.png       escada de mão entre andares: 4 quadros 128x96 (NE, NW, SE, SW) = 1 nível
//   cenario/escadas/rampa.png     rampa de 1 nível: 4 quadros 128x96
//   cenario/padrao/grade.png      contorno do losango (grade opcional e área vazia do editor)
// A lista de pisos e papéis de parede (ids e nomes) fica em src/rooms/buildCatalog.js.
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';
import { FLOORS, WALLPAPERS } from '../../src/rooms/buildCatalog.js';

const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// ------------------------------------------------------------------ pisos
/** Pinta um losango 128x64. pat(u, v, frame) recebe coordenadas do tile em "pixels de grade" (0..64). */
function floorTile(pat, frame = 0) {
  const c = new PixelCanvas(128, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
    const px = x + 0.5; const py = y + 0.5;
    if (Math.abs(px - 64) / 64 + Math.abs(py - 32) / 32 > 1) continue;
    const u = ((px - 64) / 128 + py / 64) * 64;
    const v = (py / 64 - (px - 64) / 128) * 64;
    const col = pat(Math.min(63, Math.max(0, u)), Math.min(63, Math.max(0, v)), frame);
    if (col) c.set(x, y, col);
  }
  // borda fina do losango (separa os tiles)
  return c;
}

const PATTERNS = {
  planks: ([a, b, line]) => (u, v) => {
    const row = Math.floor(v / 8);
    const off = (row % 2) * 24;
    if (v % 8 < 1) return line;
    if ((u + off) % 48 < 1) return line;
    return hash(Math.floor((u + off) / 48), row) > 0.5 ? a : b;
  },
  parquet: ([a, b, line]) => (u, v) => {
    const cu = Math.floor(u / 16); const cv = Math.floor(v / 16);
    const lu = u % 16; const lv = v % 16;
    if ((cu + cv) % 2) return lv % 4 < 1 ? line : a;
    return lu % 4 < 1 ? line : b;
  },
  tiles: ([a, b, line]) => (u, v) => (u % 16 < 1 || v % 16 < 1 ? line : (Math.floor(u / 16) + Math.floor(v / 16)) % 2 ? a : b),
  plainTiles: ([a, line]) => (u, v) => (u % 32 < 1 || v % 32 < 1 ? line : a),
  carpet: ([a, b]) => (u, v) => (hash(Math.floor(u), Math.floor(v)) > 0.82 ? b : a),
  grass: ([a, b, c]) => (u, v) => { const h = hash(Math.floor(u / 2), Math.floor(v / 2)); return h > 0.85 ? c : h > 0.55 ? b : a; },
  sand: ([a, b, c]) => (u, v) => { const h = hash(Math.floor(u), Math.floor(v), 3); return h > 0.93 ? c : h > 0.6 ? b : a; },
  stone: ([a, b, line]) => (u, v) => {
    const row = Math.floor(v / 21); const off = (row % 2) * 10;
    if (v % 21 < 1.2 || (u + off) % 21 < 1.2) return line;
    return hash(Math.floor((u + off) / 21), row, 7) > 0.5 ? a : b;
  },
  marble: ([a, b, c]) => (u, v) => { const s = Math.sin((u + v * 0.6) / 5 + Math.sin(v / 9) * 2); return s > 0.93 ? c : s > 0.6 ? b : a; },
  metal: ([a, b, c]) => (u, v) => ((u + v) % 12 < 1.5 ? c : (Math.floor(u / 8) + Math.floor(v / 8)) % 2 ? a : b),
  water: ([a, b, c]) => (u, v, f) => { const s = Math.sin((u + f * 16) / 6 + Math.sin((v + f * 8) / 7) * 1.5); return s > 0.85 ? c : s > 0.2 ? b : a; },
  lava: ([a, b, c, d]) => (u, v, f) => { const s = Math.sin((u - f * 16) / 7 + Math.cos((v + f * 4) / 6) * 2); return s > 0.9 ? d : s > 0.5 ? c : s > -0.2 ? b : a; },
  ice: ([a, b, c]) => (u, v) => { const d = (u - v + 64) % 22; return d < 1 ? c : hash(Math.floor(u / 3), Math.floor(v / 3), 9) > 0.7 ? b : a; },
  checker: ([a, b]) => (u, v) => ((Math.floor(u / 16) + Math.floor(v / 16)) % 2 ? a : b),
};

function floors(out) {
  const files = [];
  for (const f of FLOORS) {
    const pat = PATTERNS[f.art.pattern](f.art.colors);
    const n = f.frames ?? 1;
    const frames = Array.from({ length: n }, (_, i) => floorTile(pat, i));
    sheet(frames).save(`${out}/cenario/pisos/${f.id}.png`);
    files.push(`cenario/pisos/${f.id}.png`);
  }
  // faces laterais neutras (o jogo tinge com a cor do piso/base)
  const side = (left) => {
    const c = new PixelCanvas(64, 64);
    for (let x = 0; x < 64; x++) {
      const top = left ? x * 0.5 : 32 - x * 0.5;
      for (let y = Math.floor(top); y < top + 32; y++) {
        const shade = y - top < 2 ? 'white' : left ? 'fog' : 'mist';
        c.set(x, y, shade);
      }
    }
    return c;
  };
  sheet([side(true), side(false)]).save(`${out}/cenario/pisos/lado.png`);
  files.push('cenario/pisos/lado.png');
  return files;
}

// ------------------------------------------------------------------ paredes
const WALL_H = 256;
const WP = {
  plain: ([a]) => () => a,
  stripes: ([a, b]) => (x) => (Math.floor(x / 8) % 2 ? a : b),
  wideStripes: ([a, b]) => (x) => (x % 16 < 4 ? b : a),
  dots: ([a, b]) => (x, y) => ((x % 12 === 5 || x % 12 === 6) && (y % 12 === 5 || y % 12 === 6) ? b : a),
  checks: ([a, b]) => (x, y) => ((Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? a : b),
  bricks: ([a, b, line]) => (x, y) => {
    const row = Math.floor(y / 8); const off = (row % 2) * 8;
    if (y % 8 === 0 || (x + off) % 16 === 0) return line;
    return hash(Math.floor((x + off) / 16), row, 5) > 0.6 ? b : a;
  },
  panels: ([a, b, line]) => (x, y) => (x % 16 === 0 ? line : y > WALL_H - 70 ? (y === WALL_H - 70 ? line : b) : a),
  stars: ([a, b, c]) => (x, y) => { const h = hash(x, y, 11); return h > 0.995 ? c : h > 0.985 ? b : a; },
  waves: ([a, b]) => (x, y) => (Math.sin(x / 4 + y / 6) > 0.6 ? b : a),
  diamonds: ([a, b]) => (x, y) => ((Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8)) < 5 ? b : a),
  wainscot: ([a, b, line]) => (x, y) => (y > WALL_H - 80 ? (x % 8 === 0 || y === WALL_H - 80 ? line : b) : a),
};

/** Parede de 1 tile: 64 x (32 + WALL_H). left = parede esquerda (sobe para a esquerda-baixo). */
function wallSegment(pat, dark, left) {
  const c = new PixelCanvas(64, 32 + WALL_H);
  for (let x = 0; x < 64; x++) {
    const top = left ? 32 - x * 0.5 : x * 0.5;
    for (let j = 0; j < WALL_H; j++) {
      const y = Math.floor(top) + j;
      const col = pat(x, j);
      c.set(x, y, dark && dark[col] ? dark[col] : col);
    }
    // rodapé de 4 px
    for (let j = WALL_H - 4; j < WALL_H; j++) c.set(x, Math.floor(top) + j, left ? 'ink' : 'night');
  }
  return c;
}

const DARKER = {
  white: 'mist', mist: 'fog', fog: 'dusk', dusk: 'smoke', smoke: 'night', night: 'ink', mauve: 'plum', plum: 'ink',
  red: 'redDark', coral: 'red', redDark: 'bloodDark', pink: 'violet', lilac: 'violet', violet: 'purple', purple: 'plum',
  skyLight: 'sky', sky: 'blue', blue: 'indigo', indigo: 'navy', navy: 'ink', cyan: 'teal', ice: 'cyan', teal: 'tealDark',
  leaf: 'green', green: 'greenDark', greenDark: 'tealDark', gold: 'amber', sand: 'amber', amber: 'orange', peach: 'coral',
  beige: 'wood', wood: 'brown', brown: 'brownDark', brownDark: 'plum', olive: 'oliveDark', oliveLight: 'olive', orange: 'rust',
  skinLight: 'peach', slate: 'ink', rust: 'bloodDark', crimson: 'brownDark', pinkRed: 'crimson', tealDark: 'slate', oliveDark: 'ink',
};

function walls(out) {
  const files = [];
  for (const w of WALLPAPERS) {
    const pat = WP[w.art.pattern](w.art.colors);
    const bands = (seg, left) => Array.from({ length: 8 }, (_, k) => {
      const c = new PixelCanvas(64, 64);
      for (let x = 0; x < 64; x++) {
        const top = left ? 32 - x * 0.5 : x * 0.5;
        for (let j = 0; j < 32; j++) {
          const y = Math.floor(top) + k * 32 + j;
          const col = seg.get(x, y);
          if (col) c.set(x, Math.floor(top) + j, col);
        }
      }
      return c;
    });
    const L = wallSegment(pat, DARKER, true); const Rr = wallSegment(pat, null, false);
    sheet([...bands(L, true), ...bands(Rr, false)]).save(`${out}/cenario/paredes/${w.id}.png`);
    files.push(`cenario/paredes/${w.id}.png`);
  }
  // topo (espessura): faixa sobre a borda de cima
  const cap = (left, t) => {
    const c = new PixelCanvas(64, 32 + t);
    for (let x = 0; x < 64; x++) {
      const top = left ? 32 - x * 0.5 : x * 0.5;
      for (let j = 0; j < t; j++) c.set(x, Math.floor(top) + j, j === 0 ? 'mist' : j === t - 1 ? 'ink' : 'fog');
    }
    return c;
  };
  // folha 64x44 (cabe a grossa); as finas ficam no topo do quadro
  const pad = (c) => { const p = new PixelCanvas(64, 44); p.blit(c, 0, 0); return p; };
  sheet([pad(cap(true, 4)), pad(cap(false, 4)), pad(cap(true, 12)), pad(cap(false, 12))]).save(`${out}/cenario/paredes/topo.png`);
  files.push('cenario/paredes/topo.png');

  // porta: buraco escuro com batente
  const door = (left) => {
    const c = new PixelCanvas(64, 160);
    const H = 120;
    for (let x = 10; x < 54; x++) {
      const base = (left ? 32 - x * 0.5 : x * 0.5) + 128; // pé da parede
      for (let y = Math.floor(base - H); y < base; y++) {
        const edge = x < 13 || x > 50 || y < base - H + 3;
        c.set(x, y, edge ? 'wood' : y < base - H + 10 ? 'night' : 'ink');
      }
    }
    return c;
  };
  sheet([door(true), door(false)]).save(`${out}/cenario/paredes/porta.png`);
  files.push('cenario/paredes/porta.png');
  return files;
}

// ------------------------------------------------------------------ escadas
// Projeção de um ponto do tile (u, v em 0..1, z em px) dentro da imagem 128x96 (topo do tile em y = 32).
const proj = (u, v, z) => [64 + (u - v) * 64, 32 + (u + v) * 32 - z];

/** Caixa 3D: desenha topo e as duas faces da frente. */
function box(c, u0, u1, v0, v1, z0, z1, col) {
  // face da frente-esquerda (plano v = v1)
  c.polygon([proj(u0, v1, z0), proj(u1, v1, z0), proj(u1, v1, z1), proj(u0, v1, z1)], col.left);
  // face da frente-direita (plano u = u1)
  c.polygon([proj(u1, v0, z0), proj(u1, v1, z0), proj(u1, v1, z1), proj(u1, v0, z1)], col.right);
  // topo
  c.polygon([proj(u0, v0, z1), proj(u1, v0, z1), proj(u1, v1, z1), proj(u0, v1, z1)], col.top);
}

const STAIR_STYLES = {
  madeira: { top: 'beige', left: 'brown', right: 'wood' },
  pedra: { top: 'fog', left: 'smoke', right: 'dusk' },
  metal: { top: 'mist', left: 'slate', right: 'smoke' },
  vidro: { top: 'skyLight', left: 'sky', right: 'ice' },
};
const STAIR_COL = STAIR_STYLES.madeira;
// direção de subida: para onde fica o nível mais alto. NE = -gy, NW = -gx, SE = +gx, SW = +gy
const DIRS = ['NE', 'NW', 'SE', 'SW'];

function stairFrame(dir, ramp, col = STAIR_COL) {
  const c = new PixelCanvas(128, 96);
  const N = 4; const H = 32;
  if (ramp) {
    // rampa: sólido com topo inclinado
    const zAt = (u, v) => {
      const t = dir === 'NE' ? 1 - v : dir === 'NW' ? 1 - u : dir === 'SE' ? u : v;
      return t * H;
    };
    const P = (u, v) => proj(u, v, zAt(u, v));
    c.polygon([proj(0, 1, 0), proj(1, 1, 0), P(1, 1), P(0, 1)], 'brown');
    c.polygon([proj(1, 0, 0), proj(1, 1, 0), P(1, 1), P(1, 0)], 'wood');
    c.polygon([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], 'beige');
    // listras antiderrapantes
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const a = dir === 'NE' || dir === 'SW' ? P(0, dir === 'NE' ? 1 - t : t) : P(dir === 'NW' ? 1 - t : t, 0);
      const b = dir === 'NE' || dir === 'SW' ? P(1, dir === 'NE' ? 1 - t : t) : P(dir === 'NW' ? 1 - t : t, 1);
      c.line(a[0], a[1], b[0], b[1], 'sand');
    }
    return c;
  }
  // escada: N degraus, cada um uma caixa mais alta na direção da subida; desenha de trás para frente
  const steps = [];
  for (let i = 0; i < N; i++) {
    const a = i / N; const b = (i + 1) / N; const z = ((i + 1) / N) * H;
    // i = 0 é o degrau mais baixo
    if (dir === 'SE') steps.push([a, b, 0, 1, z]);
    if (dir === 'SW') steps.push([0, 1, a, b, z]);
    if (dir === 'NW') steps.push([1 - b, 1 - a, 0, 1, z]);
    if (dir === 'NE') steps.push([0, 1, 1 - b, 1 - a, z]);
  }
  steps.sort((p, q) => (p[0] + p[2]) - (q[0] + q[2]));
  for (const [u0, u1, v0, v1, z] of steps) box(c, u0, u1, v0, v1, 0, z, col);
  return c;
}

/** Um nível (32 px) da escada espiral: poste no meio e 4 degraus em leque. */
function spiralFrame() {
  const c = new PixelCanvas(128, 96);
  const wedge = (i) => {
    const a0 = (i / 4) * Math.PI * 2; const a1 = ((i + 1) / 4) * Math.PI * 2;
    const z = (i + 1) * 8;
    const pts = [[0.5, 0.5]];
    for (let t = 0; t <= 6; t++) { const a = a0 + (a1 - a0) * (t / 6); pts.push([0.5 + Math.cos(a) * 0.46, 0.5 + Math.sin(a) * 0.46]); }
    return { z, pts, depth: Math.cos((a0 + a1) / 2) + Math.sin((a0 + a1) / 2) };
  };
  const ws = [0, 1, 2, 3].map(wedge).sort((p, q) => p.depth - q.depth);
  for (const w of ws) {
    c.polygon(w.pts.map(([u, v]) => proj(u, v, w.z - 3)), 'smoke');
    c.polygon(w.pts.map(([u, v]) => proj(u, v, w.z)), 'fog');
  }
  const [px, py] = proj(0.5, 0.5, 0);
  c.fillRect(px - 2, py - 32, 5, 33, 'dusk');
  c.fillRect(px - 2, py - 32, 2, 33, 'fog');
  return c;
}

/** Um nível da escada de mão, encostada no lado do tile de chegada. */
function ladderFrame(dir) {
  const c = new PixelCanvas(128, 96);
  // pontos ao longo da borda de chegada
  const edge = { NE: (t) => [t, 0.08], NW: (t) => [0.08, t], SE: (t) => [0.92, t], SW: (t) => [t, 0.92] }[dir];
  const rail = (t) => { const [u, v] = edge(t); const a = proj(u, v, 0); const b = proj(u, v, 32); c.line(a[0], a[1], b[0], b[1], 'brownDark'); c.line(a[0] + 1, a[1], b[0] + 1, b[1], 'wood'); };
  rail(0.25); rail(0.75);
  for (let z = 4; z < 32; z += 8) {
    const a = proj(...edge(0.25), z); const b = proj(...edge(0.75), z);
    c.line(a[0], a[1], b[0], b[1], 'beige');
  }
  return c;
}

function stairs(out) {
  sheet(Object.values(STAIR_STYLES).flatMap((col) => DIRS.map((d) => stairFrame(d, false, col)))).save(`${out}/cenario/escadas/escada.png`);
  sheet(DIRS.map((d) => stairFrame(d, true))).save(`${out}/cenario/escadas/rampa.png`);
  spiralFrame().save(`${out}/cenario/escadas/espiral.png`);
  sheet(DIRS.map((d) => ladderFrame(d))).save(`${out}/cenario/escadas/mao.png`);
  return ['cenario/escadas/escada.png', 'cenario/escadas/rampa.png', 'cenario/escadas/espiral.png', 'cenario/escadas/mao.png'];
}

function grid(out) {
  const c = new PixelCanvas(128, 64);
  for (let x = 0; x < 64; x++) {
    const y = Math.floor(x / 2);
    c.set(64 - x - 1, y, 'white'); c.set(64 + x, y, 'white');
    c.set(64 - x - 1, 63 - y, 'white'); c.set(64 + x, 63 - y, 'white');
  }
  c.save(`${out}/cenario/padrao/grade.png`);
  return ['cenario/padrao/grade.png'];
}

export default function generate(out) {
  return [...floors(out), ...walls(out), ...stairs(out), ...grid(out)];
}
