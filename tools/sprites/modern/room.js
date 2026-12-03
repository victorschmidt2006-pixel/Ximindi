// Piso, paredes e janela do tema Moderno.
import { PixelCanvas, iso, isoBox, hash, dither } from '../lib/canvas.js';
import { C } from '../lib/palette.js';

export const WALL_H = 112;

/** Converte pixel de tela (relativo ao vértice de cima do tile) em coordenada de mundo no piso. */
function screenToWorld(px, py) {
  return [py + px / 2, py - px / 2];
}

/** Piso de tacos de madeira clara, 64x32. */
export function floorTile(variant = 0) {
  const cv = new PixelCanvas(64, 32);
  const pts = [
    [32, 0],
    [64, 16],
    [32, 32],
    [0, 16],
  ];
  cv.poly(pts, (x, y) => {
    const [wx, wy] = screenToWorld(x + 0.5 - 32, y + 0.5);
    // tábuas correm ao longo do eixo X, com 8 unidades de largura em Y
    const row = Math.floor(wy / 8);
    const inRow = wy - row * 8;
    const offset = ((row * 5 + variant * 7) % 4) * 16;
    const along = (wx + offset + 64) % 64;
    const plankId = row * 7 + Math.floor((wx + offset + 64) / 64);
    if (inRow < 0.9) return C.wood0; // junta entre tábuas
    if (along < 1.2) return C.wood0; // junta de topo
    const tone = hash(plankId, 3, 9 + variant);
    const base = tone < 0.12 ? C.wood0 : C.wood1;
    if (inRow > 6.6) return base === C.wood1 ? C.wood2 : C.wood1; // brilho na borda
    const grain = hash(Math.floor(wx / 5), row, plankId);
    if (grain > 0.9 && Math.floor(inRow) === 3) return base === C.wood1 ? C.wood0 : C.redD; // veio
    return base;
  });
  return cv;
}

/**
 * Célula de parede. side 'right' = parede de trás-direita (borda gy=0),
 * side 'left' = parede de trás-esquerda (borda gx=0).
 * Retorna { cv, led, anchor } onde anchor é o ponto que vai em
 * gridToScreen(gx,gy) + offset (right: +16,-8 / left: -16,-8).
 */
export function wallCell(side, H = WALL_H) {
  const W = 48;
  const Hc = H + 40;
  const cv = new PixelCanvas(W, Hc);
  const led = new PixelCanvas(W, Hc);
  // âncora = ponto médio da base da parede nesta célula
  const ax = 24;
  const ay = H + 20;
  const T = 5; // espessura da parede
  // origem do mundo de forma que o ponto médio caia na âncora
  // right: mundo (16,0,0) -> âncora ; left: mundo (0,16,0) -> âncora
  const ox = side === 'right' ? ax - 16 : ax + 16;
  const oy = side === 'right' ? ay - 8 : ay - 8;
  const P = (x, y, z) => iso(ox, oy, x, y, z);

  const accent = side === 'right';

  // face principal
  const face =
    side === 'right'
      ? [P(0, 0, 0), P(32, 0, 0), P(32, 0, H), P(0, 0, H)]
      : [P(0, 0, 0), P(0, 32, 0), P(0, 32, H), P(0, 0, H)];

  cv.poly(face, (x, y) => {
    const t = side === 'right' ? x - ox : ox - x; // 0..32 ao longo da parede
    const z = oy + t / 2 - y; // altura aproximada
    if (z < 2) return C.grey3; // sombra do rodapé no chão
    if (z < 8) return z < 3 ? C.grey4 : C.white; // rodapé
    if (z < 9) return accent ? C.purpD : C.tan1; // sombra logo acima do rodapé
    if (z >= H - 12 && z < H - 9) return C.ink; // fenda da luz embutida
    if (z >= H - 9) return accent ? '#45293f' : C.tan2; // sanca
    if (accent) {
      // parede ripada de madeira escura (ripas de 4 px com fresta)
      const slat = Math.floor(t) % 4;
      if (slat === 3) return '#45293f'; // fresta
      if (slat === 0) return C.wood0; // lado iluminado da ripa
      const grain = hash(Math.floor(t / 4), Math.floor(z / 6), 21);
      if (grain > 0.82 && slat === 1) return C.redD;
      return '#7a3045';
    }
    // reboco creme quente com textura bem sutil
    const n = hash(Math.floor(t / 2), Math.floor(z / 2), 11);
    if (n > 0.9 && dither(x, y)) return C.tan2 === undefined ? C.peach : '#fca790';
    if (z < 30 && dither(x, y) && z > 26) return '#fca790'; // meia-luz perto do rodapé
    return C.peach;
  });

  // fenda de LED (máscara branca para tingir em tempo real)
  led.poly(face, (x, y) => {
    const t = side === 'right' ? x - ox : ox - x;
    const z = oy + t / 2 - y;
    if (z >= H - 12 && z < H - 9) return C.white;
    return null;
  });

  // topo (espessura)
  const cap =
    side === 'right'
      ? [P(0, 0, H), P(32, 0, H), P(32, -T, H), P(0, -T, H)]
      : [P(0, 0, H), P(0, 32, H), P(-T, 32, H), P(-T, 0, H)];
  cv.poly(cap, accent ? '#45293f' : C.tan2);
  // linha de luz no topo da espessura
  cv.poly(
    side === 'right'
      ? [P(0, 0, H), P(32, 0, H), P(32, -1, H), P(0, -1, H)]
      : [P(0, 0, H), P(0, 32, H), P(-1, 32, H), P(-1, 0, H)],
    accent ? C.wood0 : '#fca790',
  );

  return { cv, led, anchor: { x: ax, y: ay }, origin: { x: ax / W, y: ay / Hc } };
}

