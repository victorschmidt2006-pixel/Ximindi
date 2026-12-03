// Móveis do tema Moderno. Cada função devolve { frames:[PixelCanvas], meta, extra? }.
import { furnitureCanvas } from '../lib/iso-sprite.js';
import { hash, dither } from '../lib/canvas.js';
import { C } from '../lib/palette.js';

// Material = [topo, face esquerda (Y), face direita (X)]
const M = {
  fabric: [C.teal2, C.teal1, C.tealD],
  fabricLight: [C.teal3, C.teal2, C.teal1],
  oak: [C.wood3, C.wood2, C.wood1],
  walnut: [C.wood1, C.wood0, C.redD],
  black: [C.night1, C.charcoal, C.ink],
  metal: [C.grey4, C.grey3, C.grey2],
  white: [C.white, C.grey4, C.grey3],
  red: [C.red2, C.red1, C.redD],
  glass: [C.mint, C.teal3, C.teal2],
};
const F = (m) => ({ top: m[0], left: m[1], right: m[2] });

/** Sofá modular 1x2 encostado na parede esquerda, assento virado para +X. */
export function sofa() {
  const s = furnitureCanvas(1, 2, 40);
  const { box, cv, P } = s;
  // pés pretos
  for (const [x, y] of [
    [4, 4],
    [24, 4],
    [4, 56],
    [24, 56],
  ])
    box(x, y, 0, 3, 3, 4, F(M.black));
  // base
  box(2, 2, 4, 28, 60, 10, F(M.fabric));
  // encosto (contra a parede, x pequeno)
  box(2, 2, 14, 8, 60, 18, F(M.fabric));
  // braços
  box(10, 2, 14, 20, 6, 8, F(M.fabric));
  box(10, 56, 14, 20, 6, 8, F(M.fabric));
  // almofadas de assento (modular: 2 módulos)
  box(10, 8, 14, 19, 23, 4, F(M.fabricLight));
  box(10, 33, 14, 19, 23, 4, F(M.fabricLight));
  // almofadas de encosto
  box(10, 9, 18, 4, 21, 12, F(M.fabricLight));
  box(10, 34, 18, 4, 21, 12, F(M.fabricLight));
  // almofadinha decorativa vermelha (cor da marca)
  box(13, 46, 18, 5, 8, 8, F(M.red));
  // costura das almofadas (linha clara no topo)
  for (let y = 9; y < 56; y += 1) {
    if (y === 31 || y === 32) continue;
    const [px, py] = P(28, y, 18);
    if (y % 2 === 0) cv.set(px, py, C.mint);
  }
  cv.outline();
  s.shadow(2, 2, 28, 60, 3);
  return { frames: [cv], meta: s.meta() };
}

/** Mesa de centro 1x1: tampo de madeira, prateleira de baixo, pés pretos. */
export function coffeeTable() {
  const s = furnitureCanvas(1, 1, 24);
  const { box, cv, P } = s;
  for (const [x, y] of [
    [5, 5],
    [24, 5],
    [5, 24],
    [24, 24],
  ])
    box(x, y, 0, 3, 3, 12, F(M.black));
  box(5, 5, 4, 22, 22, 2, F(M.walnut)); // prateleira
  box(3, 3, 12, 26, 26, 3, F(M.oak)); // tampo
  // revista e caneca
  box(8, 14, 15, 9, 7, 1, F([C.red2, C.red1, C.redD]));
  box(19, 8, 15, 4, 4, 5, F(M.white));
  const [mx, my] = P(21, 10, 20);
  cv.set(mx, my, C.wood0); // café
  cv.outline();
  s.shadow(3, 3, 26, 26, 3);
  return { frames: [cv], meta: s.meta() };
}

