import { P, HEX } from '../art/palette.js';
import { GAME } from '../config.js';
import { depthFor, directionBetween, gridToScreen } from '../iso/IsoMath.js';
import { findPath } from '../iso/Pathfinder.js';
import { findPathMulti } from '../iso/MultiPath.js';
import { rText } from '../ui/retro.js';

/** Linhas das spritesheets: 0 SE, 1 SW, 2 NE, 3 NW. */
export const ROW = { SE: 0, SW: 1, NE: 2, NW: 3 };
// directionBetween (0..7, horário a partir do "norte da tela") -> linha
const DIR8_TO_ROW = [ROW.NE, ROW.NE, ROW.SE, ROW.SE, ROW.SE, ROW.SW, ROW.SW, ROW.NW];

/**
 * Base de todo personagem que anda no quarto: posição na grade, caminhada
 * pelo A*, direção, relógio de animação, sombra e plaquinha de nome.
 * Subclasses (Avatar, OwnerCat) criam os sprites e implementam applyFrame().
 *
 * Interface usada pela RoomScene:
 *   currentTile, followPath(path)
 */
export class Actor {
  constructor(scene, room, tile, { speed = 3.2, name = '', meta }) {
    this.scene = scene;
    this.room = room;
    /** Andar onde o personagem está (0 = térreo). */
    this.andar = room.andar ?? 0;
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
    this.shadow = scene.add.image(0, 0, 'fx_shadow').setDisplaySize(26 * sc, 11 * sc).setAlpha(0.35);
    this.root = scene.add.container(0, 0);
    this.label = this.makeLabel(name);

    this.place(this.tile.gx, this.tile.gy);
    this._update = (t, dt) => this.update(t, dt);
    scene.events.on('update', this._update);
  }

  /** Clicar no personagem abre o menu de ações (ver src/ui/MenuScene.js). */
  makeClickable(go) {
    go.setInteractive({ pixelPerfect: true, useHandCursor: true })
      .on('pointerdown', (pointer) => this.scene.events.emit('avatar-click', { actor: this, pointer }));
  }

  makeLabel(name) {
    if (!name) return null;
    const t = rText(this.scene, 0, -72 * this.sc, name, { outline: true }).setOrigin(0.5, 1).setData('emissive', true);
    this.root.add(t);
    return t;
  }

  // ---- posição -------------------------------------------------------------
  /** Põe os pés num ponto exato da tela (usado nos assentos dos móveis). */
  placeAt(x, y, depth) {
    this.x = x; this.y = y;
    this.shadow.setPosition(x, y).setDepth(depth - 1);
    this.root.setPosition(x, y).setDepth(depth);
    this.onMoved?.(this.tile.gx, this.tile.gy);
  }

  place(gx, gy, zIn) {
    const z = zIn ?? this.room.standZ(Math.round(gx), Math.round(gy));
    const p = gridToScreen(gx, gy, z);
    this.x = p.x; this.y = p.y;
    this.shadow.setPosition(p.x, p.y).setDepth(Math.max(depthFor(gx, gy, 10), depthFor(Math.ceil(gx), Math.ceil(gy), 7)));
    // andando entre dois tiles: nunca fica atrás do piso elevado do tile para onde vai
    const depth = Math.max(depthFor(gx, gy, 50), depthFor(Math.ceil(gx), Math.ceil(gy), 8));
    this.root.setPosition(p.x, p.y).setDepth(depth);
    this.onMoved?.(gx, gy);
  }

  /** Teletransporta para um tile (o editor mudou o chão embaixo do personagem). */
  relocate(tile) {
    if (this.seat) this.leaveSeat();
    if (this.chain) { this.chain.stop(); this.chain = null; }
    this.pos = null;
    this.tile = { gx: tile.gx, gy: tile.gy };
    this.place(tile.gx, tile.gy);
    if (this.state === 'walk') this.setState('idle');
  }

  get currentTile() {
    return this.pos ? { gx: Math.round(this.pos.gx), gy: Math.round(this.pos.gy) } : { ...this.tile };
  }

  face(dirName) { if (dirName in ROW) this.row = ROW[dirName]; }