/**
 * Janela de 2 células na parede de trás-direita. Mesmo encaixe de uma célula
 * de parede posicionada na primeira célula (gx menor).
 * frame 0 = dia, frame 1 = noite.
 */
export function windowRight(night, H = WALL_H) {
  const W = 80;
  const Hc = H + 56;
  const cv = new PixelCanvas(W, Hc);
  const ax = 24;
  const ay = H + 20;
  const ox = ax - 16;
  const oy = ay - 8;
  const P = (x, y, z) => iso(ox, oy, x, y, z);
  const x0 = 8;
  const x1 = 56;
  const z0 = 38;
  const z1 = 92;

  // vidro/céu
  cv.poly([P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)], (x, y) => {
    const t = x - ox;
    const z = oy + t / 2 - y;
    const k = (z - z0) / (z1 - z0); // 0 embaixo, 1 em cima
    if (!night) {
      // nuvenzinhas
      const cx1 = Math.abs(t - 22) < 7 && Math.abs(z - 74) < 2.5;
      const cx2 = Math.abs(t - 26) < 4 && Math.abs(z - 77) < 2;
      const cx3 = Math.abs(t - 44) < 5 && Math.abs(z - 58) < 2;
      if (cx1 || cx2 || cx3) return C.white;
      if (k > 0.7) return C.blue2;
      if (k > 0.35) return dither(x, y) && k < 0.42 ? C.blue2 : C.sky;
      // prédios ao longe
      const bh = [6, 12, 9, 15, 7, 11, 5][Math.floor(t / 7) % 7];
      if (z - z0 < bh) return C.grey3;
      return C.sky;
    }
    // noite: céu escuro, lua e estrelas, prédios com janelas acesas
    const moon = (t - 42) ** 2 + ((z - 80) * 1.2) ** 2;
    if (moon < 16) return moon < 6 ? C.cream : C.yellow;
    if (hash(Math.floor(t), Math.floor(z), 77) > 0.975 && k > 0.35) return C.white;
    const bh = [6, 12, 9, 15, 7, 11, 5][Math.floor(t / 7) % 7];
    if (z - z0 < bh) {
      const lit = hash(Math.floor(t / 2), Math.floor((z - z0) / 3), 3) > 0.78;
      return lit && Math.floor(t) % 2 === 0 ? C.yellow : C.night1;
    }
    if (k > 0.6) return C.ink;
    return k > 0.3 ? (dither(x, y) ? C.slate1 : C.ink) : C.slate1;
  });

  // reflexo diagonal no vidro (só de dia)
  if (!night) {
    for (let i = 0; i < 10; i++) {
      const [px, py] = P(x0 + 6 + i, 0, z0 + 14 + i * 2.2);
      cv.set(px, py, C.white);
      cv.set(px + 1, py, C.white);
    }
  }

  // moldura
  const frame = night ? C.grey3 : C.white;
  const frameD = night ? C.grey2 : C.grey4;
  const bar = (xa, xb, za, zb, col) =>
    cv.poly([P(xa, 0, za), P(xb, 0, za), P(xb, 0, zb), P(xa, 0, zb)], col);
  bar(x0 - 3, x1 + 3, z1, z1 + 3, frame);
  bar(x0 - 3, x0, z0, z1, frame);
  bar(x1, x1 + 3, z0, z1, frameD);
  bar(31, 33, z0, z1, frame); // montante central
  bar(x0, x1, 64, 65, frameD); // travessa
  // peitoril com profundidade
  cv.poly([P(x0 - 5, 0, z0), P(x1 + 5, 0, z0), P(x1 + 5, 6, z0), P(x0 - 5, 6, z0)], frame);
  cv.poly([P(x0 - 5, 6, z0), P(x1 + 5, 6, z0), P(x1 + 5, 6, z0 - 3), P(x0 - 5, 6, z0 - 3)], frameD);
  cv.poly([P(x1 + 5, 0, z0), P(x1 + 5, 6, z0), P(x1 + 5, 6, z0 - 3), P(x1 + 5, 0, z0 - 3)], C.grey3);
  cv.outline(C.ink);
  return { cv, anchor: { x: ax, y: ay }, origin: { x: ax / W, y: ay / Hc } };
}

