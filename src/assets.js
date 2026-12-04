import { RETRO_ASSETS } from './ui/retro.js';
// Lista central dos sprites comuns (independentes de tema).
// Caminhos relativos a public/assets/. Para trocar a arte, substitua o PNG
// mantendo o nome e o tamanho de quadro (ver GUIA_ARTE.md).

const sheet = (key, url, frameWidth, frameHeight) => ({ type: 'spritesheet', key, url, frameConfig: { frameWidth, frameHeight } });
const image = (key, url) => ({ type: 'image', key, url });

/** Carregados no Boot (antes da tela de carregamento aparecer). */
export const BOOT_ASSETS = [
  sheet('mascot', 'ui/mascote/mascot.png', 128, 132),
  image('mascot-glow', 'ui/mascote/mascot-glow.png'),
  image('logo', 'ui/logo/logo.png'),
  image('load_bg', 'ui/carregamento/fundo.png'),
  image('load_glow', 'ui/carregamento/brilho.png'),
  sheet('load_star', 'ui/carregamento/estrela.png', 1, 1),
  image('load_bar_frame', 'ui/carregamento/barra-moldura.png'),
  image('load_bar_fill', 'ui/carregamento/barra-cheia.png'),
  image('fx_spark', 'efeitos/faisca.png'),
  // fonte pixel já na tela de carregamento
  ...RETRO_ASSETS.filter((a) => a.type === 'bitmapFont'),
];

/** Carregados na tela de carregamento. */
export const BASE_ASSETS = [
  image('floor_default', 'cenario/padrao/floor.png'),
  image('tile_hover', 'cenario/padrao/tile-hover.png'),
  image('fx_shadow', 'efeitos/sombra.png'),
  sheet('fx_steam', 'efeitos/vapor.png', 4, 4),
  image('ui_panel', 'ui/painel.png'),
  image('ui_panel_hover', 'ui/painel-hover.png'),
  image('ui_icon_day', 'ui/icone-dia.png'),
  image('ui_icon_night', 'ui/icone-noite.png'),
  // chat: balões esticáveis (nine-slice 24x24, bordas 6) e pontas 12x8
  image('chat_bubble', 'ui/chat/balao.png'),
  image('chat_bubble_owner', 'ui/chat/balao-dono.png'),
  image('chat_bubble_shout', 'ui/chat/balao-grito.png'),
  image('chat_tail', 'ui/chat/ponta.png'),
  image('chat_tail_owner', 'ui/chat/ponta-dono.png'),
  image('chat_tail_shout', 'ui/chat/ponta-grito.png'),
  sheet('emotes', 'ui/emotes/emotes.png', 16, 16),
  ...RETRO_ASSETS.filter((a) => a.type !== 'bitmapFont'),
];

/** Painel de interface esticável (nine-slice 24x24 com bordas de 6 px). */
export function addPanel(scene, x, y, w, h, hover = false) {
  return scene.add.nineslice(x, y, hover ? 'ui_panel_hover' : 'ui_panel', undefined, w, h, 6, 6, 6, 6);
}