  /** Segue uma lista de tiles (saída de findPath, sem o tile inicial). */
  followPath(path, onArrive) {
    if (this.seat) this.leaveSeat();
    this.stopActions();
    if (this.chain) { this.chain.stop(); this.chain = null; }
    const from = this.currentTile;
    this.place(from.gx, from.gy);
    this.tile = from;
    if (!path || !path.length) { this.setState('idle'); onArrive?.(); return; }
    const pos = { gx: from.gx, gy: from.gy };
    this.pos = pos;
    const rooms = this.scene.andarRooms;
    const roomOf = (k) => (k != null && rooms?.[k]) || this.room;
    let prev = { ...from, k: this.andar };
    this.setState('walk');
    const steps = path.map((t) => {
      const a = prev; prev = t;
      return {
        targets: pos, gx: t.gx, gy: t.gy,
        duration: Math.hypot(t.gx - a.gx, t.gy - a.gy) * (1000 / this.speed) * (t.connector ? 3 : 1),
        onStart: () => { this.row = DIR8_TO_ROW[directionBetween(a, t)]; },
        // altura suave entre os dois tiles (subir/descer escada, trocar de andar)
        onUpdate: () => {
          const za = roomOf(a.k).standZ(a.gx, a.gy); const zb = roomOf(t.k).standZ(t.gx, t.gy);
          const total = Math.hypot(t.gx - a.gx, t.gy - a.gy) || 1;
          const f = Math.min(1, Math.hypot(pos.gx - a.gx, pos.gy - a.gy) / total);
          this.place(pos.gx, pos.gy, za + (zb - za) * f);
        },
        onComplete: () => { this.tile = { gx: t.gx, gy: t.gy }; if (t.k != null && t.k !== this.andar) this.setAndar(t.k); },
      };
    });
    this.chain = this.scene.tweens.chain({
      tweens: steps,
      onComplete: () => { this.pos = null; this.chain = null; this.setState('idle'); onArrive?.(); },
    });
  }

  /** Troca o personagem de andar (o mapa onde ele anda). */
  setAndar(k) {
    const r = this.scene.andarRooms?.[k];
    if (!r) return;
    this.andar = k;
    this.room = r;
    this.scene.events.emit('actor-andar', { actor: this, k });
  }

  /** Anda até um tile (A* da base). goal.k = andar de destino (quartos com andares). */
  walkTo(goal, onArrive) {
    const rooms = this.scene.andarRooms;
    if (rooms?.length > 1) {
      const k = goal.k ?? this.andar;
      const start = { ...this.currentTile, k: this.andar };
      const path = findPathMulti(rooms, start, { k, gx: goal.gx, gy: goal.gy }, (kk, x, y) => rooms[kk].isWalkable(x, y));
      this.followPath(path, onArrive);
      return;
    }
    const path = findPath((x, y) => this.room.isWalkable(x, y), this.currentTile, goal, { canStep: (p, q) => this.room.canStep(p, q) });
    this.followPath(path, onArrive);
  }

