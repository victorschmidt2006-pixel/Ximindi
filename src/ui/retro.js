// Kit de interface retrô do Ximindi: texto em fonte pixel, janelas, botões que
// afundam, abas, dica (tooltip) e sons 8-bit. Toda a aparência vem dos PNGs
// em public/assets/ui/retro/ e ui/fonte/ (ver GUIA_ARTE.md, "Interface retrô").
import { P } from '../art/palette.js';
import { ICON_FRAME } from './icons.js';

export const FONT = 'texto';
export const FONT_OUTLINE = 'texto-contorno';
/**
 * Tamanho nativo da fonte (VT323 convertida em bitmap, ver tools/fonte/).
 * Sempre em escala inteira: 1 = texto normal, 2 = títulos grandes.
 */
export const FONT_SIZE = 25;

const SOUND_KEY = 'ximindi:som';

// ------------------------------------------------------------------ assets
export const RETRO_ASSETS = [
  { type: 'bitmapFont', key: FONT, url: 'ui/fonte/texto.png', xml: 'ui/fonte/texto.xml' },
  { type: 'bitmapFont', key: FONT_OUTLINE, url: 'ui/fonte/texto-contorno.png', xml: 'ui/fonte/texto-contorno.xml' },
  ...['janela', 'sombra', 'titulo', 'botao', 'botao-hover', 'botao-apertado', 'botao-vermelho', 'botao-vermelho-hover',
    'botao-vermelho-apertado', 'aba', 'aba-ativa', 'balao-acao', 'balao-acao-hover', 'dica', 'slot', 'slot-ativo', 'textura']
    .map((n) => ({ type: 'image', key: `retro_${n}`, url: `ui/retro/${n}.png` })),
  { type: 'spritesheet', key: 'retro_icons', url: 'ui/retro/icones.png', frameConfig: { frameWidth: 16, frameHeight: 16 } },
  ...['abrir', 'fechar', 'clique', 'mensagem', 'erro'].map((n) => ({ type: 'audio', key: `sfx_${n}`, url: `sons/${n}.wav` })),
];

// ------------------------------------------------------------------ texto
/**
 * Texto em fonte pixel. scale 1 = tamanho normal; 2 = títulos (sempre inteiro, sem borrão).
 * color = número da paleta (P.white...). outline = versão com contorno escuro.
 */
export function rText(scene, x, y, text, { scale = 1, color = P.white, outline = false, maxWidth, align = 0 } = {}) {
  const t = scene.add.bitmapText(x, y, outline ? FONT_OUTLINE : FONT, text, FONT_SIZE * Math.max(1, Math.round(scale)), align);
  if (maxWidth) t.setMaxWidth(maxWidth);
  if (color !== P.white) t.setTint(color);
  return t;
}

// ------------------------------------------------------------------ sons
export const sfx = {
  get muted() {
    try { return localStorage.getItem(SOUND_KEY) === 'off'; } catch { return false; }
  },
  set muted(v) {
    try { localStorage.setItem(SOUND_KEY, v ? 'off' : 'on'); } catch { /* sem storage: só nesta sessão */ }
    this._muted = v;
  },
  play(scene, name, volume = 0.5) {
    if (this._muted ?? this.muted) return;
    const key = `sfx_${name}`;
    if (scene.cache.audio.exists(key)) scene.sound.play(key, { volume });
  },
};

// ------------------------------------------------------------------ cliques
/**
 * Marca que a interface tratou este clique (o quarto ignora e não anda).
 * As cenas de interface ficam por cima e recebem o clique antes do quarto.
 */
export function markUiClick(scene) { scene.game.registry.set('uiClickFrame', scene.game.loop.frame); }
export function wasUiClick(scene) { return scene.game.registry.get('uiClickFrame') === scene.game.loop.frame; }

// ------------------------------------------------------------------ peças
const nine = (scene, x, y, key, w, h, b = 8) => scene.add.nineslice(x, y, key, undefined, w, h, b, b, b, b).setOrigin(0);

/**
 * Botão retrô: afunda ao clicar, clareia com o mouse em cima, faz "clique".
 * label pode ser texto, { icon: 'acenar' }, { icon, text } ou { image: 'chave', frame, scale } (+ text).
 */
