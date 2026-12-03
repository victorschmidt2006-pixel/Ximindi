// Móveis do tema Moderno — v2 (tile 128x64, 64 unidades de mundo por tile).
// Cada função devolve { frames:[PixelCanvas], meta, ... }.
// Acabamento: 3–4 tons por material (RAMPS), contorno seletivo, sombra no chão.
import { furnitureCanvas } from '../lib/iso-sprite.js';
import { PixelCanvas, hash, dither } from '../lib/canvas.js';
import { RAMPS, mat, outlineSelective, roundOff, rampAt, darker } from '../lib/shade.js';

const F3 = (r, i = 0) => ({ top: r[i], left: r[i + 1], right: r[i + 2] });
const BLACK = { top: '#3e3546', left: '#2e222f', right: '#2e222f' };
const METAL = { top: '#9babb2', left: '#7f708a', right: '#625565' };

/** Converte pixel de tela num ponto (wx, wy) do plano horizontal de altura z. */
function planeWorld(s, x, y, z) {
  const px = x + 0.5 - s.ox;
  const py = y + 0.5 - s.oy + z;
  return [py + px / 2, py - px / 2];
}

/** Folha elíptica com nervura e luz em cima. */
function leaf(cv, cx, cy, len, wid, ang, ramp) {
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const r = Math.ceil(len + 2);
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const u = x * ca + y * sa; // ao longo da folha
      const v = -x * sa + y * ca; // de lado
      if (u < 0 || u > len) continue;
      const half = Math.sin((u / len) * Math.PI) * wid;
      if (Math.abs(v) > half) continue;
      let c = v < 0 ? ramp[1] : ramp[2];
      if (v < -half * 0.5 && u > len * 0.2) c = ramp[0];
      if (Math.abs(v) < 0.6) c = ramp[3];
      cv.set(cx + x, cy + y, c);
    }
}

// ---------------------------------------------------------------- cama

/** Cama de casal 3x2 com cabeceira acolchoada (contra a parede esquerda), colcha e pelúcia. */
export function bed() {
  const s = furnitureCanvas(3, 2, 110);
  const { box, cv, P } = s;
  const wood = mat('wood', 1);
  // pés e estrutura
  for (const [x, y] of [
    [8, 8],
    [180, 8],
    [8, 116],
    [180, 116],
  ])
    box(x, y, 0, 6, 6, 8, BLACK);
  box(6, 4, 8, 184, 120, 18, { top: wood.top, left: wood.left, right: wood.right });
  // colchão + lençol rosa claro
  box(12, 8, 26, 176, 112, 14, F3(['#ffffff', '#eaaded', '#ed8099']));
  // cabeceira acolchoada (capitonê) — face X visível (x = 12)
  const hb = RAMPS.purple; // eaaded a884f3 905ea9 6b3e75 45293f
  box(0, 2, 8, 12, 124, 96, {
    top: hb[2],
    left: hb[3],
    right: (x, y) => {
      // losangos do capitonê com botões
      const t = x - s.ox; // mapeia face x=12
      const zz = s.oy - y + 0; // grosso modo
      const u = (y - s.oy) - (x - s.ox) / 2; // ao longo de y aprox
      const a = Math.abs(((x + 2 * y) % 16) - 8) + Math.abs(((2 * y - x + 400) % 16) - 8);
      void t;
      void zz;
      void u;
      if (a < 2) return hb[4];
      if (a < 5) return hb[3];
      if (a > 12) return hb[1];
      return hb[2];
    },
  });
  box(0, 0, 104, 12, 128, 4, F3(RAMPS.purple, 1)); // borda de cima
  // travesseiros fofos
  const pil = new PixelCanvas(cv.width, cv.height);
  const ps = { ...s, cv: pil };
  const pbox = (x, y, z, sx, sy, sz, f) => {
    const t = furnitureCanvas(3, 2, 110);
    t.box(x, y, z, sx, sy, sz, f);
    roundOff(t.cv, 3, 4);
    pil.blit(t.cv, 0, 0);
  };
  void ps;
  const pf = { top: (x, y) => (dither(x, y) && y % 4 === 0 ? '#fca790' : '#fdcbb0'), left: '#fca790', right: '#e6904e' };
  pbox(16, 12, 40, 30, 50, 12, pf);
  pbox(16, 66, 40, 30, 50, 12, pf);
  outlineSelective(pil, 1);
  cv.blit(pil, 0, 0);
  // colcha amassada que cai pelos lados
  const q = new PixelCanvas(cv.width, cv.height);
  const qs = furnitureCanvas(3, 2, 110);
  const qr = RAMPS.pink; // ed8099 cf657f a24b6f 753c54 45293f
  const wrinkle = (wx, wy) =>
    Math.sin(wx * 0.11 + Math.sin(wy * 0.07) * 2.4) * 0.5 + Math.sin(wy * 0.19 + wx * 0.03) * 0.35;
  qs.box(60, 4, 18, 132, 120, 26, {
    top: (x, y) => {
      const [wx, wy] = planeWorld(s, x, y, 44);
      const w = wrinkle(wx, wy);
      if (wx < 70) return wx < 64 ? qr[0] : '#eaaded'; // dobra do lençol aparecendo
      return rampAt(qr.slice(0, 4), 0.25 + w * 0.35, x, y);
    },
    left: (x, y) => {
      const f = Math.sin(x * 0.35) * 0.5 + 0.5;
      return rampAt(qr.slice(1, 5), 0.2 + f * 0.5 + (y % 2) * 0.05, x, y);
    },
    right: (x, y) => {
      const f = Math.sin(y * 0.5 + x * 0.2) * 0.5 + 0.5;
      return rampAt(qr.slice(2, 5), 0.2 + f * 0.6, x, y);
    },
  });
  // barra irregular embaixo
  roundOff(qs.cv, 1, 4);
  q.blit(qs.cv, 0, 0);
  outlineSelective(q, 1);
  cv.blit(q, 0, 0);
  // pelúcia do gatinho preto com fone vermelho, deitada na colcha
  const [cx, cy] = P(128, 64, 44);
  plushCat(cv, Math.round(cx), Math.round(cy));
  outlineSelective(cv, 2);
  s.shadow(6, 4, 184, 124, 5);
  return { frames: [cv], meta: s.meta() };
}

