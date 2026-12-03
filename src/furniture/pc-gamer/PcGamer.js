// PC gamer "vivo": LEDs RGB animados (gabinete, fans, teclado, mouse, fita da mesa),
// tela com o minijogo de navezinha, luz da tela que ilumina parede e avatar à noite,
// clique liga/desliga e reação ao avatar jogando.
//
// Eventos (RoomScene.events):
//   escuta 'furniture-interact' {id:'pc-gamer', action:'play'} -> liga o PC
//   escuta 'avatar-play' {playing}                              -> tela/LED mais fortes
//   emite  'pc-gamer:power' {on}                                -> alguém ligou/desligou

import Phaser from 'phaser';
import { ShipGame } from './ShipGame.js';
import { getLighting } from '../../lighting/LightingSystem.js';

// Arco-íris só com cores da Resurrect 64
const RAINBOW = [
  '#e83b3b', '#fb6b1d', '#f79617', '#f9c22b', '#91db69', '#1ebc73',
  '#30e1b9', '#8fd3ff', '#4d9be6', '#a884f3', '#905ea9', '#f04f78',
].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);

const RAINBOW_HEX = [0xe83b3b, 0xfb6b1d, 0xf79617, 0xf9c22b, 0x91db69, 0x1ebc73, 0x30e1b9, 0x8fd3ff, 0x4d9be6, 0xa884f3, 0x905ea9, 0xf04f78];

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
    const fw = meta.frameWidth;
    const fh = meta.frameHeight;
    const ax = meta.anchor.x;
    const ay = meta.anchor.y;
    const baseDepth = sprite.depth;
    // canto de cima-esquerda do quadro do sprite na tela
    this.left = Math.round(sprite.x - ax);
    this.top = Math.round(sprite.y - ay);

    // --- LEDs: textura de canvas do tamanho do quadro, desenhada por cima
    this.ledTex = scene.textures.createCanvas(`pc-leds-${this.id}`, fw, fh);
    this.ledCtx = this.ledTex.getContext();
    this.ledData = this.ledCtx.createImageData(fw, fh);
    this.leds = meta.leds.map((l) => ({ x: l.x + ax, y: l.y + ay, p: l.p }));
    this.ledImg = scene.add
      .image(this.left, this.top, this.ledTex.key)
      .setOrigin(0, 0)
      .setDepth(baseDepth + 1)
      .setData('emissive', true);

    // --- Tela: buffer do minijogo + textura inclinada (face isométrica)
    const s = meta.screen;
    // minijogo em pixels de 2x2 (visual "poucos pixels" mesmo na tela grande)
    this.game = new ShipGame(Math.floor(s.w / 2), Math.floor(s.h / 2));
    const th = s.h + Math.ceil(s.w / 2) + 1;
    this.scrTex = scene.textures.createCanvas(`pc-screen-${this.id}`, s.w, th);
    this.scrCtx = this.scrTex.getContext();
    this.scrData = this.scrCtx.createImageData(s.w, th);
    this.scrImg = scene.add
      .image(sprite.x + s.x, sprite.y + s.y, this.scrTex.key)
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

    // --- Clique liga/desliga
    sprite.setInteractive({ pixelPerfect: true, useHandCursor: true });
    sprite.on('pointerdown', () => this.setPower(!this.on));
    // a tela e os LEDs ficam por cima do sprite: clicar neles também alterna
    this.scrImg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setPower(!this.on));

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
    this._ledTimer = scene.time.addEvent({ delay: 70, loop: true, callback: () => this.drawLeds() });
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
    const d = this.ledData.data;
    d.fill(0);
    if (this.on) {
      this.hue += this.playing ? 0.05 : 0.025;
      const fw = this.ledData.width;
      for (const l of this.leds) {
        const idx = Math.floor((((l.p + this.hue) % 1) + 1) % 1 * RAINBOW.length);
        const [r, g, b] = RAINBOW[idx];
        const i = (l.y * fw + l.x) * 4;
        if (i < 0 || i >= d.length) continue;
        d[i] = r;
        d[i + 1] = g;
        d[i + 2] = b;
        d[i + 3] = 255;
      }
      // luz do gabinete acompanha o arco-íris
      this.caseLight.setColor(RAINBOW_HEX[Math.floor((this.hue % 1) * RAINBOW_HEX.length)]);
    }
    this.ledCtx.putImageData(this.ledData, 0, 0);
    this.ledTex.refresh();
  }

  stepScreen() {
    if (!this.on) return;
    const s = this.meta.screen;
    const d = this.scrData.data;
    const W = this.scrData.width;
    d.fill(0);
    const gw = this.game.w;
    const gh = this.game.h;
    const plot = (x, y, hex) => {
      if (x < 0 || y < 0 || x >= gw || y >= gh) return;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      for (let j = 0; j < 2; j++)
        for (let i2 = 0; i2 < 2; i2++) {
          const X = x * 2 + i2;
          const Y = y * 2 + j;
          const i = ((Y + Math.floor(X / 2)) * W + X) * 4; // inclinação isométrica
          d[i] = r;
          d[i + 1] = g;
          d[i + 2] = b;
          d[i + 3] = 255;
        }
    };

    if (this.booting > 0) {
      // tela de boot: fundo escuro e barra vermelha de carregamento com o "X" da marca
      this.booting--;
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) plot(x, y, '#2e222f');
      const cx = Math.floor(gw / 2);
      const cy = Math.floor(gh / 2) - 3;
      for (let i = -3; i <= 3; i++) {
        plot(cx + i, cy + i, '#e83b3b');
        plot(cx + i, cy - i, '#e83b3b');
      }
      const prog = Math.floor(((12 - this.booting) / 12) * (gw - 10));
      for (let x = 0; x < gw - 10; x++) plot(5 + x, cy + 6, x < prog ? '#e83b3b' : '#625565');
      this.screenLight.setColor(0xe83b3b);
    } else {
      this.game.step();
      this.game.draw(plot);
      this.screenLight.setColor(this.game.lightColor());
      // tremidinha da luz quando algo explode
      const flick = this.game.flash > 0 ? 1.4 : 1 + Math.sin(this.game.tick / 3) * 0.05;
      this.screenLight.setBoost((this.playing ? 1.35 : 1) * flick);
    }
    this.scrCtx.putImageData(this.scrData, 0, 0);
    this.scrTex.refresh();
  }

  destroy() {
    this._ledTimer?.remove();
    this._gameTimer?.remove();
    this.scene.events.off('furniture-interact', this._onInteract);
    this.scene.events.off('avatar-play', this._onAvatarPlay);
    if (this.scene.textures.exists(this.ledTex.key)) this.scene.textures.remove(this.ledTex.key);
    if (this.scene.textures.exists(this.scrTex.key)) this.scene.textures.remove(this.scrTex.key);
  }
}