/** Tapete 3x2, plano (não bloqueia). */
export function rug() {
  const s = furnitureCanvas(3, 2, 2);
  const { cv, P } = s;
  const x0 = 4,
    y0 = 4,
    x1 = 92,
    y1 = 60;
  cv.poly([P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0)], (x, y) => {
    // volta à coordenada de mundo para fazer listras
    const px = x + 0.5 - s.ox;
    const py = y + 0.5 - s.oy;
    const wx = py + px / 2;
    const wy = py - px / 2;
    const edge = Math.min(wx - x0, x1 - wx, wy - y0, y1 - wy);
    if (edge < 2) return C.grey3;
    if (edge < 4) return C.slate2;
    const band = Math.floor((wx + wy) / 6) % 4;
    if (band === 0) return C.grey4;
    if (band === 2) return dither(x, y) ? C.grey4 : C.grey3;
    return C.white;
  });
  // franjas
  for (let y = y0 + 2; y < y1; y += 3) {
    const [a, b] = P(x1 + 1, y, 0);
    cv.set(a, b, C.grey3);
    const [c, d] = P(x0 - 1, y, 0);
    cv.set(c, d, C.grey3);
  }
  return { frames: [cv], meta: s.meta() };
}

/** Rack + TV de tela plana 1x2 na parede esquerda, tela virada para +X. */
export function tv() {
  const s = furnitureCanvas(1, 2, 64);
  const { box, cv, P } = s;
  // rack baixo
  box(2, 4, 0, 18, 56, 3, F(M.black));
  box(2, 4, 3, 18, 56, 13, F(M.walnut));
  // portas do rack (frisos)
  for (const y of [18, 32, 46]) {
    for (let z = 4; z < 15; z++) {
      const [px, py] = P(20, y, z);
      cv.set(px, py, C.redD);
    }
  }
  // console de videogame e caixinha de som
  box(10, 10, 16, 8, 10, 3, F(M.white));
  box(10, 46, 16, 7, 6, 8, F(M.black));
  // pé da TV
  box(6, 28, 16, 6, 8, 2, F(M.black));
  box(7, 31, 18, 3, 2, 8, F(M.black));
  // TV (moldura fina)
  box(5, 10, 24, 4, 44, 32, F(M.black));
  // tela (face X) — preenchida pelo quadro
  const scr = [P(9, 12, 26), P(9, 52, 26), P(9, 52, 54), P(9, 12, 54)];
  const off = cv.crop(0, 0, cv.width, cv.height);
  // quadro 0: desligada (reflexo), quadro 1: ligada com logo "play" vermelho
  const on = cv.crop(0, 0, cv.width, cv.height);
  off.poly(scr, (x, y) => {
    const px = x - s.ox;
    const t = (px + 9) * -1; // aproximação ao longo de y
    return (x + y) % 9 === 0 ? C.night1 : C.charcoal;
  });
  on.poly(scr, (x, y) => {
    const rel = x - P(9, 12, 26)[0];
    const yy = y - (P(9, 12, 26)[1] - rel / 2);
    // fundo degradê azul-escuro
    let c = yy < -18 ? C.slate2 : C.slate1;
    // botão "play" vermelho centralizado
    const cx = -20,
      cy = -14;
    const dx = -rel - cx;
    const dy = yy - cy;
    if (Math.abs(dx) < 9 && Math.abs(dy) < 6) c = C.red2;
    if (dx > -3 && dx < 3 - Math.abs(dy) * 0.5 && Math.abs(dy) < 3) c = C.white;
    return c;
  });
  off.outline();
  on.outline();
  s.shadow(2, 4, 18, 56, 3, off);
  s.shadow(2, 4, 18, 56, 3, on);
  return { frames: [off, on], meta: s.meta() };
}

/** Abajur de chão (luminária de arco simplificada) 1x1. Quadro 0 apagado, 1 aceso. */
export function floorLamp() {
  const s = furnitureCanvas(1, 1, 80);
  const frames = [false, true].map((lit) => {
    const t = furnitureCanvas(1, 1, 80);
    const { box, cv, P } = t;
    // base redonda (aproximada por caixa baixa)
    box(9, 9, 0, 14, 14, 2, F(M.black));
    // haste
    box(15, 15, 2, 2, 2, 58, F(M.metal));
    // cúpula
    const shade = lit ? [C.cream, C.yellow, C.amber] : [C.white, C.grey4, C.grey3];
    box(8, 8, 58, 16, 16, 14, F(shade));
    box(9, 9, 72, 14, 14, 1, F(lit ? [C.yellow, C.yellow, C.yellow] : M.white));
    // costura da cúpula
    for (let z = 59; z < 72; z += 2) {
      const [px, py] = P(16, 24, z);
      cv.set(px, py, lit ? C.amber : C.grey3);
    }
    cv.outline();
    t.shadow(9, 9, 14, 14, 3);
    return cv;
  });
  const meta = s.meta();
  // posição da lâmpada (centro da cúpula) relativa à âncora, para a luz dinâmica
  const [lx, ly] = s.P(16, 16, 64);
  meta.light = { x: lx - meta.anchor.x, y: ly - meta.anchor.y };
  return { frames, meta };
}

