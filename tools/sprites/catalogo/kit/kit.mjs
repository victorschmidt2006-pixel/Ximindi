// Kit de peças provisórias para o catálogo (mesas, cadeiras, camas, armários, plantas,
// tapetes, cortinas, quadros...). Cada função desenha no "espaço" S de iso.mjs.
// Coordenadas de chão: a = comprimento (0..w), b = profundidade (0..h), z = altura em px.
// Frente do móvel = lado b = h. Parede: s = ao longo da parede (0..w), y = altura em px.
import { dark } from '../iso.mjs';

export { dark };

// ---------- chão ----------

/** Pés finos nos quatro cantos. */
export function legs(S, a0, a1, b0, b1, z, col = 'brownDark', t = 0.06) {
  for (const [a, b] of [[a0, b0], [a1 - t, b0], [a0, b1 - t], [a1 - t, b1 - t]]) S.box(a, a + t, b, b + t, 0, z, col);
}

/** Mesa: tampo na altura z. */
export function table(S, { a0 = 0.1, a1 = S.w - 0.1, b0 = 0.1, b1 = S.h - 0.1, z = 24, top = 'wood', leg, thick = 4, solid = false } = {}) {
  if (solid) S.box(a0 + 0.05, a1 - 0.05, b0 + 0.05, b1 - 0.05, 0, z - thick, leg ?? dark(top));
  else legs(S, a0 + 0.05, a1 - 0.05, b0 + 0.05, b1 - 0.05, z - thick, leg ?? dark(top, 2));
  S.box(a0, a1, b0, b1, z - thick, z, top);
  return z;
}

/** Mesa redonda com pé central. */
export function roundTable(S, { a = S.w / 2, b = S.h / 2, r = 0.4, z = 24, top = 'wood', leg } = {}) {
  S.cyl(a, b, r * 0.5, 0, 3, leg ?? dark(top, 2));
  S.box(a - 0.04, a + 0.04, b - 0.04, b + 0.04, 0, z - 3, leg ?? dark(top, 2));
  S.cyl(a, b, r, z - 3, z, top);
  return z;
}

/** Cadeira 1x1 virada para a frente (b = h). */
export function chair(S, col = 'wood', { seat = 20, back = 50, leg, cushion, a0 = 0.2, a1 = 0.8, b0 = 0.2, b1 = 0.8, arms = false } = {}) {
  legs(S, a0, a1, b0, b1, seat - 3, leg ?? dark(col, 2));
  S.box(a0, a1, b0, b1, seat - 3, seat, col);
  if (cushion) S.box(a0 + 0.04, a1 - 0.04, b0 + 0.1, b1 - 0.04, seat, seat + 3, cushion);
  if (back) S.box(a0, a1, b0, b0 + 0.08, seat, back, col);
  if (arms) { S.box(a0, a0 + 0.07, b0, b1, seat, seat + 12, dark(col)); S.box(a1 - 0.07, a1, b0, b1, seat, seat + 12, dark(col)); }
}

/** Banquinho redondo. */
export function stool(S, col = 'wood', { a = 0.5, b = 0.5, z = 22, r = 0.2, leg } = {}) {
  S.box(a - 0.03, a + 0.03, b - 0.03, b + 0.03, 0, z - 3, leg ?? 'smoke');
  S.cyl(a, b, r * 0.7, 0, 2, leg ?? 'smoke');
  S.cyl(a, b, r, z - 3, z, col);
}

/** Sofá ao longo de a. */
export function sofa(S, col, { w = S.w, cushion, arms = true } = {}) {
  S.box(0.05, w - 0.05, 0.1, 0.95, 0, 10, dark(col, 2));
  S.box(0.05, w - 0.05, 0.1, 0.95, 10, 22, col);
  S.box(0.05, w - 0.05, 0.05, 0.35, 10, 52, col);
  if (arms) { S.box(0.0, 0.18, 0.05, 0.95, 10, 34, dark(col)); S.box(w - 0.18, w, 0.05, 0.95, 10, 34, dark(col)); }
  for (let a = 1; a < w; a++) S.line([a, 0.4, 22], [a, 0.95, 22], dark(col));
  if (cushion) { S.box(0.25, 0.55, 0.38, 0.5, 22, 40, cushion); S.box(w - 0.55, w - 0.25, 0.38, 0.5, 22, 40, cushion); }
}

