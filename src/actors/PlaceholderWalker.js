import { P } from '../art/palette.js';
import { depthFor, directionBetween } from '../iso/IsoMath.js';

/**
 * Marcador PROVISÓRIO que anda pela grade (só para testar o A*).
 * A thread dos avatares troca isto pela classe Avatar; a interface
 * (tile, followPath) é a mesma que o avatar deve oferecer.
 */
export class PlaceholderWalker {
  constructor(scene, room, tile, { speed = 4 } = {}) {
    this.scene = scene;
    this.room = room;
    this.tile = { ...tile };
    this.speed = speed; // tiles por segundo
    this.dir = 4;

    const g = scene.add.graphics();
    g.fillStyle(P.ink, 0.35).fillEllipse(0, 0, 26, 12);
    this.shadow = g;
    this.body = scene.add.container(0, 0);
    const b = scene.add.graphics();
    b.fillStyle(P.ink).fillRoundedRect(-9, -40, 18, 38, 8);
    b.fillStyle(P.red).fillRoundedRect(-7, -38, 14, 34, 6);
    b.fillStyle(P.coral).fillRect(-4, -34, 3, 10);
    this.body.add(b);
    this.place(this.tile.gx, this.tile.gy);
    scene.tweens.add({ targets: b, y: -3, yoyo: true, repeat: -1, duration: 400, ease: 'Sine.InOut' });
  }

  place(gx, gy) {
    const p = this.room.toScreen(gx, gy);
    this.shadow.setPosition(p.x, p.y).setDepth(depthFor(gx, gy, 10));
    this.body.setPosition(p.x, p.y).setDepth(depthFor(gx, gy, 50));
  }

  /** Tile atual (arredondado, mesmo no meio de um passo). */
  get currentTile() {
    return this.pos ? { gx: Math.round(this.pos.gx), gy: Math.round(this.pos.gy) } : { ...this.tile };
  }

  /** Segue uma lista de tiles (saída de findPath, sem o tile inicial). */
  followPath(path) {
    if (this.chain) this.chain.stop();
    const from = this.currentTile;
    if (this.pos) this.place(from.gx, from.gy);
    this.tile = from;
    if (!path.length) return;
    const pos = { gx: from.gx, gy: from.gy };
    this.pos = pos;
    let prev = from;
    const steps = path.map((t) => {
      const a = prev;
      prev = t;
      return {
        targets: pos, gx: t.gx, gy: t.gy,
        duration: Math.hypot(t.gx - a.gx, t.gy - a.gy) * (1000 / this.speed),
        onStart: () => { this.dir = directionBetween(a, t); },
        onUpdate: () => this.place(pos.gx, pos.gy),
        onComplete: () => { this.tile = { gx: t.gx, gy: t.gy }; },
      };
    });
    this.chain = this.scene.tweens.chain({ tweens: steps });
  }
}
