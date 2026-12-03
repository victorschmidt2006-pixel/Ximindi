// Skin exclusiva do dono: gato preto com fone gamer vermelho (mascote do
// canal Ximindi TV): olhos vermelhos marotos, orelhas com interior vermelho,
// headset vermelho com microfone e moletom preto com debrum e cordões vermelhos.
//
// Gera em public/assets/owner-cat/:
//   cat.png  — corpo (sem rabo), 21 colunas x 4 linhas, frame 40x64
//   led.png  — só os pixels de LED do fone (mesma grade), para pulsar com brilho aditivo
//   tail.png — rabo separado, 4 frames de balanço x 4 direções (mesma âncora)
//   owner-cat.json — frames, animações, deslocamento vertical por frame
//
// Linhas: 0 SE, 1 SW (espelho), 2 NE (costas), 3 NW (costas, espelho).
// Deitar e espreguiçar são desenhados de lado (SE/NE olham para a direita).
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Layer, Sheet, Mask, makeShapes } from './lib/partDraw.mjs';
import { writeMetaModule } from './avatars.mjs';

// grade de projeto 40x64 desenhada em K=2 -> frame real 80x128
const K = 2;
const FW = 40 * K, FH = 64 * K;
const S = makeShapes(FW, FH, K);
const newLayer = (outline = OUT) => new Layer(FW, FH, { outline, scale: K });
// linha fina de 1 pixel real (coordenadas de projeto, aceita frações)
function fline(L, x0, y0, x1, y1, c, force = false) {
  const a = [x0 * K, y0 * K], b = [x1 * K, y1 * K];
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n), y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
    if (force) L.fdot(x, y, c); else if (L.get(x, y)) L.fdetail(x, y, c);
  }
}
const fpath = (L, pts, c, force) => { for (let i = 0; i < pts.length - 1; i++) fline(L, ...pts[i], ...pts[i + 1], c, force); };
// ponto fino (1 pixel real) no canto do bloco de projeto
const fpx = (L, x, y, c) => L.fdetail(Math.round(x * K), Math.round(y * K) + 1, c);
function stamp(L, x0, y0, rows, colors) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && colors[ch]) L.fdetail(x0 + x, y0 + y, colors[ch]); }));
}
const OUT = '2e222f';
const DIRS = ['SE', 'SW', 'NE', 'NW'];

const FUR = { d: '2e222f', s: '2e222f', b: '3e3546', l: '625565' };
const HOOD = { d: '2e222f', s: '313638', b: '3e3546', l: '625565' };
const RED = { d: '6e2727', s: 'ae2334', b: 'e83b3b', l: 'f68181' };
const PAD = { s: '313638', b: '3e3546', l: '484a77' };
const WHISK = '9babb2';
const LED_C = 'f68181', LED_HOT = 'fca790';

export const FRAMES = [
  { name: 'idle0', kind: 'stand', pose: {} },
  { name: 'idle_blink', kind: 'stand', pose: { blink: true } },
  { name: 'idle_ear', kind: 'stand', pose: { ear: true } },
  { name: 'walk0', kind: 'stand', pose: { U: -1, rlift: 2, larm: ['down', 1], rarm: ['down', -1] } },
  { name: 'walk1', kind: 'stand', pose: { U: 0 } },
  { name: 'walk2', kind: 'stand', pose: { U: -1, llift: 2, larm: ['down', -1], rarm: ['down', 1] } },
  { name: 'walk3', kind: 'stand', pose: { U: 0 } },
  { name: 'sit', kind: 'stand', pose: { U: 7, sit: true } },
  { name: 'wave0', kind: 'stand', pose: { rarm: ['wave', 0] } },
  { name: 'wave1', kind: 'stand', pose: { rarm: ['wave', 1] } },
  { name: 'dance0', kind: 'stand', pose: { larm: ['up', 0], rarm: ['up', 0], happy: true } },
  { name: 'dance1', kind: 'stand', pose: { U: 1, sx: -1, larm: ['up', 0], rarm: ['down', 0], happy: true, ear: true } },
  { name: 'dance2', kind: 'stand', pose: { U: -2, llift: 2, rlift: 2, larm: ['up', 1], rarm: ['up', 1], happy: true } },
  { name: 'dance3', kind: 'stand', pose: { U: 1, sx: 1, larm: ['down', 0], rarm: ['up', 0], happy: true } },
  { name: 'lie0', kind: 'lie', pose: { breath: 0 } },
  { name: 'lie1', kind: 'lie', pose: { breath: 1 } },
  { name: 'stretch0', kind: 'stretch', pose: { s: 0 } },
  { name: 'stretch1', kind: 'stretch', pose: { s: 1 } },
  { name: 'stretch2', kind: 'stretch', pose: { s: 2 } },
  { name: 'play0', kind: 'stand', pose: { U: 7, sit: true, larm: ['type', 0], rarm: ['type', 1], focus: true } },
  { name: 'play1', kind: 'stand', pose: { U: 7, sit: true, larm: ['type', 1], rarm: ['type', 0], focus: true } },
];

