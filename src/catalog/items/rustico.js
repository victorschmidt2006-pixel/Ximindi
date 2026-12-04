// Tema RÚSTICO. Arte provisória: tools/sprites/catalogo/rustico.mjs
export default [
  { id: 'rustico-balcao-madeira', name: 'Balcão de madeira', place: 'floor', w: 2, h: 1, tall: 42, top: 38, tags: ['rústico', 'balcão'] },
  { id: 'rustico-pia-pedra', name: 'Pia de pedra', place: 'floor', w: 1, h: 1, tall: 44, tags: ['rústico', 'pia'] },
  { id: 'rustico-fogao-lenha', name: 'Fogão a lenha', place: 'floor', w: 2, h: 1, tall: 90, top: 36, states: 2, light: { color: 0xfb6b1d, radius: 160, y: -20 }, tags: ['rústico', 'fogo'] },
  { id: 'rustico-mesa-tronco', name: 'Mesa de tronco', place: 'floor', w: 2, h: 1, tall: 28, top: 26, tags: ['rústico', 'mesa'] },
  { id: 'rustico-banco-tronco', name: 'Banco de tronco', place: 'floor', w: 2, h: 1, tall: 18, seat: 16, tags: ['rústico', 'banco'] },
  { id: 'rustico-cadeira-palha', name: 'Cadeira de palha', place: 'floor', w: 1, h: 1, tall: 54, seat: 20, tags: ['rústico', 'cadeira'] },
  { id: 'rustico-cadeira-balanco', name: 'Cadeira de balanço', place: 'floor', w: 1, h: 1, tall: 60, seat: 20, tags: ['rústico', 'cadeira'] },
  { id: 'rustico-barril', name: 'Barril', place: 'floor', w: 1, h: 1, tall: 40, top: 36, tags: ['rústico'] },
  { id: 'rustico-lenha', name: 'Pilha de lenha', place: 'floor', w: 1, h: 1, tall: 30, tags: ['rústico'] },
  { id: 'rustico-cesto-palha', name: 'Cesto de palha', place: 'floor', w: 1, h: 1, tall: 24, tags: ['rústico'] },
  { id: 'rustico-armario-louca', name: 'Cristaleira rústica', place: 'floor', w: 1, h: 1, tall: 120, tags: ['rústico', 'armário'] },
  { id: 'rustico-tapete-trancado', name: 'Tapete trançado', place: 'flat', w: 2, h: 2, tall: 0, tags: ['rústico', 'tapete'] },
  { id: 'rustico-ferradura', name: 'Ferradura na parede', place: 'wall', w: 1, tall: 30, y: 110, tags: ['rústico'] },
  { id: 'rustico-panelas-penduradas', name: 'Panelas penduradas', place: 'wall', w: 1, tall: 50, y: 100, tags: ['rústico', 'cozinha'] },
];
