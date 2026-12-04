// Casca de um quarto do CONSTRUTOR: pisos por tile, laterais dos pisos elevados,
// base (estilo maquete), paredes acompanhando a altura do piso, porta, escadas e rampas.
// Toda a arte vem de PNGs (bld_*, ver buildCatalog.js e GUIA_ARTE.md); aqui só se monta.
// rebuild() apaga e redesenha tudo: o editor chama depois de cada mudança.
import { gridToScreen, depthFor, HALF_W, HALF_H } from '../iso/IsoMath.js';
import { FLOOR_BY_ID, WALLPAPER_BY_ID, BASE_COLORS, STAIR_DIRS, STAIR_STYLES } from './buildCatalog.js';

export const FLOOR_DEPTH = -100000;
const BAND = 32; // altura de um nível / faixa de parede em px

/** Valores padrão das opções do construtor guardadas no RoomDef. */
export const SHELL_DEFAULTS = {
  floor: 'madeira-clara',
  wall: { paper: 'lisa-creme', height: 4, thick: false, hidden: false },
  base: { color: 'terra', size: 1 },
  grid: false,
};
export const WALL_HEIGHT_RANGE = [2, 8]; // em faixas de 32 px
export const BASE_SIZE_RANGE = [0, 2];

/** Opções da casca com os padrões preenchidos. */
export function shellOptions(def) {
  return {
    floor: FLOOR_BY_ID[def.floor] ? def.floor : SHELL_DEFAULTS.floor,
    wall: { ...SHELL_DEFAULTS.wall, ...(def.wall ?? {}) },
    base: { ...SHELL_DEFAULTS.base, ...(def.base ?? {}) },
    grid: !!def.grid,
  };
}

/**
 * Tiles que recebem parede: a parede esquerda fica no primeiro tile de cada linha
 * (nada com gx menor) e a direita no primeiro de cada coluna (nada com gy menor).
 */
export function wallEdges(room) {
  const out = [];
  for (const { gx, gy } of room.tiles()) {
    let left = true; let right = true;
    for (let x = 0; x < gx && left; x++) if (room.hasFloor(x, gy)) left = false;
    for (let y = 0; y < gy && right; y++) if (room.hasFloor(gx, y)) right = false;
    if (left) out.push({ gx, gy, side: 'left' });
    if (right) out.push({ gx, gy, side: 'right' });
  }
  return out;
}

/** Lado da parede onde a porta fica (ou null se o tile não está na parede). */
export function doorSide(room, door) {
  if (!door || !room.hasFloor(door.gx, door.gy)) return null;
  const e = wallEdges(room).filter((w) => w.gx === door.gx && w.gy === door.gy);
  return e.find((w) => w.side === 'left')?.side ?? e[0]?.side ?? null;
}

export class RoomShell {
  constructor(scene, room) {
    this.scene = scene;
    this.room = room;
    this.objs = [];
    this.animated = [];
    this.frame = 0;
    // pisos animados (água, lava): troca o quadro de todos juntos
    this.timer = scene.time.addEvent({
      delay: 250, loop: true,
      callback: () => {
        this.frame++;
        for (const { img, n } of this.animated) if (img.active) img.setFrame(this.frame % n);
      },
    });
    scene.events.once('shutdown', () => this.timer.remove());
  }

  floorAt(gx, gy) {
    const id = this.room.def.floors?.[`${gx},${gy}`];
    return FLOOR_BY_ID[id] ?? FLOOR_BY_ID[this.opts.floor];
  }

  add(o) { if (this.visible === false) o.setVisible(false); this.objs.push(o); return o; }

  setVisible(v) { this.visible = v; for (const o of this.objs) o.setVisible(v); }

  clear() {
    for (const o of this.objs) o.destroy();
    this.objs = [];
    this.animated = [];
  }

  rebuild() {
    this.clear();
    this.opts = shellOptions(this.room.def);
    this.drawFloors();
    if (!this.opts.wall.hidden) this.drawWalls();
    this.drawDoor();
    this.drawStairs();
    if (this.opts.grid) this.drawGrid();
    this.scene.events.emit('shell-rebuilt', this);
  }

  // ------------------------------------------------------------ pisos
  drawFloors() {
    const s = this.scene; const room = this.room;
    const baseColor = (BASE_COLORS.find((b) => b.id === this.opts.base.color) ?? BASE_COLORS[0]).color;
    const baseSize = this.opts.base.size;
    for (const { gx, gy } of room.tiles()) {
      const h = room.heightAt(gx, gy);
      const c = gridToScreen(gx, gy, h);
      const fl = this.floorAt(gx, gy);
      const raised = h > 0;
      const depth = raised ? depthFor(gx, gy, 5) : FLOOR_DEPTH + gx + gy;
      const img = this.add(s.add.image(c.x, c.y, `bld_piso_${fl.id}`, 0).setDepth(depth));
      if (fl.frames) this.animated.push({ img, n: fl.frames });

      // faces da frente: esquerda (vizinho gy+1) e direita (vizinho gx+1)
      for (const [nx, ny, frame] of [[gx, gy + 1, 0], [gx + 1, gy, 1]]) {
        const has = room.hasFloor(nx, ny);
        const nh = has ? room.heightAt(nx, ny) : room.baseZ;
        const x = frame === 0 ? c.x - HALF_W : c.x;
        for (let k = 0; k < h - nh; k++) {
          this.add(s.add.image(x, c.y + k * BAND, 'bld_lado', frame).setOrigin(0)
            .setTint(fl.side).setDepth(raised ? depthFor(gx, gy, 4) : FLOOR_DEPTH - 5));
        }
        if (!has) {
          const g = gridToScreen(gx, gy, room.baseZ);
          // andar de cima: laje fina, desenhada junto do tile (senão some atrás do piso de baixo)
          const upper = room.baseZ > 0;
          for (let k = 0; k < (upper ? 1 : baseSize); k++) {
            this.add(s.add.image(x, g.y + k * BAND, 'bld_lado', frame).setOrigin(0)
              .setTint(baseColor).setDepth(upper ? depthFor(gx, gy, 3) : FLOOR_DEPTH - 10));
          }
        }
      }
    }
  }

