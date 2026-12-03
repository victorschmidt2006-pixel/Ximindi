import Phaser from 'phaser';
import { SCENES } from './keys.js';
import { GAME } from '../config.js';
import { P, HEX } from '../art/palette.js';
import { listThemes } from '../themes/registry.js';
import { queueThemeAssets } from '../themes/loader.js';
import { BASE_ASSETS } from '../assets.js';
import { queueAvatarAssets } from '../avatars/assets.js';

/**
 * Tela de carregamento: logo Ximindi + gatinho mascote animado
 * (pisca, mexe a orelha, LED do fone pulsando) e barra de progresso.
 * Carrega todos os assets do jogo e depois abre o quarto.
 */
export class LoadingScene extends Phaser.Scene {
  constructor() { super(SCENES.LOADING); }

  preload() {
    const { width: W, height: H } = this.scale;
    this.startedAt = this.time.now;

    // Fundo: azul-noite com brilho vermelho atrás do gato
    this.add.rectangle(0, 0, W, H, P.navy).setOrigin(0);
    const glow = this.add.graphics();
    [[150, P.plum, 0.35], [110, P.bloodDark, 0.35], [70, P.redDark, 0.25]].forEach(([r, c, a]) => {
      glow.fillStyle(c, a).fillCircle(W / 2, H * 0.4, r);
    });
    this.tweens.add({ targets: glow, alpha: 0.6, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });

    // Faíscas vermelhas subindo
    this.add.particles(0, 0, '__WHITE', {
      x: { min: W / 2 - 160, max: W / 2 + 160 },
      y: H * 0.62,
      lifespan: 1800,
      speedY: { min: -40, max: -15 },
      speedX: { min: -8, max: 8 },
      scale: { start: 3, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [P.red, P.coral, P.orange],
      frequency: 120,
    });

    // Mascote
    this.cat = this.add.sprite(W / 2, H * 0.4, 'mascot', 0).setScale(4);
    this.tweens.add({ targets: this.cat, y: this.cat.y - 6, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.InOut' });
    this.catState = 0; // 0 parado, 1 piscando, 2 orelha
    this.led = 0;
    this.time.addEvent({ delay: 450, loop: true, callback: () => { this.led ^= 1; this.updateCat(); } });
    this.time.addEvent({ delay: 2200, loop: true, callback: () => this.blinkOrTwitch() });

    // Logo
    this.add.image(W / 2, H * 0.74, 'logo').setScale(3);

    // Barra de progresso
    const bw = 300; const bh = 12; const bx = W / 2 - bw / 2; const by = H * 0.86;
    this.add.rectangle(bx - 3, by - 3, bw + 6, bh + 6, P.ink).setOrigin(0);
    this.add.rectangle(bx, by, bw, bh, P.plum).setOrigin(0);
    const bar = this.add.rectangle(bx, by, 1, bh, P.red).setOrigin(0);
    const shine = this.add.rectangle(bx, by, 1, 3, P.coral).setOrigin(0);
    this.label = this.add.text(W / 2, by + 26, 'carregando…', {
      fontFamily: GAME.font, fontSize: '14px', color: HEX.mist,
    }).setOrigin(0.5);
    this.load.on('progress', (v) => { bar.width = Math.max(1, bw * v); shine.width = bar.width; });

    // Fila de assets do jogo
    this.load.setPath('assets/sprites/');
    BASE_ASSETS.forEach((a) => queueThemeAssets(this, [a]));
    listThemes().forEach((t) => queueThemeAssets(this, t.assets ?? []));
    queueAvatarAssets(this);
  }

  updateCat() {
    this.cat.setFrame(this.catState * 2 + this.led);
  }

  blinkOrTwitch() {
    this.catState = Math.random() < 0.7 ? 1 : 2;
    this.updateCat();
    this.time.delayedCall(this.catState === 1 ? 140 : 260, () => { this.catState = 0; this.updateCat(); });
  }

  create() {
    this.label.setText('pronto!');
    const wait = Math.max(0, GAME.minLoadingMs - (this.time.now - this.startedAt));
    this.time.delayedCall(wait, () => {
      this.cameras.main.fadeOut(400, 46, 34, 47);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start(SCENES.ROOM);
        this.scene.launch(SCENES.UI);
      });
    });
  }
}
