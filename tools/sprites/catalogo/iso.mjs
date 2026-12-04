// Ajudantes para desenhar móveis isométricos do CATÁLOGO (etapa 4).
// Contrato completo em PLANO_EDITOR.md, "Contrato do catálogo de móveis".
//
// Móvel de chão/plano (place 'floor' | 'flat'), pegada w x h tiles, altura livre `tall` px:
//   quadro = (w+h)*64 x ((w+h)*32 + tall)
//   a ponta de BAIXO do losango da pegada fica em x = w*64 (direção 0) ou h*64
//   (direção 1), y = altura do quadro. Direção 1 = a mesma peça girada (pegada h x w).
// Móvel de parede (place 'wall'), ocupa w tiles de parede, altura `tall` px:
//   quadro = w*64 x (w*32 + tall); quadro 0 = parede esquerda, 1 = parede direita.
//   Ponto de encaixe: x = w*32, y = altura do quadro - w*16 (meio da base inclinada).
import { PixelCanvas, sheet } from '../lib/PixelCanvas.mjs';

/** Cor um tom mais escura (lados das caixas). */
export const DARK = {
  white: 'mist', mist: 'fog', fog: 'dusk', dusk: 'smoke', smoke: 'night', night: 'ink', ink: 'ink', mauve: 'plum', plum: 'ink',
  red: 'redDark', coral: 'red', redDark: 'bloodDark', bloodDark: 'ink', pink: 'violet', lilac: 'violet', violet: 'purple', purple: 'plum',
  skyLight: 'sky', sky: 'blue', blue: 'indigo', indigo: 'navy', navy: 'ink', cyan: 'teal', ice: 'cyan', teal: 'tealDark',
  leaf: 'green', green: 'greenDark', greenDark: 'tealDark', gold: 'amber', sand: 'amber', amber: 'orange', peach: 'coral',
  beige: 'wood', wood: 'brown', brown: 'brownDark', brownDark: 'plum', olive: 'oliveDark', oliveLight: 'olive', orange: 'rust',
  skinLight: 'peach', skinMid: 'skinTan', skinTan: 'brown', slate: 'ink', rust: 'bloodDark', crimson: 'brownDark', pinkRed: 'crimson',
  tealDark: 'slate', oliveDark: 'ink',
};
export const dark = (c, n = 1) => { let x = c; for (let i = 0; i < n; i++) x = DARK[x] ?? x; return x; };

/** Tamanho do quadro de um móvel de chão na direção 0. */
export function floorFrame(it) { return { fw: (it.w + it.h) * 64, fh: (it.w + it.h) * 32 + it.tall }; }
export function wallFrame(it) { return { fw: it.w * 64, fh: it.w * 32 + it.tall }; }

/**
 * "Espaço" de desenho de um quadro de chão. Coordenadas do móvel:
 *   a = ao longo do comprimento (0..w), b = profundidade (0..h), z = altura em px.
 * Na direção 1 os eixos trocam (a peça aparece girada).
 */