/** Pelúcia do gatinho mascote (deitado), centrada em (px, py). */
function plushCat(cv, px, py) {
  const K = ['#625565', '#3e3546', '#2e222f'];
  cv.ellipse(px + 4, py - 5, 13, 7, K[1]); // corpo
  cv.ellipse(px + 2, py - 7, 9, 4, K[0]);
  // rabo enrolado
  for (let i = 0; i < 10; i++) cv.circle(px + 16 + Math.round(Math.sin(i / 3) * 3), py - 2 - i, 1, K[1]);
  cv.ellipse(px - 9, py - 12, 9, 8, K[1]); // cabeça
  cv.ellipse(px - 11, py - 14, 5, 4, K[0]);
  // orelhas
  for (const ex of [-16, -3]) {
    for (let k = 0; k < 5; k++) for (let j = -2 + Math.floor(k / 2); j <= 2 - Math.floor(k / 2); j++) cv.set(px + ex + j, py - 19 - k, K[1]);
    cv.set(px + ex, py - 20, '#ae2334');
  }
  // olhos vermelhos com brilho, focinho
  for (const ex of [-13, -6]) {
    cv.rect(px + ex, py - 13, 2, 2, '#e83b3b');
    cv.set(px + ex, py - 13, '#f68181');
  }
  cv.set(px - 9, py - 10, '#ed8099');
  // fone: arco + conchas
  for (let a = 0; a <= 12; a++) {
    const ang = Math.PI + (a / 12) * Math.PI;
    cv.set(px - 9 + Math.round(Math.cos(ang) * 10), py - 12 + Math.round(Math.sin(ang) * 9), '#e83b3b');
  }
  cv.ellipse(px - 19, py - 11, 2, 4, '#ae2334');
  cv.ellipse(px + 1, py - 11, 2, 4, '#e83b3b');
  cv.set(px + 1, py - 13, '#f68181');
  // patinhas
  cv.ellipse(px - 4, py + 1, 3, 2, K[0]);
  cv.ellipse(px + 6, py + 1, 3, 2, K[0]);
}

// ---------------------------------------------------------------- mesinha de cabeceira com abajur

