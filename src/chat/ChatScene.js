import Phaser from 'phaser';
import { P } from '../art/palette.js';
import { CHAT_MAX } from '../net/LocalConnection.js';
import { CHAT_EVENTS } from './ChatController.js';
import { EMOTES, EMOTE_FRAME } from './emotes.js';
import { rText, rButton, sfx, markUiClick } from '../ui/retro.js';

export const CHAT_SCENE = 'ChatUI';

const BAR_W = 440;
const LOG_LINES = 6;
const NUM_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

/**
 * Barra de chat retrô (canto de baixo à direita): campo de texto, botões de
 * emote e as últimas linhas da conversa, tudo em fonte pixel.
 * - O texto digitado vai para um <input> invisível (funciona com teclado de
 *   celular e acentos) e aparece na fonte pixel com um cursor piscando.
 * - Enter abre/envia, Esc sai do campo; enquanto digita, os atalhos do jogo desligam.
 * - Teclas 1 a 9 (fora do campo) mandam emotes.
 */
export class ChatScene extends Phaser.Scene {
  constructor() { super(CHAT_SCENE); }

  init(data) { this.roomScene = data.room; }

  create() {
    const { width: W, height: H } = this.scale;
    const chat = this.roomScene.chat;
    const x0 = W - 12 - BAR_W;
    const yBar = H - 12 - 40;

    // ---- campo de texto
    const field = this.add.nineslice(x0, yBar, 'retro_janela', undefined, BAR_W, 40, 8, 8, 8, 8).setOrigin(0);
    this.shown = rText(this, x0 + 14, yBar + 7, '');
    this.placeholder = rText(this, x0 + 14, yBar + 7, 'Enter para falar · /ajuda', { color: P.fog });
    this.caret = rText(this, x0 + 14, yBar + 7, '_', { color: P.coral }).setVisible(false);

    const el = document.createElement('input');
    el.type = 'text';
    el.maxLength = CHAT_MAX;
    el.autocomplete = 'off';
    el.spellcheck = false;
    el.setAttribute('aria-label', 'mensagem do chat');
    Object.assign(el.style, {
      width: `${BAR_W - 20}px`, height: '30px', padding: '0', margin: '0', border: 'none', outline: 'none',
      background: 'transparent', color: 'transparent', caretColor: 'transparent', opacity: '0',
    });
    this.inputEl = el;
    this.add.dom(x0 + 10, yBar + 5, el).setOrigin(0);

    const kb = this.game.input.keyboard;
    const render = () => {
      const v = el.value;
      // mostra só o final quando o texto passa da largura
      let shown = v;
      this.shown.setText(shown);
      while (this.shown.width > BAR_W - 40 && shown.length) { shown = shown.slice(1); this.shown.setText(`…${shown}`); }
      this.placeholder.setVisible(!v && !this.typing);
      this.caret.setX(this.shown.x + this.shown.width + (v ? 2 : 0));
    };
    el.addEventListener('input', render);
    el.addEventListener('focus', () => { kb.enabled = false; this.typing = true; field.setTint(0xffe0e0); render(); });
    el.addEventListener('blur', () => { kb.enabled = true; this.typing = false; field.clearTint(); this.caret.setVisible(false); render(); });
    el.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Enter') {
        if (el.value.trim()) chat.submit(el.value);
        el.value = '';
        el.blur();
      } else if (ev.key === 'Escape') { el.value = ''; el.blur(); }
    });
    field.setInteractive({ useHandCursor: true }).on('pointerdown', () => { markUiClick(this); setTimeout(() => el.focus(), 0); });
    this.input.keyboard.on('keydown-ENTER', () => el.focus());
    this.roomScene.input.on('pointerdown', () => el.blur());
    this.time.addEvent({ delay: 450, loop: true, callback: () => this.caret.setVisible(this.typing && !this.caret.visible) });

    // ---- emotes
    const ey = yBar - 40;
    EMOTES.forEach((e, i) => {
      rButton(this, x0 + i * 49, ey, 44, 36, { image: 'emotes', frame: EMOTE_FRAME[e.id], scale: 1.5 },
        () => chat.doEmote(e.id), { tip: `${e.label} [${e.key}]` });
      this.input.keyboard.on(`keydown-${NUM_KEYS[i]}`, () => chat.doEmote(e.id));
    });

    // ---- histórico (últimas linhas)
    this.lines = [];
    this.logTexts = [];
    for (let i = 0; i < LOG_LINES; i++) {
      this.logTexts.push(rText(this, x0 + 4, ey - 18 - i * 26, '', { outline: true }).setOrigin(0, 0.5));
    }
    this.onLog = (l) => this.addLine(l);
    this.roomScene.events.on(CHAT_EVENTS.LOG, this.onLog);
    this.events.once('shutdown', () => {
      this.roomScene.events.off(CHAT_EVENTS.LOG, this.onLog);
      kb.enabled = true;
    });
    this.addLine({ system: true, text: 'bem-vindo ao Ximindi! clique no seu avatar' });
  }

  addLine(l) {
    if (l.clear) { this.lines = []; this.renderLog(); return; }
    const tag = l.owner ? '♛ ' : '';
    const text = l.system ? `· ${l.text}` : `${tag}${l.name}: ${l.mode === 'shout' ? l.text.toUpperCase() : l.text}`;
    const color = l.system ? P.mist : l.owner ? P.gold : P.white;
    if (!l.system) sfx.play(this, 'mensagem', 0.25);
    this.lines.unshift({ text, color, born: this.time.now });
    this.lines.length = Math.min(this.lines.length, LOG_LINES);
    this.renderLog();
  }

  renderLog() {
    this.logTexts.forEach((t, i) => {
      const l = this.lines[i];
      let s = l ? l.text : '';
      t.setText(s);
      while (t.width > BAR_W - 8 && s.length > 1) { s = s.slice(0, -1); t.setText(`${s}…`); }
      t.setTint(l ? l.color : P.white);
    });
  }

  update() {
    // linhas antigas vão apagando (somem depois de 30 s; reaparecem ao digitar)
    const now = this.time.now;
    this.logTexts.forEach((t, i) => {
      const l = this.lines[i];
      if (!l) return;
      const age = now - l.born;
      t.setAlpha(this.typing ? 1 : Phaser.Math.Clamp(1 - (age - 25000) / 5000, 0, 1) * (1 - i * 0.08));
    });
  }
}
