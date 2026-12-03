// Gera as spritesheets do avatar comum em camadas (corpo, cabelo, roupa,
// acessório). Personagens iniciais: o dono (cabelo cacheado, barba,
// camiseta bege, corrente dourada) e a namorada (cabelo preto longo,
// cropped verde-oliva). Tudo na paleta Resurrect 64.
//
// Cada folha: 9 colunas x 4 linhas, frame 80x128, âncora no centro dos pés (40,123).
//   linhas: 0 SE (frente, olhando à direita), 1 SW (frente, espelhado),
//           2 NE (costas), 3 NW (costas, espelhado)
//   colunas: idle0 idle1(piscar) walk0 walk1 walk2 walk3 sit wave0 wave1
//
// Uso: node tools/sprites/avatars.mjs   (ou npm run sprites:provisorios)
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Layer, Sheet, makeShapes } from './lib/partDraw.mjs';

// Grade de projeto 40x64, desenhada em K=2: frame real 80x128.
export const K = 2, DW = 40, DH = 64;
export const FW = DW * K, FH = DH * K;
const S = makeShapes(FW, FH, K);
const newLayer = (outline = OUT) => new Layer(FW, FH, { outline, scale: K });
const OUT = '2e222f';

export const DIRS = ['SE', 'SW', 'NE', 'NW'];
export const FRAMES = [
  { name: 'idle0', pose: {} },
  { name: 'idle1', pose: { blink: true } },
  { name: 'walk0', pose: { U: -1, rlift: 2, larm: 1, rarm: -1 } },
  { name: 'walk1', pose: { U: 0 } },
  { name: 'walk2', pose: { U: -1, llift: 2, larm: -1, rarm: 1 } },
  { name: 'walk3', pose: { U: 0 } },
  { name: 'sit', pose: { U: 7, sit: true } },
  { name: 'wave0', pose: { wave: 1 } },
  { name: 'wave1', pose: { wave: 2, blink: false } },
];

// ---- Rampas (todas da Resurrect 64) ---------------------------------------
export const RAMPS = {
  skin_tan: { d: '9e4539', s: 'cd683d', b: 'e6904e', l: 'fca790' },
  skin_light: { d: 'cd683d', s: 'e6904e', b: 'fca790', l: 'fdcbb0' },
  skin_deep: { d: '45293f', s: '6e2727', b: '9e4539', l: 'cd683d' },
  skin_pale: { d: 'e6904e', s: 'fca790', b: 'fdcbb0', l: 'ffffff' },
  hair_brown: { d: '2e222f', s: '45293f', b: '7a3045', l: '9e4539', h: 'cd683d' },
  hair_black: { d: '2e222f', s: '2e222f', b: '3e3546', l: '625565', h: '7f708a' },
  hair_blond: { d: '9e4539', s: 'cd683d', b: 'f9c22b', l: 'fbb954', h: 'fbff86' },
  hair_pink: { d: '831c5d', s: 'a24b6f', b: 'cf657f', l: 'ed8099', h: 'eaaded' },
  cloth_beige: { d: '966c6c', s: 'ab947a', b: 'fdcbb0', l: 'ffffff' },
  cloth_olive: { d: '4c3e24', s: '4c3e24', b: '676633', l: 'a2a947' },
  cloth_black: { d: '2e222f', s: '313638', b: '3e3546', l: '625565' },
  cloth_red: { d: '6e2727', s: 'ae2334', b: 'e83b3b', l: 'f68181' },
  cloth_blue: { d: '323353', s: '484a77', b: '4d65b4', l: '4d9be6' },
  cloth_teal: { d: '0b5e65', s: '0b8a8f', b: '0eaf9b', l: '30e1b9' },
  cloth_white: { d: '7f708a', s: '9babb2', b: 'c7dcd0', l: 'ffffff' },
  gold: { d: 'cd683d', s: 'f79617', b: 'f9c22b', l: 'fbff86' },
};
const EYE = '2e222f', MOUTH = '9e4539', BLUSH = 'f68181';