/** Planta (costela-de-adão) em vaso branco 1x1. Quadros para balançar. */
export function plant() {
  const mk = (sway) => {
    const s = furnitureCanvas(1, 1, 64);
    const { box, cv, P } = s;
    // vaso cilíndrico aproximado: caixa + faixa
    box(9, 9, 0, 14, 14, 15, F(M.white));
    box(9, 9, 4, 14, 14, 2, F([C.grey4, C.grey3, C.grey2]));
    box(10, 10, 15, 12, 12, 1, F([C.woodD, C.woodD, C.woodD]));
    const [cx, cy] = P(16, 16, 16);
    // folhas grandes: [ângulo do caule, comprimento, tamanho, lado do recorte]
    const leaves = [
      [-150, 16, 7],
      [-30, 17, 7],
      [-115, 24, 8],
      [-65, 25, 8],
      [-90, 32, 7],
      [-170, 9, 5],
      [-10, 10, 5],
    ];
    leaves.forEach(([deg, len, r], i) => {
      const k = (sway - 1) * (len / 24);
      const ang = ((deg + k * 6 * (i % 2 ? 1 : -1)) * Math.PI) / 180;
      const lx = Math.round(cx + Math.cos(ang) * len * 0.9);
      const ly = Math.round(cy + Math.sin(ang) * len);
      cv.line(cx, cy, lx, ly + 2, C.leafD);
      // folha: elipse com rasgos (fenestras) típicos
      const rx = r;
      const ry = Math.max(3, Math.round(r * 0.7));
      cv.ellipse(lx, ly, rx, ry, C.leaf1);
      cv.ellipse(lx - 1, ly - 1, rx - 2, ry - 2, C.leaf2);
      // nervura central
      cv.line(lx - rx + 2, ly, lx + rx - 2, ly, C.leaf1);
      // rasgos: pequenos cortes transparentes na borda
      for (let j = -rx + 2; j < rx - 1; j += 3) {
        cv.clear(lx + j, ly + ry);
        cv.clear(lx + j, ly + ry - 1);
        cv.clear(lx + j + 1, ly - ry);
      }
      cv.set(lx - 2, ly - 2, C.leaf3);
      cv.set(lx - 3, ly - 1, C.leaf3);
    });
    cv.outline();
    s.shadow(9, 9, 14, 14, 3);
    return cv;
  };
  const frames = [1, 2, 1, 0].map(mk);
  const s = furnitureCanvas(1, 1, 64);
  return { frames, meta: s.meta() };
}

/** Estante baixa de nichos 1x1 encostada na parede direita. */
export function bookshelf() {
  const s = furnitureCanvas(1, 1, 72);
  const { box, cv } = s;
  box(2, 2, 0, 28, 14, 70, F(M.white));
  // nichos (cavidades na face Y)
  const bookCols = [C.red1, C.blue1, C.leaf1, C.amber, C.purp2, C.teal1, C.pink1, C.slate2];
  const shelves = [4, 26, 48];
  shelves.forEach((z0, si) => {
    // fundo do nicho
    box(4, 3, z0, 24, 12, 19, { left: C.grey3 });
    // livros
    let x = 5;
    let k = si * 3;
    while (x < 26) {
      const w = 2 + Math.floor(hash(x, si, 1) * 2);
      const h = 12 + Math.floor(hash(x, si, 2) * 6);
      if (si === 1 && x > 15) {
        // vaso pequeno + troféu de gamer
        box(18, 6, z0, 5, 5, 8, F(M.red));
        box(23, 7, z0, 3, 3, 10, F([C.yellow, C.amber, C.orange]));
        break;
      }
      const col = bookCols[k % bookCols.length];
      box(x, 6, z0, w, 8, Math.min(h, 18), { top: col, left: col, right: C.ink });
      x += w;
      k++;
    }
  });
  cv.outline();
  s.shadow(2, 2, 28, 14, 4);
  return { frames: [cv], meta: s.meta() };
}

