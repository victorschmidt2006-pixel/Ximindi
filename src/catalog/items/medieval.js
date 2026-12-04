// Tema MEDIEVAL. Arte provisória: tools/sprites/catalogo/medieval.mjs
export default [
  { id: 'medieval-trono', name: 'Trono', place: 'floor', w: 1, h: 1, tall: 110, seat: 24, tags: ['medieval', 'trono'] },
  { id: 'medieval-bau-tesouro', name: 'Baú do tesouro', place: 'floor', w: 1, h: 1, tall: 34, states: 2, tags: ['medieval', 'baú'] },
  { id: 'medieval-armadura', name: 'Armadura', place: 'floor', w: 1, h: 1, tall: 110, tags: ['medieval'] },
  { id: 'medieval-mesa-banquete', name: 'Mesa de banquete', place: 'floor', w: 3, h: 1, tall: 36, top: 28, tags: ['medieval', 'mesa'] },
  { id: 'medieval-banco-pedra', name: 'Banco de pedra', place: 'floor', w: 2, h: 1, tall: 20, seat: 18, tags: ['medieval', 'banco'] },
  { id: 'medieval-braseiro', name: 'Braseiro de pé', place: 'floor', w: 1, h: 1, tall: 60, states: 2, light: { color: 0xfb6b1d, radius: 180, y: -50 }, tags: ['medieval', 'fogo'] },
  { id: 'medieval-estante-pergaminhos', name: 'Estante de pergaminhos', place: 'floor', w: 1, h: 1, tall: 110, tags: ['medieval'] },
  { id: 'medieval-suporte-armas', name: 'Suporte de espadas', place: 'floor', w: 1, h: 1, tall: 80, tags: ['medieval'] },
  { id: 'medieval-cama-real', name: 'Cama real', place: 'floor', w: 2, h: 2, tall: 140, bed: 28, tags: ['medieval', 'cama'] },
  { id: 'medieval-estandarte-vermelho', name: 'Estandarte vermelho', place: 'wall', w: 1, tall: 120, y: 40, tags: ['medieval', 'estandarte'] },
  { id: 'medieval-estandarte-azul', name: 'Estandarte azul', place: 'wall', w: 1, tall: 120, y: 40, tags: ['medieval', 'estandarte'] },
  { id: 'medieval-escudo', name: 'Escudo com espadas', place: 'wall', w: 1, tall: 60, y: 90, tags: ['medieval'] },
  { id: 'medieval-tocha', name: 'Tocha medieval', place: 'wall', w: 1, tall: 56, y: 100, states: 2, light: { color: 0xfb6b1d, radius: 180, y: -36 }, tags: ['medieval', 'luz'] },
];