// ---- Medidas por estrutura -------------------------------------------------
const BUILD = {
  m: { tx0: 13, tx1: 26, hip0: 13, hip1: 26 },
  f: { tx0: 14, tx1: 25, hip0: 13, hip1: 26 },
};

function poseOf(p) {
  return { U: 0, llift: 0, rlift: 0, larm: 0, rarm: 0, sit: false, wave: 0, blink: false, ...p };
}

// Esqueleto do corpo: retorna máscaras das partes (cabeça, braços etc.)
function skeleton(build, pose, back) {
  const b = BUILD[build]; const U = pose.U;
  const head = S.rrect(10, 5 + U, 29, 24 + U, 7);
  const earL = S.rect(9, 14 + U, 10, 18 + U), earR = S.rect(29, 14 + U, 30, 18 + U);
  const neck = S.rect(17, 24 + U, 22, 27 + U);
  const torsoBot = 39 + U;
  const torso = build === 'm'
    ? S.rrect(b.tx0, 26 + U, b.tx1, torsoBot, 2)
    : S.poly([[b.tx0, 26 + U], [b.tx1 + 1, 26 + U], [b.tx1, 31 + U], [b.tx1 - 0.5, 35 + U], [b.tx1 + 1, torsoBot + 1], [b.tx0, torsoBot + 1], [b.tx0 + 0.5, 35 + U], [b.tx0 - 0, 31 + U]]);
  const ax0 = b.tx0 - 3, ax1 = b.tx0 - 1, bx0 = b.tx1 + 1, bx1 = b.tx1 + 3;
  const armL = S.rrect(ax0, 27 + U, ax1, 38 + U + pose.larm, 1);
  const handL = S.rrect(ax0, 38 + U + pose.larm, ax1, 41 + U + pose.larm, 1);
  let armR, handR;
  if (pose.wave) {
    const w = pose.wave === 2 ? 1 : 0;
    armR = S.poly([[bx0, 27 + U], [bx1 + 1, 26 + U], [bx1 + 2 + w, 16 + U], [bx0 + 1 + w, 16 + U]]);
    handR = S.rrect(bx0 + 1 + w, 12 + U, bx1 + 1 + w, 16 + U, 1);
  } else {
    armR = S.rrect(bx0, 27 + U, bx1, 38 + U + pose.rarm, 1);
    handR = S.rrect(bx0, 38 + U + pose.rarm, bx1, 41 + U + pose.rarm, 1);
  }
  const legTop = torsoBot - 1;
  const legL = S.rect(b.hip0 + 1, legTop, 19, 56 - pose.llift);
  const legR = S.rect(20, legTop, b.hip1 - 1, 56 - pose.rlift);
  return { head, earL, earR, neck, torso, armL, handL, armR, handR, legL, legR, U, torsoBot, b, back };
}