export function nightstand() {
  const frames = [false, true].map((lit) => {
    const s = furnitureCanvas(1, 1, 110);
    const { box, cv, P } = s;
    const w = mat('wood', 1);
    box(10, 10, 0, 44, 44, 4, BLACK);
    box(10, 10, 4, 44, 44, 42, w);
    box(8, 8, 46, 48, 48, 4, mat('wood', 0));
    // gavetas na frente (face X) com puxador dourado
    for (const z of [10, 27]) {
      box(54, 14, z, 1, 36, 14, { right: w.deep, top: w.deep, left: w.deep });
      box(54.5, 15, z + 1, 1, 34, 12, { right: w.right });
      const [hx, hy] = P(55, 32, z + 7);
      cv.rect(Math.round(hx) - 1, Math.round(hy), 3, 1, '#f9c22b');
    }
    // livros deitados
    box(14, 30, 50, 20, 16, 4, F3(RAMPS.teal));
    box(15, 31, 54, 18, 14, 3, F3(RAMPS.gold));
    // abajur: base de cerâmica + cúpula plissada
    box(26, 14, 50, 12, 12, 4, F3(RAMPS.rose));
    box(29, 17, 54, 6, 6, 18, F3(RAMPS.rose));
    const shade = lit ? ['#fbff86', '#f9c22b', '#fbb954', '#f79617'] : ['#ed8099', '#cf657f', '#a24b6f', '#753c54'];
    box(18, 6, 72, 28, 28, 22, {
      top: shade[0],
      left: (x) => (x % 3 === 0 ? shade[2] : shade[1]),
      right: (x) => (x % 3 === 0 ? shade[3] : shade[2]),
    });
    box(20, 8, 94, 24, 24, 1, { top: lit ? '#ffffff' : shade[1] });
    // copo d'água
    box(42, 38, 50, 6, 6, 10, { top: '#8ff8e2', left: '#30e1b9', right: '#0eaf9b' });
    outlineSelective(cv);
    s.shadow(10, 10, 44, 44, 4);
    return { cv, s };
  });
  const s = frames[0].s;
  const meta = s.meta();
  const [lx, ly] = s.P(32, 20, 84);
  meta.light = { x: Math.round(lx - meta.anchor.x), y: Math.round(ly - meta.anchor.y) };
  return { frames: frames.map((f) => f.cv), meta };
}

// ---------------------------------------------------------------- rack com TV e videogame

export function tvRack() {
  const build = (on) => {
    const s = furnitureCanvas(2, 1, 130);
    const { box, cv, P } = s;
    const w = mat('plum', 0); // 966c6c 694f62 45293f 2e222f
    box(6, 6, 0, 116, 36, 4, BLACK);
    box(4, 4, 4, 120, 40, 30, w);
    box(2, 2, 34, 124, 44, 3, mat('brown', 0));
    // nichos abertos na frente (face Y em y=44)
    for (const [xa, xb] of [
      [10, 52],
      [58, 118],
    ]) {
      box(xa, 43.5, 8, xb - xa, 1, 22, { left: '#2e222f' });
    }
    // console branco com LED azul
    box(14, 26, 9, 30, 16, 6, F3(RAMPS.white));
    const [lx, ly] = P(40, 42, 12);
    cv.set(Math.round(lx), Math.round(ly), '#4d9be6');
    // caixinhas de jogos em pé
    ['#e83b3b', '#4d65b4', '#1ebc73', '#a884f3', '#f79617', '#cf657f', '#30e1b9'].forEach((c, i) =>
      box(62 + i * 4, 24, 8, 3, 18, 20, { top: c, left: c, right: darker(c) }),
    );
    // vela aromática e controle em cima
    box(108, 30, 37, 8, 8, 9, F3(RAMPS.purple));
    box(14, 30, 37, 16, 8, 3, BLACK);
    const [cx, cy] = P(22, 34, 40);
    cv.set(Math.round(cx) - 3, Math.round(cy), '#e83b3b');
    cv.set(Math.round(cx) + 3, Math.round(cy), '#4d9be6');
    // TV: pé + painel (tela na face Y)
    box(56, 14, 37, 16, 10, 2, BLACK);
    box(62, 16, 39, 4, 4, 10, BLACK);
    box(12, 14, 46, 104, 6, 66, BLACK);
    const sx0 = 15,
      sx1 = 113,
      sz0 = 49,
      sz1 = 110;
    box(sx0, 14, sz0, sx1 - sx0, 6, sz1 - sz0, {
      left: (x, y) => {
        if (!on) return (x + y) % 11 === 0 ? '#3e3546' : '#2e222f';
        // tela ligada: céu estrelado com bolhas, estilo "protetor de tela"
        const t = x - s.ox;
        const zz = s.oy + (x - s.ox) / 2 - y;
        const k = hash(Math.floor(t / 2), Math.floor(zz / 2), 3);
        const bub = Math.sin(t * 0.2) + Math.sin(zz * 0.18 + t * 0.05);
        if (k > 0.97) return '#ffffff';
        if (bub > 1.5) return '#4d65b4';
        if (bub > 1.1) return '#484a77';
        return zz > 90 ? '#45293f' : '#323353';
      },
    });
    outlineSelective(cv);
    s.shadow(4, 4, 120, 40, 4);
    return s;
  };
  const off = build(false);
  const on = build(true);
  const meta = off.meta();
  const [lx, ly] = off.P(64, 70, 70);
  meta.light = { x: Math.round(lx - meta.anchor.x), y: Math.round(ly - meta.anchor.y) };
  return { frames: [off.cv, on.cv], meta };
}

