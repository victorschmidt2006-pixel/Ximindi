import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { P } from '../art/palette.js';
import { rText, rButton } from '../ui/retro.js';
import { openRoomsWindow } from '../editor/roomsWindow.js';

/** Interface por cima do quarto: nome do quarto e botão dia/noite (visual retrô). */
export class UIScene extends Phaser.Scene {
  constructor() { super(SCENES.UI); }

  create() {
    const { width: W } = this.scale;
    const room = this.scene.get(SCENES.ROOM);

    // Placa do nome do quarto
    this.plate = this.add.container(0, 0);
    this.setRoomName(room?.roomDef?.name ?? 'Ximindi');

    this.makeDayNightButton(W - 132, 12);
    rButton(this, W - 132 - 146, 12, 140, 38, { icon: 'quartos', text: 'quartos' }, () => this.openRooms(), { tip: 'meus quartos: entrar, criar, apagar' });
    this.buildBtn = rButton(this, W - 132 - 146 - 156, 12, 150, 38, { icon: 'construir', text: 'construir' }, () => this.toggleBuild(), { variant: 'red', tip: 'editar planta, pisos, paredes e alturas' });
    const bx = W - 132 - 146 - 156;
    rButton(this, bx - 146, 12, 140, 38, { icon: 'sacola', text: 'catálogo' }, () => this.openCatalog(0), { tip: 'móveis e objetos para o quarto' });
    rButton(this, bx - 292, 12, 140, 38, { icon: 'caixa', text: 'inventário' }, () => this.openCatalog(1), { tip: 'itens guardados' });
    this.placeHint = rText(this, W / 2, 66, 'clique para pôr · G gira · Esc ou botão direito cancela', { outline: true, color: P.gold }).setOrigin(0.5, 0).setVisible(false);
    if (room) {
      room.events.on('placing', (p) => this.placeHint.setVisible(!!p));
      room.events.on('items-dropped', (ids) => room.flash(`${ids.length} item(ns) sem lugar voltaram para o inventário`));
      room.events.on('open-rooms', () => this.openRooms());
      room.events.on('room-renamed', (n) => this.setRoomName(n));
      room.events.on('editor-open', (on) => this.buildBtn.setLabel(on ? 'fechar' : 'construir'));
    }
  }

  setRoomName(name) {
    this.plate.removeAll(true);
    const t = rText(this, 28, 17, name, { outline: true });
    const w = Math.ceil(t.width) + 32;
    this.plate.add(this.add.nineslice(12, 12, 'retro_titulo', undefined, w, 34, 6, 6, 6, 6).setOrigin(0));
    this.plate.add(t);
    this.plate.add(rText(this, 24 + w, 20, 'clique no chão para andar', { outline: true, color: P.mist }).setAlpha(0.8));
  }

  openRooms(msg) {
    const room = this.scene.get(SCENES.ROOM);
    if (room) openRoomsWindow(this, room, msg);
  }

  openCatalog(mode) {
    const room = this.scene.get(SCENES.ROOM);
    if (!room) return;
    if (!room.openCatalog(mode)) this.openRooms('os móveis do catálogo vão nos quartos que você constrói. crie um quarto novo!');
  }

  toggleBuild() {
    const room = this.scene.get(SCENES.ROOM);
    if (!room) return;
    if (!room.toggleEditor()) this.openRooms('o quarto do Ximindi é fixo. crie um quarto novo para construir!');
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