// ---- Camadas ---------------------------------------------------------------
// linha fina de 1 pixel real, com coordenadas de projeto (aceita frações)
function fline(L, x0, y0, x1, y1, c) {
  const a = [x0 * K, y0 * K], b = [x1 * K, y1 * K];
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n), y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
    if (L.get(x, y)) L.fdetail(x, y, c);
  }
}
// carimba um desenho em pixels reais: rows = strings, '.' = transparente
function stamp(L, x0, y0, rows, colors) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && colors[ch]) L.fdetail(x0 + x, y0 + y, colors[ch]); }));
}
function layerBody(spec, pose, back, f) {
  const L = newLayer();
  const k = skeleton(spec.build, pose, back); const sk = RAMPS.skin_tan; const U = k.U;
  const flat = { soft: false };
  L.part(k.legL, sk, flat); L.part(k.legR, sk, flat);
  L.part(k.torso, sk, flat);
  L.part(k.armL.or(k.handL), sk, flat); L.part(k.armR.or(k.handR), sk, flat);
  L.part(k.neck, { s: sk.d, b: sk.s, l: sk.s }, flat);
  L.part(k.earL, sk, flat); L.part(k.earR, sk, flat);
  L.part(k.head, sk, flat);
  // bochechas com volume: sombra lateral suave sob as maçãs do rosto

  if (!back) {
    const n = (v) => v * K; // coordenada de projeto -> pixel real
    // orelha interna
    stamp(L, n(9), n(15 + U) + 1, ['.s', 'ss', '.s'], { s: sk.s });
    stamp(L, n(30), n(15 + U) + 1, ['s.', 'ss', 's.'], { s: sk.s });
    // olhos ovais com íris, brilho e (nela) cílios
    const fem = spec.build === 'f';
    const iris = fem ? { I: '3e3546', i: '625565' } : { I: '45293f', i: '7a3045' };
    const open = ['.KK.', 'KWIK', 'KIWK', 'KiiK', 'KiiK', '.KK.'];
    const shut = ['....', '....', '....', 'K..K', '.KK.', '....'];
    const ey = n(15 + U) - 1;
    for (const [ex, left] of [[n(14 + f), true], [n(23 + f), false]]) {
      stamp(L, ex, ey, pose.blink ? shut : open, { K: EYE, W: 'ffffff', ...iris });
      if (fem && !pose.blink) stamp(L, left ? ex - 2 : ex + 4, ey - 1, left ? ['K.', '.K'] : ['.K', 'K.'], { K: EYE });
      // pálpebra / sombra acima do olho
      for (let i = 0; i < 4; i++) L.fdetail(ex + i, ey - 1, sk.s);
    }
    // nariz: sombra pequena e um ponto de luz
    const nx = n(20 + f), ny = n(19 + U);
    L.fdetail(nx, ny - 1, sk.l); L.fdetail(nx, ny + 1, sk.s); L.fdetail(nx - 1, ny + 2, sk.s); L.fdetail(nx, ny + 2, sk.d);
    // boca
    const mx = n(18 + f) + 1, my = n(22 + U);
    if (fem) {
      stamp(L, mx + 1, my - 1, ['.MMMM.', '..pp..'], { M: 'ae2334', p: 'f68181' });
      for (const bx of [n(12 + f), n(26 + f)]) stamp(L, bx, n(20 + U), ['b.b.', '.b.b', 'b.b.'], { b: BLUSH });
    } else {
      stamp(L, mx, my - 1, ['M.....M', '.MMMMM.', '..lll..'], { M: MOUTH, l: sk.s });
    }
    // umbigo à mostra no cropped
    if (fem) { L.fdetail(n(20), n(36 + U), sk.d); L.fdetail(n(20), n(36 + U) + 1, sk.s); }
  } else {
    // nuca: leve sombra sob o cabelo
    stamp(L, 19 * K, (24 + U) * K, ['dddd', '.dd.'], { d: sk.d });
  }
  return L.finalize();
}

function layerHairBack(spec, pose, back) {
  const L = newLayer();
  if (spec.hair !== 'long' || back) return L;
  const U = pose.U; const r = RAMPS.hair_black;
  const m = S.poly([[9, 10 + U], [30, 10 + U], [31, 28 + U], [30, 40 + U], [27, 43 + U], [12, 43 + U], [9, 40 + U], [8, 28 + U]]);
  L.part(m, r);
  return L.finalize();
}