function poseOf(p) {
  return { U: 0, sx: 0, llift: 0, rlift: 0, larm: ['down', 0], rarm: ['down', 0], sit: false, blink: false, ear: false, happy: false, focus: false, ...p };
}
const mx = (m) => { const o = new Mask(FW, FH); m.each((x, y) => o.set(FW - 1 - x, y)); return o; };

// máscara do braço do lado esquerdo (do observador); o direito é espelhado
function armMask(state, U, back) {
  const [kind, v] = state;
  if (kind === 'up') {
    const sleeve = S.poly([[8, 33 + U], [12, 31 + U], [10 - v, 20 + U], [6 - v, 21 + U]]);
    return { sleeve, paw: S.rrect(5 - v, 16 + U, 9 - v, 20 + U, 1) };
  }
  if (kind === 'wave') {
    const sleeve = S.poly([[8, 33 + U], [12, 31 + U], [10 - v, 20 + U], [6 - v, 21 + U]]);
    return { sleeve, paw: S.rrect(5 - v, 15 + U, 9 - v, 19 + U, 1) };
  }
  if (kind === 'type') {
    if (back) return { sleeve: S.rrect(8, 31 + U, 10, 38 + U - v, 1), paw: S.rrect(9, 37 + U - v, 11, 39 + U - v, 1) };
    const sleeve = S.poly([[8, 31 + U], [11, 31 + U], [15, 37 + U - v], [12, 40 + U - v]]);
    return { sleeve, paw: S.rrect(12, 36 + U - v, 16, 39 + U - v, 1) };
  }
  return { sleeve: S.rrect(8, 31 + U, 10, 42 + U + v, 1), paw: S.rrect(8, 42 + U + v, 10, 45 + U + v, 1) };
}