/**
 * Quadro "Ximindi TV" com o gatinho mascote, para a parede de trás-esquerda.
 * Mesmo encaixe de uma célula de parede esquerda.
 */
export function posterLeft(H = WALL_H) {
  const W = 48;
  const Hc = H + 40;
  const cv = new PixelCanvas(W, Hc);
  const ax = 24;
  const ay = H + 20;
  const ox = ax + 16;
  const oy = ay - 8;
  const P = (x, y, z) => iso(ox, oy, x, y, z);
  const t0 = 4,
    t1 = 28,
    z0 = 44,
    z1 = 84;
  cv.poly([P(0, t0, z0), P(0, t1, z0), P(0, t1, z1), P(0, t0, z1)], (x, y) => {
    const t = ox - x - 0.5;
    const z = oy + t / 2 - y;
    const u = t - 16; // -12..12 (horizontal no quadro)
    const v = z - 66; // vertical, positivo para cima
    if (t < t0 + 1.5 || t > t1 - 1.5 || z < z0 + 1.5 || z > z1 - 1.5) return C.ink; // moldura
    // faixa "TV" embaixo
    if (z < z0 + 9) {
      // letras "TV" em glifos 3x5
      const GL = { T: ['111', '010', '010', '010', '010'], V: ['101', '101', '101', '101', '010'] };
      const gz = Math.floor(z0 + 7.5 - z); // linha do glifo (0 em cima)
      const gu = Math.floor(u + 4);
      if (gz >= 0 && gz < 5) {
        if (gu >= 0 && gu < 3 && GL.T[gz][gu] === '1') return C.white;
        if (gu >= 4 && gu < 7 && GL.V[gz][gu - 4] === '1') return C.white;
      }
      return C.red1;
    }
    // gatinho: cabeça
    const head = (u / 8) ** 2 + (v / 7) ** 2 < 1;
    const earL = v > 4 && v < 11 && u > -8 && u < -2 && v - 4 < (u + 8) * 1.4 && v - 4 < (-2 - u) * 1.4;
    const earR = v > 4 && v < 11 && u > 2 && u < 8 && v - 4 < (u - 2) * 1.4 && v - 4 < (8 - u) * 1.4;
    const band = Math.abs((u / 9.5) ** 2 + ((v - 1) / 8.5) ** 2 - 1) < 0.18 && v > -1;
    const cupL = Math.abs(u + 8.5) < 2.2 && Math.abs(v + 1) < 3.5;
    const cupR = Math.abs(u - 8.5) < 2.2 && Math.abs(v + 1) < 3.5;
    if (cupL || cupR || band) return C.red2;
    if ((earL || earR) && Math.abs(u) > 3.5 && Math.abs(u) < 6.5 && v < 9) return C.red1; // orelha por dentro
    if (head || earL || earR) {
      if (Math.abs(v - 0) < 1.2 && (Math.abs(u + 3) < 1.2 || Math.abs(u - 3) < 1.2)) return C.red2; // olhos
      if (Math.abs(v + 3) < 0.6 && Math.abs(u) < 0.6) return C.grey3; // nariz
      return C.ink;
    }
    // fundo com raios
    return Math.floor((Math.atan2(v, u) + Math.PI) * 3) % 2 ? C.night1 : C.charcoal;
  });
  return { cv, anchor: { x: ax, y: ay }, origin: { x: ax / W, y: ay / Hc } };
}

