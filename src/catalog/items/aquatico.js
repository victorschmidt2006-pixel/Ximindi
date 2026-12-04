// Tema AQUÁTICO. Arte provisória: tools/sprites/catalogo/aquatico.mjs
export default [
  { id: 'aquatico-aquario-grande', name: 'Aquário grande', place: 'floor', w: 2, h: 1, tall: 80, tags: ['aquático', 'aquário'] },
  { id: 'aquatico-cadeira-concha', name: 'Cadeira-concha', place: 'floor', w: 1, h: 1, tall: 56, seat: 18, tags: ['aquático', 'cadeira'] },
  { id: 'aquatico-sofa-concha', name: 'Sofá-concha', place: 'floor', w: 2, h: 1, tall: 60, seat: 18, tags: ['aquático', 'sofá'] },
  { id: 'aquatico-alga', name: 'Alga alta', place: 'floor', w: 1, h: 1, tall: 100, tags: ['aquático', 'planta'] },
  { id: 'aquatico-coral', name: 'Coral', place: 'floor', w: 1, h: 1, tall: 56, tags: ['aquático'] },
  { id: 'aquatico-bau-pirata', name: 'Baú afundado', place: 'floor', w: 1, h: 1, tall: 36, tags: ['aquático', 'baú'] },
  { id: 'aquatico-ancora', name: 'Âncora', place: 'floor', w: 1, h: 1, tall: 80, tags: ['aquático'] },
  { id: 'aquatico-bolhas', name: 'Coluna de bolhas', place: 'floor', w: 1, h: 1, tall: 120, states: 2, light: { color: 0x30e1b9, radius: 120, y: -60 }, tags: ['aquático'] },
  { id: 'aquatico-estrela-mar', name: 'Estrela-do-mar', place: 'flat', w: 1, h: 1, tall: 4, tags: ['aquático'] },
  { id: 'aquatico-mesa-agua-viva', name: 'Mesa água-viva', place: 'floor', w: 1, h: 1, tall: 40, top: 30, states: 2, light: { color: 0xeaaded, radius: 110, y: -30 }, tags: ['aquático', 'mesa'] },
  { id: 'aquatico-tapete-areia', name: 'Tapete de areia', place: 'flat', w: 2, h: 2, tall: 0, tags: ['aquático', 'tapete'] },
  { id: 'aquatico-janela-submarino', name: 'Janela de submarino', place: 'wall', w: 1, tall: 70, y: 70, tags: ['aquático', 'janela'] },
  { id: 'aquatico-rede-pesca', name: 'Rede de pesca', place: 'wall', w: 2, tall: 80, y: 60, tags: ['aquático'] },
];
