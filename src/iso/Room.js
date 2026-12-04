// Modelo de dados de um quarto (sem Phaser): grade, bloqueios e conversões.
import { gridToScreen, HALF_W, HALF_H, STEP_H } from './IsoMath.js';

/** Vizinho na direção de subida da escada (NE = -gy, NW = -gx, SE = +gx, SW = +gy). */
export const STAIR_DELTA = { NE: [0, -1], NW: [-1, 0], SE: [1, 0], SW: [0, 1] };
/** Escadas que ligam andares (não são degraus de 1 nível). */
const CONNECTOR_KINDS = ['espiral', 'mao'];
export const isConnectorStair = (s) => !!s && CONNECTOR_KINDS.includes(s.kind);

export class Room {
  /**
   * @param {object} def definição (ver src/rooms/startRoom.js)
   */
  constructor(def) {
    this.blocked = new Set();
    this.load(def);
  }

  /** (Re)lê a definição; usado também pelo editor depois de cada mudança. */
  load(def) {
    this.def = def;
    this.id = def.id;
    this.themeId = def.theme;
    this.rows = def.heightmap.map((r) => r.trim());
    this.depthY = this.rows.length;               // tamanho em gy
    this.widthX = Math.max(...this.rows.map((r) => r.length)); // tamanho em gx
    this.door = def.door ?? null;
    this.stairs = def.stairs ?? {};
    /** Andar: quantos níveis este mapa está acima do chão (0 no térreo). */
    this.baseZ = def.baseZ ?? 0;
    this.andar = def.andar ?? 0;
  }

  /** Escada/rampa neste tile: { dir: 'NE'|'NW'|'SE'|'SW', kind: 'escada'|'rampa' } ou null. */
  stairAt(gx, gy) { return this.hasFloor(gx, gy) ? this.stairs[`${gx},${gy}`] ?? null : null; }

  /** Altura (em níveis) onde os pés ficam: no meio da escada, meio nível acima. */
  standZ(gx, gy) { const s = this.stairAt(gx, gy); return this.heightAt(gx, gy) + (s && !isConnectorStair(s) ? 0.5 : 0); }

  /** Degrau de 1 nível (escada ou rampa) neste tile? */
  stepAt(gx, gy) { const s = this.stairAt(gx, gy); return s && !isConnectorStair(s) ? s : null; }

  /**
   * Dá para passar de a para b (vizinhos)? Mesmo nível: sim. Um nível de
   * diferença: só se o tile de baixo for uma escada/rampa subindo para o outro.
   */
  canStep(a, b) {
    const ha = this.heightAt(a.gx, a.gy);
    const hb = this.heightAt(b.gx, b.gy);
    if (ha === hb) return true;
    if (Math.abs(ha - hb) !== 1) return false;
    const [low, high] = ha < hb ? [a, b] : [b, a];
    const s = this.stepAt(low.gx, low.gy);
    if (!s) return false;
    const [dx, dy] = STAIR_DELTA[s.dir];
    return low.gx + dx === high.gx && low.gy + dy === high.gy;
  }

  /** Tile sob um ponto da tela (considera a altura: tiles da frente primeiro). */
  pickTile(x, y) {
    const list = [...this.tiles()].sort((p, q) => (q.gx + q.gy) - (p.gx + p.gy) || this.heightAt(q.gx, q.gy) - this.heightAt(p.gx, p.gy));
    for (const t of list) {
      const c = gridToScreen(t.gx, t.gy, this.heightAt(t.gx, t.gy));
      if (Math.abs(x - c.x) / HALF_W + Math.abs(y - c.y) / HALF_H <= 1) return t;
    }
    // fora de qualquer tile: o mais próximo no chão (sem altura)
    return null;
  }

  /** Bloqueado por móvel? */
  isBlocked(gx, gy) { return this.blocked.has(`${gx},${gy}`); }

  /** Existe piso neste tile? ('x' ou fora do mapa = vazio) */
  hasFloor(gx, gy) {
    const row = this.rows[gy];
    if (!row || gx < 0 || gx >= row.length) return false;
    return row[gx] !== 'x';
  }

  /** Altura (z) do piso: o caractere do heightmap '0'..'9'. */
  heightAt(gx, gy) {
    return this.baseZ + (this.hasFloor(gx, gy) ? Number(this.rows[gy][gx]) || 0 : 0);
  }

  /** Altura em pixels de tela de um nível (para desenhar). */
  static get STEP_H() { return STEP_H; }

  isWalkable(gx, gy) {
    return this.hasFloor(gx, gy) && !this.blocked.has(`${gx},${gy}`);
  }

  setBlocked(gx, gy, value = true) {
    const k = `${gx},${gy}`;
    if (value) this.blocked.add(k); else this.blocked.delete(k);
  }

  /** Bloqueia todos os tiles de uma pegada (footprint) w x h a partir de (gx, gy). */
  blockFootprint(gx, gy, w = 1, h = 1, value = true) {
    for (let y = gy; y < gy + h; y++) for (let x = gx; x < gx + w; x++) this.setBlocked(x, y, value);
  }

  /** Centro do tile em coordenadas locais do quarto. */
  toScreen(gx, gy) {
    return gridToScreen(gx, gy, this.heightAt(gx, gy));
  }

  /** Itera todos os tiles com piso. */
  *tiles() {
    for (let gy = 0; gy < this.depthY; gy++) {
      for (let gx = 0; gx < this.widthX; gx++) if (this.hasFloor(gx, gy)) yield { gx, gy };
    }
  }
}