/** Porta moderna (parede de trás-esquerda), mesmo encaixe de uma célula de parede esquerda. */
export function doorLeft(H = WALL_H) {
  const W = 48;
  const Hc = H + 40;
  const cv = new PixelCanvas(W, Hc);
  const ax = 24;
  const ay = H + 20;
  const ox = ax + 16;
  const oy = ay - 8;
  const P = (x, y, z) => iso(ox, oy, x, y, z);
  const t0 = 5,
    t1 = 27,
    z1 = 78;
  // batente (moldura)
  cv.poly([P(0, t0 - 2, 0), P(0, t1 + 2, 0), P(0, t1 + 2, z1 + 3), P(0, t0 - 2, z1 + 3)], C.grey3);
  // folha da porta (madeira clara, frisos horizontais)
  cv.poly([P(0.5, t0, 0), P(0.5, t1, 0), P(0.5, t1, z1), P(0.5, t0, z1)], (x, y) => {
    const t = ox - x - 0.5;
    const z = oy + t / 2 - y;
    if (Math.floor(z) % 13 === 0 && z > 8) return C.wood1;
    if (t > t1 - 2) return C.wood1; // sombra da borda
    return C.wood2;
  });
  // maçaneta preta
  const [hx, hy] = P(0.5, t0 + 3, 38);
  cv.rect(hx - 1, hy, 3, 1, C.ink);
  cv.set(hx - 1, hy + 1, C.ink);
  // capacho na frente (no piso, para dentro do quarto)
  cv.poly([P(1, t0 + 1, 0), P(12, t0 + 1, 0), P(12, t1 - 1, 0), P(1, t1 - 1, 0)], (x, y) =>
    (x + y) % 3 === 0 ? C.tan1 : C.tan2,
  );
  cv.outline(C.ink);
  return { cv, anchor: { x: ax, y: ay }, origin: { x: ax / W, y: ay / Hc } };
}

/**
 * Tela para decoração de parede (prateleiras, tomadas, quadros) que se projeta
 * para dentro do quarto. Encaixe: igual à célula de parede (mesmo offset), na
 * célula de menor índice. Mundo: right -> parede em y=0 (avança +y), left -> x=0 (avança +x).
 */
function wallDecorCanvas(side, H = WALL_H) {
  const W = 128;
  const Hc = H + 80;
  const cv = new PixelCanvas(W, Hc);
  const ax = side === 'right' ? 32 : 96;
  const ay = H + 40;
  const ox = side === 'right' ? ax - 16 : ax + 16;
  const oy = ay - 8;
  const P = (x, y, z) => iso(ox, oy, x, y, z);
  const box = (x, y, z, sx, sy, sz, faces) => isoBox(cv, ox, oy, x, y, z, sx, sy, sz, faces);
  return { cv, P, box, origin: { x: ax / W, y: ay / Hc } };
}

const Fc = (a, b, c) => ({ top: a, left: b, right: c });
const WALNUT = Fc(C.wood1, C.wood0, C.redD);

/** Gatinho mascote em miniatura (bonequinho de 6x8 px) em cima de uma prateleira. */
function catFigure(cv, px, py) {
  const k = C.ink;
  // orelhas
  cv.set(px, py - 7, k);
  cv.set(px + 4, py - 7, k);
  cv.rect(px, py - 6, 5, 4, C.night1);
  cv.set(px + 1, py - 5, C.red2); // olhos
  cv.set(px + 3, py - 5, C.red2);
  cv.rect(px - 1, py - 6, 1, 3, C.red2); // fone
  cv.rect(px + 5, py - 6, 1, 3, C.red2);
  cv.rect(px, py - 8, 5, 1, C.red1); // arco do fone
  cv.rect(px, py - 2, 5, 2, C.night1); // corpo
  cv.set(px + 5, py - 1, C.night1); // rabo
  cv.set(px + 6, py - 2, C.night1);
}

