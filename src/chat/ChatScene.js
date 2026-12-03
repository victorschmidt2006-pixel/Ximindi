import Phaser from 'phaser';
import { HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { addPanel } from '../assets.js';
import { CHAT_MAX } from '../net/LocalConnection.js';
import { CHAT_EVENTS } from './ChatController.js';
import { EMOTES, EMOTE_FRAME } from './emotes.js';

export const CHAT_SCENE = 'ChatUI';

const BAR_W = 440;
const LOG_LINES = 6;

/**
 * Barra de chat (canto de baixo à direita): campo de texto, botões de emote
 * e as últimas linhas da conversa.
 * - Enter abre/envia, Esc sai do campo
 * - Enquanto digita, os atalhos de teclado do jogo ficam desligados
 * - Teclas 1 a 8 (fora do campo) mandam emotes
 */
export class ChatScene extends Phaser.Scene {
  constructor() { super(CHAT_SCENE); }

  init(data) { this.roomScene = data.room; }

  create() {
    const { width: W, height: H } = this.scale;
    const chat = this.roomScene.chat;
    const x0 = W - 12 - BAR_W;
    const yBar = H - 12 - 17;

    // ---- campo de texto (o painel é PNG; o <input> é transparente, só texto)
    addPanel(this, x0, yBar, BAR_W, 34).setOrigin(0, 0.5).setAlpha(0.95);
    const el = document.createElement('input');
    el.type = 'text';
    el.maxLength = CHAT_MAX;
    el.placeholder = 'Enter para falar · /ajuda';
    el.autocomplete = 'off';
    el.spellcheck = false;
    el.setAttribute('aria-label', 'mensagem do chat');
    Object.assign(el.style, {
      width: `${BAR_W - 20}px`, height: '26px', padding: '0', margin: '0',
      background: 'transparent', border: 'none', outline: 'none',
      color: HEX.white, font: `bold 14px ${GAME.font}`, caretColor: HEX.coral,
    });
    this.inputEl = el;
    this.add.dom(x0 + 10, yBar, el).setOrigin(0, 0.5);

    const kb = this.game.input.keyboard;
    el.addEventListener('focus', () => { kb.enabled = false; this.typing = true; });
    el.addEventListener('blur', () => { kb.enabled = true; this.typing = false; });
    el.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Enter') {
        if (el.value.trim()) chat.submit(el.value);
        el.value = '';
        el.blur();
      } else if (ev.key === 'Escape') { el.value = ''; el.blur(); }
    });
    this.input.keyboard.on('keydown-ENTER', () => el.focus());
    // clicar no jogo tira o foco do campo
    this.roomScene.input.on('pointerdown', () => el.blur());

    // ---- emotes
    const ey = yBar - 36;
    EMOTES.forEach((e, i) => {
      const bx = x0 + 18 + i * 38;
      const box = addPanel(this, bx, ey, 32, 30).setAlpha(0.9);
      const icon = this.add.image(bx, ey, 'emotes', EMOTE_FRAME[e.id]).setScale(1.5);
      box.setInteractive({ useHandCursor: true })
        .on('pointerover', () => { box.setTexture('ui_panel_hover'); icon.setScale(1.75); })
        .on('pointerout', () => { box.setTexture('ui_panel'); icon.setScale(1.5); })
        .on('pointerdown', (_p, _x, _y, ev) => { ev?.stopPropagation?.(); chat.doEmote(e.id); });
      this.input.keyboard.on(`keydown-${['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT'][i]}`, () => chat.doEmote(e.id));
    });

    // ---- histórico (últimas linhas)
    this.lines = [];
    this.logTexts = [];
    for (let i = 0; i < LOG_LINES; i++) {
      this.logTexts.push(this.add.text(x0 + 4, ey - 26 - i * 18, '', {
        fontFamily: GAME.font, fontSize: '13px', color: HEX.white, stroke: HEX.ink, strokeThickness: 4,
        fixedWidth: BAR_W - 8,
      }).setOrigin(0, 0.5));
    }
    this.onLog = (l) => this.addLine(l);
    this.roomScene.events.on(CHAT_EVENTS.LOG, this.onLog);
    this.events.once('shutdown', () => {
      this.roomScene.events.off(CHAT_EVENTS.LOG, this.onLog);
      kb.enabled = true;
    });
    this.addLine({ system: true, text: 'bem-vindo ao Ximindi! Enter para falar, /ajuda para comandos' });
  }

  addLine(l) {
    if (l.clear) { this.lines = []; this.renderLog(); return; }
    const tag = l.owner ? '♛ ' : '';
    const text = l.system ? `· ${l.text}` : `${tag}${l.name}: ${l.mode === 'shout' ? l.text.toUpperCase() : l.text}`;
    const color = l.system ? HEX.mist : l.owner ? HEX.gold : HEX.white;
    this.lines.unshift({ text: text.length > 54 ? `${text.slice(0, 53)}…` : text, color, born: this.time.now });
    this.lines.length = Math.min(this.lines.length, LOG_LINES);
    this.renderLog();
  }

  renderLog() {
    this.logTexts.forEach((t, i) => {
      const l = this.lines[i];
      t.setText(l ? l.text : '').setColor(l ? l.color : HEX.white);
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
