// PC gamer "vivo": LEDs RGB animados (gabinete, fans, teclado, mouse, fita da mesa),
// tela com o minijogo de navezinha, luz da tela que ilumina parede e avatar à noite,
// clique liga/desliga e reação ao avatar jogando.
//
// Eventos (RoomScene.events):
//   escuta 'furniture-interact' {id:'pc-gamer', action:'play'} -> liga o PC
//   escuta 'avatar-play' {playing}                              -> tela/LED mais fortes
//   emite  'pc-gamer:power' {on}                                -> alguém ligou/desligou

import Phaser from 'phaser';
import { furnitureClickable } from '../menu.js';
import { ShipGame, SHIP_SPRITES } from './ShipGame.js';
import { SkewedScreen } from '../../art/SkewedScreen.js';
import { getLighting } from '../../lighting/LightingSystem.js';

// Cor da luz do gabinete para cada quadro de pc-gamer-leds.png (mesma ordem do arco-íris do PNG)
const RAINBOW_HEX = [0xe83b3b, 0xfb6b1d, 0xf79617, 0xf9c22b, 0x91db69, 0x1ebc73, 0x30e1b9, 0x8fd3ff, 0x4d9be6, 0xa884f3, 0x905ea9, 0xf04f78];

/** Sprites do PC além da mesa (LEDs e minijogo). */
export const PC_SPRITES = {
  pc_leds: { url: 'moveis/moderno/pc-gamer-leds.png', frameWidth: 198, frameHeight: 242 },
  ...SHIP_SPRITES,
};

let uid = 0;