/**
 * Cadeira gamer 1x1, virada para a mesa (para -Y). Dois sprites:
 * base (assento, abaixo do avatar) e encosto (acima do avatar).
 */
export function gamingChair() {
  const base = furnitureCanvas(1, 1, 60);
  {
    const { box, cv, P } = base;
    // rodinhas em estrela
    const [cx, cy] = P(16, 16, 0);
    for (const [dx, dy] of [
      [-9, 0],
      [9, 0],
      [0, 5],
      [0, -5],
      [-6, 3],
      [6, 3],
    ]) {
      cv.line(cx, cy - 1, cx + dx, cy + dy, C.charcoal);
      cv.set(cx + dx, cy + dy + 1, C.ink);
    }
    box(15, 15, 2, 3, 3, 10, F(M.metal)); // pistão
    box(6, 6, 12, 20, 20, 4, F(M.black)); // assento
    box(8, 8, 16, 16, 16, 1, F(M.red)); // almofada vermelha
    // braços
    box(5, 10, 16, 3, 12, 8, F(M.black));
    box(24, 10, 16, 3, 12, 8, F(M.black));
    cv.outline();
    base.shadow(6, 6, 20, 20, 3);
  }
  const back = furnitureCanvas(1, 1, 60);
  {
    const { box, cv, P } = back;
    box(7, 24, 16, 18, 5, 30, F(M.black)); // encosto
    box(10, 24, 18, 12, 1, 24, F(M.red)); // faixa vermelha (lado de trás é a face Y visível)
    box(9, 25, 46, 14, 4, 6, F(M.black)); // apoio de cabeça
    // logo do gatinho: duas orelhas e rosto no encosto
    const [lx, ly] = P(16, 29, 36);
    cv.set(lx - 2, ly - 3, C.ink);
    cv.set(lx + 2, ly - 3, C.ink);
    cv.rect(lx - 2, ly - 2, 5, 3, C.ink);
    cv.set(lx - 1, ly - 1, C.red2);
    cv.set(lx + 1, ly - 1, C.red2);
    cv.outline();
  }
  return { frames: [base.cv], back: back.cv, meta: base.meta() };
}

/**
 * Mesa gamer 2x1 contra a parede direita (borda gy=0), com monitor, gabinete,
 * teclado e mouse. Gera:
 * - frames[0]: tudo desligado; frames[1]: tela apagada mas ligado (sem LEDs — os LEDs
 *   e a tela são desenhados em tempo real a partir dos metadados).
 * - meta.leds: lista de pixels de LED {x,y,p} relativos à âncora (p = fase 0..1)
 * - meta.screen: área da tela {x,y,w,h} relativa à âncora; a tela é inclinada:
 *   a coluna i desce floor(i/2) px (face isométrica).
 */