  // ---- estados e animação ---------------------------------------------------
  /** Estados: idle, walk, sit, play, wave, dance, lie, stretch (os 4 últimos dependem do personagem). */
  setState(state, { anim = state, onDone } = {}) {
    // parar de sentar/deitar num móvel = levantar e ficar ao lado dele
    if (state === 'idle' && this.seat) { this.leaveSeat(); return; }
    const wasPlaying = this.state === 'play';
    this.state = state;
    this.poseUntil = 0;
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
      const rest = this.seat ? this.seat.pose : 'idle';
      if (cb) cb(); else if (this.state !== rest && this.state !== 'walk') this.setState(rest);
    }
    if (this.poseUntil && this.scene.time.now > this.poseUntil) {
      this.poseUntil = 0;
      this.setState(this.seat ? this.seat.pose : 'idle');
    }
    this.applyFrame(this.frameName());
    this.tick?.(_t, dt);
  }

  // ---- ações comuns ----------------------------------------------------------
  get isDancing() { return this.state.startsWith('dance'); }

  /** Dançar. style 1 (vira e pula), 2 (balanço), 3 (pulos). */
  dance(style = 1) {
    if (this.state === 'walk') return;
    this.setState(style > 1 ? `dance${style}` : 'dance', { anim: this.meta.anims.dance ? 'dance' : 'idle' });
  }

  /** Pose curta que volta sozinha ao normal; emote opcional sobe da cabeça. */
  pose(state, ms, { anim, emote } = {}) {
    if (this.state === 'walk') return;
    this.setState(state, { anim: anim && this.meta.anims[anim] ? anim : 'idle' });
    this.poseUntil = this.scene.time.now + ms;
    if (emote) this.scene.events.emit('actor-emote', { actor: this, id: emote });
  }

  kiss() { this.pose('kiss', 1600, { anim: 'wave', emote: 'beijo' }); }
  laugh() { this.pose('laugh', 1800, { emote: 'risada' }); }
  point() { this.pose('point', 2000, { anim: 'wave', emote: 'exclamacao' }); }

  /** Vira para outro personagem. */
  faceTowards(other) {
    const a = this.currentTile; const b = other.currentTile;
    if (a.gx === b.gx && a.gy === b.gy) return;
    this.row = DIR8_TO_ROW[directionBetween(a, b)];
  }

  lie() { if (this.state !== 'walk') this.setState('lie'); }
  wave() { if (this.state === 'walk') return; this.setState('wave'); }
  sit(facing) { if (facing) this.face(facing); this.setState('sit'); }
  play(facing) { if (facing) this.face(facing); this.setState('play', { anim: this.meta.anims.play ? 'play' : 'sit' }); }

  /**
   * Vai até um assento e senta/joga/deita.
   * Com info.place (ver src/furniture/seats.js) o personagem fica exatamente
   * no ponto, direção e camada do assento. Sem place, usa o tile (modo antigo).
   */
  useSeat(info) {
    const { seat, approach, facing, action } = info;
    if (info.place) {
      if (this.seat?.key === info.key) return;
      this.walkTo(approach, () => this.takeSeat(info));
      return;
    }
    const goTo = approach ?? seat;
    this.walkTo(goTo, () => {
      const finish = () => (action === 'play' ? this.play(facing) : this.sit(facing));
      const here = this.currentTile;
      if (seat && (seat.gx !== here.gx || seat.gy !== here.gy)) this.followPath([seat], finish);
      else finish();
    });
  }

  /** Ocupa um assento (já ao lado dele). */
  takeSeat(info) {
    const seats = (this.scene.seatsTaken ??= new Map());
    const other = seats.get(info.key);
    if (other && other !== this) return;
    seats.set(info.key, this);
    this.seat = { ...info, pose: info.action === 'lie' ? 'lie' : info.action === 'play' ? 'play' : 'sit' };
    this.tile = { ...info.seat };
    this.face(info.facing);
    this.shadow.setVisible(false);
    this.placeAt(info.place.x, info.place.y, info.place.depth);
    if (this.seat.pose === 'lie') this.setState('lie');
    else if (this.seat.pose === 'play') this.play(info.facing);
    else this.sit(info.facing);
  }

  /** Sai do assento e fica em pé no tile de acesso. */
  leaveSeat() {
    const s = this.seat;
    if (!s) return;
    this.seat = null;
    if (this.scene.seatsTaken?.get(s.key) === this) this.scene.seatsTaken.delete(s.key);
    this.shadow.setVisible(true);
    this.tile = { ...s.approach };
    this.place(s.approach.gx, s.approach.gy);
    if (this.state !== 'idle') this.setState('idle');
  }

  /** Altura do balão de fala (em px da arte, multiplicado pela escala). */
  get bubbleHeight() { return this.state === 'lie' ? 62 : this.state === 'sit' || this.state === 'play' ? 88 : 102; }

  destroy() {
    if (this.seat && this.scene.seatsTaken?.get(this.seat.key) === this) this.scene.seatsTaken.delete(this.seat.key);
    this.scene.events.off('update', this._update);
    this.chain?.stop();
    this.shadow.destroy();
    this.root.destroy();
  }
}