function layerHair(spec, pose, back, f) {
  const L = newLayer();
  const U = pose.U;
  if (spec.hair === 'curly') {
    const r = RAMPS.hair_brown;
    let cap = S.ellipse(19.5, 9 + U, 11, 7);
    if (!back) {
      cap = cap.sub(S.rect(12, 11 + U, 27, 30 + U));
      cap = cap.or(S.rect(9, 8 + U, 11, 14 + U)).or(S.rect(28, 8 + U, 30, 14 + U));
    } else {
      cap = cap.or(S.rrect(9, 7 + U, 30, 20 + U, 5));
    }
    L.part(cap, { s: r.d, b: r.s, l: r.s });
    // cachos: pequenos círculos com volume próprio
    const curls = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
      const cx = 10.5 + i * 3.8 + (row % 2 ? 1.9 : 0), cy = 3.5 + row * 2.8 + U;
      if (S.ellipse(19.5, 9 + U, 11.5, 7.5).has(Math.round(cx * K), Math.round(cy * K))) curls.push([cx, cy]);
    }
    if (!back) for (const cx of [13.5, 17, 20.5, 24, 26.5]) curls.push([cx + (f > 0 ? 0.5 : 0), 10 + U]);
    else for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const cx = 11 + i * 3.6 + (row % 2 ? 1.8 : 0); if (cx <= 29) curls.push([cx, 12 + row * 3 + U]); }
    for (const [cx, cy] of curls) L.part(S.ellipse(cx, cy, 2.3, 2.1), r);
    for (const [cx, cy] of curls) { const x = Math.round((cx - 1.1) * K), y = Math.round((cy - 1.2) * K); L.fdetail(x, y, r.h); L.fdetail(x + 1, y, r.h); L.fdetail(x, y + 1, r.l); } // brilho em arco no cacho
    if (!back) {
      // costeletas ligando à barba
      L.part(S.rect(10, 12 + U, 11, 16 + U), { s: r.s, b: r.s, l: r.b });
      L.part(S.rect(28, 12 + U, 29, 16 + U), { s: r.d, b: r.s, l: r.s });
      // sobrancelhas
      for (const [bx, flip] of [[(13 + f) * K, false], [(22 + f) * K, true]]) { const rows = flip ? ['..dddd', 'ddddd.'] : ['dddd..', '.ddddd']; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'd') L.fdetail(bx + x, (13 + U) * K + y - 1, r.d); })); }
    }
  } else if (spec.hair === 'long') {
    const r = RAMPS.hair_black;
    if (!back) {
      const top = S.ellipse(19.5, 10 + U, 11.5, 8).sub(S.poly([[12, 13 + U], [17, 10 + U], [21, 10.5 + U], [27, 12 + U], [27, 30 + U], [12, 30 + U]]));
      const curtL = S.poly([[8, 9 + U], [13, 9 + U], [13, 16 + U], [12, 26 + U], [11, 34 + U], [9, 36 + U], [8, 28 + U]]);
      const curtR = S.poly([[27, 9 + U], [32, 9 + U], [32, 28 + U], [31, 36 + U], [29, 34 + U], [28, 26 + U], [27, 16 + U]]);
      L.part(curtL, r); L.part(curtR, r); L.part(top, r);
      // risca do cabelo e mechas lisas
      fline(L, 20.3 + f, 3.2 + U, 20.3 + f, 7 + U, r.s);
      for (const [x, y0, y1] of [[9.6, 13, 31], [10.8, 16, 29], [29.4, 13, 31], [30.6, 15, 28]]) fline(L, x, y0 + U, x, y1 + U, x % 1 > 0.5 ? r.l : r.s);
      for (const [x, y] of [[12.5, 5.5], [13.5, 4.8], [14.5, 4.2], [15.5, 3.8], [16.5, 3.5], [24.5, 4], [25.5, 4.6], [26.5, 5.3]]) { L.fdetail(x * K, y * K + U * K, r.h); L.fdetail(x * K + 1, y * K + U * K, r.l); }
      // sobrancelhas finas
      for (const [bx, flip] of [[(14 + f) * K - 1, false], [(23 + f) * K, true]]) { const rows = flip ? ['.bbbb', 'b....'] : ['bbbb.', '....b']; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'b') L.fdetail(bx + x, (13 + U) * K + y - 1, r.b); })); }
    } else {
      const mass = S.rrect(9, 3 + U, 30, 24 + U, 8).or(S.poly([[10, 20 + U], [30, 20 + U], [27, 28 + U], [26.5, 40 + U], [23, 43 + U], [20, 41 + U], [17, 43 + U], [13.5, 40 + U], [13, 28 + U]]));
      L.part(mass, r);
      for (const [x, y0, y1] of [[13.2, 12, 38], [15.7, 9, 41], [18.2, 13, 40], [21.7, 10, 42], [24.2, 12, 39], [26.7, 14, 37]]) fline(L, x, y0 + U, x + 0.3, y1 + U, r.s);
      for (const [x, y] of [[12.5, 7], [13.5, 6], [14.5, 5.2], [15.5, 4.6], [16.5, 4.2], [17.5, 4], [22.5, 4], [23.5, 4.3], [24.5, 4.8]]) { L.fdetail(x * K, (y + U) * K, r.h); L.fdetail(x * K + 1, (y + U) * K, r.l); }
    }
  }
  return L.finalize();
}

