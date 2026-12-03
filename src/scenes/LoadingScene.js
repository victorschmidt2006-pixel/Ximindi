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
    const catY = H * 0.36;

    // Fundo (ui/carregamento/fundo.png, 320x180 ampliado 4x) e estrelinhas piscando
    this.add.image(W / 2, H / 2, 'load_bg').setDisplaySize(W, H);
    for (let i = 0; i < 40; i++) {
      const st = this.add.image(Math.random() * W, Math.random() * H * 0.9, 'load_star', Math.random() < 0.3 ? 1 : 0)
        .setScale(4).setAlpha(0.2 + Math.random() * 0.5);
      this.tweens.add({
        targets: st, alpha: 0.05, yoyo: true, repeat: -1,
        duration: 800 + Math.random() * 1600, delay: Math.random() * 1500,
      });
    }

    // Brilho vermelho pulsando atrás do gato
    const glow = this.add.image(W / 2, catY, 'load_glow').setScale(4).setBlendMode('ADD').setAlpha(0.35);
    this.tweens.add({ targets: glow, alpha: 0.2, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.InOut' });

    // Faíscas vermelhas subindo
    this.add.particles(0, 0, 'fx_spark', {
      x: { min: W / 2 - 260, max: W / 2 + 260 },
      y: { min: catY + 120, max: catY + 200 },
      lifespan: 2400,
      speedY: { min: -45, max: -15 },
      speedX: { min: -10, max: 10 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [P.red, P.coral, P.pinkRed, P.orange],
      blendMode: 'ADD',
      frequency: 90,
    });

    // Mascote (pixel art feita a partir da arte oficial do canal)
    const scale = Math.max(2, Math.floor(H / 240));
    this.cat = this.add.sprite(W / 2, catY, 'mascot', 0).setScale(scale);
    this.catGlow = this.add.image(W / 2, catY, 'mascot-glow').setScale(scale).setBlendMode('ADD').setAlpha(0);
    this.tweens.add({ targets: [this.cat, this.catGlow], y: catY - 8, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
    // LED do fone pulsando
    this.tweens.add({ targets: this.catGlow, alpha: 0.85, yoyo: true, repeat: -1, duration: 650, ease: 'Sine.InOut' });
    // Piscar de vez em quando
    this.time.addEvent({ delay: 2600, loop: true, callback: () => this.blink() });

    // Logo
    this.add.image(W / 2, H * 0.74, 'logo').setScale(scale);

    // Barra de progresso (moldura + barra cheia recortada conforme o progresso)
    const by = H * 0.86;
    this.add.image(W / 2, by, 'load_bar_frame');
    const bar = this.add.image(W / 2 - 210, by, 'load_bar_fill').setOrigin(0, 0.5);
    bar.setCrop(0, 0, 0, 14);
    this.label = this.add.text(W / 2, by + 34, 'carregando…', {
      fontFamily: GAME.font, fontSize: '18px', color: HEX.mist,
    }).setOrigin(0.5);
    this.load.on('progress', (v) => bar.setCrop(0, 0, Math.round(420 * v), 14));

    // Fila de assets do jogo
    this.load.setPath('assets/');
    BASE_ASSETS.forEach((a) => queueThemeAssets(this, [a]));
    listThemes().forEach((t) => queueThemeAssets(this, t.assets ?? []));
    queueAvatarAssets(this);
  }

  blink() {
    this.cat.setFrame(1);
    this.time.delayedCall(150, () => this.cat.setFrame(0));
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