/** Cama: cabeceira em b = 0, comprimento ao longo de b. */
export function bed(S, { frame = 'wood', sheet = 'mist', blanket = 'red', pillow = 'white', head = 56, z = 26, w = S.w, h = S.h, foot = 0, stripes } = {}) {
  S.box(0.05, w - 0.05, 0.05, h - 0.05, 0, z - 8, frame);
  S.box(0.08, w - 0.08, 0.15, h - 0.1, z - 8, z, sheet);
  S.box(0.08, w - 0.08, h * 0.42, h - 0.08, z - 6, z + 2, blanket);
  if (stripes) for (let b = h * 0.5; b < h - 0.15; b += 0.3) S.line([0.1, b, z + 2], [w - 0.1, b, z + 2], stripes);
  const n = Math.max(1, Math.round(w));
  for (let k = 0; k < n; k++) { const pa = 0.15 + (k * (w - 0.3)) / n; S.box(pa, pa + (w - 0.3) / n - 0.06, 0.2, 0.42, z, z + 6, pillow); }
  S.box(0.0, w, 0.0, 0.1, 0, head, dark(frame));
  if (foot) S.box(0.0, w, h - 0.1, h, 0, foot, dark(frame));
}

/** Armário/caixa com gavetas ou portas desenhadas na frente (b = b1). */
export function cabinet(S, { a0 = 0.08, a1 = S.w - 0.08, b0 = 0.1, b1 = S.h - 0.1, z0 = 0, z1 = 40, col = 'wood', drawers = 0, doors = 0, handle = 'gold', top } = {}) {
  S.box(a0, a1, b0, b1, z0, z1, col, top ? {} : {});
  if (top) S.box(a0 - 0.02, a1 + 0.02, b0 - 0.02, b1 + 0.02, z1, z1 + 3, top);
  const ln = dark(col, 2);
  for (let k = 1; k < drawers; k++) { const z = z0 + ((z1 - z0) * k) / drawers; S.line([a0 + 0.02, b1, z], [a1 - 0.02, b1, z], ln); }
  for (let k = 0; k < drawers; k++) { const z = z0 + ((z1 - z0) * (k + 0.5)) / drawers; S.line([(a0 + a1) / 2 - 0.06, b1, z], [(a0 + a1) / 2 + 0.06, b1, z], handle); }
  for (let k = 1; k < doors; k++) { const a = a0 + ((a1 - a0) * k) / doors; S.line([a, b1, z0 + 2], [a, b1, z1 - 2], ln); }
  for (let k = 0; k < doors; k++) { const a = a0 + ((a1 - a0) * (k + 0.5)) / doors + (k % 2 ? -0.08 : 0.08) * (doors > 1 ? 1 : 0); S.line([a, b1, (z0 + z1) / 2 - 3], [a, b1, (z0 + z1) / 2 + 3], handle); }
  return z1 + (top ? 3 : 0);
}

/** Estante aberta com objetos coloridos nas prateleiras. */
export function shelves(S, { a0 = 0.08, a1 = S.w - 0.08, b0 = 0.1, b1 = 0.55, z1 = 110, col = 'brown', rows = 4, items = ['red', 'blue', 'gold', 'green', 'violet', 'coral', 'sky'], kind = 'books' } = {}) {
  S.box(a0, a1, b0, b1, 0, z1, col);
  const step = (z1 - 6) / rows;
  const n = Math.max(3, Math.round((a1 - a0) / 0.12));
  for (let r = 0; r < rows; r++) {
    const z = 4 + r * step;
    S.box(a0 + 0.03, a1 - 0.03, b1 - 0.05, b1, z, z + 2, dark(col, 2));
    for (let k = 0; k < n - 1; k++) {
      const a = a0 + 0.05 + k * ((a1 - a0 - 0.1) / (n - 1));
      const c = items[(r * 3 + k) % items.length];
      if (kind === 'books') S.box(a, a + 0.08, b1 - 0.04, b1 - 0.01, z + 2, z + step - 6 - (k % 3) * 3, c);
      else if (k % 2 === 0) S.cyl(a + 0.05, b1 - 0.1, 0.05, z + 2, z + step * 0.55, c);
    }
  }
}

