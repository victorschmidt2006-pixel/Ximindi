// Matemática isométrica 2:1 do Ximindi.
// Grade: gx cresce para baixo-direita, gy cresce para baixo-esquerda.
// gridToScreen devolve o CENTRO do losango do tile, relativo à origem do quarto.

export const TILE_W = 128;
export const TILE_H = 64;
export const HALF_W = TILE_W / 2;
export const HALF_H = TILE_H / 2;
/** Altura em pixels de um degrau (z = 1). */
export const STEP_H = 32;

/** Grade -> tela (centro do tile). z sobe o ponto em degraus. */
export function gridToScreen(gx, gy, z = 0) {
  return {
    x: (gx - gy) * HALF_W,
    y: (gx + gy) * HALF_H - z * STEP_H,
  };
}

/** Tela -> grade em coordenadas fracionárias (inverso exato de gridToScreen com z=0). */
export function screenToGrid(x, y) {
  return {
    gx: (y / HALF_H + x / HALF_W) / 2,
    gy: (y / HALF_H - x / HALF_W) / 2,
  };
}

/** Tile inteiro sob um ponto da tela. */
export function tileAt(x, y) {
  const g = screenToGrid(x, y);
  return { gx: Math.round(g.gx), gy: Math.round(g.gy) };
}

/**
 * Profundidade de desenho: quem está mais "à frente" (maior gx+gy) desenha por cima.
 * layer desempata dentro do mesmo tile: 0 piso, 10 sombra, 50 avatar/móvel, 90 efeitos.
 */
export function depthFor(gx, gy, layer = 0) {
  return (gx + gy) * 100 + layer;
}

/** Direção isométrica (0..7, sentido horário a partir de "norte da tela") entre dois tiles. */
export function directionBetween(from, to) {
  const dx = Math.sign(to.gx - from.gx);
  const dy = Math.sign(to.gy - from.gy);
  const table = {
    '-1,-1': 0, '0,-1': 1, '1,-1': 2, '1,0': 3,
    '1,1': 4, '0,1': 5, '-1,1': 6, '-1,0': 7,
  };
  return table[`${dx},${dy}`] ?? 4;
}
