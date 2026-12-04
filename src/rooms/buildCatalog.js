// Catálogo do CONSTRUTOR de quartos: pisos e papéis de parede.
// `art` só é usado pelo gerador de arte provisória (tools/sprites/builder.mjs);
// o jogo usa id, nome, PNG e a cor da lateral (side). Para trocar a arte,
// substitua o PNG em public/assets/cenario/pisos/ ou cenario/paredes/ (ver GUIA_ARTE.md).
import { P } from '../art/palette.js';

// side = cor das faces laterais do piso elevado (tinge cenario/pisos/lado.png)
export const FLOORS = [
  { id: 'madeira-clara', name: 'Madeira clara', side: P.wood, art: { pattern: 'planks', colors: ['sand', 'beige', 'wood'] } },
  { id: 'madeira-escura', name: 'Madeira escura', side: P.brownDark, art: { pattern: 'planks', colors: ['brown', 'wood', 'brownDark'] } },
  { id: 'tacos', name: 'Tacos', side: P.brown, art: { pattern: 'parquet', colors: ['wood', 'beige', 'brown'] } },
  { id: 'azulejo-branco', name: 'Azulejo branco', side: P.fog, art: { pattern: 'plainTiles', colors: ['mist', 'fog'] } },
  { id: 'azulejo-xadrez', name: 'Azulejo xadrez', side: P.smoke, art: { pattern: 'tiles', colors: ['white', 'night', 'fog'] } },
  { id: 'azulejo-azul', name: 'Azulejo azul', side: P.indigo, art: { pattern: 'tiles', colors: ['sky', 'skyLight', 'blue'] } },
  { id: 'carpete-vermelho', name: 'Carpete vermelho', side: P.redDark, art: { pattern: 'carpet', colors: ['red', 'coral'] } },
  { id: 'carpete-roxo', name: 'Carpete roxo', side: P.purple, art: { pattern: 'carpet', colors: ['violet', 'lilac'] } },
  { id: 'carpete-azul', name: 'Carpete azul', side: P.navy, art: { pattern: 'carpet', colors: ['indigo', 'blue'] } },
  { id: 'carpete-rosa', name: 'Carpete rosa', side: P.crimson, art: { pattern: 'carpet', colors: ['pink', 'peach'] } },
  { id: 'grama', name: 'Grama', side: P.brown, art: { pattern: 'grass', colors: ['green', 'leaf', 'greenDark'] } },
  { id: 'areia', name: 'Areia', side: P.beige, art: { pattern: 'sand', colors: ['sand', 'peach', 'amber'] } },
  { id: 'pedra', name: 'Pedra', side: P.slate, art: { pattern: 'stone', colors: ['fog', 'dusk', 'smoke'] } },
  { id: 'marmore', name: 'Mármore', side: P.fog, art: { pattern: 'marble', colors: ['white', 'mist', 'fog'] } },
  { id: 'metal', name: 'Chapa de metal', side: P.slate, art: { pattern: 'metal', colors: ['fog', 'dusk', 'mist'] } },
  { id: 'xadrez-retro', name: 'Xadrez retrô', side: P.ink, art: { pattern: 'checker', colors: ['red', 'ink'] } },
  { id: 'gelo', name: 'Gelo', side: P.sky, special: 'gelo', art: { pattern: 'ice', colors: ['ice', 'skyLight', 'white'] } },
  { id: 'agua', name: 'Água', side: P.blue, special: 'agua', frames: 4, fps: 4, art: { pattern: 'water', colors: ['blue', 'sky', 'skyLight'] } },
  { id: 'lava', name: 'Lava', side: P.bloodDark, special: 'lava', frames: 4, fps: 4, art: { pattern: 'lava', colors: ['bloodDark', 'rust', 'orange', 'gold'] } },
];