function drawStand(p, back, f) {
  const L = newLayer();
  const LED = newLayer(null);
  const U = p.U;
  // pernas e patas
  const legTop = 45 + U;
  for (const [x0, x1, lift] of [[13, 18, p.llift], [21, 26, p.rlift]]) {
    const y1 = 57 - lift;
    if (p.sit) {
      L.part(S.rrect(x0 - 1, legTop, x1 + 1, legTop + 4, 1), FUR); // coxas para frente
      L.part(S.rect(x0, legTop + 4, x1, 57), FUR);
      L.part(S.rrect(x0 - 1, 56, x1, 61, 2), FUR);
    } else {
      L.part(S.rect(x0, legTop, x1, y1), FUR);
      L.part(S.rrect(x0 - 1, y1 - 1, x1, y1 + 4, 2), FUR);
    }
    const py = (p.sit ? 61 : y1 + 4);
    if (!back) { fline(L, x0 + 1.5, py - 1.5, x0 + 1.5, py - 0.5, FUR.l); fline(L, x0 + 3.5, py - 1.5, x0 + 3.5, py - 0.5, FUR.l); }
  }
  // braços (manga do moletom + pata)
  const la = armMask(p.larm, U, back), raRaw = armMask(p.rarm, U, back);
  const ra = { sleeve: mx(raRaw.sleeve), paw: mx(raRaw.paw) };
  const armsBehind = (a) => a[0] !== 'type' || back;
  const drawArm = (a) => { L.part(a.sleeve, HOOD); L.part(a.paw, FUR); };
  if (armsBehind(p.larm)) drawArm(la);
  if (armsBehind(p.rarm)) drawArm(ra);
  // moletom
  const torso = S.rrect(11, 30 + U, 28, 46 + U, 3);
  L.part(torso, HOOD);
  fline(L, 11.5, 44.6 + U, 28, 44.6 + U, HOOD.s); for (let x = 12; x <= 27.5; x += 1) fline(L, x, 45 + U, x, 46 + U, HOOD.s); // barra canelada
  if (!back) {
    // debrum vermelho do capuz em V e cordões
    const trim = [[11, 30], [12, 31], [13, 32], [14, 33], [15, 34], [16, 35], [17, 36], [18, 36], [21, 36], [22, 36], [23, 35], [24, 34], [25, 33], [26, 32], [27, 31], [28, 30]];
    const V = [[11.2, 30], [15, 33.5], [18, 36], [19.8, 36.6], [21.6, 36], [24.6, 33.5], [28.4, 30]].map(([x, y]) => [x, y + U]);
    // debrum vermelho com volume: luz em cima, base, sombra embaixo
    fpath(L, V.map(([x, y]) => [x, y - 0.6]), RED.l); fpath(L, V, RED.b); fpath(L, V.map(([x, y]) => [x, y + 0.5]), RED.b); fpath(L, V.map(([x, y]) => [x, y + 1]), RED.s);
    stamp(L, 37, (35 + U) * K, ['.l..', 'lbl.', '.bb.', '..b.'], { l: FUR.l, b: FUR.b }); // tufo de pelo no peito
    // cordões com ponteira
    for (const cx of [17.2, 22.2]) { fline(L, cx, 36.4 + U, cx - 0.2, 41.5 + U, RED.b); fline(L, cx + 0.5, 36.4 + U, cx + 0.3, 41.5 + U, RED.s); stamp(L, Math.round(cx * K) - 1, (41.6 + U) * K | 0, ['lb', 'bs', 'bs'], { l: 'ffffff', b: RED.l, s: RED.b }); }
    // bolso canguru com costura
    fpath(L, [[13.5, 44 + U], [14.5, 40.5 + U], [25, 40.5 + U], [26, 44 + U]], HOOD.s); fpath(L, [[14.8, 41.2 + U], [24.7, 41.2 + U]], HOOD.l);
    // dobras do moletom
    fline(L, 12.5, 34 + U, 13.5, 38 + U, HOOD.l); fline(L, 26.5, 33 + U, 25.8, 37 + U, HOOD.s);
  } else {
    // capuz caído nas costas com debrum vermelho
    const hood = S.rrect(12, 29 + U, 27, 38 + U, 5);
    L.part(hood, HOOD);
    hood.each((x, y) => { const e = !hood.has(x, y - 1) || !hood.has(x - 1, y) || !hood.has(x + 1, y); const e2 = !hood.has(x, y - 2) || !hood.has(x - 2, y) || !hood.has(x + 2, y); if (e) L.fdetail(x, y, RED.b); else if (e2) L.fdetail(x, y, RED.s); });
    fpath(L, [[14.5, 35.5 + U], [19.5, 37.3 + U], [24.5, 35.5 + U]], HOOD.s); fpath(L, [[15, 34 + U], [19.5, 35.6 + U], [24, 34 + U]], HOOD.l);
  }
  if (!armsBehind(p.larm)) drawArm(la);
  if (!armsBehind(p.rarm)) drawArm(ra);

  // cabeça
  const head = S.ellipse(19.5, 21.5 + U, 11, 9).or(S.poly([[8.5, 22 + U], [7, 27 + U], [11, 26 + U]])).or(S.poly([[30.5, 22 + U], [32, 27 + U], [28, 26 + U]]));
  const eL = p.ear ? [[10, 17], [10, 5], [18, 12]] : [[10, 16], [12, 4], [19, 12]];
  const earL = S.poly(eL.map(([x, y]) => [x, y + U])), earR = S.poly([[29, 16 + U], [27, 4 + U], [20, 12 + U]]);
  L.part(earL, FUR); L.part(earR, FUR);
  L.part(head, FUR, { soft: false });
  // mechas de pelo com brilho (como no mascote) e focinho um tom mais claro
  // mechas de pelo (traços finos, como o mascote)
  for (const [x0, y0, x1, y1] of [[11, 17, 12.5, 15], [27.5, 15, 29, 17], [9.5, 22, 10.5, 20], [30.5, 20, 29.5, 22], [11, 29, 12.5, 27.5], [28.5, 29, 27.2, 27.5], [16, 14, 17, 12.6], [22.5, 12.6, 23.5, 14]]) fline(L, x0, y0 + U, x1, y1 + U, FUR.l);
  if (!back) stamp(L, (17 + f) * K, (24.5 + U) * K | 0, ['..mmmmmm..', '.mm....mm.'], { m: '45293f' }); // focinho
  if (!back) {
    const inL = p.ear ? [[11.5, 14], [11.5, 8], [16, 12.5]] : [[12, 14], [13, 7.5], [17, 12.5]];
    L.paint(S.poly(inL.map(([x, y]) => [x, y + U])), RED.b);
    L.paint(S.poly([[27.5, 14 + U], [26.5, 7.5 + U], [22.5, 12.5 + U]]), RED.b);
    fline(L, 13, 13.5 + U, 13.8, 8.5 + U, RED.l); fline(L, 26.2, 13.5 + U, 25.5, 8.5 + U, RED.s);
    // tufos
    for (const [x, y] of [[17, 13], [18, 14], [21, 13], [22, 13.5], [16, 15]]) fpx(L, x, y + U, FUR.l);
    // olhos marotos em resolução real (10x8): pálpebra em ângulo, íris vermelha, pupila em fenda e brilho
    const open = ['..KKKKKKK.', '.KWWRRRRKK', 'KWRRRKRRRK', 'KRRRRKRRsK', 'KRRRRKRssK', '.KssRRssK.', '..KKKKKK..', '..........'];
    const shut = ['..........', '..........', '..........', 'KK......KK', '.KKKKKKKK.', '..........', '..........', '..........'];
    const happy = ['..........', '...KKKK...', '..KRRRRK..', '.KR....RK.', '.K......K.', '..........', '..........', '..........'];
    const pat = p.blink ? shut : p.happy ? happy : open;
    const colE = { K: '2e222f', W: 'ffffff', R: RED.b, s: RED.s };
    for (const [ox, mirror] of [[12 + f, false], [23 + f, true]]) {
      const rows = mirror ? pat.map((r) => [...r].reverse().join('')) : pat;
      stamp(L, ox * K, (19 + U) * K - 1, rows, colE);
      // brilho sempre do mesmo lado (luz vem da esquerda)
      if (mirror && pat === open) { L.fdetail(ox * K + 7, (19 + U) * K, RED.b); L.fdetail(ox * K + 2, (19 + U) * K + 1, 'ffffff'); }
    }
    // sobrancelhas inclinadas (expressão marota)
    fline(L, 12.5 + f, 17 + U, 17 + f, 18.5 + U, FUR.l); fline(L, 22.5 + f, 18.5 + U, 27 + f, 17 + U, FUR.l);
    if (p.focus) { fline(L, 12.5 + f, 17.6 + U, 17 + f, 19 + U, FUR.l); fline(L, 22.5 + f, 19 + U, 27 + f, 17.6 + U, FUR.l); }
    // focinho, nariz, sorriso e presinha
    stamp(L, (19 + f) * K - 1, (23.6 + U) * K | 0, ['KKKKKK', '.KwKK.', '..KK..'], { K: '2e222f', w: '9babb2' }); // nariz
    // sorriso maroto com presinha
    stamp(L, (17 + f) * K, (26 + U) * K, ['K....KK....K', '.KK.K..K.KK.', '...K....Kw..', '.........w..'], { K: '2e222f', w: 'ffffff' });
    // bigodes
    for (const [x0, y0, x1, y1] of [[9, 24.5, 13, 25.8], [9, 27.5, 13, 26.8], [27, 25.8, 31, 24.5], [27, 26.8, 31, 27.5]]) fline(L, x0 + f, y0 + U, x1 + f, y1 + U, WHISK, true);
  } else {
    for (const [x0, y0, x1, y1] of [[15, 15, 16, 13.5], [23, 13.5, 24, 15], [19, 26, 19.5, 24], [20.5, 24, 21, 26], [13, 23, 14, 21], [26, 21, 27, 23]]) fline(L, x0, y0 + U, x1, y1 + U, FUR.l);
  }

  // headset: arco + conchas + microfone
  const band = S.ellipse(19.5, 21.5 + U, 13.5, 11.5).sub(S.ellipse(19.5, 21.5 + U, 11.8, 10)).and(S.rect(0, 0, 39, 18 + U));
  L.part(band, RED);
  for (const cx of [6, 33]) {
    const cup = S.ellipse(cx, 22.5 + U, 4, 5.5);
    L.part(cup, RED);
    const ring = S.ellipse(cx, 22.5 + U, 3, 4.5).sub(S.ellipse(cx, 22.5 + U, 2, 3.5));
    L.paint(ring, RED.s);
    L.paint(S.ellipse(cx, 22.5 + U, 2, 3.5), PAD.b);
    fline(L, cx - 1.2, 19.5 + U, cx - 1.2, 22 + U, PAD.l);
    // LED: arco externo da concha (fica no led.png)
    ring.each((x, y) => { if ((cx < 20 ? x <= cx * K : x >= cx * K)) { LED.fdot(x, y, (Math.abs(y - (22.5 + U) * K) < 2) ? LED_HOT : LED_C); } });
  }
  // LED no topo do arco
  fpath(LED, [[16.5, 10.6 + U], [18, 10.1 + U], [21.5, 10.1 + U], [23, 10.6 + U]], LED_C, true);
  if (!back) {
    for (const [x, y] of [[31, 27], [30, 28], [29, 28], [28, 29], [27, 29], [26, 29]]) L.dot(x + f, y + U, '2e222f');
    L.part(S.rrect(22 + f, 28 + U, 25 + f, 30 + U, 1), RED);
    stamp(LED, (23 + f) * K, (29 + U) * K - 1, ['.hh', 'hhh', '.h.'], { h: LED_HOT });
  }
  L.finalize();
  if (p.sx) { const s = newLayer(null); s.over(L, p.sx, 0); const s2 = newLayer(null); s2.over(LED, p.sx, 0); return { body: s, led: s2 }; }
  return { body: L, led: LED };
}