export function gamingDesk() {
  const s = furnitureCanvas(2, 1, 64);
  const { box, cv, P } = s;
  const leds = [];
  const led = (x, y, z, p) => {
    const [px, py] = P(x, y, z);
    leds.push({ x: Math.round(px), y: Math.round(py), p });
  };

  // pés em "Z" pretos com detalhe vermelho
  for (const x of [3, 58]) {
    box(x, 3, 0, 3, 24, 2, F(M.black));
    box(x, 12, 2, 3, 4, 22, F(M.black));
    box(x, 13, 6, 3, 2, 12, F(M.red));
  }
  // tampo
  box(2, 2, 24, 60, 26, 3, F(M.black));
  // borda frontal vermelha (fita LED vai aqui embaixo)
  for (let x = 4; x < 61; x++) led(x, 28.5, 23.4, x / 60);

  // mousepad grande
  box(4, 13, 27, 40, 12, 0.6, F([C.slate1, C.slate1, C.slate1]));
  // monitor: pé e haste
  box(18, 5, 27, 10, 7, 1, F(M.black));
  box(22, 6, 28, 2, 2, 8, F(M.black));
  // corpo do monitor (tela na face Y = virada para o jogador)
  const mx0 = 2,
    mx1 = 44,
    mz0 = 33,
    mz1 = 59;
  box(mx0, 6, mz0, mx1 - mx0, 3, mz1 - mz0, F(M.black));
  // tela (desligada) — área interna
  const sx0 = mx0 + 2,
    sx1 = mx1 - 2,
    sz0 = mz0 + 3,
    sz1 = mz1 - 2;
  box(sx0, 6, sz0, sx1 - sx0, 3, sz1 - sz0, { left: C.charcoal });
  // reflexo diagonal na tela desligada
  for (let i = 0; i < 8; i++) {
    const [px, py] = P(sx0 + 4 + i, 9, sz0 + 6 + i * 2);
    cv.set(px, py, C.night1);
  }
  // luz de "standby" no monitor
  const [sbx, sby] = P(mx1 - 3, 9, mz0 + 1);
  cv.set(sbx, sby, C.red1);
  // fita de LED atrás do monitor (bias light) na parede
  for (let x = mx0 + 2; x < mx1 - 2; x++) led(x, 5.5, mz1 + 0.5, x / 42 + 0.3);

  // teclado
  box(9, 15, 27, 26, 7, 2, F(M.black));
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 12; k++) led(10.5 + k * 2, 16.2 + row * 2, 29, k / 12 + row * 0.08);
  // mouse
  box(38, 17, 27, 3, 5, 2, F(M.black));
  led(39.5, 18, 29.2, 0.6);

  // gabinete (torre) em cima da mesa, à direita, com vidro lateral virado pro jogador
  const cx0 = 48,
    cx1 = 61,
    cy0 = 4,
    cy1 = 24,
    cz0 = 27,
    cz1 = 61;
  box(cx0, cy0, cz0, cx1 - cx0, cy1 - cy0, cz1 - cz0, F(M.black));
  // vidro lateral (face Y): interior escuro
  box(cx0 + 1, cy0, cz0 + 2, cx1 - cx0 - 2, cy1 - cy0, cz1 - cz0 - 4, { left: C.ink });
  // placa de vídeo dentro do vidro
  box(cx0 + 2, cy1 - 1, cz0 + 12, 6, 1, 3, { left: C.grey2, top: C.grey2, right: C.grey2 });
  // fans com anel RGB (2 na frente-lateral) — anéis desenhados como LEDs
  const fanCenters = [
    [54.5, cz0 + 25],
    [54.5, cz0 + 10],
  ];
  fanCenters.forEach(([fx, fz], fi) => {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      led(fx + Math.cos(ang) * 3.4, cy1 + 0.4, fz + Math.sin(ang) * 3.4, a / 16 + fi * 0.5);
    }
    const [hx, hy] = P(fx, cy1 + 0.4, fz);
    cv.set(hx, hy, C.grey2);
  });
  // frente do gabinete (face X): faixa LED vertical e botão
  for (let z = cz0 + 4; z < cz1 - 3; z++) led(cx1 + 0.4, 9, z, z / 30);
  const [bx, by] = P(cx1, 19, cz1 - 4);
  cv.set(bx, by, C.grey3);

  cv.outline();
  s.shadow(2, 2, 60, 26, 3);

  const meta = s.meta();
  const ax = meta.anchor.x;
  const ay = meta.anchor.y;
  meta.leds = leds.map((l) => ({ x: l.x - ax, y: l.y - ay, p: +(l.p % 1).toFixed(3) }));
  // tela: canto superior esquerdo (x mínimo, z máximo) e tamanho em pixels do buffer
  const [tlx, tly] = P(sx0, 9, sz1);
  meta.screen = {
    x: Math.round(tlx) - ax,
    y: Math.round(tly) - ay,
    w: sx1 - sx0,
    h: sz1 - sz0,
    shear: 0.5,
  };
  // luz da tela: um pouco à frente do centro da tela
  const [lx, ly] = P((sx0 + sx1) / 2, 30, (sz0 + sz1) / 2);
  meta.light = { x: Math.round(lx) - ax, y: Math.round(ly) - ay };
  const [gx, gy] = P(54, 30, 44);
  meta.caseLight = { x: Math.round(gx) - ax, y: Math.round(gy) - ay };
  return { frames: [cv], meta };
}
