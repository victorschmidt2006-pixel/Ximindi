// Monta e mostra os ANDARES de um quarto do construtor: um mapa (Room), uma casca
// (RoomShell) e uma camada de móveis (ItemLayer) por andar. O andar "ativo" é onde
// está o personagem controlado (ou o que o construtor está editando): ele e os de
// baixo aparecem; os de cima ficam escondidos para dar para ver dentro.
import { Room } from '../iso/Room.js';
import { RoomShell } from './RoomShell.js';
import { ItemLayer } from '../catalog/ItemLayer.js';
import { andarCount, andarView, andarHeight } from './andares.js';

export class AndarManager {
  constructor(scene) {
    this.scene = scene;
    this.rooms = [scene.room];
    this.shells = [];
    this.layers = [];
    this.active = 0;
  }

  get count() { return this.rooms.length; }

  /** (Re)monta todos os andares a partir de scene.roomDef. */
  build() {
    const s = this.scene; const def = s.roomDef;
    const n = andarCount(def); const H = andarHeight(def);
    this.rooms[0].load(def);
    for (let k = 1; k < n; k++) {
      const view = andarView(def, k);
      if (this.rooms[k]) this.rooms[k].load(view); else this.rooms[k] = new Room(view);
    }
    this.rooms.length = n;
    while (this.shells.length > n) this.shells.pop().clear();
    while (this.layers.length > n) { const l = this.layers.pop(); l.cancelPlacing(); for (const o of l.objs) o.destroy(); }
    for (let k = 0; k < n; k++) {
      if (!this.shells[k]) this.shells[k] = new RoomShell(s, this.rooms[k]);
      this.shells[k].room = this.rooms[k];
      this.shells[k].andarH = H;
      this.shells[k].rebuild();
      if (!this.layers[k]) this.layers[k] = new ItemLayer(s, this.rooms[k], () => andarView(s.roomDef, k));
      this.layers[k]._room = this.rooms[k];
      this.layers[k].rebuild();
    }
    s.andarRooms = this.rooms;
    this.setActive(Math.min(this.active, n - 1));
  }

  setActive(k) {
    const s = this.scene;
    if (k !== this.active) this.layers[this.active]?.cancelPlacing();
    this.active = k;
    s.room = this.rooms[k];
    s.shell = this.shells[k];
    s.items = this.layers[k];
    this.shells.forEach((sh, j) => sh.setVisible(j <= k));
    this.layers.forEach((l, j) => l.setVisible(j <= k));
    this.syncActors();
    s.events.emit('andar-active', k);
  }

  /** Esconde quem está num andar escondido. */
  syncActors() {
    const ctl = this.scene.avatars;
    for (const a of [ctl?.owner, ctl?.girlfriend]) {
      if (!a) continue;
      const v = (a.andar ?? 0) <= this.active;
      a.root.setVisible(v);
      a.shadow.setVisible(v && !a.seat);
    }
  }
}