// vista lateral (olhando para a direita)
function sideHead(L, LED, hx, hy, { closed = true, yawn = false } = {}) {
  L.part(S.poly([[hx - 5, hy - 4], [hx - 3, hy - 13], [hx + 1, hy - 5]]), FUR); // orelha de trás
  L.part(S.poly([[hx, hy - 5], [hx + 3, hy - 13], [hx + 6, hy - 4]]), FUR); // orelha da frente
  L.part(S.ellipse(hx + 0.5, hy + 0.5, 7.5, 6.5).or(S.poly([[hx + 4, hy + 1], [hx + 10, hy + 2], [hx + 9, hy + 5], [hx + 4, hy + 6]])), FUR);
  L.paint(S.poly([[hx + 1.5, hy - 5], [hx + 3, hy - 10], [hx + 5, hy - 5]]), RED.b);
  // olho
  const E = { K: '2e222f', R: RED.b, s: RED.s, W: 'ffffff' };
  if (closed) stamp(L, (hx + 4) * K, (hy - 0.5) * K | 0, ['K......K', '.KK..KK.', '...KK...'], E);
  else stamp(L, (hx + 4) * K, (hy - 2) * K, ['.KKKKK', 'KWRRKK', 'KRRRKK', 'KssRK.', '.KKK..'], E);
  stamp(L, (hx + 9.5) * K | 0, (hy + 1.5) * K | 0, ['KKK', '.KK'], E); // nariz
  if (yawn) stamp(L, (hx + 7) * K, (hy + 3.5) * K, ['KKKKK', 'KsRsK', 'WKKWK'], E);
  else stamp(L, (hx + 6) * K, (hy + 3.5) * K, ['K..KK', '.KK.W', '....W'], E);
  fline(L, hx + 7, hy + 3, hx + 12, hy + 2, WHISK, true); fline(L, hx + 7, hy + 3.6, hx + 12, hy + 4.4, WHISK, true);
  // headset: arco por cima e concha do lado visível
  for (let i = -4; i <= 3; i++) L.dot(hx + i, hy - 7 + Math.abs(i) * 0.25 | 0, RED.b);
  L.part(S.ellipse(hx - 3, hy + 0.5, 2.5, 3.5), RED);
  L.paint(S.ellipse(hx - 3, hy + 0.5, 1.2, 2), PAD.b);
  S.ellipse(hx - 3, hy + 0.5, 2.5, 3.5).sub(S.ellipse(hx - 3, hy + 0.5, 1.5, 2.5)).each((x, y) => LED.fdot(x, y, Math.abs(y - (hy + 0.5) * K) < 2 ? LED_HOT : LED_C));
  for (const [x, y] of [[hx - 1, hy + 3], [hx, hy + 4], [hx + 1, hy + 5], [hx + 2, hy + 5], [hx + 3, hy + 5], [hx + 4, hy + 5], [hx + 5, hy + 5]]) L.dot(x, y, '2e222f');
  L.dot(hx + 6, hy + 5, RED.b); L.dot(hx + 7, hy + 5, RED.b); stamp(LED, (hx + 7) * K, (hy + 5) * K, ['hh', 'h.'], { h: LED_HOT });
}