function layerBeard(spec, pose, back, f) {
  const L = newLayer(null);
  if (!spec.beard || back) return L;
  const U = pose.U; const r = RAMPS.hair_brown;
  const head = S.rrect(10, 5 + U, 29, 24 + U, 7);
  // barba curta: contorno do maxilar + bigode, com textura pontilhada sobre a pele
  const jaw = head.and(S.rect(10, 16 + U, 29, 26 + U)).sub(S.rrect(12, 12 + U, 27, 22 + U, 5));
  const must = S.rect(17 + f, 21 + U, 22 + f, 21 + U);
  const chin = S.rect(16 + f, 23 + U, 23 + f, 23 + U);
  const m = jaw.or(must).or(chin);
  m.each((x, y) => {
    const edge = !head.has(x, y + 2) || !head.has(x - 2, y) || !head.has(x + 2, y);
    if (must.has(x, y)) L.fdot(x, y, (x + y) % 3 ? r.b : r.s);
    else if (edge) L.fdot(x, y, (x + y) % 2 ? r.b : r.s);
    else L.fdot(x, y, (x + y) % 2 ? r.b : (x * 7 + y * 3) % 5 === 0 ? r.s : 'cd683d');
  });


  return L;
}

function layerTop(spec, pose, back) {
  const L = newLayer();
  const k = skeleton(spec.build, pose, back); const U = k.U; const b = k.b;
  if (spec.top === 'tee') {
    const r = RAMPS.cloth_beige;
    let body = S.rrect(b.tx0 - 1, 26 + U, b.tx1 + 1, k.torsoBot + 1, 2);
    if (!back) body = body.sub(S.rect(17, 26 + U, 22, 26 + U)).sub(S.rect(18, 27 + U, 21, 27 + U));
    const slL = S.poly([[b.tx0 - 4, 28 + U], [b.tx0, 26 + U], [b.tx0, 32 + U], [b.tx0 - 4, 32 + U]]);
    const slR = pose.wave
      ? S.poly([[b.tx1, 26 + U], [b.tx1 + 4, 24 + U], [b.tx1 + 5, 21 + U], [b.tx1 + 1, 21 + U]])
      : S.poly([[b.tx1, 26 + U], [b.tx1 + 4, 28 + U], [b.tx1 + 4, 32 + U], [b.tx1, 32 + U]]);
    L.part(slL, r); L.part(slR, r); L.part(body, r);
    // dobras do tecido
    fline(L, 15.5, 30.5 + U, 16.5, 35 + U, r.s); fline(L, 23.8, 30 + U, 24.8, 33.5 + U, r.s); fline(L, 17, 38.6 + U, 18.5, 39.6 + U, r.s); fline(L, 22, 39.6 + U, 23, 38.8 + U, r.s); fline(L, 16, 30.5 + U, 17, 34.5 + U, r.l);
    if (!back) { fline(L, 16.6, 26.5 + U, 18, 28.2 + U, r.s); fline(L, 18, 28.2 + U, 21.5, 28.2 + U, r.s); fline(L, 21.5, 28.2 + U, 23, 26.5 + U, r.s); } for (const sx of [b.tx0 - 3.6, b.tx1 + 1]) if (!pose.wave || sx < 20) fline(L, sx, 31.6 + U, sx + 3.2, 31.6 + U, r.s);
  } else if (spec.top === 'crop') {
    const r = RAMPS.cloth_olive;
    let body = S.poly([[b.tx0 - 0.5, 26 + U], [b.tx1 + 1.5, 26 + U], [b.tx1 + 0.5, 31 + U], [b.tx1 + 0.5, 35 + U], [b.tx0 + 0.5, 35 + U], [b.tx0 + 0.5, 31 + U]]);
    if (!back) body = body.sub(S.rect(17, 26 + U, 22, 26 + U)).sub(S.rect(18, 27 + U, 21, 27 + U));
    const slL = S.poly([[b.tx0 - 3, 28 + U], [b.tx0 + 1, 26 + U], [b.tx0 + 1, 31 + U], [b.tx0 - 3, 31 + U]]);
    const slR = pose.wave
      ? S.poly([[b.tx1, 26 + U], [b.tx1 + 4, 24 + U], [b.tx1 + 5, 21 + U], [b.tx1 + 1, 21 + U]])
      : S.poly([[b.tx1, 26 + U], [b.tx1 + 4, 28 + U], [b.tx1 + 4, 31 + U], [b.tx1, 31 + U]]);
    L.part(slL, r); L.part(slR, r); L.part(body, r);
    // nervuras do tecido canelado
    for (let x = b.tx0 + 1; x <= b.tx1; x += 1.5) fline(L, x, 28.5 + U, x, 34.5 + U, r.s);
  }
  return L.finalize();
}