export class PcGamer {
  /**
   * @param {Phaser.Scene} scene
   * @param {{ sprite: Phaser.GameObjects.Sprite, gx:number, gy:number }} ctx
   * @param {object} meta  dados do manifest (leds, screen, light, caseLight)
   */
  constructor(scene, ctx, meta) {
    this.scene = scene;
    this.sprite = ctx.sprite;
    this.meta = meta;
    this.on = false;
    this.playing = false;
    this.booting = 0;
    this.hue = 0;
    this.id = ++uid;

    const { sprite } = this;
    const ax = meta.anchor.x;
    const ay = meta.anchor.y;
    const baseDepth = sprite.depth;
    // canto de cima-esquerda do quadro do sprite na tela
    this.left = Math.round(sprite.x - ax);
    this.top = Math.round(sprite.y - ay);

    // --- LEDs: spritesheet do tamanho do quadro da mesa, um quadro por passo do arco-íris
    this.ledFrame = 0;
    this.ledImg = scene.add
      .sprite(this.left, this.top, 'pc_leds', 0)
      .setOrigin(0, 0)
      .setDepth(baseDepth + 1)
      .setVisible(false)
      .setData('emissive', true);

    // --- Tela: minijogo montado com os PNGs, em pixels 2x2, inclinado na face do monitor
    const s = meta.screen;
    this.game = new ShipGame(Math.floor(s.w / 2), Math.floor(s.h / 2));
    this.screen = new SkewedScreen(scene, this.game.w, this.game.h, { scale: 2, shear: 0.5 });
    this.scrImg = scene.add
      .image(sprite.x + s.x, sprite.y + s.y, this.screen.key)
      .setOrigin(0, 0)
      .setDepth(baseDepth + 1)
      .setData('emissive', true)
      .setVisible(false);

    // --- Luz da tela (ilumina parede e avatar) e brilho aditivo
    const lighting = getLighting(scene);
    this.lighting = lighting;
    const lp = { x: sprite.x + meta.light.x, y: sprite.y + meta.light.y };
    this.screenLight = lighting.addLight({
      x: lp.x,
      y: lp.y + 10,
      radius: 360,
      color: 0x4d9be6,
      intensity: 1.6,
      z: 0.45,
      on: false,
    });
    const gx = sprite.x + s.x + s.w / 2;
    const gy = sprite.y + s.y + s.h / 2 + s.w / 4;
    this.screenGlow = lighting.addGlow(gx, gy, 'modern_glow_cool', { scale: 1.1, depth: baseDepth + 2, alpha: 0.26 });
    this.screenGlow.setData('on', false);
    const cl = { x: sprite.x + meta.caseLight.x, y: sprite.y + meta.caseLight.y };
    this.caseLight = lighting.addLight({ x: cl.x, y: cl.y, radius: 150, color: 0xe83b3b, intensity: 1.2, z: 0.3, on: false });
    lighting.refreshGlows();

    // --- Clique abre o menu do móvel (ligar/desligar, jogar). A tela fica por cima do sprite.
    this.scrImg.setInteractive({ useHandCursor: true });
    ctx.actions = () => [
      { id: 'pc-power', label: this.on ? 'desligar o PC' : 'ligar o PC', icon: 'ligar', run: () => this.setPower(!this.on) },
      { id: 'pc-play', label: 'jogar no PC', icon: 'jogar', run: () => scene.events.emit('furniture-click-seat', { id: 'modern_gaming_chair', pose: 'play' }) },
    ];
    furnitureClickable(scene, ctx, [sprite, this.scrImg]);

    // --- Integração com avatar
    this._onInteract = (e) => {
      if (e?.id === 'pc-gamer' && e.action === 'play') this.setPower(true);
    };
    this._onAvatarPlay = (e) => {
      this.playing = !!e?.playing;
      if (this.playing) this.setPower(true);
      this.screenLight.setBoost(this.playing ? 1.35 : 1);
    };
    scene.events.on('furniture-interact', this._onInteract);
    scene.events.on('avatar-play', this._onAvatarPlay);

    // --- Laços de animação
    this._ledTimer = scene.time.addEvent({ delay: 120, loop: true, callback: () => this.drawLeds() });
    this._gameTimer = scene.time.addEvent({ delay: 66, loop: true, callback: () => this.stepScreen() });
    this.drawLeds();

    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  setPower(on) {
    if (this.on === on) return;
    this.on = on;
    this.booting = on ? 12 : 0;
    if (on) this.game.reset();
    this.scrImg.setVisible(on);
    this.screenLight.setOn(on);
    this.caseLight.setOn(on);
    this.screenGlow.setData('on', on);
    this.lighting.refreshGlows();
    this.drawLeds();
    this.scene.events.emit('pc-gamer:power', { on });
  }

  drawLeds() {
    this.ledImg.setVisible(this.on);
    if (!this.on) return;
    // jogando, o arco-íris corre no dobro da velocidade
    this.ledFrame = (this.ledFrame + (this.playing ? 2 : 1)) % RAINBOW_HEX.length;
    this.ledImg.setFrame(this.ledFrame);
    // luz do gabinete acompanha o arco-íris
    this.caseLight.setColor(RAINBOW_HEX[this.ledFrame]);
  }

  stepScreen() {
    if (!this.on) return;
    if (this.booting > 0) {
      // tela de boot: X da marca e barra enchendo (12 quadros)
      this.booting--;
      const f = 11 - this.booting;
      this.screen.render((blit) => blit('ship_boot', f, 0, 0));
      this.screenLight.setColor(0xe83b3b);
    } else {
      this.game.step();
      this.screen.render((blit) => this.game.draw(blit));
      this.screenLight.setColor(this.game.lightColor());
      // tremidinha da luz quando algo explode
      const flick = this.game.flash > 0 ? 1.4 : 1 + Math.sin(this.game.tick / 3) * 0.05;
      this.screenLight.setBoost((this.playing ? 1.35 : 1) * flick);
    }
  }

  destroy() {
    this._ledTimer?.remove();
    this._gameTimer?.remove();
    this.scene.events.off('furniture-interact', this._onInteract);
    this.scene.events.off('avatar-play', this._onAvatarPlay);
    this.screen.destroy();
  }
}