export function floorSpace(it, dir) {
  const { fw, fh } = floorFrame(it);
  const c = new PixelCanvas(fw, fh);
  const W = dir ? it.h : it.w; const H = dir ? it.w : it.h; // pegada na tela
  const ox = H * 64; const oy = it.tall + 32 - 32; // vértice de cima do tile (0,0) = (ox, it.tall)
  const uv = (a, b) => (dir ? [b, a] : [a, b]);
  const proj = (u, v, z) => [ox + (u - v) * 64, oy + (u + v) * 32 - z];
  const P = (a, b, z) => { const [u, v] = uv(a, b); return proj(u, v, z); };
  const S = {
    c, dir, w: it.w, h: it.h, W, H, P,
    /** Polígono pelos pontos (a, b, z). */
    poly(pts, col) { c.polygon(pts.map(([a, b, z]) => P(a, b, z)), col); return S; },
    /** Caixa: topo + as duas faces da frente. col = cor do topo (os lados escurecem sozinhos). */
    box(a0, a1, b0, b1, z0, z1, col, { side, front } = {}) {
      let [u0, v0] = uv(a0, b0); let [u1, v1] = uv(a1, b1);
      if (u0 > u1) [u0, u1] = [u1, u0];
      if (v0 > v1) [v0, v1] = [v1, v0];
      const L = front ?? side ?? dark(col); const R = side ?? dark(col, 2);
      c.polygon([proj(u0, v1, z0), proj(u1, v1, z0), proj(u1, v1, z1), proj(u0, v1, z1)], L);
      c.polygon([proj(u1, v0, z0), proj(u1, v1, z0), proj(u1, v1, z1), proj(u1, v0, z1)], R);
      c.polygon([proj(u0, v0, z1), proj(u1, v0, z1), proj(u1, v1, z1), proj(u0, v1, z1)], col);
      return S;
    },
    /** Cilindro em pé (vaso, abajur, banquinho): centro (a, b), raio em tiles. */
    cyl(a, b, r, z0, z1, col) {
      const [cx, cy] = P(a, b, 0); const rx = r * 64 * 1.0; const ry = r * 32;
      c.fillRect(Math.round(cx - rx), Math.round(cy - z1), Math.round(rx * 2), Math.round(z1 - z0), dark(col));
      c.ellipse(cx, cy - z0, rx, ry, dark(col));
      c.fillRect(Math.round(cx - rx), Math.round(cy - z1), Math.round(rx), Math.round(z1 - z0), dark(col));
      c.fillRect(Math.round(cx), Math.round(cy - z1), Math.round(rx), Math.round(z1 - z0), dark(col, 2));
      c.ellipse(cx, cy - z1, rx, ry, col);
      return S;
    },
    /** Elipse deitada no plano z (tapete redondo, prato, mancha). */
    disc(a, b, ra, z, col) { const [cx, cy] = P(a, b, z); c.ellipse(cx, cy, ra * 64, ra * 32, col); return S; },
    line(p, q, col) { const A = P(...p); const B = P(...q); c.line(A[0], A[1], B[0], B[1], col); return S; },
    dot(a, b, z, col) { const [x, y] = P(a, b, z); c.set(x, y, col); return S; },
  };
  return S;
}

/** Espaço de desenho de um quadro de parede: s = ao longo da parede (0..w), y = altura em px a partir da base do quadro. */
export function wallSpace(it, side) {
  const { fw, fh } = wallFrame(it);
  const c = new PixelCanvas(fw, fh);
  const left = side === 0;
  // base do quadro: linha inclinada; na parede esquerda sobe para a direita, na direita desce
  const baseY = (x) => (left ? fh - 1 - x * 0.5 : fh - 1 - (fw - x) * 0.5);
  const P = (s, y) => { const x = s * 64; return [x, baseY(x) - y]; };
  const S = {
    c, side, P,
    /** Quadrilátero na parede: de s0 a s1, alturas y0 a y1. */
    rect(s0, s1, y0, y1, col) { c.polygon([P(s0, y0), P(s1, y0), P(s1, y1), P(s0, y1)], col); return S; },
    /** Ressalto para fora da parede (prateleira, moldura grossa): d px de profundidade. */
    ledge(s0, s1, y, d, col) {
      const dx = left ? d : -d; const A = P(s0, y); const B = P(s1, y);
      c.polygon([A, B, [B[0] + dx, B[1] + d * 0.5], [A[0] + dx, A[1] + d * 0.5]], col);
      return S;
    },
    line(p, q, col) { const A = P(...p); const B = P(...q); c.line(A[0], A[1], B[0], B[1], col); return S; },
    dot(s, y, col) { const [x, yy] = P(s, y); c.set(x, yy, col); return S; },
  };
  return S;
}

/**
 * Gera a folha de um item. draw(S, state) desenha um quadro.
 * Ordem dos quadros: para cada estado, [direção 0, direção 1] (chão) ou [parede esq., parede dir.].
 */
export function itemSheet(it, draw) {
  const states = it.states ?? 1;
  const frames = [];
  for (let st = 0; st < states; st++) {
    for (let d = 0; d < 2; d++) {
      const S = it.place === 'wall' ? wallSpace(it, d) : floorSpace(it, d);
      draw(S, st);
      if (it.outline !== false) S.c.outline('ink');
      frames.push(S.c);
    }
  }
  return sheet(frames);
}

/** Salva todos os itens de uma categoria. art = { id: draw }. Devolve a lista de arquivos. */
export function saveCategory(out, category, items, art) {
  const files = [];
  for (const it of items) {
    const draw = art[it.id];
    if (!draw) throw new Error(`Sem arte para ${it.id}`);
    const file = `moveis/catalogo/${category}/${it.id}.png`;
    itemSheet(it, draw).save(`${out}/${file}`);
    files.push(file);
  }
  return files;
}