function tailCurve(L, pts, r = 1.6) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let k = 0; k <= n; k++) L.part(S.ellipse(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r, r), FUR, { light: false, shade: false });
  }
}

function drawLie(p) {
  const L = newLayer(); const LED = newLayer(null);
  const b = p.breath;
  tailCurve(L, [[8, 55], [3, 58], [8, 61], [20, 61]], 1.4);
  const body = S.ellipse(17, 54.5 - b * 0.5, 13, 6.5 + b * 0.5).or(S.rect(5, 55, 29, 60));
  L.part(body, HOOD);
  // debrum vermelho no pescoço e capuz nas costas
  fline(L, 25, 48, 28, 60, RED.b); fline(L, 25.5, 48, 28.5, 60, RED.s);
  L.part(S.rrect(9, 47 - b, 19, 51 - b, 3), HOOD);
  fline(L, 9.5, 47.3 - b, 19, 47.3 - b, RED.b); fline(L, 9.5, 47.8 - b, 19, 47.8 - b, RED.s);
  for (let x = 8; x <= 24; x += 4) fline(L, x, 56, x + 1, 58.5, HOOD.l);
  // patinhas da frente
  L.part(S.rrect(27, 57, 36, 61, 2), FUR); fline(L, 33.5, 59.5, 33.5, 60.6, FUR.l); fline(L, 35.5, 59.5, 35.5, 60.6, FUR.l);
  sideHead(L, LED, 30, 48 - b, { closed: true });
  L.finalize();
  return { body: L, led: LED };
}

