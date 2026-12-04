import Phaser from 'phaser';
import { P } from '../art/palette.js';
import { ACTIONS, canDo } from '../avatars/actions.js';
import { furnitureActions } from '../furniture/menu.js';
import { OWNER } from '../avatars/owner.js';
import { ICON_FRAME } from './icons.js';
import { rText, rWindow, rButton, sfx, markUiClick, showTip, hideTip } from './retro.js';

export const MENU_SCENE = 'Menus';

const BUBBLE_SCALE = 1.5;

/**
 * Menus por cima do quarto:
 *  - clique no SEU avatar: balões de ação ao redor dele (acenar, beijo, dançar▸, sentar, deitar, rir, apontar...)
 *  - clique em OUTRO avatar: ver perfil, acenar para, beijo, adicionar amigo (em breve), presente (em breve)
 *  - clique num MÓVEL: as ações daquele móvel (sentar, deitar, ligar/desligar, jogar...)
 * As ações do avatar passam por scene.chat (conexão da sala), igual vai ser no multiplayer.
 */
export class MenuScene extends Phaser.Scene {
  constructor() { super(MENU_SCENE); }

  init(data) { this.room = data.room; }

  create() {
    this.ring = null;
    const ev = this.room.events;
    this.onAvatarClick = ({ actor }) => this.openAvatarMenu(actor);
    this.onFurnitureClick = ({ ctx, pointer }) => this.openFurnitureMenu(ctx, pointer);
    ev.on('avatar-click', this.onAvatarClick);
    ev.on('furniture-click', this.onFurnitureClick);
    ev.on('avatar-changed', () => this.closeRing());
    this.events.once('shutdown', () => {
      ev.off('avatar-click', this.onAvatarClick);
      ev.off('furniture-click', this.onFurnitureClick);
    });
    // clique fora fecha o menu
    this.input.on('pointerdown', (_p, objs) => { if (!objs.length) this.closeRing(); });
    this.input.keyboard.on('keydown-ESC', () => this.closeRing());
  }

  // ------------------------------------------------------------ coordenadas
  toScreen(x, y) {
    const cam = this.room.cameras.main;
    return { x: x - cam.worldView.x, y: y - cam.worldView.y };
  }

  // ------------------------------------------------------------ anel de balões
  /**
   * items: [{ label, icon, run, disabled, tip }]
   * anchor(): devolve o centro {x, y} na tela (segue o personagem)
   */
  openRing(title, items, anchor) {
    this.closeRing(false);
    const c = this.add.container(0, 0).setDepth(1000);
    const n = items.length;
    const radius = Math.max(64, 18 + n * 11);
    const start = -Math.PI / 2;
    const bubbles = items.map((it, i) => {
      const ang = start + (i / n) * Math.PI * 2;
      const ox = Math.cos(ang) * radius;
      const oy = Math.sin(ang) * radius * 0.85;
      const b = this.add.container(ox, oy);
      const bg = this.add.image(0, 0, 'retro_balao-acao').setScale(BUBBLE_SCALE);
      const icon = this.add.image(0, 0, 'retro_icons', ICON_FRAME[it.icon] ?? ICON_FRAME.info).setScale(BUBBLE_SCALE);
      b.add([bg, icon]);
      if (it.disabled) { b.setAlpha(0.45); }
      bg.setInteractive({ useHandCursor: !it.disabled, pixelPerfect: false })
        .on('pointerover', () => {
          if (!it.disabled) bg.setTexture('retro_balao-acao-hover');
          b.setScale(1.12);
          showTip(this, c.x + ox, c.y + oy - 24, it.disabled ? `${it.label} (em breve)` : it.label);
        })
        .on('pointerout', () => { bg.setTexture('retro_balao-acao'); b.setScale(1); hideTip(this); })
        .on('pointerdown', () => {
          markUiClick(this);
          if (it.disabled) { sfx.play(this, 'erro', 0.3); return; }
          sfx.play(this, 'clique', 0.35);
          b.y += 2;
          this.time.delayedCall(70, () => {
            const keep = it.run?.();
            if (keep === 'keep') return;
            if (typeof keep === 'string') this.flash(keep);
            this.closeRing();
          });
        });
      // entrada em "pop", um balão depois do outro
      b.setScale(0);
      this.tweens.add({ targets: b, scale: 1, duration: 140, delay: i * 22, ease: 'Back.Out' });
      return b;
    });
    c.add(bubbles);
    if (title) {
      const t = rText(this, 0, 0, title, { outline: true, color: P.gold }).setOrigin(0.5, 0.5);
      t.y = -radius * 0.85 - 34;
      c.add(t);
    }
    sfx.play(this, 'abrir', 0.3);
    this.ring = { c, anchor };
    this.placeRing();
  }

  placeRing() {
    if (!this.ring) return;
    const a = this.ring.anchor();
    if (!a) { this.closeRing(); return; }
    const { width: W, height: H } = this.scale;
    this.ring.c.setPosition(Phaser.Math.Clamp(Math.round(a.x), 110, W - 110), Phaser.Math.Clamp(Math.round(a.y), 130, H - 130));
  }

