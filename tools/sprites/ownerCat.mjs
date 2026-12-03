// Skin exclusiva do dono: gato preto com fone gamer vermelho (mascote do
// canal Ximindi TV): olhos vermelhos marotos, orelhas com interior vermelho,
// headset vermelho com microfone e moletom preto com debrum e cordões vermelhos.
//
// Gera em public/assets/sprites/owner-cat/:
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

const FW = 40, FH = 64;
const S = makeShapes(FW, FH);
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
  const L = new Layer(FW, FH, { outline: OUT });
  const LED = new Layer(FW, FH, { outline: null });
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
    if (!back) { L.detail(x0 + 1, py - 1, FUR.l); L.detail(x0 + 3, py - 1, FUR.l); }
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
  for (let x = 12; x <= 27; x++) L.detail(x, 45 + U, HOOD.s); // barra canelada
  if (!back) {
    // debrum vermelho do capuz em V e cordões
    const trim = [[11, 30], [12, 31], [13, 32], [14, 33], [15, 34], [16, 35], [17, 36], [18, 36], [21, 36], [22, 36], [23, 35], [24, 34], [25, 33], [26, 32], [27, 31], [28, 30]];
    for (const [x, y] of trim) L.detail(x, y + U, RED.b);
    for (const [x, y] of trim) L.detail(x, y + U - 1, RED.s);
    for (let x = 18; x <= 21; x++) L.detail(x, 35 + U, FUR.b); // pelo do peito
    L.detail(19, 36 + U, FUR.l); L.detail(20, 37 + U, FUR.l);
    for (const cx of [17, 22]) { for (let y = 37; y <= 41; y++) L.detail(cx, y + U, y % 2 ? RED.b : RED.s); L.detail(cx, 42 + U, RED.l); }
    for (let x = 14; x <= 25; x++) L.detail(x, 41 + U, HOOD.s); // bolso canguru
    L.detail(14, 42 + U, HOOD.s); L.detail(25, 42 + U, HOOD.s);
  } else {
    // capuz caído nas costas com debrum vermelho
    const hood = S.rrect(12, 29 + U, 27, 38 + U, 5);
    L.part(hood, HOOD);
    hood.each((x, y) => { if (!hood.has(x, y - 1) || !hood.has(x - 1, y) || !hood.has(x + 1, y)) L.detail(x, y, RED.b); });
    for (let x = 15; x <= 24; x++) L.detail(x, 37 + U, HOOD.s);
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
  for (const [x, y] of [[11, 16], [12, 15], [27, 15], [28, 16], [10, 21], [29, 21], [11, 28], [28, 28]]) L.detail(x, y + U, FUR.l);
  if (!back) for (const [x, y] of [[18, 25], [21, 25], [17, 25], [22, 25]]) L.detail(x + f, y + U, '45293f');
  if (!back) {
    const inL = p.ear ? [[11.5, 14], [11.5, 8], [16, 12.5]] : [[12, 14], [13, 7.5], [17, 12.5]];
    L.paint(S.poly(inL.map(([x, y]) => [x, y + U])), RED.b);
    L.paint(S.poly([[27.5, 14 + U], [26.5, 7.5 + U], [22.5, 12.5 + U]]), RED.b);
    L.detail(13, 13 + U, RED.s); L.detail(26, 13 + U, RED.s);
    // tufos
    for (const [x, y] of [[17, 13], [18, 14], [21, 13], [22, 13], [16, 15]]) L.detail(x, y + U, FUR.l);
    // olhos marotos (5x4) com pupila em fenda
    const eyeL = p.blink || p.happy && false ? ['.....', '.....', 'KKKKK', '.....'] : ['KKKK.', 'RWRKR', 'RRRKR', '.RRR.'];
    const eyeHappy = ['.....', '.KKK.', 'K...K', '.....'];
    const pat = p.blink ? ['.....', '.....', 'KKKKK', '.KKK.'] : p.happy ? eyeHappy : eyeL;
    const col = { K: '2e222f', W: 'ffffff', R: RED.b };
    for (const [ox, mirror] of [[12 + f, false], [23 + f, true]]) {
      pat.forEach((row, ry) => [...row].forEach((ch, rx) => {
        if (ch === '.') return;
        const x = mirror ? ox + 4 - rx : ox + rx;
        let c = col[ch];
        if (p.happy && ch === 'K') c = RED.b;
        if (ch === 'R' && ry === 2) c = RED.s;
        if (ch === 'W' && mirror) c = 'ffffff';
        L.detail(x, 19 + U + ry, c);
      }));
    }
    // sobrancelhas inclinadas (expressão marota)
    for (const [x, y] of [[13, 17], [14, 17], [15, 18], [16, 18], [23, 18], [24, 18], [25, 17], [26, 17]]) L.detail(x + f, y + U, FUR.l);
    if (p.focus) { L.detail(13 + f, 18 + U, FUR.l); L.detail(26 + f, 18 + U, FUR.l); }
    // focinho, nariz, sorriso e presinha
    L.detail(19 + f, 24 + U, '2e222f'); L.detail(20 + f, 24 + U, '2e222f'); L.detail(19 + f, 24 + U, '7f708a');
    for (const [x, y] of [[17, 26], [18, 27], [19, 26], [20, 26], [21, 27], [22, 26]]) L.detail(x + f, y + U, '2e222f');
    L.detail(21 + f, 28 + U, 'ffffff');
    // bigodes
    for (const [x, y] of [[10, 25], [11, 25], [12, 26], [10, 27], [11, 27], [27, 26], [28, 25], [29, 25], [28, 27], [29, 27]]) L.detail(x + f, y + U, WHISK);
  } else {
    for (const [x, y] of [[15, 14], [16, 15], [22, 14], [23, 15], [19, 25], [20, 26], [14, 22], [25, 22]]) L.detail(x, y + U, FUR.l);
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
    L.detail(Math.floor(cx) - 1, 20 + U, PAD.l);
    // LED: arco externo da concha (fica no led.png)
    ring.each((x, y) => { if ((cx < 20 ? x <= cx : x >= cx)) { LED.dot(x, y, (y === 22 + U) ? LED_HOT : LED_C); } });
  }
  // LED no topo do arco
  for (let x = 17; x <= 22; x++) LED.dot(x, 11 + U - (x >= 18 && x <= 21 ? 1 : 0), LED_C);
  if (!back) {
    for (const [x, y] of [[31, 27], [30, 28], [29, 28], [28, 29], [27, 29], [26, 29]]) L.dot(x + f, y + U, '2e222f');
    L.part(S.rrect(22 + f, 28 + U, 25 + f, 30 + U, 1), RED);
    LED.dot(23 + f, 29 + U, LED_HOT);
  }
  L.finalize();
  if (p.sx) { const s = new Layer(FW, FH, { outline: null }); s.over(L, p.sx, 0); const s2 = new Layer(FW, FH, { outline: null }); s2.over(LED, p.sx, 0); return { body: s, led: s2 }; }
  return { body: L, led: LED };
}