function drawStretch(p) {
  const L = newLayer(); const LED = newLayer(null);
  const s = p.s;
  if (s === 0) {
    tailCurve(L, [[8, 46], [5, 40], [6, 32], [9, 29]]);
    for (const x of [9, 14]) L.part(S.rect(x, 50, x + 2, 59), FUR);
    for (const x of [22, 26]) L.part(S.rect(x, 50, x + 2, 59), FUR);
    L.part(S.ellipse(18, 47, 11, 6), HOOD);
    fline(L, 25, 42, 27.5, 52.5, RED.b); fline(L, 25.5, 42, 28, 52.5, RED.s);
    for (const x of [9, 14, 22, 26]) L.part(S.rrect(x - 1, 58, x + 3, 61, 1), FUR);
    sideHead(L, LED, 31, 40, { closed: false });
  } else {
    const d = s === 2 ? 1 : 0;
    tailCurve(L, [[8, 42], [6, 34], [7, 25 - d], [10, 22 - d]]);
    for (const x of [9, 13]) L.part(S.rect(x, 44, x + 2, 59), FUR); // patas de trás esticadas
    for (const x of [9, 13]) L.part(S.rrect(x - 1, 58, x + 3, 61, 1), FUR);
    const body = S.poly([[6, 40 - d], [14, 37 - d], [27, 50], [27, 56], [16, 52], [7, 47]]);
    L.part(body, HOOD);
    fline(L, 26, 47, 26.4, 56.5, RED.b); fline(L, 26.5, 47, 26.9, 56.5, RED.s);
    L.part(S.rrect(24, 57, 38 - (1 - d), 60, 1), FUR); // patas da frente lá na frente
    fline(L, 35.5, 58.5, 35.5, 59.6, FUR.l); fline(L, 37.5 - (1 - d), 58.5, 37.5 - (1 - d), 59.6, FUR.l);
    sideHead(L, LED, 29, 50, { closed: true, yawn: s === 2 });
  }
  L.finalize();
  return { body: L, led: LED };
}

function drawTail(back, sway) {
  const L = newLayer();
  const w = [0, 1, 2, 1][sway] - 1;
  if (!back) tailCurve(L, [[13, 45], [5, 46], [3, 38], [4 + w, 31], [6 + w * 2, 28]]);
  else tailCurve(L, [[20, 45], [27, 47], [32, 41], [33 + w, 34], [32 + w * 2, 30]]);
  if (back) fpath(L, [[30.5, 44], [32, 41], [32.8 + w, 35]], FUR.l); else fpath(L, [[6, 46.6], [4.2, 44], [3.6, 38], [4.6 + w, 32]], FUR.l);
  return L.finalize();
}