function layerBottom(spec, pose, back) {
  const L = newLayer();
  const k = skeleton(spec.build, pose, back); const U = k.U; const b = k.b;
  const r = RAMPS.cloth_black;
  const top = spec.build === 'f' ? 37 + U : 38 + U;
  const botL = 55 - pose.llift, botR = 55 - pose.rlift;
  const waist = S.rect(b.hip0, top, b.hip1, top + 2);
  const legL = S.poly([[b.hip0, top + 2], [19.6, top + 2], [19.6, botL + 1], [10.5, botL + 1], [11.5, top + 8]]);
  const legR = S.poly([[20.4, top + 2], [b.hip1 + 1, top + 2], [b.hip1 + 1.5, top + 8], [29.5, botR + 1], [20.4, botR + 1]]);
  L.part(legL, r); L.part(legR, r); L.part(waist, r);
  // costura central e dobras da calça larga
  fline(L, 19.8, top + 4, 19.8, Math.min(botL, botR) - 1, r.d);
  for (const [x, y0, y1, lift, c] of [[14, 6, 14, pose.llift, r.l], [14.6, 9, 13, pose.llift, r.l], [25, 5, 13, pose.rlift, r.l], [17.5, 7, 15, pose.llift, r.s], [22.5, 6, 16, pose.rlift, r.s]]) fline(L, x, top + y0, x + 0.4, Math.min(top + y1, 54 - lift), c);
  if (pose.sit) { fline(L, 12, top + 3.5, 18.5, top + 3.5, r.l); fline(L, 21, top + 3.5, 27.5, top + 3.5, r.l); }
  // amassado na barra
  for (const [x0, x1, bot] of [[11, 19, botL], [20, 28, botR]]) for (let x = x0 + 0.5; x <= x1 - 1; x += 2) { fline(L, x, bot - 0.5, x + 1, bot - 1.5, r.s); fline(L, x + 1, bot - 1.5, x + 2, bot - 0.5, r.l); }
  // cós
  fline(L, b.hip0, top + 2.5, b.hip1 + 0.5, top + 2.5, r.s); for (const bx of [15, 24]) fline(L, bx, top, bx, top + 2, r.s); // passadores do cinto
  return L.finalize();
}

