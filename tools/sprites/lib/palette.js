// Paleta Resurrect 64 (Lospec, por Kerrie Lake). Toda a arte do Ximindi usa só estas cores.
// SUPOSIÇÃO: a thread da base também cria src/art/palette.js; se os nomes lá forem
// diferentes, estes apelidos continuam válidos porque os valores hex são os mesmos.
export const R64 = [
  '#2e222f', '#3e3546', '#625565', '#966c6c', '#ab947a', '#694f62', '#7f708a', '#9babb2',
  '#c7dcd0', '#ffffff', '#6e2727', '#b33831', '#ea4f36', '#f57d4a', '#ae2334', '#e83b3b',
  '#fb6b1d', '#f79617', '#f9c22b', '#7a3045', '#9e4539', '#cd683d', '#e6904e', '#fbb954',
  '#4c3e24', '#676633', '#a2a947', '#d5e04b', '#fbff86', '#165a4c', '#239063', '#1ebc73',
  '#91db69', '#cddf6c', '#313638', '#374e4a', '#547e64', '#92a984', '#b2ba90', '#0b5e65',
  '#0b8a8f', '#0eaf9b', '#30e1b9', '#8ff8e2', '#323353', '#484a77', '#4d65b4', '#4d9be6',
  '#8fd3ff', '#45293f', '#6b3e75', '#905ea9', '#a884f3', '#eaaded', '#753c54', '#a24b6f',
  '#cf657f', '#ed8099', '#831c5d', '#c32454', '#f04f78', '#f68181', '#fca790', '#fdcbb0',
];

// Apelidos usados pelos geradores (sempre apontam para cores da paleta acima).
export const C = {
  ink: '#2e222f', // contorno escuro
  night1: '#3e3546',
  grey1: '#625565',
  grey2: '#7f708a',
  grey3: '#9babb2',
  grey4: '#c7dcd0',
  white: '#ffffff',
  charcoal: '#313638',
  slate1: '#323353',
  slate2: '#484a77',
  blue1: '#4d65b4',
  blue2: '#4d9be6',
  sky: '#8fd3ff',
  woodD: '#4c3e24',
  wood0: '#9e4539',
  wood1: '#cd683d',
  wood2: '#e6904e',
  wood3: '#fbb954',
  tan1: '#966c6c',
  tan2: '#ab947a',
  plum: '#694f62',
  redD: '#6e2727',
  red1: '#b33831',
  red2: '#e83b3b',
  red3: '#ea4f36',
  orange: '#fb6b1d',
  amber: '#f79617',
  yellow: '#f9c22b',
  cream: '#fbff86',
  leafD: '#165a4c',
  leaf1: '#239063',
  leaf2: '#1ebc73',
  leaf3: '#91db69',
  tealD: '#0b5e65',
  teal1: '#0b8a8f',
  teal2: '#0eaf9b',
  teal3: '#30e1b9',
  mint: '#8ff8e2',
  purpD: '#45293f',
  purp1: '#6b3e75',
  purp2: '#905ea9',
  purp3: '#a884f3',
  pink1: '#c32454',
  pink2: '#f04f78',
  peach: '#fdcbb0',
  sage1: '#374e4a',
  sage2: '#547e64',
  sage3: '#92a984',
};

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
