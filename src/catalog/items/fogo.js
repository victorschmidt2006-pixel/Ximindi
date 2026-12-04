// Tema FOGO. Arte provisória: tools/sprites/catalogo/fogo.mjs
export default [
  { id: 'fogo-poca-lava', name: 'Poça de lava', place: 'flat', w: 2, h: 2, tall: 4, states: 2, light: { color: 0xfb6b1d, radius: 180, y: 0 }, tags: ['fogo', 'lava'] },
  { id: 'fogo-braseiro', name: 'Braseiro', place: 'floor', w: 1, h: 1, tall: 50, states: 2, light: { color: 0xfb6b1d, radius: 170, y: -30 }, tags: ['fogo'] },
  { id: 'fogo-chao-rachado', name: 'Chão rachado brilhando', place: 'flat', w: 1, h: 1, tall: 0, states: 2, light: { color: 0xf79617, radius: 90, y: 0 }, tags: ['fogo'] },
  { id: 'fogo-rocha-vulcanica', name: 'Rocha vulcânica', place: 'floor', w: 1, h: 1, tall: 50, tags: ['fogo', 'pedra'] },
  { id: 'fogo-trono-obsidiana', name: 'Trono de obsidiana', place: 'floor', w: 1, h: 1, tall: 110, seat: 24, tags: ['fogo', 'trono'] },
  { id: 'fogo-fogueira', name: 'Fogueira', place: 'floor', w: 1, h: 1, tall: 50, states: 2, light: { color: 0xfb6b1d, radius: 200, y: -20 }, tags: ['fogo'] },
  { id: 'fogo-cristal-magma', name: 'Cristal de magma', place: 'floor', w: 1, h: 1, tall: 70, states: 2, light: { color: 0xe83b3b, radius: 120, y: -40 }, tags: ['fogo'] },
  { id: 'fogo-mesa-basalto', name: 'Mesa de basalto', place: 'floor', w: 2, h: 1, tall: 30, top: 28, tags: ['fogo', 'mesa'] },
  { id: 'fogo-sofa-brasa', name: 'Sofá brasa', place: 'floor', w: 2, h: 1, tall: 56, seat: 22, tags: ['fogo', 'sofá'] },
  { id: 'fogo-vulcaozinho', name: 'Vulcãozinho', place: 'floor', w: 2, h: 2, tall: 80, states: 2, light: { color: 0xfb6b1d, radius: 160, y: -60 }, tags: ['fogo'] },
  { id: 'fogo-tocha-chamas', name: 'Tocha de chamas', place: 'wall', w: 1, tall: 60, y: 96, states: 2, light: { color: 0xfb6b1d, radius: 170, y: -40 }, tags: ['fogo', 'luz'] },
];
