import Phaser from 'phaser';
import { P } from '../art/palette.js';
import { canUseSkin, OWNER } from './owner.js';
import { ACTIONS, canDo } from './actions.js';
import { rButton, rText, sfx } from '../ui/retro.js';

export const AVATAR_HUD = 'AvatarHud';

/**
 * Barra de ferramentas retrô (canto de baixo à esquerda): quem você controla,
 * skin do dono, cores do avatar e som. As AÇÕES ficam no menu que abre ao
 * clicar no avatar; aqui elas continuam com atalhos de teclado
 * (W acenar, B beijo, D dançar, S sentar, L deitar, R rir, P apontar, E espreguiçar, J jogar).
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
      { id: 'switch', icon: 'perfil', label: () => `${ctl().controlled === 'owner' ? OWNER.name : 'Duda'} [Tab]`, tip: 'trocar de personagem', key: 'TAB', run: ctlRun((c) => c.switchControlled()) },
      { id: 'skin', icon: 'espreguicar', red: true, label: () => (ctl().ownerSkin === 'cat' ? 'gato [K]' : 'humano [K]'), tip: 'skin do dono', key: 'K', run: ctlRun((c) => c.toggleOwnerSkin()), show: () => ctl().controlled === 'owner' && canUseSkin(OWNER.skin) },
      { id: 'top', label: () => 'roupa [C]', tip: 'trocar a cor da roupa', key: 'C', run: ctlRun((c) => c.cycleColor('top')), show: () => !cur()?.isOwnerSkin },
      { id: 'hair', label: () => 'cabelo [H]', tip: 'trocar a cor do cabelo', key: 'H', run: ctlRun((c) => c.cycleColor('hair')), show: () => !cur()?.isOwnerSkin },
      { id: 'sound', icon: () => (sfx.muted ? 'mudo' : 'som'), label: () => '', tip: 'som liga/desliga [M]', key: 'M', run: () => { sfx.muted = !sfx.muted; this.refresh(); } },
    ];
    for (const b of this.buttons) {
      this.input.keyboard.on(`keydown-${b.key}`, (ev) => { ev.preventDefault?.(); if (!b.show || b.show()) b.run(); });
    }
    // atalhos das ações (passam pela conexão da sala, como no multiplayer)
    for (const a of ACTIONS.filter((x) => x.key)) {
      this.input.keyboard.on(`keydown-${a.key}`, () => { if (canDo(a, cur())) this.roomScene.chat?.doAction(a.id); });
    }
    this.input.keyboard.addCapture('TAB');
    this.roomScene.events.on('avatar-changed', () => this.refresh());
    this.hint = rText(this, 12, this.scale.height - 66, 'clique no seu avatar para ver as ações', { outline: true, color: P.mist });
    this.refresh();
  }

  refresh() {
    this.ui.removeAll(true);
    let x = 0;
    for (const b of this.buttons.filter((d) => !d.show || d.show())) {
      const label = b.label();
      const icon = typeof b.icon === 'function' ? b.icon() : b.icon;
      const probe = label ? rText(this, 0, 0, label) : null;
      const w = (probe ? Math.ceil(probe.width) + 20 : 0) + (icon ? 36 : 0) + (probe ? 0 : 8);
      probe?.destroy();
      const btn = rButton(this, x, -38, w, 38, icon ? { icon, text: label || undefined } : label, b.run, { variant: b.red ? 'red' : 'dark', tip: b.tip });
      this.ui.add(btn);
      x += w + 6;
    }
  }
}