/** Planta em vaso. size 1 = média. kind: 'folhas', 'redonda', 'alta', 'cacto', 'flores', 'palmeira'. */
export function plant(S, { a = S.w / 2, b = S.h / 2, pot = 'brown', leaf = 'green', size = 1, kind = 'folhas', flower = 'pinkRed', z0 = 0 } = {}) {
  const pr = 0.16 * size; const ph = 16 * size;
  S.cyl(a, b, pr, z0, z0 + ph, pot);
  S.disc(a, b, pr * 0.85, z0 + ph, 'brownDark');
  const base = z0 + ph;
  const [x, y] = S.P(a, b, base);
  const c = S.c;
  if (kind === 'cacto') {
    c.fillRect(x - 4 * size, y - 34 * size, 8 * size, 34 * size, leaf);
    c.fillRect(x - 12 * size, y - 24 * size, 5 * size, 12 * size, leaf);
    c.fillRect(x + 7 * size, y - 28 * size, 5 * size, 10 * size, leaf);
    c.fillRect(x - 2 * size, y - 30 * size, 2, 24 * size, dark(leaf));
    if (flower) c.ellipse(x, y - 36 * size, 3, 2, flower);
    return;
  }
  if (kind === 'palmeira' || kind === 'alta') {
    const hgt = (kind === 'palmeira' ? 70 : 50) * size;
    c.fillRect(x - 1, y - hgt, 3, hgt, kind === 'palmeira' ? 'wood' : dark(leaf));
    for (let k = 0; k < 7; k++) {
      const ang = (k / 7) * Math.PI * 2;
      const L = 18 * size;
      c.line(x, y - hgt, x + Math.cos(ang) * L, y - hgt + Math.abs(Math.sin(ang)) * L * 0.7 - 2, leaf);
      c.line(x, y - hgt + 1, x + Math.cos(ang) * L, y - hgt + Math.abs(Math.sin(ang)) * L * 0.7 - 1, dark(leaf));
    }
    c.ellipse(x, y - hgt, 6 * size, 4 * size, leaf);
    return;
  }
  const r = (kind === 'redonda' ? 16 : 13) * size;
  c.ellipse(x, y - r * 0.9, r, r * 0.85, (px, py, nx, ny) => (nx + ny > 0.6 ? dark(leaf) : ny < -0.5 && nx < 0 ? 'leaf' : leaf));
  if (kind === 'folhas') for (let k = 0; k < 6; k++) c.ellipse(x - r + (k * r * 2) / 5, y - r * 1.4 - (k % 2) * 6, 3, 6, k % 2 ? leaf : dark(leaf));
  if (kind === 'flores') for (let k = 0; k < 6; k++) c.ellipse(x - r * 0.6 + ((k * 7) % 11) * size * 1.5, y - r * 1.2 - ((k * 5) % 9) * size, 2.5, 2.5, flower);
}

/** Abajur de mesa (em cima de algo na altura z0). */
export function tableLamp(S, { a = S.w / 2, b = S.h / 2, z0 = 0, shade = 'beige', on = 0, base = 'smoke', size = 1 } = {}) {
  S.cyl(a, b, 0.1 * size, z0, z0 + 3, base);
  S.box(a - 0.02, a + 0.02, b - 0.02, b + 0.02, z0 + 3, z0 + 20 * size, base);
  S.cyl(a, b, 0.15 * size, z0 + 18 * size, z0 + 32 * size, on ? 'gold' : shade);
}

/** Tapete plano. shape: 'rect' | 'round'. pattern: 'listras' | 'borda' | 'xadrez' | 'bolinhas' | 'liso' | 'circulos'. */
export function rug(S, { shape = 'rect', col = 'red', alt = 'gold', pattern = 'borda', m = 0.1 } = {}) {
  const w = S.w; const h = S.h;
  if (shape === 'round') {
    const r = (Math.min(w, h) / 2 - m) * 1.41; // círculo no chão iso = elipse 1.41x
    // elipse no plano: usa raio em a
    S.disc(w / 2, h / 2, r * 1.0, 0, alt);
    S.disc(w / 2, h / 2, r * 0.88, 0, col);
    if (pattern === 'circulos') { S.disc(w / 2, h / 2, r * 0.6, 0, alt); S.disc(w / 2, h / 2, r * 0.45, 0, col); S.disc(w / 2, h / 2, r * 0.2, 0, alt); }
    return;
  }
  S.poly([[m, m, 0], [w - m, m, 0], [w - m, h - m, 0], [m, h - m, 0]], pattern === 'borda' ? alt : col);
  if (pattern === 'borda') S.poly([[m + 0.12, m + 0.12, 0], [w - m - 0.12, m + 0.12, 0], [w - m - 0.12, h - m - 0.12, 0], [m + 0.12, h - m - 0.12, 0]], col);
  if (pattern === 'listras') for (let b = m + 0.2; b < h - m - 0.1; b += 0.4) S.poly([[m, b, 0], [w - m, b, 0], [w - m, b + 0.18, 0], [m, b + 0.18, 0]], alt);
  if (pattern === 'xadrez') for (let i = 0; i < w * 2; i++) for (let j = 0; j < h * 2; j++) if ((i + j) % 2) {
    const a0 = Math.max(m, i / 2); const b0 = Math.max(m, j / 2); const a1 = Math.min(w - m, (i + 1) / 2); const b1 = Math.min(h - m, (j + 1) / 2);
    S.poly([[a0, b0, 0], [a1, b0, 0], [a1, b1, 0], [a0, b1, 0]], alt);
  }
  if (pattern === 'bolinhas') for (let i = 0; i < w * 3; i++) for (let j = 0; j < h * 3; j++) if ((i + j) % 2 === 0) S.disc((i + 0.5) / 3, (j + 0.5) / 3, 0.05, 0, alt);
  if (pattern === 'losango') S.poly([[w / 2, m + 0.15, 0], [w - m - 0.15, h / 2, 0], [w / 2, h - m - 0.15, 0], [m + 0.15, h / 2, 0]], alt);
}

