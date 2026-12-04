// Categoria SALA (exemplo do contrato; ver PLANO_EDITOR.md, "Contrato do catálogo de móveis").
// Arte provisória em tools/sprites/catalogo/sala.mjs -> public/assets/moveis/catalogo/sala/<id>.png
export default [
  { id: 'sala-sofa-vermelho', name: 'Sofá Ximindi vermelho', place: 'floor', w: 2, h: 1, tall: 56, seat: 22, tags: ['sofá', 'vermelho'] },
  { id: 'sala-poltrona-verde', name: 'Poltrona verde', place: 'floor', w: 1, h: 1, tall: 56, seat: 22, tags: ['poltrona'] },
  { id: 'sala-mesa-centro', name: 'Mesa de centro', place: 'floor', w: 2, h: 1, tall: 24, top: 18, tags: ['mesa'] },
  { id: 'sala-tapete-listrado', name: 'Tapete listrado', place: 'flat', w: 2, h: 2, tall: 0, tags: ['tapete'] },
  { id: 'sala-estante-livros', name: 'Estante de livros', place: 'floor', w: 1, h: 1, tall: 120, tags: ['estante', 'livros'] },
  { id: 'sala-abajur-chao', name: 'Abajur de chão', place: 'floor', w: 1, h: 1, tall: 110, states: 2, light: { color: 0xfbb954, radius: 220, y: -96 }, tags: ['luz'] },
  { id: 'sala-quadro-gato', name: 'Quadro do gatinho', place: 'wall', w: 1, tall: 72, y: 96, tags: ['quadro'] },
  { id: 'sala-cortina-vinho', name: 'Cortina vinho', place: 'wall', w: 1, tall: 150, y: 24, tags: ['cortina'] },
];