export function rButton(scene, x, y, w, h, label, onClick, { variant = 'dark', disabled = false, tip } = {}) {
  const base = variant === 'red' ? 'retro_botao-vermelho' : 'retro_botao';
  const c = scene.add.container(x, y);
  const bg = nine(scene, 0, 0, base, w, h, 6);
  c.add(bg);
  const content = scene.add.container(0, 0);
  c.add(content);
  const lbl = typeof label === 'string' ? { text: label } : label;
  let cx = w / 2;
  if (lbl.icon || lbl.image) {
    const img = lbl.icon
      ? scene.add.image(0, 0, 'retro_icons', ICON_FRAME[lbl.icon]).setScale(lbl.scale ?? 2)
      : scene.add.image(0, 0, lbl.image, lbl.frame).setScale(lbl.scale ?? 1);
    const iw = img.displayWidth;
    img.setPosition(lbl.text ? 8 + iw / 2 : w / 2, (h - 3) / 2);
    content.add(img);
    c.icon = img;
    cx = lbl.text ? 14 + iw : cx;
  }
  if (lbl.text) {
    const t = rText(scene, cx, Math.round((h - 3) / 2) + 1, lbl.text, { color: disabled ? P.fog : P.white });
    t.setOrigin(lbl.icon || lbl.image ? 0 : 0.5, 0.5);
    content.add(t);
    c.labelText = t;
  }
  if (disabled) { c.setAlpha(0.6); return c; }
  bg.setInteractive({ useHandCursor: true });
  let down = false;
  const look = (state) => {
    bg.setTexture(state === 'down' ? `${base}-apertado` : state === 'hover' ? `${base}-hover` : base);
    content.y = state === 'down' ? 2 : 0;
  };
  bg.on('pointerover', () => { look(down ? 'down' : 'hover'); if (tip) showTip(scene, c.x + w / 2, c.y - 6, tip); })
    .on('pointerout', () => { down = false; look('up'); hideTip(scene); })
    .on('pointerdown', () => { markUiClick(scene); down = true; look('down'); sfx.play(scene, 'clique', 0.35); })
    .on('pointerup', () => { if (!down) return; down = false; look('hover'); onClick?.(); });
  c.bg = bg;
  c.setLabel = (s) => c.labelText?.setText(s);
  return c;
}

/**
 * Janela retrô: sombra dura, moldura com cantos dentados, textura sutil,
 * barra de título vermelha e botão de fechar.
 * Devolve o container; conteúdo vai em win.body (coordenadas internas: x 12, y 40).
 */
export function rWindow(scene, x, y, w, h, { title = '', onClose, closable = true } = {}) {
  const win = scene.add.container(x, y);
  win.add(nine(scene, 5, 5, 'retro_sombra', w, h).setAlpha(0.55));
  win.add(nine(scene, 0, 0, 'retro_janela', w, h));
  win.add(scene.add.tileSprite(6, 6, w - 12, h - 12, 'retro_textura').setOrigin(0).setAlpha(0.35));
  if (title) {
    win.add(nine(scene, 6, 6, 'retro_titulo', w - 12, 26, 6));
    win.add(rText(scene, 16, 19, title, { outline: true }).setOrigin(0, 0.5));
  }
  const body = scene.add.container(12, title ? 40 : 12);
  win.add(body);
  win.body = body;
  win.inner = { w: w - 24, h: h - (title ? 52 : 24) };
  // bloqueia cliques "através" da janela
  const blocker = win.list[1].setInteractive();
  blocker.on('pointerdown', () => markUiClick(scene));
  win.close = () => {
    sfx.play(scene, 'fechar', 0.35);
    hideTip(scene);
    scene.tweens.add({ targets: win, scale: 0.9, alpha: 0, duration: 90, onComplete: () => { win.destroy(); onClose?.(); } });
  };
  if (closable) {
    const b = rButton(scene, w - 34, 6, 26, 24, { icon: 'fechar' }, () => win.close(), { variant: 'red' });
    win.add(b);
  }
  sfx.play(scene, 'abrir', 0.35);
  win.setScale(0.92).setAlpha(0);
  scene.tweens.add({ targets: win, scale: 1, alpha: 1, duration: 110, ease: 'Back.Out' });
  return win;
}

/** Abas pixeladas. onPick(index). Devolve { container, set(i) }. */
export function rTabs(scene, x, y, labels, onPick) {
  const c = scene.add.container(x, y);
  const items = [];
  let px = 0;
  labels.forEach((label, i) => {
    const t = rText(scene, 0, 0, label).setOrigin(0, 0.5);
    const w = Math.ceil(t.width) + 20;
    const bg = nine(scene, px, 0, 'retro_aba', w, 30, 5);
    t.setPosition(px + 10, 16);
    bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => { markUiClick(scene); sfx.play(scene, 'clique', 0.3); set(i); onPick?.(i); });
    c.add([bg, t]);
    items.push({ bg, t });
    px += w + 2;
  });
  const set = (i) => items.forEach((it, j) => { it.bg.setTexture(j === i ? 'retro_aba-ativa' : 'retro_aba'); it.t.setTint(j === i ? P.gold : P.white); });
  set(0);
  return { container: c, set };
}

// ------------------------------------------------------------------ dica
export function showTip(scene, x, y, text) {
  hideTip(scene);
  const t = rText(scene, 0, 0, text, { color: P.gold });
  const w = Math.ceil(t.width) + 14;
  const h = 30;
  const view = scene.scale;
  const left = Math.max(4, Math.min(view.width - w - 4, Math.round(x - w / 2)));
  // perto do topo da tela a dica aparece embaixo
  const top = y - h < 4 ? y + 52 : y - h;
  const c = scene.add.container(left, Math.round(top));
  c.add([nine(scene, 0, 0, 'retro_dica', w, h, 4), t.setPosition(7, 15).setOrigin(0, 0.5)]);
  c.setDepth(10_000_000);
  scene.__tip = c;
  return c;
}

export function hideTip(scene) { scene.__tip?.destroy(); scene.__tip = null; }