// ---------------------------------------------------------------- mesa do PC gamer

export function gamingDesk() {
  const s = furnitureCanvas(2, 1, 140);
  const { box, cv, P } = s;
  const leds = [];
  const led = (x, y, z, p) => {
    const [px, py] = P(x, y, z);
    leds.push({ x: Math.round(px), y: Math.round(py), p });
  };
  const top = mat('woodLight', 1); // e6904e cd683d 9e4539 7a3045
  // extensão (filtro de linha) no chão com cabos
  box(30, 26, 0, 34, 8, 4, F3(RAMPS.white));
  for (let i = 0; i < 4; i++) {
    const [a, b] = P(36 + i * 7, 30, 4);
    cv.set(Math.round(a), Math.round(b), '#2e222f');
  }
  const [sw, swy] = P(60, 30, 4);
  cv.set(Math.round(sw), Math.round(swy), '#e83b3b');
  // gaveteiro (lilás) do lado direito
  box(92, 8, 0, 32, 48, 58, F3(RAMPS.purple, 0));
  for (const z of [6, 24, 42]) {
    box(124, 10, z, 1, 44, 14, { right: '#905ea9' });
    const [hx, hy] = P(125, 32, z + 9);
    cv.rect(Math.round(hx) - 2, Math.round(hy), 4, 1, '#45293f');
  }
  // pés de metal escuro
  for (const [x, y] of [
    [4, 4],
    [4, 52],
  ])
    box(x, y, 0, 4, 4, 58, BLACK);
  // cabos descendo atrás da mesa até a extensão
  for (const [x0, col] of [
    [40, '#2e222f'],
    [104, '#2e222f'],
    [50, '#3e3546'],
  ]) {
    for (let z = 58; z > 2; z--) {
      const [a, b] = P(x0 + Math.sin(z / 9) * 3, 6 + (58 - z) * 0.35, z);
      cv.set(Math.round(a), Math.round(b), col);
    }
  }
  // tampo
  box(2, 2, 58, 124, 56, 6, top);
  // borda com fita de LED
  for (let x = 4; x < 124; x += 1) led(x, 58.5, 57.3, x / 120);
  // mousepad grande
  box(12, 26, 64, 76, 26, 0.6, { top: '#45293f' });
  // monitor: pé + haste + painel (tela na face Y)
  box(34, 8, 64, 20, 12, 2, BLACK);
  box(42, 10, 66, 4, 4, 12, BLACK);
  const mx0 = 6,
    mx1 = 82,
    mz0 = 74,
    mz1 = 126;
  box(mx0, 12, mz0, mx1 - mx0, 4, mz1 - mz0, BLACK);
  const sx0 = mx0 + 3,
    sx1 = mx1 - 3,
    sz0 = mz0 + 4,
    sz1 = mz1 - 3;
  box(sx0, 12, sz0, sx1 - sx0, 4, sz1 - sz0, { left: '#2e222f' });
  for (let i = 0; i < 12; i++) {
    const [a, b] = P(sx0 + 8 + i, 16, sz0 + 10 + i * 2);
    cv.set(Math.round(a), Math.round(b), '#3e3546');
  }
  for (let x = mx0 + 3; x < mx1 - 3; x++) led(x, 11, mz1 + 0.5, x / 70 + 0.3); // luz atrás do monitor
  // teclado mecânico
  box(18, 32, 64, 54, 14, 3, BLACK);
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 24; k++) led(19.5 + k * 2.2, 33.5 + row * 3, 67.1, k / 24 + row * 0.06);
  // mouse
  box(78, 36, 64, 5, 8, 3, BLACK);
  led(80.5, 37, 67.2, 0.5);
  // prato com lanche (sanduíche) e copo de suco
  box(56, 16, 64, 18, 12, 1, F3(RAMPS.white));
  box(59, 18, 65, 12, 8, 3, F3(['#fbb954', '#e6904e', '#cd683d']));
  box(59, 18, 68, 12, 8, 1, F3(RAMPS.green));
  box(59, 18, 69, 12, 8, 2, F3(['#fbb954', '#e6904e', '#cd683d']));
  box(4, 18, 64, 7, 7, 14, { top: '#fbb954', left: '#f79617', right: '#fb6b1d' });
  box(4, 18, 78, 7, 7, 1, { top: '#ffffff' });
  // caneca vermelha (com vapor no jogo)
  box(4, 44, 64, 9, 9, 11, F3(RAMPS.red));
  box(5, 45, 75, 7, 7, 0.5, { top: '#7a3045' });
  const [hx, hy] = P(13, 50, 70);
  cv.set(Math.round(hx) + 1, Math.round(hy), '#ae2334');
  cv.set(Math.round(hx) + 2, Math.round(hy) + 1, '#ae2334');
  // gabinete com vidro lateral (face Y) e fans RGB
  const cx0 = 96,
    cx1 = 124,
    cy0 = 10,
    cy1 = 50,
    cz0 = 64,
    cz1 = 132;
  box(cx0, cy0, cz0, cx1 - cx0, cy1 - cy0, cz1 - cz0, BLACK);
  box(cx0 + 2, cy1 - 0.5, cz0 + 4, cx1 - cx0 - 4, 1, cz1 - cz0 - 8, { left: '#2e222f' });
  box(cx0 + 4, cy1 - 1, cz0 + 26, 18, 1, 5, { left: '#625565' }); // placa de vídeo
  box(cx0 + 4, cy1 - 1, cz0 + 50, 8, 1, 8, { left: '#3e3546' }); // cooler
  [
    [110, cz0 + 46],
    [110, cz0 + 16],
  ].forEach(([fx, fz], fi) => {
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      led(fx + Math.cos(ang) * 7, cy1 + 0.6, fz + Math.sin(ang) * 7, a / 28 + fi * 0.5);
    }
    const [h1, h2] = P(fx, cy1 + 0.6, fz);
    cv.set(Math.round(h1), Math.round(h2), '#625565');
  });
  for (let z = cz0 + 6; z < cz1 - 6; z++) led(cx1 + 0.6, 20, z, z / 60);
  outlineSelective(cv);
  s.shadow(2, 2, 124, 56, 5);

  const meta = s.meta();
  const ax = meta.anchor.x;
  const ay = meta.anchor.y;
  meta.leds = leds.map((l) => ({ x: l.x - ax, y: l.y - ay, p: +(((l.p % 1) + 1) % 1).toFixed(3) }));
  const [tlx, tly] = P(sx0, 16, sz1);
  meta.screen = { x: Math.round(tlx) - ax, y: Math.round(tly) - ay, w: sx1 - sx0, h: sz1 - sz0, shear: 0.5 };
  const [lx, ly] = P((sx0 + sx1) / 2, 60, (sz0 + sz1) / 2);
  meta.light = { x: Math.round(lx) - ax, y: Math.round(ly) - ay };
  const [gx, gy] = P(110, 60, 98);
  meta.caseLight = { x: Math.round(gx) - ax, y: Math.round(gy) - ay };
  const [mx, my] = P(8, 48, 76);
  meta.steam = { x: Math.round(mx) - ax, y: Math.round(my) - ay };
  return { frames: [cv], meta };
}

