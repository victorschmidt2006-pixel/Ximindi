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
  furniture: [
    // { id: 'modern_sofa', gx: 2, gy: 5, rot: 0 },
  ],
};
