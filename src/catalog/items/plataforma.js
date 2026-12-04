// Tema PLATAFORMA (jogo de pular). Arte provisória: tools/sprites/catalogo/plataforma.mjs
export default [
  { id: 'plataforma-bloco-tijolo', name: 'Bloco de tijolo', place: 'floor', w: 1, h: 1, tall: 64, top: 64, tags: ['plataforma', 'bloco'] },
  { id: 'plataforma-bloco-surpresa', name: 'Bloco surpresa', place: 'floor', w: 1, h: 1, tall: 64, top: 64, states: 2, tags: ['plataforma', 'bloco'] },
  { id: 'plataforma-bloco-grama', name: 'Bloco de grama', place: 'floor', w: 1, h: 1, tall: 64, top: 64, tags: ['plataforma', 'bloco'] },
  { id: 'plataforma-bloco-pedra', name: 'Bloco de pedra', place: 'floor', w: 1, h: 1, tall: 64, top: 64, tags: ['plataforma', 'bloco'] },
  { id: 'plataforma-moeda', name: 'Moeda gigante', place: 'floor', w: 1, h: 1, tall: 50, tags: ['plataforma', 'moeda'] },
  { id: 'plataforma-cano', name: 'Cano azul-piscina', place: 'floor', w: 1, h: 1, tall: 70, top: 66, tags: ['plataforma', 'cano'] },
  { id: 'plataforma-bandeira', name: 'Bandeira de chegada', place: 'floor', w: 1, h: 1, tall: 160, tags: ['plataforma', 'bandeira'] },
  { id: 'plataforma-mola', name: 'Mola', place: 'floor', w: 1, h: 1, tall: 30, tags: ['plataforma'] },
  { id: 'plataforma-estrela', name: 'Estrela brilhante', place: 'floor', w: 1, h: 1, tall: 50, states: 2, light: { color: 0xf9c22b, radius: 100, y: -30 }, tags: ['plataforma'] },
  { id: 'plataforma-cogumelo', name: 'Cogumelo roxo gigante', place: 'floor', w: 1, h: 1, tall: 60, top: 50, tags: ['plataforma'] },
  { id: 'plataforma-espinhos', name: 'Espinhos', place: 'flat', w: 1, h: 1, tall: 14, tags: ['plataforma', 'perigo'] },
  { id: 'plataforma-nuvem', name: 'Nuvem fofa', place: 'floor', w: 2, h: 1, tall: 60, top: 40, tags: ['plataforma'] },
];
