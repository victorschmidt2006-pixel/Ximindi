import Phaser from 'phaser';
import { P, HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { Actor, ROW } from './Actor.js';
import { OWNER_CAT_META, CAT_KEYS } from './assets.js';
import { isOwner } from './owner.js';

const M = OWNER_CAT_META;
const OX = M.anchor.x / M.frameWidth;
const OY = (M.anchor.y + 1) / M.frameHeight;

/**
 * Skin EXCLUSIVA do dono: gato preto com fone gamer vermelho.
 * - LED do fone pulsando (sprite aditivo separado, brilha no escuro)
 * - rabo balançando (sprite separado), orelhas mexendo e olhos piscando no idle
 * - aura de partículas vermelhas ao andar, selo "Dono" ao lado do nome
 * - animações: dançar, deitar, espreguiçar e jogar no PC (fone brilha mais forte)
 * Só pode ser criada para o dono (ver owner.js).
 */
export class OwnerCat extends Actor {
  constructor(scene, room, tile, { name = 'Dono', speed } = {}) {
    if (!isOwner()) throw new Error('A skin do gato é exclusiva do dono.');
    super(scene, room, tile, { name: '', speed, meta: M });
    this.isOwnerSkin = true;
    this.idleFor = 0;

    this.tail = scene.add.sprite(0, 0, CAT_KEYS.tail, 0).setOrigin(OX, OY);
    this.body = scene.add.sprite(0, 0, CAT_KEYS.body, 0).setOrigin(OX, OY);
    this.led = scene.add.sprite(0, 0, CAT_KEYS.led, 0).setOrigin(OX, OY)
      .setBlendMode(Phaser.BlendModes.ADD).setData('emissive', true);
    // brilho suave em volta do fone (aditivo)
    this.glow = scene.add.ellipse(0, -40, 46, 34, P.red, 0.12)
      .setBlendMode(Phaser.BlendModes.ADD).setData('emissive', true);
    this.root.add([this.tail, this.body, this.led, this.glow]);
    this.makeOwnerTag(name);

    // aura vermelha ao andar
    this.aura = scene.add.particles(0, 0, '__WHITE', {
      lifespan: { min: 500, max: 900 },
      speedY: { min: -26, max: -8 },
      speedX: { min: -10, max: 10 },
      x: { min: -10, max: 10 },
      y: { min: -6, max: 2 },
      scale: { start: 2, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [P.red, P.coral, P.redDark],
      blendMode: 'ADD',
      frequency: 55,
      emitting: false,
    }).setData('emissive', true);
    this.auraRing = scene.add.ellipse(0, 0, 34, 14, P.red, 0)
      .setBlendMode(Phaser.BlendModes.ADD).setData('emissive', true);

    this.place(this.tile.gx, this.tile.gy);
    this.setState('idle');
  }

  makeOwnerTag(name) {
    const tag = this.scene.add.container(0, -74).setData('emissive', true);
    const text = this.scene.add.text(6, 0, name, {
      fontFamily: GAME.font, fontSize: '11px', color: HEX.white, fontStyle: 'bold',
      stroke: HEX.ink, strokeThickness: 3,
    }).setOrigin(0.5, 1).setData('emissive', true);
    const crown = this.scene.add.image(text.x - text.width / 2 - 8, -6, CAT_KEYS.badge).setScale(1).setData('emissive', true);
    const dono = this.scene.add.text(6, -13, 'DONO', {
      fontFamily: GAME.font, fontSize: '9px', color: HEX.gold, fontStyle: 'bold',
      stroke: HEX.redDark, strokeThickness: 3,
    }).setOrigin(0.5, 1).setData('emissive', true);
    tag.add([crown, text, dono]);
    this.scene.tweens.add({ targets: crown, y: crown.y - 2, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.InOut' });
    this.root.add(tag);
    this.tag = tag;
  }

  onMoved(gx, gy) {
    if (!this.aura) return;
    this.aura.setPosition(this.x, this.y).setDepth(this.root.depth - 1);
    this.auraRing.setPosition(this.x, this.y).setDepth(this.shadow.depth + 1);
  }

  onStateChanged(state) {
    if (!this.aura) return;
    if (state === 'walk') this.aura.start(); else this.aura.stop();
    this.idleFor = 0;
  }

  applyFrame(name) {
    if (!this.body) return;
    const i = this.frameIndex(name);
    this.body.setFrame(i); this.led.setFrame(i);
    const off = M.tailOffset[name];
    this.tail.setVisible(!!off);
    if (off) this.tail.setPosition(off.x, off.y);
    // rabo atrás do corpo de frente, na frente quando de costas
    const back = this.row === ROW.NE || this.row === ROW.NW;
    if (back) this.root.moveAbove(this.tail, this.body); else this.root.moveBelow(this.tail, this.body);
  }

  tick(t, dt) {
    // rabo balançando sempre (mais rápido dançando)
    const ta = M.anims.tail; const speed = this.state === 'dance' ? 2 : this.state === 'walk' ? 1.5 : 1;
    this.tailTime = (this.tailTime ?? 0) + dt * speed;
    const tf = ta.frames[Math.floor((this.tailTime / 1000) * ta.fps) % ta.frames.length];
    this.tail.setFrame(this.row * 4 + tf);

    // LED do fone: pulso lento; jogando fica mais forte e rápido
    const playing = this.state === 'play';
    const s = Math.sin(t / (playing ? 140 : 420));
    this.led.setAlpha(playing ? 0.85 + 0.15 * s : 0.35 + 0.35 * s);
    this.glow.setAlpha(playing ? 0.22 + 0.1 * s : 0.06 + 0.05 * s);
    this.glow.setVisible(this.state !== 'lie' && this.state !== 'stretch');
    this.glow.y = this.state === 'sit' || playing ? -33 : -40;

    // aura no chão ao andar
    const target = this.state === 'walk' ? 0.25 + 0.1 * Math.sin(t / 120) : 0;
    this.auraRing.fillAlpha += (target - this.auraRing.fillAlpha) * 0.15;

    // parado muito tempo: deita e cochila
    if (this.state === 'idle') { this.idleFor += dt; if (this.idleFor > 25000) this.lie(); }
  }

  dance() { if (this.state !== 'walk') this.setState(this.state === 'dance' ? 'idle' : 'dance'); }
  lie() { if (this.state !== 'walk') this.setState('lie'); }
  stretch() { if (this.state !== 'walk') this.setState('stretch'); }

  destroy() {
    this.aura.destroy();
    this.auraRing.destroy();
    super.destroy();
  }
}