  closeRing(sound = true) {
    if (!this.ring) return;
    hideTip(this);
    const { c } = this.ring;
    this.ring = null;
    if (sound) sfx.play(this, 'fechar', 0.2);
    this.tweens.add({ targets: c, alpha: 0, scale: 0.85, duration: 90, onComplete: () => c.destroy() });
  }

  flash(text) {
    const t = rText(this, this.scale.width / 2, 90, text, { outline: true, color: P.coral }).setOrigin(0.5);
    sfx.play(this, 'erro', 0.3);
    this.tweens.add({ targets: t, alpha: 0, y: 70, delay: 1200, duration: 400, onComplete: () => t.destroy() });
  }

  update() { this.placeRing(); }

  // ------------------------------------------------------------ menus
  actorAnchor(actor) {
    return () => {
      if (!actor.root?.active) return null;
      return this.toScreen(actor.x + (actor.bubbleDx ?? 0) * actor.sc, actor.y - 46 * actor.sc);
    };
  }

  openAvatarMenu(actor) {
    const chat = this.room.chat;
    const ctl = this.room.avatars;
    const me = ctl.current();
    if (actor === me) {
      const items = ACTIONS.filter((a) => a.menu?.includes('self') && canDo(a, me)).map((a) => ({
        label: a.toggle && me.state === a.id ? `parar de ${a.label}` : a.label,
        icon: a.icon,
        run: () => {
          if (a.styles) { this.openDanceMenu(me); return 'keep'; }
          chat.doAction(a.id);
          return null;
        },
      }));
      if (me.seat) items.unshift({ label: 'levantar', icon: 'sentar', run: () => { me.setState('idle'); } });
      this.openRing(me.name || OWNER.name, items, this.actorAnchor(me));
    } else {
      const targetId = chat.idOf(actor);
      const items = [
        { label: 'ver perfil', icon: 'perfil', run: () => this.openProfile(actor) },
        { label: `acenar para ${actor.name}`, icon: 'acenar', run: () => { chat.doAction('wave', targetId); } },
        { label: `mandar beijo para ${actor.name}`, icon: 'beijo', run: () => { chat.doAction('kiss', targetId); } },
        { label: 'adicionar amigo', icon: 'amigo', disabled: true },
        { label: 'dar presente', icon: 'presente', disabled: true },
      ];
      this.openRing(actor.name, items, this.actorAnchor(actor));
    }
  }

  openDanceMenu(me) {
    const chat = this.room.chat;
    const styles = [['dance', 'dança 1: gira-gira'], ['dance2', 'dança 2: balanço'], ['dance3', 'dança 3: pulos']];
    const items = styles.map(([id, label]) => ({
      label: me.state === id ? 'parar de dançar' : label, icon: 'dancar', run: () => { chat.doAction(id); },
    }));
    items.push({ label: 'voltar', icon: 'fechar', run: () => { this.openAvatarMenu(me); return 'keep'; } });
    this.openRing('dançar', items, this.actorAnchor(me));
  }

  openFurnitureMenu(ctx, pointer) {
    const items = furnitureActions(this.room, ctx, pointer);
    items.push({ label: ctx.def.name ?? 'móvel', icon: 'info', run: () => 'keep' });
    const spr = ctx.sprite;
    const anchor = () => this.toScreen(spr.x, spr.y - spr.displayHeight * 0.55);
    this.openRing(ctx.def.name, items, anchor);
  }

  // ------------------------------------------------------------ perfil
  openProfile(actor) {
    this.profile?.close();
    const isOwner = this.room.chat.idOf(actor) === 'owner';
    const w = 380; const h = 250;
    const win = rWindow(this, Math.round(this.scale.width / 2 - w / 2), 120, w, h, {
      title: `perfil de ${actor.name}`, onClose: () => { this.profile = null; },
    });
    win.setDepth(2000);
    const b = win.body;
    b.add(rText(this, 0, 0, `${isOwner ? '♛ ' : ''}${actor.name}`, { scale: 2, color: isOwner ? P.gold : P.white }));
    const lines = isOwner
      ? ['dono do Ximindi e do canal Ximindi TV', actor.isOwnerSkin ? 'skin: gato com fone gamer' : 'skin: humano']
      : ['namorada do dono ♥', 'visitante VIP do quarto'];
    lines.forEach((l, i) => b.add(rText(this, 0, 56 + i * 26, l, { color: i ? P.mist : P.white })));
    b.add(rText(this, 0, 110, 'no Ximindi desde: dez/2026', { color: P.fog }));
    const chat = this.room.chat;
    const id = chat.idOf(actor);
    const mine = actor === this.room.avatars.current();
    b.add(rButton(this, 0, 146, 130, 38, { icon: 'acenar', text: 'acenar' }, () => chat.doAction('wave', mine ? undefined : id), { variant: 'red' }));
    b.add(rButton(this, 140, 146, 130, 38, { icon: 'beijo', text: 'beijo' }, () => chat.doAction('kiss', mine ? undefined : id)));
    this.profile = win;
  }
}