// ---------------------------------------------------------------- cadeira gamer

export function gamingChair() {
  const base = furnitureCanvas(1, 1, 130);
  {
    const { box, cv, P } = base;
    const [cx, cy] = P(32, 32, 0);
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2 + 0.3;
      const ex = Math.round(cx + Math.cos(ang) * 20);
      const ey = Math.round(cy + Math.sin(ang) * 10);
      cv.line(cx, cy - 2, ex, ey, '#3e3546');
      cv.line(cx, cy - 1, ex, ey + 1, '#2e222f');
      cv.circle(ex, ey + 2, 2, '#2e222f');
    }
    box(29, 29, 4, 6, 6, 22, METAL);
    box(12, 12, 26, 40, 40, 8, BLACK);
    box(15, 15, 34, 34, 34, 2, F3(RAMPS.red));
    // costura
    for (let x = 18; x < 46; x += 3) {
      const [a, b] = P(x, 32, 36);
      cv.set(Math.round(a), Math.round(b), '#ae2334');
    }
    box(9, 20, 34, 5, 26, 14, BLACK);
    box(50, 20, 34, 5, 26, 14, BLACK);
    box(8, 18, 48, 7, 28, 3, F3(['#625565', '#3e3546', '#2e222f']));
    box(49, 18, 48, 7, 28, 3, F3(['#625565', '#3e3546', '#2e222f']));
    outlineSelective(base.cv);
    base.shadow(10, 10, 44, 44, 4);
  }
  const back = furnitureCanvas(1, 1, 130);
  {
    const { box, cv, P } = back;
    box(14, 48, 34, 36, 10, 64, BLACK);
    box(20, 57.5, 40, 24, 1, 54, { left: '#e83b3b' }); // faixa vermelha atrás
    box(18, 50, 98, 28, 8, 16, BLACK); // apoio de cabeça
    box(24, 57.5, 102, 16, 1, 8, { left: '#ae2334' });
    // logo do gatinho
    const [lx, ly] = P(32, 58.5, 74);
    const L = (dx, dy, c) => cv.set(Math.round(lx) + dx, Math.round(ly) + dy, c);
    for (let y = -4; y <= 2; y++) for (let x = -4; x <= 4; x++) L(x, y, '#2e222f');
    L(-4, -5, '#2e222f');
    L(4, -5, '#2e222f');
    L(-2, -2, '#e83b3b');
    L(2, -2, '#e83b3b');
    outlineSelective(cv);
  }
  return { frames: [base.cv], back: back.cv, meta: base.meta() };
}