  // ------------------------------------------------------------ paredes
  drawWalls() {
    const s = this.scene; const room = this.room;
    const edges = wallEdges(room);
    if (!edges.length) return;
    const paper = WALLPAPER_BY_ID[this.opts.wall.paper] ?? WALLPAPER_BY_ID[SHELL_DEFAULTS.wall.paper];
    const key = `bld_parede_${paper.id}`;
    // topo das paredes nivelado: o mais alto dos pisos da borda + a altura escolhida
    const top = Math.max(...edges.map((e) => room.heightAt(e.gx, e.gy))) + this.opts.wall.height;
    const t = this.opts.wall.thick ? 12 : 4;
    for (const e of edges) {
      const h = room.heightAt(e.gx, e.gy);
      const c = gridToScreen(e.gx, e.gy, h);
      const left = e.side === 'left';
      const x = left ? c.x - HALF_W : c.x;
      const n = top - h;
      const depth = depthFor(e.gx, e.gy, 0) - 49;
      for (let i = 0; i < n; i++) {
        // faixa 7 = a de baixo (com rodapé); acima repete as faixas do meio
        const k = i < 8 ? 7 - i : 6 - ((i - 8) % 6);
        this.add(s.add.image(x, c.y - 64 - i * BAND, key, (left ? 0 : 8) + k).setOrigin(0).setDepth(depth));
      }
      // espessura (topo da parede)
      const capY = left ? c.y - n * BAND - 32 - t + 1 : c.y - 32 - n * BAND - t + 1;
      this.add(s.add.image(x, capY, 'bld_topo', (this.opts.wall.thick ? 2 : 0) + (left ? 0 : 1)).setOrigin(0).setDepth(depth + 1));
    }
  }

  drawDoor() {
    const room = this.room; const door = room.door;
    const side = doorSide(room, door);
    if (!side) return;
    const c = gridToScreen(door.gx, door.gy, room.heightAt(door.gx, door.gy));
    const left = side === 'left';
    this.add(this.scene.add.image(left ? c.x - HALF_W : c.x, c.y - 160, 'bld_porta', left ? 0 : 1)
      .setOrigin(0).setDepth(depthFor(door.gx, door.gy, 0) - 47));
  }

  drawStairs() {
    const room = this.room;
    const H = this.andarH ?? 4;
    for (const [k, st] of Object.entries(room.stairs)) {
      const [gx, gy] = k.split(',').map(Number);
      if (!room.hasFloor(gx, gy)) continue;
      const c = gridToScreen(gx, gy, room.heightAt(gx, gy));
      const dir = Math.max(0, STAIR_DIRS.indexOf(st.dir));
      if (st.kind === 'espiral' || st.kind === 'mao') {
        // conector entre andares: um segmento por nível até o andar de cima
        for (let j = 0; j < H; j++) {
          const img = st.kind === 'espiral'
            ? this.scene.add.image(c.x - HALF_W, c.y - 64 - j * 32, 'bld_espiral')
            : this.scene.add.image(c.x - HALF_W, c.y - 64 - j * 32, 'bld_mao', dir);
          this.add(img.setOrigin(0).setDepth(depthFor(gx, gy, 7) + j * 0.01));
        }
        continue;
      }
      const ramp = st.kind === 'rampa';
      const style = Math.max(0, STAIR_STYLES.findIndex((x) => x.id === st.style));
      this.add(this.scene.add.image(c.x - HALF_W, c.y - 64, ramp ? 'bld_rampa' : 'bld_escada', ramp ? dir : style * 4 + dir)
        .setOrigin(0).setDepth(depthFor(gx, gy, 7)));
    }
  }

  drawGrid() {
    const s = this.scene; const room = this.room;
    for (const { gx, gy } of room.tiles()) {
      const h = room.heightAt(gx, gy);
      const c = gridToScreen(gx, gy, h);
      this.add(s.add.image(c.x, c.y, 'bld_grade').setAlpha(0.22).setDepth(h > 0 ? depthFor(gx, gy, 6) : FLOOR_DEPTH + 900));
    }
  }

  /** Limites na tela (para centralizar a câmera). */
  bounds() {
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    for (const { gx, gy } of this.room.tiles()) {
      const c = gridToScreen(gx, gy, this.room.heightAt(gx, gy));
      x0 = Math.min(x0, c.x - HALF_W); x1 = Math.max(x1, c.x + HALF_W);
      y0 = Math.min(y0, c.y - HALF_H); y1 = Math.max(y1, c.y + HALF_H);
    }
    if (x0 === Infinity) { const c = gridToScreen(0, 0, this.room.baseZ); return { x0: c.x - 64, x1: c.x + 64, y0: c.y - 32, y1: c.y + 32 }; }
    const wallH = this.opts.wall.hidden ? 0 : (this.opts.wall.height + 1) * BAND;
    return { x0, x1, y0: y0 - wallH, y1 };
  }
}