// vista lateral (olhando para a direita)
function sideHead(L, LED, hx, hy, { closed = true, yawn = false } = {}) {
  L.part(S.poly([[hx - 5, hy - 4], [hx - 3, hy - 13], [hx + 1, hy - 5]]), FUR); // orelha de trás
  L.part(S.poly([[hx, hy - 5], [hx + 3, hy - 13], [hx + 6, hy - 4]]), FUR); // orelha da frente
  L.part(S.ellipse(hx + 0.5, hy + 0.5, 7.5, 6.5).or(S.poly([[hx + 4, hy + 1], [hx + 10, hy + 2], [hx + 9, hy + 5], [hx + 4, hy + 6]])), FUR);
  L.paint(S.poly([[hx + 1.5, hy - 5], [hx + 3, hy - 10], [hx + 5, hy - 5]]), RED.b);
  // olho
  if (closed) { L.detail(hx + 4, hy - 1, '2e222f'); L.detail(hx + 5, hy, '2e222f'); L.detail(hx + 6, hy, '2e222f'); L.detail(hx + 7, hy - 1, '2e222f'); }
  else { L.detail(hx + 5, hy - 1, RED.b); L.detail(hx + 6, hy - 1, '2e222f'); L.detail(hx + 5, hy, RED.s); L.detail(hx + 6, hy, '2e222f'); L.detail(hx + 5, hy - 2, '2e222f'); L.detail(hx + 6, hy - 2, '2e222f'); }
  L.detail(hx + 10, hy + 2, '2e222f');
  if (yawn) { L.detail(hx + 8, hy + 4, RED.s); L.detail(hx + 9, hy + 4, RED.s); L.detail(hx + 8, hy + 5, 'ffffff'); }
  else L.detail(hx + 8, hy + 4, 'ffffff');
  for (const [x, y] of [[hx + 7, hy + 3], [hx + 11, hy + 2], [hx + 11, hy + 4]]) L.detail(x, y, WHISK);
  // headset: arco por cima e concha do lado visível
  for (let i = -4; i <= 3; i++) L.dot(hx + i, hy - 7 + Math.abs(i) * 0.25 | 0, RED.b);
  L.part(S.ellipse(hx - 3, hy + 0.5, 2.5, 3.5), RED);
  L.paint(S.ellipse(hx - 3, hy + 0.5, 1.2, 2), PAD.b);
  S.ellipse(hx - 3, hy + 0.5, 2.5, 3.5).sub(S.ellipse(hx - 3, hy + 0.5, 1.5, 2.5)).each((x, y) => LED.dot(x, y, y === hy ? LED_HOT : LED_C));
  for (const [x, y] of [[hx - 1, hy + 3], [hx, hy + 4], [hx + 1, hy + 5], [hx + 2, hy + 5], [hx + 3, hy + 5], [hx + 4, hy + 5], [hx + 5, hy + 5]]) L.dot(x, y, '2e222f');
  L.dot(hx + 6, hy + 5, RED.b); L.dot(hx + 7, hy + 5, RED.b); LED.dot(hx + 7, hy + 5, LED_HOT);
}

