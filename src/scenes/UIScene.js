import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { P } from '../art/palette.js';
import { rText, rButton } from '../ui/retro.js';

/** Interface por cima do quarto: nome do quarto e botão dia/noite (visual retrô). */
export class UIScene extends Phaser.Scene {
  constructor() { super(SCENES.UI); }

  create() {
    const { width: W } = this.scale;
    const room = this.scene.get(SCENES.ROOM);

    // Placa do nome do quarto
    const name = room?.roomDef?.name ?? 'Ximindi';
    const t = rText(this, 0, 0, name, { outline: true });
    const w = Math.ceil(t.width) + 32;
    this.add.nineslice(12, 12, 'retro_titulo', undefined, w, 34, 6, 6, 6, 6).setOrigin(0);
    t.setPosition(28, 17);
    this.children.bringToTop(t);
    rText(this, 24 + w, 20, 'clique no chão para andar', { outline: true, color: P.mist }).setAlpha(0.8);

    this.makeDayNightButton(W - 132, 12);
  }

  makeDayNightButton(x, y) {
    const label = () => (this.registry.get(REG.IS_NIGHT) === true ? 'noite' : 'dia');
    const img = () => (this.registry.get(REG.IS_NIGHT) === true ? 'ui_icon_night' : 'ui_icon_day');
    const toggle = () => {
      const night = !(this.registry.get(REG.IS_NIGHT) === true);
      this.registry.set(REG.IS_NIGHT, night);
      this.game.events.emit(EVENTS.DAYNIGHT, night);
      btn.setLabel(`${label()} [N]`);
      btn.icon.setTexture(img());
    };
    const btn = rButton(this, x, y, 120, 38, { image: img(), text: `${label()} [N]` }, toggle, { tip: 'alternar dia e noite' });
    this.input.keyboard.on('keydown-N', toggle);
  }
}