/** Caixote de madeira. */
export function crate(S, { a0 = 0.15, a1 = 0.85, b0 = 0.15, b1 = 0.85, z = 30, col = 'beige' } = {}) {
  S.box(a0, a1, b0, b1, 0, z, col);
  S.line([a0, b1, z * 0.5], [a1, b1, z * 0.5], dark(col, 2));
  S.line([a0, b1, 2], [a1, b1, z - 2], dark(col, 2));
  S.line([a1, b0, z * 0.5], [a1, b1, z * 0.5], dark(col, 3));
}

/** Tela (TV, monitor): painel fino na frente, b = bb. */
export function screen(S, { a0, a1, bb, z0, z1, col = 'navy', frame = 'ink', glow } = {}) {
  S.box(a0, a1, bb - 0.06, bb, z0, z1, frame);
  S.poly([[a0 + 0.04, bb, z0 + 3], [a1 - 0.04, bb, z0 + 3], [a1 - 0.04, bb, z1 - 3], [a0 + 0.04, bb, z1 - 3]], col);
  if (glow) S.line([a0 + 0.08, bb, z1 - 6], [a0 + 0.3, bb, z1 - 6], glow);
}

/** Pedaço de cerca/grade ao longo de a, na linha b. */
export function fence(S, { b = 0.5, z = 36, col = 'wood', posts = 4, rails = 2, kind = 'madeira' } = {}) {
  const w = S.w;
  for (let k = 0; k <= posts; k++) {
    const a = 0.04 + (k * (w - 0.12)) / posts;
    if (kind === 'grade') S.box(a, a + 0.03, b - 0.02, b + 0.02, 0, z, col);
    else S.box(a, a + 0.08, b - 0.05, b + 0.05, 0, z + (kind === 'estaca' ? 6 : 0), col);
  }
  for (let r = 0; r < rails; r++) { const zz = 8 + (r * (z - 14)) / Math.max(1, rails - 1); S.box(0.02, w - 0.02, b - 0.03, b + 0.03, zz, zz + 4, dark(col)); }
}

/** Coluna redonda ou quadrada. */
export function column(S, { col = 'mist', z = 150, round = true, cap = true } = {}) {
  if (round) { S.cyl(0.5, 0.5, 0.32, 0, 8, dark(col)); S.cyl(0.5, 0.5, 0.25, 8, z - 8, col); if (cap) S.cyl(0.5, 0.5, 0.32, z - 8, z, dark(col)); }
  else { S.box(0.15, 0.85, 0.15, 0.85, 0, 8, dark(col)); S.box(0.22, 0.78, 0.22, 0.78, 8, z - 8, col); if (cap) S.box(0.15, 0.85, 0.15, 0.85, z - 8, z, dark(col)); }
}

/** Brilho/chama simples num ponto (fogo, vela, tocha). */
export function flame(S, a, b, z, size = 1, on = 1) {
  if (!on) return;
  const [x, y] = S.P(a, b, z);
  S.c.ellipse(x, y - 5 * size, 4 * size, 7 * size, 'orange');
  S.c.ellipse(x, y - 4 * size, 2.5 * size, 4.5 * size, 'gold');
  S.c.ellipse(x, y - 3 * size, 1, 2 * size, 'white');
}