// ---------------------------------------------------------------- tapete, almofadas, chinelo

/** Tapete 3x2 com padrão orgânico ondulado em rosa/roxo e cantos arredondados. */
export function rug() {
  const s = furnitureCanvas(3, 2, 4);
  const { cv } = s;
  const x0 = 6,
    y0 = 6,
    x1 = 186,
    y1 = 122;
  const R = ['#eaaded', '#ed8099', '#cf657f', '#a24b6f', '#753c54'];
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++) {
      const [wx, wy] = planeWorld(s, x, y, 0);
      if (wx < x0 || wx > x1 || wy < y0 || wy > y1) continue;
      // cantos arredondados (raio 14)
      const cx = Math.min(Math.max(wx, x0 + 14), x1 - 14);
      const cy = Math.min(Math.max(wy, y0 + 14), y1 - 14);
      if ((wx - cx) ** 2 + (wy - cy) ** 2 > 14 * 14) continue;
      const edge = Math.min(wx - x0, x1 - wx, wy - y0, y1 - wy);
      let c;
      const wave = Math.sin(wx * 0.06 + Math.sin(wy * 0.05) * 2.2) + Math.sin(wy * 0.09 - wx * 0.02) * 0.7;
      const blob = Math.hypot(wx - 140, wy - 40) < 14 || Math.hypot(wx - 40, wy - 90) < 10 || Math.hypot(wx - 100, wy - 100) < 7;
      if (blob) c = R[0];
      else if (Math.abs(wave - 0.6) < 0.18) c = R[1];
      else if (Math.abs(wave + 0.5) < 0.15) c = R[3];
      else c = wave > 0 ? R[2] : dither(x, y) && wave > -0.15 ? R[3] : R[2];
      if (edge < 3) c = R[4];
      else if (edge < 5) c = R[1];
      cv.set(x, y, c);
    }
  return { frames: [cv], meta: s.meta() };
}

