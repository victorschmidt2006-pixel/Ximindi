import { HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { EMOTE_FRAME } from './emotes.js';

/** Estilos dos balões: PNG do balão (nine-slice 24x24, bordas 6) + PNG da ponta. */
const STYLES = {
  say: { panel: 'chat_bubble', tail: 'chat_tail', color: HEX.ink, size: 14, bold: false },
  owner: { panel: 'chat_bubble_owner', tail: 'chat_tail_owner', color: HEX.white, size: 14, bold: false, nameColor: HEX.gold },
  shout: { panel: 'chat_bubble_shout', tail: 'chat_tail_shout', color: HEX.ink, size: 17, bold: true },
};

const MAX_PER_ACTOR = 4;
const GAP = 4;
const DEPTH = 9_000_000; // acima de tudo do quarto

/**
 * Balões de fala sobre a cabeça dos avatares (dentro da RoomScene).
 * Balão novo nasce embaixo; os antigos sobem e somem depois de alguns segundos.
 * Também mostra os emotes (ícone que sobe e some).
 */
export class ChatBubbles {
  constructor(scene) {
    this.scene = scene;
    this.stacks = new Map(); // actor -> [{box, h, born, life}]
    this._update = () => this.update();
    scene.events.on('update', this._update);
  }

  headX(actor) { return actor.x + (actor.bubbleDx ?? 0) * (actor.sc ?? 1); }

  headY(actor) { return actor.y - (actor.bubbleHeight ?? 102) * (actor.sc ?? 1); }

  say(actor, name, text, mode = 'say') {
    const st = STYLES[mode === 'shout' ? 'shout' : actor.isOwnerSkin ? 'owner' : 'say'];
    const s = this.scene;
    const font = { fontFamily: GAME.font, fontSize: `${st.size}px`, color: st.color, fontStyle: st.bold ? 'bold' : 'normal', wordWrap: { width: 220, useAdvancedWrap: true } };
    const shown = mode === 'shout' ? text.toUpperCase() : text;
    const nameTxt = s.add.text(0, 0, `${name}:`, { ...font, fontStyle: 'bold', color: st.nameColor ?? st.color });
    const body = s.add.text(0, 0, shown, font);
    // nome e texto na mesma linha quando cabe
    const oneLine = nameTxt.width + 6 + body.width <= 240 && body.height <= st.size * 1.5;
    const w = Math.ceil(oneLine ? nameTxt.width + 6 + body.width : Math.max(nameTxt.width, body.width)) + 18;
    const h = Math.ceil(oneLine ? body.height : nameTxt.height + body.height) + 12;
    const panel = s.add.nineslice(0, -6, st.panel, undefined, Math.max(w, 30), Math.max(h, 26), 6, 6, 6, 6).setOrigin(0.5, 1);
    const left = -panel.width / 2 + 9;
    const top = -6 - panel.height + 6;
    nameTxt.setPosition(left, top);
    if (oneLine) body.setPosition(left + nameTxt.width + 6, top);
    else body.setPosition(left, top + nameTxt.height);
    const tail = s.add.image(0, -7, st.tail).setOrigin(0.5, 0);

    const box = s.add.container(0, 0, [panel, tail, nameTxt, body]).setDepth(DEPTH).setData('emissive', true);
    box.list.forEach((c) => c.setData('emissive', true));
    box.setScale(0.6).setAlpha(0);
    s.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 140, ease: 'Back.Out' });

    const stack = this.stacks.get(actor) ?? [];
    stack.unshift({ box, tail, h: panel.height, born: s.time.now, life: 5000 + text.length * 60, offset: 0 });
    while (stack.length > MAX_PER_ACTOR) this.drop(stack.pop());
    this.stacks.set(actor, stack);
    this.layout(actor);
    this.update();
  }

  /** Recalcula a altura de cada balão na pilha (o mais novo embaixo, com ponta). */
  layout(actor) {
    const stack = this.stacks.get(actor) ?? [];
    let y = 0;
    stack.forEach((b, i) => {
      b.tail.setVisible(i === 0);
      const target = y;
      if (b.offset !== target) this.scene.tweens.add({ targets: b, offset: target, duration: 160, ease: 'Sine.Out' });
      y -= b.h + GAP;
    });
  }

  drop(b) {
    if (!b || b.dying) return;
    b.dying = true;
    this.scene.tweens.add({ targets: b.box, alpha: 0, duration: 350, onComplete: () => b.box.destroy() });
  }

  emote(actor, id) {
    const frame = EMOTE_FRAME[id];
    if (frame === undefined) return;
    const s = this.scene;
    const img = s.add.image(this.headX(actor), this.headY(actor) + 10, 'emotes', frame)
      .setDepth(DEPTH + 1).setScale(0).setData('emissive', true);
    const fx = { rise: 0 };
    const follow = () => { if (img.active) img.setPosition(this.headX(actor) + 18 * (actor.sc ?? 1), this.headY(actor) + 6 - fx.rise); };
    s.events.on('update', follow);
    s.tweens.add({ targets: img, scale: 2, duration: 180, ease: 'Back.Out' });
    s.tweens.add({ targets: fx, rise: 46, duration: 1700, ease: 'Sine.Out' });
    s.tweens.add({
      targets: img, alpha: 0, delay: 1300, duration: 400,
      onComplete: () => { s.events.off('update', follow); img.destroy(); },
    });
  }

  /** Esquece os balões de um personagem (ex.: trocou de skin). Mantém visíveis no lugar até sumirem. */
  forget(actor) { (this.stacks.get(actor) ?? []).forEach((b) => this.drop(b)); this.stacks.delete(actor); }

  update() {
    const now = this.scene.time.now;
    const view = this.scene.cameras.main.worldView;
    for (const [actor, stack] of this.stacks) {
      let changed = false;
      for (let i = stack.length - 1; i >= 0; i--) {
        const b = stack[i];
        if (now - b.born > b.life) { this.drop(b); stack.splice(i, 1); changed = true; }
      }
      if (changed) this.layout(actor);
      const hy = this.headY(actor);
      for (const b of stack) {
        const half = b.box.list[0].width / 2;
        // não deixa o balão sair da tela
        const hx = this.headX(actor);
        const x = Math.min(Math.max(hx, view.x + half + 4), view.right - half - 4);
        b.box.setPosition(Math.round(x), Math.round(hy + b.offset));
        b.tail.x = Math.round(hx - x);
      }
      if (!stack.length) this.stacks.delete(actor);
    }
  }

  destroy() {
    this.scene.events.off('update', this._update);
    for (const stack of this.stacks.values()) stack.forEach((b) => b.box.destroy());
    this.stacks.clear();
  }
}
