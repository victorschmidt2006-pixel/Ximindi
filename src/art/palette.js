// Paleta Resurrect 64 (by Kerrie Lake) — https://lospec.com/palette-list/resurrect-64
// TODA a arte do Ximindi usa só estas 64 cores. Este arquivo funciona no
// navegador (Phaser) e no Node (scripts de tools/sprites).

/** As 64 cores, na ordem oficial do Lospec. */
export const PALETTE = [
  '#2e222f', '#3e3546', '#625565', '#966c6c', '#ab947a', '#694f62', '#7f708a', '#9babb2',
  '#c7dcd0', '#ffffff', '#6e2727', '#b33831', '#ea4f36', '#f57d4a', '#ae2334', '#e83b3b',
  '#fb6b1d', '#f79617', '#f9c22b', '#7a3045', '#9e4539', '#cd683d', '#e6904e', '#fbb954',
  '#4c3e24', '#676633', '#a2a947', '#d5e04b', '#fbff86', '#165a4c', '#239063', '#1ebc73',
  '#91db69', '#cddf6c', '#313638', '#374e4a', '#547e64', '#92a984', '#b2ba90', '#0b5e65',
  '#0b8a8f', '#0eaf9b', '#30e1b9', '#8ff8e2', '#323353', '#484a77', '#4d65b4', '#4d9be6',
  '#8fd3ff', '#45293f', '#6b3e75', '#905ea9', '#a884f3', '#eaaded', '#753c54', '#a24b6f',
  '#cf657f', '#ed8099', '#831c5d', '#c32454', '#f04f78', '#f68181', '#fca790', '#fdcbb0',
];

/**
 * Nomes de uso no jogo -> cor. Use sempre estes nomes no código em vez de
 * escrever hex soltos; assim o STYLE.md e o código falam a mesma língua.
 */
const NAMED = {
  // Neutros
  ink: '#2e222f',        // contorno padrão (quase preto arroxeado)
  night: '#3e3546',      // pelo do gato, sombras profundas
  smoke: '#625565',      // realce do pelo preto, pedra escura
  mauve: '#694f62',
  dusk: '#7f708a',
  fog: '#9babb2',
  mist: '#c7dcd0',       // branco "sujo", brilhos suaves
  white: '#ffffff',      // só para brilho máximo (olhos, LEDs)
  // Vermelhos (marca Ximindi)
  bloodDark: '#6e2727',
  rust: '#b33831',
  redDark: '#ae2334',
  red: '#e83b3b',        // vermelho da marca (fone, logo)
  coral: '#f68181',
  pinkRed: '#f04f78',
  crimson: '#c32454',
  // Quentes
  orange: '#fb6b1d',
  amber: '#f79617',
  gold: '#f9c22b',
  sand: '#fbb954',
  peach: '#fca790',
  skinLight: '#fdcbb0',
  skinMid: '#e6904e',
  skinTan: '#cd683d',
  brown: '#9e4539',
  brownDark: '#7a3045',
  wood: '#966c6c',
  beige: '#ab947a',
  olive: '#676633',
  oliveDark: '#4c3e24',
  oliveLight: '#a2a947',
  // Verdes
  green: '#1ebc73',
  greenDark: '#239063',
  leaf: '#91db69',
  // Frios
  slate: '#313638',
  teal: '#0b8a8f',
  tealDark: '#0b5e65',
  cyan: '#30e1b9',
  ice: '#8ff8e2',
  navy: '#323353',       // fundo da tela de carregamento
  indigo: '#484a77',
  blue: '#4d65b4',
  sky: '#4d9be6',
  skyLight: '#8fd3ff',
  // Roxos
  plum: '#45293f',
  purple: '#6b3e75',
  violet: '#905ea9',
  lilac: '#a884f3',
  pink: '#eaaded',
};

/** Nome -> número 0xRRGGBB (formato que o Phaser usa em tint/fill). */
export const P = Object.fromEntries(
  Object.entries(NAMED).map(([k, v]) => [k, parseInt(v.slice(1), 16)]),
);

/** Nome -> string '#rrggbb' (para CSS e textos do Phaser). */
export const HEX = { ...NAMED };

/** '#rrggbb' -> [r, g, b] */
export function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const PALETTE_SET = new Set(PALETTE.map((h) => h.toLowerCase()));

/** true se a cor pertence à Resurrect 64. */
export function inPalette(hex) {
  return PALETTE_SET.has(hex.toLowerCase());
}

for (const [name, hex] of Object.entries(NAMED)) {
  if (!inPalette(hex)) throw new Error(`Cor ${name}=${hex} fora da Resurrect 64`);
}