/** Almofada de chão 1x1, fofa, com botão no meio. variant 0 sálvia, 1 rosa. */
export function floorCushion(variant = 0) {
  const s = furnitureCanvas(1, 1, 24);
  const r = variant ? RAMPS.rose : RAMPS.sage;
  s.box(12, 12, 0, 40, 40, 10, {
    top: (x, y) => {
      const [wx, wy] = planeWorld(s, x, y, 10);
      const d = Math.hypot(wx - 32, wy - 32);
      if (d < 2) return r[3];
      if (d < 9 && (Math.abs(wx - 32) < 1 || Math.abs(wy - 32) < 1)) return r[2];
      return d > 15 ? r[1] : r[0];
    },
    left: r[2],
    right: r[3],
  });
  roundOff(s.cv, 3, 4);
  outlineSelective(s.cv);
  s.shadow(12, 12, 40, 40, 3);
  return { frames: [s.cv], meta: s.meta() };
}

/** Par de pantufas felpudas rosa. */
export function slippers() {
  const s = furnitureCanvas(1, 1, 12);
  const { cv, P } = s;
  for (const [x, y] of [
    [20, 18],
    [34, 30],
  ]) {
    const [a, b] = P(x, y, 3);
    cv.ellipse(Math.round(a), Math.round(b), 9, 4, '#fca790');
    cv.ellipse(Math.round(a) - 1, Math.round(b) - 1, 7, 2, '#fdcbb0');
    cv.ellipse(Math.round(a) + 4, Math.round(b) + 1, 4, 2, '#ed8099'); // abertura
    cv.set(Math.round(a) - 5, Math.round(b) - 1, '#ffffff');
  }
  outlineSelective(cv);
  s.shadow(14, 14, 30, 26, 2);
  return { frames: [cv], meta: s.meta() };
}

// ---------------------------------------------------------------- planta grande

/** Figueira-lira em vaso de cerâmica 1x1. Quadros para balançar. */
export function tallPlant() {
  const mk = (sway) => {
    const s = furnitureCanvas(1, 1, 170);
    const { box, cv, P } = s;
    box(18, 18, 0, 28, 28, 4, F3(RAMPS.mauve, 1));
    box(16, 16, 4, 32, 32, 30, {
      top: '#fdcbb0',
      left: (x, y) => (y % 9 < 2 ? '#cf657f' : '#fca790'),
      right: (x, y) => (y % 9 < 2 ? '#a24b6f' : '#e6904e'),
    });
    box(19, 19, 34, 26, 26, 1, { top: '#4c3e24' });
    // tronco
    const [bx, by] = P(32, 32, 34);
    for (let i = 0; i < 70; i++) {
      const x = Math.round(bx + Math.sin(i / 14) * 2 + (sway - 1) * (i / 70) * 1.5);
      cv.set(x, by - i, '#7a3045');
      cv.set(x + 1, by - i, '#9e4539');
    }
    const G = RAMPS.green.slice(1); // 91db69 1ebc73 239063 165a4c
    const G2 = RAMPS.green.slice(0, 4);
    const leaves = [
      [-4, 30, 20, 8, -2.6, G],
      [4, 34, 20, 8, -0.5, G],
      [-2, 48, 22, 9, -2.2, G2],
      [2, 52, 22, 9, -0.9, G],
      [0, 66, 20, 8, -1.9, G2],
      [3, 70, 18, 7, -0.7, G2],
      [-3, 72, 18, 7, -2.5, G],
      [0, 84, 16, 7, -1.5, G2],
      [-6, 40, 16, 7, -3.0, G],
      [6, 60, 16, 7, -0.2, G],
    ];
    leaves.forEach(([dx, h, len, wid, ang, ramp], i) => {
      const sw = (sway - 1) * (h / 80) * 2 * (i % 2 ? 1 : -1);
      leaf(cv, Math.round(bx + dx + sw), Math.round(by - h), len, wid, ang + sw * 0.03, ramp);
    });
    outlineSelective(cv);
    s.shadow(16, 16, 32, 32, 4);
    return { cv, s };
  };
  const fr = [1, 2, 1, 0].map(mk);
  return { frames: fr.map((f) => f.cv), meta: fr[0].s.meta() };
}
