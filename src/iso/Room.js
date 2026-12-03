// Modelo de dados de um quarto (sem Phaser): grade, bloqueios e conversões.
import { gridToScreen } from './IsoMath.js';

export class Room {
  /**
   * @param {object} def definição (ver src/rooms/startRoom.js)
   */
  constructor(def) {
    this.def = def;
    this.id = def.id;
    this.themeId = def.theme;
    this.rows = def.heightmap.map((r) => r.trim());
    this.depthY = this.rows.length;               // tamanho em gy
    this.widthX = Math.max(...this.rows.map((r) => r.length)); // tamanho em gx
    this.blocked = new Set();
    this.door = def.door ?? null;
  }

  /** Existe piso neste tile? ('x' ou fora do mapa = vazio) */
  hasFloor(gx, gy) {
    const row = this.rows[gy];
    if (!row || gx < 0 || gx >= row.length) return false;
    return row[gx] !== 'x';
  }

  /** Altura (z) do piso: o caractere do heightmap '0'..'9'. */
  heightAt(gx, gy) {
    return this.hasFloor(gx, gy) ? Number(this.rows[gy][gx]) || 0 : 0;
  }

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
