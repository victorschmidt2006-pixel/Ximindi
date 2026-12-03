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

    this.drawBackground(W, H, catY);

    // Brilho vermelho pulsando atrás do gato
    const glow = this.add.graphics().setBlendMode('ADD');
    [[200, P.bloodDark, 0.35], [140, P.redDark, 0.25]].forEach(([r, c, a]) => {
      glow.fillStyle(c, a).fillCircle(W / 2, catY, r);
    });
    this.tweens.add({ targets: glow, alpha: 0.55, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.InOut' });

    // Faíscas vermelhas subindo (quadradinhos de pixel)
    this.add.particles(0, 0, '__WHITE', {
      x: { min: W / 2 - 260, max: W / 2 + 260 },
      y: { min: catY + 120, max: catY + 200 },
      lifespan: 2400,
      speedY: { min: -45, max: -15 },
      speedX: { min: -10, max: 10 },
      scale: { start: 4, end: 0 },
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

    // Barra de progresso
    const bw = 420; const bh = 14; const bx = W / 2 - bw / 2; const by = H * 0.86;
    this.add.rectangle(bx - 4, by - 4, bw + 8, bh + 8, P.ink).setOrigin(0).setStrokeStyle(2, P.redDark);
    this.add.rectangle(bx, by, bw, bh, P.plum).setOrigin(0);
    const bar = this.add.rectangle(bx, by, 1, bh, P.red).setOrigin(0);
    const shine = this.add.rectangle(bx, by, 1, 4, P.coral).setOrigin(0);
    const shade = this.add.rectangle(bx, by + bh - 3, 1, 3, P.redDark).setOrigin(0);
    this.label = this.add.text(W / 2, by + 34, 'carregando…', {
      fontFamily: GAME.font, fontSize: '18px', color: HEX.mist,
    }).setOrigin(0.5);
    this.load.on('progress', (v) => {
      bar.width = Math.max(1, bw * v); shine.width = bar.width; shade.width = bar.width;
    });

    // Fila de assets do jogo
    this.load.setPath('assets/sprites/');
    BASE_ASSETS.forEach((a) => queueThemeAssets(this, [a]));
    listThemes().forEach((t) => queueThemeAssets(this, t.assets ?? []));
    queueAvatarAssets(this);
  }

  /** Fundo noturno em faixas (sem gradiente borrado), estrelinhas e vinheta. */
  drawBackground(W, H, cy) {
    const g = this.add.graphics();
    g.fillStyle(P.ink).fillRect(0, 0, W, H);
    // anéis concêntricos em degraus de cor: centro mais claro
    const rings = [[P.plum, 0.95], [P.purple, 0.5]];
    rings.forEach(([c, k]) => g.fillStyle(c).fillEllipse(W / 2, cy + 40, W * k * 1.3, H * k * 1.6));
    // pontilhado na borda de cada anel (transição em dither de pixel)
    for (let i = 0; i < 500; i++) {
      const a = Math.random() * Math.PI * 2;
      const [, k] = rings[Math.floor(Math.random() * rings.length)];
      const rx = (W * k * 1.3) / 2; const ry = (H * k * 1.6) / 2;
      const x = Math.round((W / 2 + Math.cos(a) * rx) / 4) * 4;
      const y = Math.round((cy + 40 + Math.sin(a) * ry) / 4) * 4;
      g.fillStyle(P.ink, 0.5).fillRect(x, y, 4, 4);
    }
    // estrelinhas que piscam
    for (let i = 0; i < 40; i++) {
      const s = this.add.rectangle(Math.random() * W, Math.random() * H * 0.9, 4, 4, Math.random() < 0.3 ? P.coral : P.mist)
        .setAlpha(0.2 + Math.random() * 0.5);
      this.tweens.add({
        targets: s, alpha: 0.05, yoyo: true, repeat: -1,
        duration: 800 + Math.random() * 1600, delay: Math.random() * 1500,
      });
    }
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
