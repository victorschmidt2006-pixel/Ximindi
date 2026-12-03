// Tela "inclinada" na face isométrica de um objeto (monitor, relógio...).
// O conteúdo é montado colando sprites (PNGs) numa tela plana pequena e
// depois copiado, ampliado e inclinado, para uma textura do Phaser.
// Nada é desenhado à mão aqui: as imagens vêm dos PNGs carregados.

let uid = 0;

export class SkewedScreen {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} w largura da tela plana (pixels de jogo)
   * @param {number} h altura
   * @param {{scale?: number, shear?: number}} [opts] scale = tamanho de cada pixel; shear = desce 1px a cada 1/shear px
   */
  constructor(scene, w, h, { scale = 1, shear = 0.5 } = {}) {
    this.scene = scene;
    this.w = w; this.h = h; this.scale = scale; this.shear = shear;
    this.flat = document.createElement('canvas');
    this.flat.width = w; this.flat.height = h;
    this.fctx = this.flat.getContext('2d', { willReadFrequently: true });
    this.fctx.imageSmoothingEnabled = false;
    const W = w * scale;
    const H = h * scale + Math.ceil(W * shear) + 1;
    this.tex = scene.textures.createCanvas(`skewed-screen-${++uid}`, W, H);
    this.ctx = this.tex.getContext();
    this.out = this.ctx.createImageData(W, H);
    this.key = this.tex.key;
  }

  /** Cola o quadro `frame` da textura `key` com o canto de cima-esquerda em (x, y). */
  blit(key, frame, x, y) {
    const f = this.scene.textures.getFrame(key, frame);
    if (!f) return;
    this.fctx.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight,
      Math.round(x), Math.round(y), f.cutWidth, f.cutHeight);
  }

  /** Limpa, chama draw(blit) e atualiza a textura inclinada. */
  render(draw) {
    this.fctx.clearRect(0, 0, this.w, this.h);
    draw((key, frame, x, y) => this.blit(key, frame, x, y));
    const src = this.fctx.getImageData(0, 0, this.w, this.h).data;
    const d = this.out.data;
    const W = this.out.width;
    d.fill(0);
    const s = this.scale;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = (y * this.w + x) * 4;
      if (src[i + 3] === 0) continue;
      for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) {
        const X = x * s + k;
        const Y = y * s + j + Math.floor(X * this.shear);
        const o = (Y * W + X) * 4;
        d[o] = src[i]; d[o + 1] = src[i + 1]; d[o + 2] = src[i + 2]; d[o + 3] = 255;
      }
    }
    this.ctx.putImageData(this.out, 0, 0);
    this.tex.refresh();
  }

  destroy() {
    if (this.scene.textures.exists(this.key)) this.scene.textures.remove(this.key);
  }
}
