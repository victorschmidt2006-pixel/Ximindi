import { addPanel } from '../assets.js';
import Phaser from 'phaser';
import { P, HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { canUseSkin, OWNER } from './owner.js';
import { ACTIONS, canDo } from './actions.js';

export const AVATAR_HUD = 'AvatarHud';

/**
 * Painel dos avatares (canto de baixo à esquerda), em 3 linhas:
 *   1. quem você controla + skin do dono (humano/gato)
 *   2. ações (lista central em actions.js; as do gato ficam em vermelho)
 *   3. cores da roupa e do cabelo (só avatar humano)
 * Cada botão tem atalho de teclado. As ações passam pelo chat/conexão
 * (scene.chat.doAction), igual vai ser no multiplayer.
 */
export class AvatarHud extends Phaser.Scene {
  constructor() { super(AVATAR_HUD); }

  init(data) { this.roomScene = data.room; }

  create() {
    this.ui = this.add.container(12, this.scale.height - 12);
    const ctl = () => this.roomScene.avatars;
    const cur = () => ctl()?.current();
    const ctlRun = (fn) => () => { if (ctl()) fn(ctl()); this.refresh(); };

    this.buttons = [
      { row: 0, id: 'switch', label: () => `controlando: ${ctl().controlled === 'owner' ? OWNER.name : 'Duda'}`, key: 'TAB', run: ctlRun((c) => c.switchControlled()) },
      { row: 0, id: 'skin', cat: true, label: () => `skin: ${ctl().ownerSkin === 'cat' ? 'gato (dono)' : 'humano'}`, key: 'K', run: ctlRun((c) => c.toggleOwnerSkin()), show: () => ctl().controlled === 'owner' && canUseSkin(OWNER.skin) },
      ...ACTIONS.map((a) => ({
        row: 1, id: a.id, cat: a.who === 'cat', key: a.key,
        label: () => (a.toggle && cur()?.state === a.id ? `parar de ${a.label}` : a.label),
        show: () => canDo(a, cur()),
        run: () => { this.roomScene.chat?.doAction(a.id); this.time.delayedCall(30, () => this.refresh()); },
      })),
      { row: 2, id: 'top', label: () => 'cor da roupa', key: 'C', run: ctlRun((c) => c.cycleColor('top')), show: () => !cur()?.isOwnerSkin },
      { row: 2, id: 'hair', label: () => 'cor do cabelo', key: 'H', run: ctlRun((c) => c.cycleColor('hair')), show: () => !cur()?.isOwnerSkin },
    ];
    for (const b of this.buttons) {
      this.input.keyboard.on(`keydown-${b.key}`, (ev) => { ev.preventDefault?.(); if (!b.show || b.show()) b.run(); });
    }
    this.input.keyboard.addCapture('TAB');
    this.roomScene.events.on('avatar-changed', () => this.refresh());
    // ações podem acabar sozinhas (acenar, espreguiçar): atualiza os rótulos
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.refreshIfChanged() });
    this.refresh();
  }

  refreshIfChanged() {
    const s = this.roomScene.avatars?.current()?.state;
    if (s !== this.lastState) this.refresh();
  }

  refresh() {
    this.lastState = this.roomScene.avatars?.current()?.state;
    this.ui.removeAll(true);
    const visible = this.buttons.filter((b) => !b.show || b.show());
    let y = 0;
    for (const r of [2, 1, 0]) {
      const row = visible.filter((b) => b.row === r);
      if (!row.length) continue;
      y -= 30;
      let x = 0;
      for (const b of row) {
        const txt = this.add.text(0, 0, `${b.label()} [${b.key === 'TAB' ? 'Tab' : b.key}]`, {
          fontFamily: GAME.font, fontSize: '12px', color: HEX.white, fontStyle: 'bold',
        }).setOrigin(0, 0.5);
        const w = txt.width + 16;
        const box = addPanel(this, x, y + 12, w, 24).setOrigin(0, 0.5).setAlpha(0.92);
        if (!b.cat) box.setTint(P.fog);
        txt.setPosition(x + 8, y + 12);
        box.setInteractive({ useHandCursor: true })
          .on('pointerover', () => box.setTexture('ui_panel_hover'))
          .on('pointerout', () => box.setTexture('ui_panel'))
          .on('pointerdown', (_p, _x, _y, ev) => { ev?.stopPropagation?.(); b.run(); });
        this.ui.add([box, txt]);
        x += w + 6;
      }
    }
  }
}
