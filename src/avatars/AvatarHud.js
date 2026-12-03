import { addPanel } from '../assets.js';
import Phaser from 'phaser';
import { P, HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { OwnerCat } from './OwnerCat.js';
import { canUseSkin, OWNER } from './owner.js';

export const AVATAR_HUD = 'AvatarHud';

/**
 * Painel dos avatares (canto de baixo à esquerda): quem você controla,
 * skin do dono (humano/gato) e as ações. Também tem atalhos de teclado.
 */
export class AvatarHud extends Phaser.Scene {
  constructor() { super(AVATAR_HUD); }

  init(data) { this.roomScene = data.room; }

  create() {
    this.ui = this.add.container(12, this.scale.height - 34);
    const ctl = () => this.roomScene.avatars;
    const act = (fn) => () => { const a = ctl()?.current(); if (a) fn(a, ctl()); this.refresh(); };
    this.actions = {
      switch: { label: () => `controlando: ${ctl().controlled === 'owner' ? OWNER.name : 'Duda'}`, key: 'TAB', run: act((_, c) => c.switchControlled()) },
      skin: { label: () => `skin: ${ctl().ownerSkin === 'cat' ? 'gato (dono)' : 'humano'}`, key: 'K', run: act((_, c) => c.toggleOwnerSkin()), show: () => ctl().controlled === 'owner' && canUseSkin(OWNER.skin) },
      wave: { label: () => 'acenar', key: 'W', run: act((a) => a.wave()) },
      sit: { label: () => 'sentar', key: 'S', run: act((a) => (a.state === 'sit' ? a.setState('idle') : a.sit())) },
      play: { label: () => 'jogar', key: 'J', run: act((a) => (a.state === 'play' ? a.setState('idle') : a.play())) },
      dance: { label: () => 'dançar', key: 'D', run: act((a) => a.dance()), cat: true },
      lie: { label: () => 'deitar', key: 'L', run: act((a) => (a.state === 'lie' ? a.setState('idle') : a.lie())), cat: true },
      stretch: { label: () => 'espreguiçar', key: 'E', run: act((a) => a.stretch()), cat: true },
      top: { label: () => 'cor da roupa', key: 'C', run: act((_, c) => c.cycleColor('top')), human: true },
      hair: { label: () => 'cor do cabelo', key: 'H', run: act((_, c) => c.cycleColor('hair')), human: true },
    };
    for (const [id, a] of Object.entries(this.actions)) {
      this.input.keyboard.on(`keydown-${a.key}`, (ev) => { ev.preventDefault?.(); if (this.visibleIds().includes(id)) a.run(); });
    }
    this.input.keyboard.addCapture('TAB');
    this.roomScene.events.on('avatar-changed', () => this.refresh());
    this.refresh();
  }

  visibleIds() {
    const a = this.roomScene.avatars?.current();
    const isCat = a instanceof OwnerCat;
    return Object.entries(this.actions)
      .filter(([, d]) => (d.show ? d.show() : true) && (!d.cat || isCat) && (!d.human || !isCat))
      .map(([id]) => id);
  }

  refresh() {
    this.ui.removeAll(true);
    const ids = this.visibleIds();
    const rows = [ids.filter((i) => i === 'switch' || i === 'skin'), ids.filter((i) => i !== 'switch' && i !== 'skin')];
    let y = 0;
    for (const row of rows.reverse()) {
      if (!row.length) continue;
      let x = 0;
      y -= 30;
      for (const id of row) {
        const d = this.actions[id];
        const txt = this.add.text(0, 0, `${d.label()} [${d.key === 'TAB' ? 'Tab' : d.key}]`, {
          fontFamily: GAME.font, fontSize: '12px', color: HEX.white, fontStyle: 'bold',
        }).setOrigin(0, 0.5);
        const w = txt.width + 16;
        const isCatBtn = d.cat || id === 'skin';
        // painel vermelho para ações do gato, painel padrão tingido de cinza para as outras
        const box = addPanel(this, x, y + 12, w, 24).setOrigin(0, 0.5).setAlpha(0.92);
        if (!isCatBtn) box.setTint(P.fog);
        txt.setPosition(x + 8, y + 12);
        box.setInteractive({ useHandCursor: true })
          .on('pointerover', () => box.setTexture('ui_panel_hover'))
          .on('pointerout', () => box.setTexture('ui_panel'))
          .on('pointerdown', (_p, _x, _y, ev) => { ev?.stopPropagation?.(); d.run(); });
        this.ui.add([box, txt]);
        x += w + 6;
      }
    }
  }
}