function render(frame, dirIdx) {
  const back = dirIdx >= 2; const f = back ? 0 : 1;
  const p = poseOf(frame.pose);
  let r;
  if (frame.kind === 'lie') r = drawLie(p);
  else if (frame.kind === 'stretch') r = drawStretch(p);
  else r = drawStand(p, back, f);
  if (dirIdx % 2 === 1) return { body: r.body.mirrored(), led: r.led.mirrored() };
  return r;
}

export function buildOwnerCat(outRoot) {
  const outDir = path.join(outRoot, 'personagens/gato-dono');
  const cat = new Sheet(FW, FH, FRAMES.length, 4), led = new Sheet(FW, FH, FRAMES.length, 4), tail = new Sheet(FW, FH, 4, 4);
  DIRS.forEach((_, d) => {
    FRAMES.forEach((fr, c) => { const r = render(fr, d); cat.put(r.body, c, d); led.put(r.led, c, d); });
    for (let s = 0; s < 4; s++) { const t = drawTail(d >= 2, s); tail.put(d % 2 ? t.mirrored() : t, s, d); }
  });
  cat.save(path.join(outDir, 'cat.png')); led.save(path.join(outDir, 'led.png')); tail.save(path.join(outDir, 'tail.png'));
  const meta = {
    frameWidth: FW, frameHeight: FH, anchor: { x: 40, y: 123 }, scale: K, directions: DIRS,
    frames: FRAMES.map((f) => f.name),
    // deslocamento vertical do corpo por frame (o rabo acompanha); null = rabo escondido (já desenhado)
    tailOffset: Object.fromEntries(FRAMES.map((f) => [f.name, f.kind === 'stand' ? { x: f.pose.sx || 0, y: f.pose.U || 0 } : null])),
    anims: {
      idle: { frames: ['idle0', 'idle0', 'idle0', 'idle_ear', 'idle0', 'idle0', 'idle_blink', 'idle0'], fps: 4, repeat: -1 },
      walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 8, repeat: -1 },
      sit: { frames: ['sit'], fps: 1, repeat: -1 },
      wave: { frames: ['wave0', 'wave1', 'wave0', 'wave1', 'wave0', 'wave1'], fps: 6, repeat: 0 },
      dance: { frames: ['dance0', 'dance1', 'dance2', 'dance3'], fps: 6, repeat: -1 },
      lie: { frames: ['lie0', 'lie0', 'lie1', 'lie1'], fps: 2, repeat: -1 },
      stretch: { frames: ['stretch0', 'stretch1', 'stretch2', 'stretch2', 'stretch2', 'stretch1', 'stretch0'], fps: 3, repeat: 0 },
      play: { frames: ['play0', 'play1'], fps: 8, repeat: -1 },
      tail: { frames: [0, 1, 2, 3, 2, 1], fps: 5, repeat: -1 },
    },
  };
  fs.writeFileSync(path.join(outDir, 'owner-cat.json'), JSON.stringify(meta, null, 2));
  writeMetaModule('ownerCatMeta.js', 'OWNER_CAT_META', meta);
  // selo "Dono": coroinha dourada com rubi
  const badge = new Layer(11, 9, { outline: OUT });
  const crown = ['g...g...g..', 'gg.ggg.gg..', 'ggggrgggg..', 'ggggggggg..', 'GGGGGGGGG..'];
  crown.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') badge.dot(x + 1, y + 2, ch === 'r' ? RED.b : ch === 'G' ? 'f79617' : (y === 0 ? 'fbff86' : 'f9c22b')); }));
  badge.finalize();
  const bs = new Sheet(11, 9, 1, 1); bs.put(badge, 0, 0); bs.save(path.join(outDir, 'badge.png'));
  return meta;
}

export default async function generate(outRoot) {
  buildOwnerCat(outRoot);
  return ['personagens/gato-dono/cat.png', 'personagens/gato-dono/led.png', 'personagens/gato-dono/tail.png', 'personagens/gato-dono/badge.png'];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets');
  buildOwnerCat(root);
  console.log('gato do dono gerado em', path.join(root, 'owner-cat'));
}
