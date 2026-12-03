import { Actor } from './Actor.js';
import { AVATARS_META, recolorPiece } from './assets.js';

const ORIGIN_X = AVATARS_META.anchor.x / AVATARS_META.frameWidth;
const ORIGIN_Y = (AVATARS_META.anchor.y + 1) / AVATARS_META.frameHeight;

/**
 * Avatar comum em camadas: corpo, cabelo, roupa de baixo/cima, tênis,
 * barba e acessório. Cada camada é um sprite com a mesma grade de frames;
 * todas trocam de frame juntas. Cores trocadas por rampa (ver recolorPiece).
 *
 *   new Avatar(scene, room, {gx, gy}, { preset: 'ele', name: 'Schmidt' })
 *   avatar.setPiece('top', 'top/tee_m', 'cloth_red')
 */
export class Avatar extends Actor {
  constructor(scene, room, tile, { preset = 'ele', layers, colors, name, speed } = {}) {
    super(scene, room, tile, { name, speed, meta: AVATARS_META });
    const p = AVATARS_META.presets[preset] ?? AVATARS_META.presets.ele;
    this.preset = preset;
    this.layers = { ...p.layers, ...(layers ?? {}) };
    this.colors = { ...p.colors, ...(colors ?? {}) };
    this.sprites = {};
    this.build();
    this.setState('idle');
  }

  build() {
    for (const s of Object.values(this.sprites)) s.destroy();
    this.sprites = {};
    for (const ln of AVATARS_META.layerOrder) {
      const piece = this.layers[ln];
      if (!piece) continue;
      const key = recolorPiece(this.scene, piece, this.colors[ln]);
      const spr = this.scene.add.sprite(0, 0, key, 0).setOrigin(ORIGIN_X, ORIGIN_Y);
      this.sprites[ln] = spr;
      this.root.add(spr);
    }
    if (this.label) this.root.bringToTop(this.label);
  }

  /** Troca uma peça (ou só a cor dela). piece = null remove a camada. */
  setPiece(layer, piece, ramp) {
    if (piece !== undefined) this.layers[layer] = piece;
    if (ramp !== undefined) this.colors[layer] = ramp;
    this.build();
    this.applyFrame(this.frameName());
  }

  /**
   * Dançar (provisório): reaproveita os quadros de acenar e parado, virando
   * de lado a cada batida e dando pulinhos. Quando a arte final tiver
   * quadros de dança próprios, basta criar a animação 'dance' no avatars.json.
   */
  dance() { if (this.state !== 'walk') this.setState('dance'); }

  frameName() {
    if (this.state !== 'dance' || this.meta.anims.dance) return super.frameName();
    const beat = Math.floor(this.animTime / 260);
    this.row = Math.floor(beat / 2) % 2 ? 1 : 0; // alterna SE / SW
    return ['wave0', 'idle0', 'wave1', 'idle0'][beat % 4];
  }

  tick() {
    const hop = this.state === 'dance' && !this.meta.anims.dance
      ? Math.abs(Math.sin((this.animTime / 260) * Math.PI)) * 5 * this.sc : 0;
    this.root.y = this.y - hop;
  }

  applyFrame(name) {
    const i = this.frameIndex(name);
    for (const s of Object.values(this.sprites)) s.setFrame(i);
  }
}