function layerShoes(spec, pose, back) {
  const L = newLayer();
  const r = RAMPS.cloth_white;
  for (const [x0, x1, lift] of [[10, 19, pose.llift], [20, 29, pose.rlift]]) {
    const y = 55 - lift;
    const shoe = S.rrect(x0, y, x1, y + 6, 2).or(S.rect(x0 + 1, y + 3, x1, y + 5));
    L.part(shoe, r);
    fline(L, x0 + 0.5, y + 6.5, x1 + 0.5, y + 6.5, '9babb2'); fline(L, x0 + 0.5, y + 5.2, x1 + 0.5, y + 5.2, 'c7dcd0'); // sola grossa
    if (!back) { for (let i = 0; i < 3; i++) { fline(L, x0 + 2.5 + i * 1.5, y + 1.2, x0 + 3.5 + i * 1.5, y + 2.2, '9babb2'); } fline(L, x0 + 1, y + 4, x0 + 3.5, y + 3.3, 'ffffff'); fline(L, x1 - 3, y + 4.4, x1 - 0.5, y + 3.6, 'c7dcd0'); }
    else { fline(L, x0 + 4.5, y + 0.5, x0 + 4.5, y + 3, '7f708a'); fline(L, x0 + 1, y + 4, x1, y + 4, 'c7dcd0'); }
  }
  return L.finalize();
}

function layerAcc(spec, pose, back) {
  const L = newLayer(null);
  const U = pose.U; const g = RAMPS.gold;
  if (spec.acc === 'chain') {
    if (!back) {
      const pts = [[17, 28], [17, 29], [18, 30], [19, 31], [20, 31], [21, 30], [22, 29], [22, 28]];
      pts.forEach(([x, y], i) => L.dot(x, y + U, i % 2 ? g.b : g.l));
      L.dot(19, 32 + U, g.s); L.dot(20, 32 + U, g.b); L.dot(19, 33 + U, g.s); L.dot(20, 33 + U, g.s); L.dot(20, 32 + U, g.l);
    } else { for (let x = 17; x <= 22; x++) L.dot(x, 26 + U, x % 2 ? g.b : g.s); }
  } else if (spec.acc === 'earrings') {
    if (!back) { L.dot(9, 19 + U, g.l); L.dot(30, 19 + U, g.b); }
  }
  return L;
}

export const LAYER_FUNCS = {
  hairBack: layerHairBack, body: layerBody, shoes: layerShoes, bottom: layerBottom,
  top: layerTop, beard: layerBeard, hair: layerHair, acc: layerAcc,
};
export const LAYER_ORDER = ['hairBack', 'body', 'shoes', 'bottom', 'top', 'beard', 'hair', 'acc'];

// Cada "peça" é um arquivo PNG de camada; a folha usa a peça para todos os frames.
export const PIECES = {
  'body/m': { layer: 'body', spec: { build: 'm' }, ramps: { skin: 'skin_tan' } },
  'body/f': { layer: 'body', spec: { build: 'f' }, ramps: { skin: 'skin_tan' } },
  'hair/curly': { layer: 'hair', spec: { build: 'm', hair: 'curly' }, ramps: { hair: 'hair_brown' } },
  'hair/long': { layer: 'hair', spec: { build: 'f', hair: 'long' }, ramps: { hair: 'hair_black' } },
  'hair/long_back': { layer: 'hairBack', spec: { build: 'f', hair: 'long' }, ramps: { hair: 'hair_black' } },
  'beard/short': { layer: 'beard', spec: { build: 'm', beard: true }, ramps: { hair: 'hair_brown' } },
  'top/tee_m': { layer: 'top', spec: { build: 'm', top: 'tee' }, ramps: { cloth: 'cloth_beige' } },
  'top/crop_f': { layer: 'top', spec: { build: 'f', top: 'crop' }, ramps: { cloth: 'cloth_olive' } },
  'bottom/baggy_m': { layer: 'bottom', spec: { build: 'm' }, ramps: { cloth: 'cloth_black' } },
  'bottom/baggy_f': { layer: 'bottom', spec: { build: 'f' }, ramps: { cloth: 'cloth_black' } },
  'shoes/sneakers': { layer: 'shoes', spec: { build: 'm' }, ramps: { cloth: 'cloth_white' } },
  'acc/chain': { layer: 'acc', spec: { build: 'm', acc: 'chain' }, ramps: { metal: 'gold' } },
  'acc/earrings': { layer: 'acc', spec: { build: 'f', acc: 'earrings' }, ramps: { metal: 'gold' } },
};