// ---------- parede ----------

/** Quadro com moldura; inner(S, s0, s1, y0, y1) desenha o conteúdo. */
export function frame(S, { s0 = 0.15, s1 = 0.85, y0 = 0, y1 = 60, border = 'brownDark', bg = 'skyLight', inner } = {}) {
  S.rect(s0, s1, y0, y1, border);
  S.rect(s0 + 0.05, s1 - 0.05, y0 + 4, y1 - 4, bg);
  if (inner) inner(S, s0 + 0.05, s1 - 0.05, y0 + 4, y1 - 4);
}

/** Cortina em gomos, com varão. open = abre no meio. */
export function curtain(S, { w = 1, tall, cols = ['redDark', 'crimson'], rod = 'gold', open = 0, folds = 6 } = {}) {
  const top = tall - 12;
  S.rect(0, w, top, top + 4, rod);
  const n = folds * w;
  for (let k = 0; k < n; k++) {
    const s0 = k / n * w; const s1 = (k + 1) / n * w;
    if (open && s0 > w * 0.3 && s1 < w * 0.7) continue;
    S.rect(s0, s1, 0, top, cols[k % cols.length]);
  }
}

/** Janela com vista. view: 'dia' | 'noite' | 'mar' | 'cidade' | 'jardim'. */
export function windowPane(S, { s0 = 0.12, s1 = 0.88, y0 = 0, y1 = 90, frame = 'mist', view = 'dia', bars = 'cruz', sill = true } = {}) {
  const sky = { dia: 'skyLight', noite: 'navy', mar: 'sky', cidade: 'indigo', jardim: 'skyLight', vitral: 'violet' }[view];
  S.rect(s0, s1, y0, y1, frame);
  S.rect(s0 + 0.05, s1 - 0.05, y0 + 5, y1 - 5, sky);
  const mid = (s0 + s1) / 2;
  if (view === 'dia' || view === 'jardim') { S.rect(s0 + 0.1, s0 + 0.25, y1 - 22, y1 - 16, 'white'); S.rect(s0 + 0.08, s1 - 0.05, y0 + 5, y0 + 18, view === 'jardim' ? 'green' : 'leaf'); }
  if (view === 'noite') { S.dot(s0 + 0.2, y1 - 15, 'white'); S.dot(s0 + 0.5, y1 - 25, 'white'); S.rect(s1 - 0.25, s1 - 0.15, y1 - 22, y1 - 12, 'sand'); }
  if (view === 'mar') { S.rect(s0 + 0.05, s1 - 0.05, y0 + 5, y0 + 30, 'blue'); S.rect(s0 + 0.05, s1 - 0.05, y0 + 30, y0 + 32, 'white'); }
  if (view === 'cidade') for (let k = 0; k < 4; k++) { const a = s0 + 0.08 + k * 0.17; S.rect(a, a + 0.12, y0 + 5, y0 + 20 + ((k * 13) % 30), 'navy'); S.dot(a + 0.05, y0 + 14, 'gold'); }
  if (view === 'vitral') { S.rect(s0 + 0.05, mid, y0 + 5, (y0 + y1) / 2, 'red'); S.rect(mid, s1 - 0.05, (y0 + y1) / 2, y1 - 5, 'gold'); S.rect(s0 + 0.05, mid, (y0 + y1) / 2, y1 - 5, 'sky'); }
  if (bars === 'cruz' || bars === 'vertical') S.rect(mid - 0.02, mid + 0.02, y0 + 5, y1 - 5, frame);
  if (bars === 'cruz') S.rect(s0 + 0.05, s1 - 0.05, (y0 + y1) / 2 - 2, (y0 + y1) / 2 + 2, frame);
  if (sill) S.ledge(s0 - 0.03, s1 + 0.03, y0, 6, dark(frame));
}

/** Prateleira de parede com objetos. */
export function wallShelf(S, { s0 = 0.1, s1 = 0.9, y = 20, col = 'wood', items = ['red', 'gold', 'sky'], d = 10 } = {}) {
  S.ledge(s0, s1, y, d, col);
  S.rect(s0, s1, y - 3, y, dark(col));
  items.forEach((c, k) => { const s = s0 + 0.08 + k * ((s1 - s0 - 0.16) / Math.max(1, items.length - 1)); S.rect(s - 0.04, s + 0.04, y, y + 10 + (k % 2) * 6, c); });
}