export const WALLPAPERS = [
  { id: 'lisa-creme', name: 'Lisa creme', art: { pattern: 'plain', colors: ['beige'] } },
  { id: 'lisa-branca', name: 'Lisa branca', art: { pattern: 'plain', colors: ['mist'] } },
  { id: 'lisa-vermelha', name: 'Lisa vermelha Ximindi', art: { pattern: 'plain', colors: ['red'] } },
  { id: 'lisa-roxa', name: 'Lisa roxa', art: { pattern: 'plain', colors: ['purple'] } },
  { id: 'lisa-azul', name: 'Lisa azul', art: { pattern: 'plain', colors: ['blue'] } },
  { id: 'lisa-verde', name: 'Lisa verde', art: { pattern: 'plain', colors: ['greenDark'] } },
  { id: 'lisa-escura', name: 'Lisa grafite', art: { pattern: 'plain', colors: ['smoke'] } },
  { id: 'lisa-rosa', name: 'Lisa rosa', art: { pattern: 'plain', colors: ['pink'] } },
  { id: 'listras-vinho', name: 'Listras vinho', art: { pattern: 'stripes', colors: ['redDark', 'crimson'] } },
  { id: 'listras-menta', name: 'Listras menta', art: { pattern: 'stripes', colors: ['ice', 'mist'] } },
  { id: 'listras-finas', name: 'Listras finas', art: { pattern: 'wideStripes', colors: ['beige', 'wood'] } },
  { id: 'listras-noite', name: 'Listras da noite', art: { pattern: 'wideStripes', colors: ['navy', 'indigo'] } },
  { id: 'bolinhas-rosa', name: 'Bolinhas rosa', art: { pattern: 'dots', colors: ['peach', 'white'] } },
  { id: 'bolinhas-azul', name: 'Bolinhas azuis', art: { pattern: 'dots', colors: ['skyLight', 'white'] } },
  { id: 'xadrez-cinza', name: 'Xadrez cinza', art: { pattern: 'checks', colors: ['fog', 'mist'] } },
  { id: 'xadrez-gamer', name: 'Xadrez gamer', art: { pattern: 'checks', colors: ['ink', 'redDark'] } },
  { id: 'tijolo-vermelho', name: 'Tijolo vermelho', art: { pattern: 'bricks', colors: ['rust', 'brown', 'beige'] } },
  { id: 'tijolo-branco', name: 'Tijolo branco', art: { pattern: 'bricks', colors: ['mist', 'fog', 'dusk'] } },
  { id: 'lambri-madeira', name: 'Lambri de madeira', art: { pattern: 'panels', colors: ['beige', 'wood', 'brown'] } },
  { id: 'meia-parede', name: 'Meia parede verde', art: { pattern: 'wainscot', colors: ['oliveLight', 'olive', 'oliveDark'] } },
  { id: 'galaxia', name: 'Galáxia', art: { pattern: 'stars', colors: ['navy', 'lilac', 'white'] } },
  { id: 'ondas-mar', name: 'Ondas do mar', art: { pattern: 'waves', colors: ['teal', 'cyan'] } },
  { id: 'losangos', name: 'Losangos', art: { pattern: 'diamonds', colors: ['plum', 'violet'] } },
  { id: 'losangos-ouro', name: 'Losangos dourados', art: { pattern: 'diamonds', colors: ['brownDark', 'gold'] } },
];

export const FLOOR_BY_ID = Object.fromEntries(FLOORS.map((f) => [f.id, f]));
export const WALLPAPER_BY_ID = Object.fromEntries(WALLPAPERS.map((w) => [w.id, w]));

/** Cores da base (borda do chão, estilo maquete). */
export const BASE_COLORS = [
  { id: 'terra', name: 'Terra', color: P.brown },
  { id: 'pedra', name: 'Pedra', color: P.smoke },
  { id: 'neve', name: 'Neve', color: P.mist },
  { id: 'vermelha', name: 'Vermelha', color: P.redDark },
  { id: 'noite', name: 'Noite', color: P.navy },
];

export const STAIR_DIRS = ['NE', 'NW', 'SE', 'SW'];
/** Estilos da escada de 1 nível (quadro = estilo * 4 + direção em escada.png). */
export const STAIR_STYLES = [
  { id: 'madeira', name: 'madeira' }, { id: 'pedra', name: 'pedra' }, { id: 'metal', name: 'metal' }, { id: 'vidro', name: 'vidro' },
];
/** Vizinho na direção de subida da escada. */
export const DIR_DELTA = { NE: [0, -1], NW: [-1, 0], SE: [1, 0], SW: [0, 1] };

/** Assets do construtor para o loader (chaves bld_*). */
export function builderAssets() {
  return [
    ...FLOORS.map((f) => (f.frames
      ? { type: 'spritesheet', key: `bld_piso_${f.id}`, url: `cenario/pisos/${f.id}.png`, frameConfig: { frameWidth: 128, frameHeight: 64 } }
      : { type: 'image', key: `bld_piso_${f.id}`, url: `cenario/pisos/${f.id}.png` })),
    { type: 'spritesheet', key: 'bld_lado', url: 'cenario/pisos/lado.png', frameConfig: { frameWidth: 64, frameHeight: 64 } },
    ...WALLPAPERS.map((w) => ({ type: 'spritesheet', key: `bld_parede_${w.id}`, url: `cenario/paredes/${w.id}.png`, frameConfig: { frameWidth: 64, frameHeight: 64 } })),
    { type: 'spritesheet', key: 'bld_topo', url: 'cenario/paredes/topo.png', frameConfig: { frameWidth: 64, frameHeight: 44 } },
    { type: 'spritesheet', key: 'bld_porta', url: 'cenario/paredes/porta.png', frameConfig: { frameWidth: 64, frameHeight: 160 } },
    { type: 'spritesheet', key: 'bld_escada', url: 'cenario/escadas/escada.png', frameConfig: { frameWidth: 128, frameHeight: 96 } },
    { type: 'image', key: 'bld_grade', url: 'cenario/padrao/grade.png' },
    { type: 'image', key: 'bld_espiral', url: 'cenario/escadas/espiral.png' },
    { type: 'spritesheet', key: 'bld_mao', url: 'cenario/escadas/mao.png', frameConfig: { frameWidth: 128, frameHeight: 96 } },
    { type: 'spritesheet', key: 'bld_rampa', url: 'cenario/escadas/rampa.png', frameConfig: { frameWidth: 128, frameHeight: 96 } },
  ];
}
