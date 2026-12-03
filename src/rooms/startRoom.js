// Quarto inicial. heightmap: uma string por linha (gy), um caractere por coluna (gx).
//   '0'..'9' = piso nessa altura   'x' = sem piso
// Paredes aparecem automaticamente nas bordas de trás (gy = 0 e gx = 0).
export default {
  id: 'start',
  name: 'Quarto do Ximindi',
  theme: 'modern',
  heightmap: [
    '0000000000',
    '0000000000',
    '0000000000',
    '0000000000',
    '0000000000',
    '0000000000',
    '0000000000',
    '0000000000',
  ],
  door: { gx: 0, gy: 3 },
  spawn: { gx: 4, gy: 4 },
  // Decoração de parede do tema (janela na parede da direita, quadro na da esquerda)
  decor: {
    window: { gx: 1 },
    poster: { gy: 6 },
    shelves: [
      { id: 'shelf-left', gx: 0, gy: 0 },
      { id: 'shelf-right', gx: 5, gy: 0 },
    ],
    sockets: [
      { side: 'right', gx: 7, gy: 0 },
      { side: 'left', gx: 0, gy: 4 },
    ],
  },
  furniture: [
    { id: 'modern_rug', gx: 2, gy: 5 },
    { id: 'modern_tv', gx: 0, gy: 0 },
    { id: 'modern_sofa', gx: 0, gy: 5 },
    { id: 'modern_floor_lamp', gx: 0, gy: 7 },
    { id: 'modern_coffee_table', gx: 2, gy: 5 },
    { id: 'modern_plant', gx: 3, gy: 0 },
    { id: 'modern_gaming_desk', gx: 5, gy: 0 },
    { id: 'modern_gaming_chair', gx: 5, gy: 1 },
    { id: 'modern_bookshelf', gx: 8, gy: 0 },
    { id: 'modern_plant', gx: 9, gy: 0 },
  ],
};