/** Prateleira flutuante na parede esquerda (2 células) com objetos. */
export function shelfLeft() {
  const d = wallDecorCanvas('left');
  const { cv, P, box } = d;
  const z = 74;
  // objetos (de trás pra frente em y)
  box(1, 8, z + 3, 6, 4, 7, Fc(C.white, C.grey4, C.grey3)); // vasinho
  for (let i = 0; i < 5; i++) {
    const [lx, ly] = P(4, 10, z + 10 + i);
    cv.set(lx + ((i % 2) * 2 - 1), ly - 1, i % 2 ? C.leaf2 : C.leaf1); // cacto/suculenta
    cv.set(lx, ly - 1, C.leaf1);
  }
  // pilha de livros deitados
  box(1, 18, z + 3, 6, 9, 2, Fc(C.red2, C.red1, C.redD));
  box(1, 19, z + 5, 6, 8, 2, Fc(C.sky, C.blue2, C.blue1));
  box(1, 18, z + 7, 6, 9, 2, Fc(C.cream, C.yellow, C.amber));
  // livros em pé
  const cols = [C.leaf2, C.purp2, C.teal2, C.pink2, C.amber];
  cols.forEach((c, i) => box(1, 32 + i * 2, z + 3, 5, 2, 10 + (i % 2) * 2, Fc(c, c, C.ink)));
  // vela/luminariazinha
  box(2, 46, z + 3, 4, 4, 4, Fc(C.white, C.grey4, C.grey3));
  const [vx, vy] = P(4, 48, z + 9);
  cv.set(vx, vy, C.yellow);
  cv.set(vx, vy - 1, C.cream);
  // tábua da prateleira (por cima da base dos objetos)
  box(0, 4, z, 8, 56, 3, WALNUT);
  // gatinho mascote
  const [cx, cy] = P(4, 55, z + 3);
  catFigure(cv, cx - 2, cy);
  // suportes de metal
  for (const y of [12, 50]) box(0, y, z - 4, 4, 1, 4, Fc(C.charcoal, C.charcoal, C.ink));
  cv.outline(C.ink);
  return d;
}

/** Prateleira flutuante na parede direita (2 células) acima da mesa gamer. */
export function shelfRight() {
  const d = wallDecorCanvas('right');
  const { cv, P, box } = d;
  const z = 82;
  // troféu dourado
  box(10, 1, z + 3, 5, 5, 2, Fc(C.night1, C.charcoal, C.ink));
  box(11, 2, z + 5, 3, 3, 6, Fc(C.yellow, C.amber, C.orange));
  box(10, 1, z + 11, 5, 5, 3, Fc(C.cream, C.yellow, C.amber));
  // suporte com fone gamer vermelho
  box(24, 2, z + 3, 6, 4, 1, Fc(C.night1, C.charcoal, C.ink));
  box(26, 3, z + 4, 2, 2, 12, Fc(C.night1, C.charcoal, C.ink));
  const [hx, hy] = P(27, 4, z + 16);
  cv.rect(hx - 4, hy - 1, 9, 2, C.red1);
  cv.rect(hx - 5, hy + 1, 3, 5, C.red2);
  cv.rect(hx + 3, hy + 1, 3, 5, C.red2);
  cv.set(hx - 4, hy + 2, C.white);
  // caixinhas de jogos
  [C.blue1, C.leaf1, C.purp1].forEach((c, i) => box(36 + i * 3, 1, z + 3, 2, 6, 9, Fc(c, c, C.ink)));
  // suculenta
  box(48, 1, z + 3, 5, 5, 4, Fc(C.tan2, C.tan1, C.plum));
  const [sx, sy] = P(50, 3, z + 8);
  cv.rect(sx - 2, sy - 2, 5, 2, C.leaf2);
  cv.set(sx, sy - 3, C.leaf3);
  // tábua
  box(4, 0, z, 52, 8, 3, WALNUT);
  for (const x of [12, 48]) box(x, 0, z - 4, 1, 4, 4, Fc(C.charcoal, C.charcoal, C.ink));
  cv.outline(C.ink);
  return d;
}

/** Tomada dupla perto do rodapé. */
export function socket(side) {
  const d = wallDecorCanvas(side);
  const { cv, P } = d;
  const w = side === 'right' ? (a, z) => P(a, 0, z) : (a, z) => P(0, a, z);
  cv.poly([w(12, 12), w(20, 12), w(20, 22), w(12, 22)], (x, y) => C.white);
  // furinhos
  const [a, b] = w(15, 19);
  const [c2, e] = w(17, 15);
  cv.set(a, b, C.grey2);
  cv.set(a + (side === 'right' ? 2 : -2), b + 1, C.grey2);
  cv.set(c2, e, C.grey2);
  cv.set(c2 + (side === 'right' ? 2 : -2), e + 1, C.grey2);
  cv.outline(C.grey3);
  return d;
}
