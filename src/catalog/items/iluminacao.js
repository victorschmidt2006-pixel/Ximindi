// Categoria ILUMINAÇÃO (todos ligam/desligam). Arte provisória: tools/sprites/catalogo/iluminacao.mjs
export default [
  { id: 'iluminacao-abajur-mesa', name: 'Abajur de mesa', place: 'floor', w: 1, h: 1, tall: 40, states: 2, light: { color: 0xfbb954, radius: 140, y: -30 }, tags: ['luz'] },
  { id: 'iluminacao-luminaria-arco', name: 'Luminária de arco', place: 'floor', w: 1, h: 1, tall: 130, states: 2, light: { color: 0xfbb954, radius: 200, y: -110 }, tags: ['luz'] },
  { id: 'iluminacao-luminaria-tripe', name: 'Luminária tripé', place: 'floor', w: 1, h: 1, tall: 112, states: 2, light: { color: 0xfbff86, radius: 200, y: -96 }, tags: ['luz'] },
  { id: 'iluminacao-lampada-lava', name: 'Luminária de lava', place: 'floor', w: 1, h: 1, tall: 44, states: 2, light: { color: 0xf04f78, radius: 110, y: -30 }, tags: ['luz', 'retrô'] },
  { id: 'iluminacao-poste', name: 'Poste de rua', place: 'floor', w: 1, h: 1, tall: 160, states: 2, light: { color: 0xfbff86, radius: 260, y: -140 }, tags: ['luz', 'rua'] },
  { id: 'iluminacao-lampiao', name: 'Lampião', place: 'floor', w: 1, h: 1, tall: 40, states: 2, light: { color: 0xf79617, radius: 150, y: -24 }, tags: ['luz', 'rústico'] },
  { id: 'iluminacao-vela', name: 'Vela', place: 'floor', w: 1, h: 1, tall: 30, states: 2, light: { color: 0xf9c22b, radius: 80, y: -24 }, tags: ['luz'] },
  { id: 'iluminacao-candelabro', name: 'Candelabro', place: 'floor', w: 1, h: 1, tall: 60, states: 2, light: { color: 0xf9c22b, radius: 130, y: -50 }, tags: ['luz', 'medieval'] },
  { id: 'iluminacao-luz-neon-azul', name: 'Tubo de neon azul', place: 'floor', w: 1, h: 1, tall: 100, states: 2, light: { color: 0x4d9be6, radius: 160, y: -60 }, tags: ['luz', 'neon'] },
  { id: 'iluminacao-cubo-led', name: 'Cubo de LED', place: 'floor', w: 1, h: 1, tall: 34, states: 2, light: { color: 0x30e1b9, radius: 110, y: -16 }, tags: ['luz', 'moderno'] },
  { id: 'iluminacao-arandela', name: 'Arandela', place: 'wall', w: 1, tall: 40, y: 110, states: 2, light: { color: 0xfbb954, radius: 150, y: -20 }, tags: ['luz'] },
  { id: 'iluminacao-tocha-parede', name: 'Tocha de parede', place: 'wall', w: 1, tall: 50, y: 100, states: 2, light: { color: 0xfb6b1d, radius: 170, y: -30 }, tags: ['luz', 'medieval'] },
  { id: 'iluminacao-fita-led', name: 'Fita de LED', place: 'wall', w: 2, tall: 10, y: 150, states: 2, light: { color: 0xa884f3, radius: 140, y: 0 }, tags: ['luz', 'gamer'] },
  { id: 'iluminacao-neon-gato', name: 'Neon de gatinho', place: 'wall', w: 1, tall: 56, y: 100, states: 2, light: { color: 0xe83b3b, radius: 150, y: -28 }, tags: ['luz', 'neon', 'gato'] },
  { id: 'iluminacao-neon-coracao', name: 'Neon de coração', place: 'wall', w: 1, tall: 50, y: 100, states: 2, light: { color: 0xf04f78, radius: 150, y: -25 }, tags: ['luz', 'neon'] },
];
