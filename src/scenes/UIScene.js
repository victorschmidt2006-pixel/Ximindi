import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { GAME } from '../config.js';
import { P, HEX } from '../art/palette.js';

/** Interface por cima do quarto: nome do quarto, dica e botão dia/noite. */
export class UIScene extends Phaser.Scene {
  constructor() { super(SCENES.UI); }

  create() {
    const { width: W, height: H } = this.scale;
    const room = this.scene.get(SCENES.ROOM);

    // Faixa do nome do quarto
    this.add.rectangle(12, 12, 230, 34, P.ink, 0.85).setOrigin(0).setStrokeStyle(2, P.red);
    this.add.text(24, 20, room?.roomDef?.name ?? 'Ximindi', {
      fontFamily: GAME.font, fontSize: '16px', color: HEX.white, fontStyle: 'bold',
    });

    this.add.text(W / 2, H - 18, 'clique no chão para andar', {
      fontFamily: GAME.font, fontSize: '13px', color: HEX.mist,
    }).setOrigin(0.5).setAlpha(0.7);

    this.makeDayNightButton(W - 60, 30);
  }

  makeDayNightButton(x, y) {
    const box = this.add.rectangle(x, y, 84, 34, P.ink, 0.9).setStrokeStyle(2, P.red);
    const icon = this.add.graphics({ x: x - 22, y });
    const label = this.add.text(x + 10, y, '', {
      fontFamily: GAME.font, fontSize: '13px', color: HEX.white, fontStyle: 'bold',
    }).setOrigin(0.5);

    const draw = () => {
      const night = this.registry.get(REG.IS_NIGHT) === true;
      icon.clear();
      if (night) {
        // Lua
        icon.fillStyle(P.mist).fillCircle(0, 0, 8);
        icon.fillStyle(P.ink).fillCircle(4, -3, 7);
      } else {
        // Sol
        icon.fillStyle(P.gold).fillCircle(0, 0, 6);
        icon.lineStyle(2, P.amber);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          icon.lineBetween(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 11, Math.sin(a) * 11);
        }
      }
      label.setText(night ? 'noite' : 'dia');
    };
    draw();

    box.setInteractive({ useHandCursor: true })
      .on('pointerover', () => box.setFillStyle(P.plum, 0.95))
      .on('pointerout', () => box.setFillStyle(P.ink, 0.9))
      .on('pointerdown', () => {
        const night = !(this.registry.get(REG.IS_NIGHT) === true);
        this.registry.set(REG.IS_NIGHT, night);
        this.game.events.emit(EVENTS.DAYNIGHT, night);
        draw();
      });
    // Atalho de teclado: N
    this.input.keyboard.on('keydown-N', () => box.emit('pointerdown'));
  }
}
