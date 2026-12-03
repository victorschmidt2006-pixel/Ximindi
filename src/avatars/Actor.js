import { P, HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { depthFor, directionBetween, gridToScreen } from '../iso/IsoMath.js';
import { findPath } from '../iso/Pathfinder.js';

/** Linhas das spritesheets: 0 SE, 1 SW, 2 NE, 3 NW. */
export const ROW = { SE: 0, SW: 1, NE: 2, NW: 3 };
// directionBetween (0..7, horário a partir do "norte da tela") -> linha
const DIR8_TO_ROW = [ROW.NE, ROW.NE, ROW.SE, ROW.SE, ROW.SE, ROW.SW, ROW.SW, ROW.NW];

/**
 * Base de todo personagem que anda no quarto: posição na grade, caminhada
 * pelo A*, direção, relógio de animação, sombra e plaquinha de nome.
 * Subclasses (Avatar, OwnerCat) criam os sprites e implementam applyFrame().
 *
 * Interface usada pela RoomScene (mesma do PlaceholderWalker):
 *   currentTile, followPath(path)
 */
export class Actor {
  constructor(scene, room, tile, { speed = 3.2, name = '', meta }) {
    this.scene = scene;
    this.room = room;
    this.meta = meta;
    this.tile = { ...tile };
    this.speed = speed; // tiles por segundo
    this.row = ROW.SE;
    this.state = 'idle';
    this.anim = 'idle';
    this.animTime = 0;
    this.onAnimDone = null;
    this.name = name;

    const sc = meta.scale ?? 1; this.sc = sc;
    this.shadow = scene.add.ellipse(0, 0, 26 * sc, 11 * sc, P.ink, 0.35);
    this.root = scene.add.container(0, 0);
    this.label = this.makeLabel(name);

    this.place(this.tile.gx, this.tile.gy);
    this._update = (t, dt) => this.update(t, dt);
    scene.events.on('update', this._update);
  }

  makeLabel(name) {
    if (!name) return null;
    const t = this.scene.add.text(0, -72 * this.sc, name, {
      fontFamily: GAME.font, fontSize: `${Math.round(11 * this.sc * 0.75)}px`, color: HEX.white, fontStyle: 'bold',
      stroke: HEX.ink, strokeThickness: 4,
    }).setOrigin(0.5, 1);
    this.root.add(t);
    return t;
  }

  // ---- posição -------------------------------------------------------------
  place(gx, gy) {
    const z = this.room.heightAt(Math.round(gx), Math.round(gy));
    const p = gridToScreen(gx, gy, z);
    this.x = p.x; this.y = p.y;
    this.shadow.setPosition(p.x, p.y).setDepth(depthFor(gx, gy, 10));
    this.root.setPosition(p.x, p.y).setDepth(depthFor(gx, gy, 50));
    this.onMoved?.(gx, gy);
  }

  get currentTile() {
    return this.pos ? { gx: Math.round(this.pos.gx), gy: Math.round(this.pos.gy) } : { ...this.tile };
  }

  face(dirName) { if (dirName in ROW) this.row = ROW[dirName]; }

  /** Segue uma lista de tiles (saída de findPath, sem o tile inicial). */
  followPath(path, onArrive) {
    this.stopActions();
    if (this.chain) { this.chain.stop(); this.chain = null; }
    const from = this.currentTile;
    this.place(from.gx, from.gy);
    this.tile = from;
    if (!path || !path.length) { this.setState('idle'); onArrive?.(); return; }
    const pos = { gx: from.gx, gy: from.gy };
    this.pos = pos;
    let prev = from;
    this.setState('walk');
    const steps = path.map((t) => {
      const a = prev; prev = t;
      return {
        targets: pos, gx: t.gx, gy: t.gy,
        duration: Math.hypot(t.gx - a.gx, t.gy - a.gy) * (1000 / this.speed),
        onStart: () => { this.row = DIR8_TO_ROW[directionBetween(a, t)]; },
        onUpdate: () => this.place(pos.gx, pos.gy),
        onComplete: () => { this.tile = { gx: t.gx, gy: t.gy }; },
      };
    });
    this.chain = this.scene.tweens.chain({
      tweens: steps,
      onComplete: () => { this.pos = null; this.chain = null; this.setState('idle'); onArrive?.(); },
    });
  }

  /** Anda até um tile (A* da base). */
  walkTo(goal, onArrive) {
    const path = findPath((x, y) => this.room.isWalkable(x, y), this.currentTile, goal);
    this.followPath(path, onArrive);
  }

  // ---- estados e animação ---------------------------------------------------
  /** Estados: idle, walk, sit, play, wave, dance, lie, stretch (os 4 últimos dependem do personagem). */
  setState(state, { anim = state, onDone } = {}) {
    const wasPlaying = this.state === 'play';
    this.state = state;
    this.playAnim(this.meta.anims[anim] ? anim : 'idle', onDone);
    if (wasPlaying !== (state === 'play')) {
      this.scene.events.emit('avatar-play', { playing: state === 'play', avatar: this, isOwner: !!this.isOwnerSkin });
    }
    this.onStateChanged?.(state);
  }

  playAnim(name, onDone) { this.anim = name; this.animTime = 0; this.onAnimDone = onDone ?? null; this.applyFrame(this.frameName()); }

  /** Interrompe sentar/dançar etc. antes de andar. */
  stopActions() { if (this.state !== 'walk' && this.state !== 'idle') this.setState('idle'); }

  frameName() {
    const a = this.meta.anims[this.anim];
    const n = a.frames.length;
    let i = Math.floor((this.animTime / 1000) * a.fps);
    if (a.repeat === -1) i %= n; else i = Math.min(i, n - 1);
    return a.frames[i];
  }

  frameIndex(name) { return this.row * this.meta.frames.length + this.meta.frames.indexOf(name); }

  update(_t, dt) {
    if (!this.root.active) return;
    this.animTime += dt;
    const a = this.meta.anims[this.anim];
    if (a.repeat !== -1 && (this.animTime / 1000) * a.fps >= a.frames.length) {
      const cb = this.onAnimDone; this.onAnimDone = null;
      if (cb) cb(); else if (this.state !== 'idle' && this.state !== 'walk') this.setState('idle');
    }
    this.applyFrame(this.frameName());
    this.tick?.(_t, dt);
  }

  // ---- ações comuns ----------------------------------------------------------
  wave() { if (this.state === 'walk') return; this.setState('wave'); }
  sit(facing) { if (facing) this.face(facing); this.setState('sit'); }
  play(facing) { if (facing) this.face(facing); this.setState('play', { anim: this.meta.anims.play ? 'play' : 'sit' }); }

  /** Vai até um assento (contrato 'furniture-interact' da RoomScene) e senta/joga. */
  useSeat({ seat, approach, facing, action }) {
    const goTo = approach ?? seat;
    this.walkTo(goTo, () => {
      const finish = () => (action === 'play' ? this.play(facing) : this.sit(facing));
      const here = this.currentTile;
      if (seat && (seat.gx !== here.gx || seat.gy !== here.gy)) this.followPath([seat], finish);
      else finish();
    });
  }

  destroy() {
    this.scene.events.off('update', this._update);
    this.chain?.stop();
    this.shadow.destroy();
    this.root.destroy();
  }
}