// Personagens iniciais (presets). Supõe nomes provisórios.
export const PRESETS = {
  ele: {
    label: 'Ele', build: 'm',
    layers: { body: 'body/m', shoes: 'shoes/sneakers', bottom: 'bottom/baggy_m', top: 'top/tee_m', beard: 'beard/short', hair: 'hair/curly', acc: 'acc/chain' },
    colors: {},
  },
  ela: {
    label: 'Ela', build: 'f',
    layers: { hairBack: 'hair/long_back', body: 'body/f', shoes: 'shoes/sneakers', bottom: 'bottom/baggy_f', top: 'top/crop_f', hair: 'hair/long', acc: 'acc/earrings' },
    colors: { body: 'skin_light' },
  },
};

function renderFrame(layerName, spec, frame, dirIdx) {
  const back = dirIdx >= 2; const f = back ? 0 : 1;
  const L = LAYER_FUNCS[layerName](spec, poseOf(frame.pose), back, f);
  return dirIdx % 2 === 1 ? L.mirrored() : L;
}

export function buildAvatars(outRoot) {
  const outDir = path.join(outRoot, 'personagens/avatar');
  const meta = {
    frameWidth: FW, frameHeight: FH, anchor: { x: 40, y: 123 }, scale: K,
    directions: DIRS, frames: FRAMES.map((f) => f.name),
    anims: {
      idle: { frames: ['idle0', 'idle0', 'idle0', 'idle0', 'idle0', 'idle1'], fps: 3, repeat: -1 },
      walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 8, repeat: -1 },
      sit: { frames: ['sit'], fps: 1, repeat: -1 },
      wave: { frames: ['wave0', 'wave1', 'wave0', 'wave1', 'wave0', 'wave1'], fps: 6, repeat: 0 },
    },
    layerOrder: LAYER_ORDER, ramps: RAMPS, pieces: {}, presets: PRESETS,
  };
  for (const [key, piece] of Object.entries(PIECES)) {
    const sheet = new Sheet(FW, FH, FRAMES.length, DIRS.length);
    DIRS.forEach((_, d) => FRAMES.forEach((fr, c) => sheet.put(renderFrame(piece.layer, piece.spec, fr, d), c, d)));
    const file = `${key}.png`;
    sheet.save(path.join(outDir, file));
    meta.pieces[key] = { file, layer: piece.layer, ramps: piece.ramps };
  }
  fs.writeFileSync(path.join(outDir, 'avatars.json'), JSON.stringify(meta, null, 2));
  writeMetaModule('avatarsMeta.js', 'AVATARS_META', meta);
  return meta;
}

// O jogo importa os metadados como módulo JS (gerado, não editar à mão).
export function writeMetaModule(file, name, meta) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/avatars/generated');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), `// GERADO por tools/sprites (npm run sprites:provisorios). Não edite à mão.\nexport const ${name} = ${JSON.stringify(meta, null, 2)};\n`);
}

export default async function generate(outRoot) {
  const meta = buildAvatars(outRoot);
  return Object.values(meta.pieces).map((p) => `personagens/avatar/${p.file}`);
}

// Prévia composta (para conferir a arte; não é usada pelo jogo)
export function compose(presetKey, frameName, dirIdx, recolor = (c) => c) {
  const p = PRESETS[presetKey]; const fr = FRAMES.find((f) => f.name === frameName);
  const out = newLayer(null);
  for (const ln of LAYER_ORDER) {
    const key = p.layers[ln]; if (!key) continue;
    out.over(renderFrame(PIECES[key].layer, PIECES[key].spec, fr, dirIdx));
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets');
  buildAvatars(root);
  console.log('avatares gerados em', path.join(root, 'avatars'));
}
