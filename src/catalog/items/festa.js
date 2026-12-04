// Categoria FESTA. Arte provisória: tools/sprites/catalogo/festa.mjs
export default [
  { id: 'festa-bolo', name: 'Bolo de aniversário', place: 'floor', w: 1, h: 1, tall: 36, states: 2, light: { color: 0xfbb954, radius: 60, y: -30 }, tags: ['bolo'] },
  { id: 'festa-baloes', name: 'Cacho de balões', place: 'floor', w: 1, h: 1, tall: 120, tags: ['balão'] },
  { id: 'festa-caixa-som', name: 'Caixa de som', place: 'floor', w: 1, h: 1, tall: 70, states: 2, tags: ['som', 'música'] },
  { id: 'festa-mesa-dj', name: 'Mesa de DJ', place: 'floor', w: 2, h: 1, tall: 44, states: 2, light: { color: 0xa884f3, radius: 140, y: -40 }, tags: ['dj', 'música'] },
  { id: 'festa-globo-espelhado', name: 'Globo espelhado', place: 'floor', w: 1, h: 1, tall: 150, states: 2, light: { color: 0xfbff86, radius: 200, y: -130 }, tags: ['luz', 'balada'] },
  { id: 'festa-pista-led', name: 'Piso de LED', place: 'flat', w: 1, h: 1, tall: 2, states: 2, light: { color: 0xf04f78, radius: 80, y: 0 }, tags: ['pista', 'balada'] },
  { id: 'festa-mesa-doces', name: 'Mesa de doces', place: 'floor', w: 2, h: 1, tall: 40, top: 28, tags: ['doces'] },
  { id: 'festa-presente', name: 'Presente', place: 'floor', w: 1, h: 1, tall: 30, tags: ['presente'] },
  { id: 'festa-presente-grande', name: 'Presentão', place: 'floor', w: 1, h: 1, tall: 50, tags: ['presente'] },
  { id: 'festa-pinhata', name: 'Pinhata de estrela', place: 'floor', w: 1, h: 1, tall: 120, tags: ['pinhata'] },
  { id: 'festa-microfone-karaoke', name: 'Karaokê', place: 'floor', w: 1, h: 1, tall: 70, tags: ['música'] },
  { id: 'festa-maquina-fumaca', name: 'Máquina de fumaça', place: 'floor', w: 1, h: 1, tall: 40, states: 2, tags: ['balada'] },
  { id: 'festa-bandeirinhas', name: 'Bandeirinhas', place: 'wall', w: 2, tall: 30, y: 130, tags: ['enfeite'] },
  { id: 'festa-faixa-parabens', name: 'Faixa de parabéns', place: 'wall', w: 2, tall: 36, y: 120, tags: ['enfeite'] },
  { id: 'festa-pisca-pisca', name: 'Pisca-pisca', place: 'wall', w: 1, tall: 24, y: 140, states: 2, light: { color: 0xf9c22b, radius: 90, y: 0 }, tags: ['luz'] },
];