function tailCurve(L, pts, r = 1.6) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let k = 0; k <= n; k++) L.part(S.ellipse(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, r, r), FUR, { light: false, shade: false });
  }
}

function drawLie(p) {
  const L = new Layer(FW, FH, { outline: OUT }); const LED = new Layer(FW, FH, { outline: null });
  const b = p.breath;
  tailCurve(L, [[8, 55], [3, 58], [8, 61], [20, 61]], 1.4);
  const body = S.ellipse(17, 54.5 - b * 0.5, 13, 6.5 + b * 0.5).or(S.rect(5, 55, 29, 60));
  L.part(body, HOOD);
  // debrum vermelho no pescoço e capuz nas costas
  for (let y = 48; y <= 59; y++) L.detail(25 + Math.round((y - 48) * 0.25), y, RED.b);
  L.part(S.rrect(9, 47 - b, 19, 51 - b, 3), HOOD);
  for (let x = 10; x <= 18; x++) L.detail(x, 47 - b, RED.b);
  for (let x = 8; x <= 24; x += 4) L.detail(x, 58, HOOD.s);
  // patinhas da frente
  L.part(S.rrect(27, 57, 36, 61, 2), FUR); L.detail(33, 60, FUR.l); L.detail(35, 60, FUR.l);
  sideHead(L, LED, 30, 48 - b, { closed: true });
  L.finalize();
  return { body: L, led: LED };
}

function drawStretch(p) {
  const L = new Layer(FW, FH, { outline: OUT }); const LED = new Layer(FW, FH, { outline: null });
  const s = p.s;
  if (s === 0) {
    tailCurve(L, [[8, 46], [5, 40], [6, 32], [9, 29]]);
    for (const x of [9, 14]) L.part(S.rect(x, 50, x + 2, 59), FUR);
    for (const x of [22, 26]) L.part(S.rect(x, 50, x + 2, 59), FUR);
    L.part(S.ellipse(18, 47, 11, 6), HOOD);
    for (let y = 42; y <= 52; y++) L.detail(25 + ((y - 42) >> 2), y, RED.b);
    for (const x of [9, 14, 22, 26]) L.part(S.rrect(x - 1, 58, x + 3, 61, 1), FUR);
    sideHead(L, LED, 31, 40, { closed: false });
  } else {
    const d = s === 2 ? 1 : 0;
    tailCurve(L, [[8, 42], [6, 34], [7, 25 - d], [10, 22 - d]]);
    for (const x of [9, 13]) L.part(S.rect(x, 44, x + 2, 59), FUR); // patas de trás esticadas
    for (const x of [9, 13]) L.part(S.rrect(x - 1, 58, x + 3, 61, 1), FUR);
    const body = S.poly([[6, 40 - d], [14, 37 - d], [27, 50], [27, 56], [16, 52], [7, 47]]);
    L.part(body, HOOD);
    for (let y = 47; y <= 56; y++) L.detail(26, y, RED.b);
    L.part(S.rrect(24, 57, 38 - (1 - d), 60, 1), FUR); // patas da frente lá na frente
    L.detail(35, 59, FUR.l); L.detail(37 - (1 - d), 59, FUR.l);
    sideHead(L, LED, 29, 50, { closed: true, yawn: s === 2 });
  }
  L.finalize();
  return { body: L, led: LED };
}

function drawTail(back, sway) {
  const L = new Layer(FW, FH, { outline: OUT });
  const w = [0, 1, 2, 1][sway] - 1;
  if (!back) tailCurve(L, [[13, 45], [5, 46], [3, 38], [4 + w, 31], [6 + w * 2, 28]]);
  else tailCurve(L, [[20, 45], [27, 47], [32, 41], [33 + w, 34], [32 + w * 2, 30]]);
  for (const [x, y] of back ? [[31, 42], [32, 38]] : [[4, 40], [4, 36]]) L.detail(x + w, y, FUR.l);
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
  const outDir = path.join(outRoot, 'owner-cat');
  const cat = new Sheet(FW, FH, FRAMES.length, 4), led = new Sheet(FW, FH, FRAMES.length, 4), tail = new Sheet(FW, FH, 4, 4);
  DIRS.forEach((_, d) => {
    FRAMES.forEach((fr, c) => { const r = render(fr, d); cat.put(r.body, c, d); led.put(r.led, c, d); });
    for (let s = 0; s < 4; s++) { const t = drawTail(d >= 2, s); tail.put(d % 2 ? t.mirrored() : t, s, d); }
  });
  cat.save(path.join(outDir, 'cat.png')); led.save(path.join(outDir, 'led.png')); tail.save(path.join(outDir, 'tail.png'));
  const meta = {
    frameWidth: FW, frameHeight: FH, anchor: { x: 20, y: 61 }, directions: DIRS,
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
  return ['owner-cat/cat.png', 'owner-cat/led.png', 'owner-cat/tail.png', 'owner-cat/badge.png'];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets/sprites');
  buildOwnerCat(root);
  console.log('gato do dono gerado em', path.join(root, 'owner-cat'));
}
