import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { GAME } from '../config.js';
import { HEX } from '../art/palette.js';
import { addPanel } from '../assets.js';

/** Interface por cima do quarto: nome do quarto, dica e botão dia/noite. */
export class UIScene extends Phaser.Scene {
  constructor() { super(SCENES.UI); }

  create() {
    const { width: W, height: H } = this.scale;
    const room = this.scene.get(SCENES.ROOM);

    // Faixa do nome do quarto
    addPanel(this, 12, 12, 230, 34).setOrigin(0).setAlpha(0.9);
    this.add.text(24, 20, room?.roomDef?.name ?? 'Ximindi', {
      fontFamily: GAME.font, fontSize: '16px', color: HEX.white, fontStyle: 'bold',
    });

    this.add.text(W / 2, H - 18, 'clique no chão para andar', {
      fontFamily: GAME.font, fontSize: '13px', color: HEX.mist,
    }).setOrigin(0.5).setAlpha(0.7);

    this.makeDayNightButton(W - 60, 30);
  }

  makeDayNightButton(x, y) {
    const box = addPanel(this, x, y, 96, 34).setAlpha(0.95);
    const hover = addPanel(this, x, y, 96, 34, true).setVisible(false);
    const icon = this.add.image(x - 28, y, 'ui_icon_day');
    const label = this.add.text(x + 10, y, '', {
      fontFamily: GAME.font, fontSize: '13px', color: HEX.white, fontStyle: 'bold',
    }).setOrigin(0.5);

    const draw = () => {
      const night = this.registry.get(REG.IS_NIGHT) === true;
      icon.setTexture(night ? 'ui_icon_night' : 'ui_icon_day');
      label.setText(night ? 'noite' : 'dia');
    };
    draw();

    box.setInteractive({ useHandCursor: true })
      .on('pointerover', () => hover.setVisible(true))
      .on('pointerout', () => hover.setVisible(false))
      .on('pointerdown', () => {
        const night = !(this.registry.get(REG.IS_NIGHT) === true);
        this.registry.set(REG.IS_NIGHT, night);
        this.game.events.emit(EVENTS.DAYNIGHT, night);
        draw();
      });
    this.children.bringToTop(icon);
    this.children.bringToTop(label);
    // Atalho de teclado: N
    this.input.keyboard.on('keydown-N', () => box.emit('pointerdown'));
  }
}
