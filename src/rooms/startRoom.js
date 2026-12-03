// Quarto inicial. heightmap: uma string por linha (gy), um caractere por coluna (gx).
//   '0'..'9' = piso nessa altura   'x' = sem piso
// Paredes aparecem automaticamente nas bordas de trás (gy = 0 e gx = 0).
export default {
  id: 'start',
  name: 'Quarto do Ximindi',
  theme: 'modern',
  heightmap: ['0000000', '0000000', '0000000', '0000000', '0000000', '0000000'],
  door: null,
  spawn: { gx: 3, gy: 4 },
  // Decoração de parede do tema moderno (posições em tiles)
  decor: {
    window: { gx: 1 },
    clock: { gx: 3 },
    wall: [
      { id: 'shelf-tv', gx: 3 },
      { id: 'shelf-desk', gx: 5 },
      { id: 'cork-board', gy: 2 },
      { id: 'frames', gy: 4 },
      { id: 'socket-right', gx: 6 },
      { id: 'socket-left', gy: 1 },
      { id: 'socket-left', gy: 5 },
    ],
  },
  furniture: [
    { id: 'modern_rug', gx: 3, gy: 2 },
    { id: 'modern_slippers', gx: 1, gy: 4 },
    { id: 'modern_tall_plant', gx: 0, gy: 0 },
    { id: 'modern_nightstand', gx: 0, gy: 1 },
    { id: 'modern_bed', gx: 0, gy: 2 },
    { id: 'modern_tv_rack', gx: 3, gy: 0 },
    { id: 'modern_gaming_desk', gx: 5, gy: 0 },
    { id: 'modern_gaming_chair', gx: 5, gy: 1 },
    { id: 'modern_cushion_sage', gx: 4, gy: 2 },
    { id: 'modern_cushion_rose', gx: 4, gy: 3 },
  ],
};
