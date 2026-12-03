// Minijogo de navezinha que roda sozinho na tela do PC gamer.
// A arte (nave, inimigos, explosões, números) vem dos PNGs em
// public/assets/moveis/moderno/pc-gamer-tela/.
// Não depende do Phaser: dá para testar em Node.

/**
 * Sprites do minijogo (chave da textura -> arquivo em public/assets/).
 * A arte fica toda nos PNGs; aqui só tem a lógica e as posições.
 */
export const SHIP_SPRITES = {
  ship_bg: { url: 'moveis/moderno/pc-gamer-tela/fundo.png' },
  ship_star: { url: 'moveis/moderno/pc-gamer-tela/estrela.png', frameWidth: 1, frameHeight: 1 },
  ship_player: { url: 'moveis/moderno/pc-gamer-tela/nave.png', frameWidth: 5, frameHeight: 3 },
  ship_enemy: { url: 'moveis/moderno/pc-gamer-tela/inimigo.png', frameWidth: 3, frameHeight: 3 },
  ship_shot: { url: 'moveis/moderno/pc-gamer-tela/tiro.png' },
  ship_boom: { url: 'moveis/moderno/pc-gamer-tela/explosao.png', frameWidth: 13, frameHeight: 13 },
  ship_boom_big: { url: 'moveis/moderno/pc-gamer-tela/explosao-grande.png', frameWidth: 13, frameHeight: 13 },
  ship_digits: { url: 'moveis/moderno/pc-gamer-tela/digitos.png', frameWidth: 3, frameHeight: 5 },
  ship_heart: { url: 'moveis/moderno/pc-gamer-tela/coracao.png' },
  ship_boot: { url: 'moveis/moderno/pc-gamer-tela/boot.png', frameWidth: 35, frameHeight: 22 },
};

export class ShipGame {
  constructor(w, h, seed = 7) {
    this.w = w;
    this.h = h;
    this.seed = seed;
    this.reset();
  }

  rand() {
    // gerador simples e determinístico
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  reset() {
    this.tick = 0;
    this.score = 0;
    this.ship = { x: 3, y: Math.floor(this.h / 2), vy: 0 };
    this.shots = [];
    this.enemies = [];
    this.booms = [];
    this.stars = Array.from({ length: 14 }, () => ({
      x: this.rand() * this.w,
      y: 6 + this.rand() * (this.h - 6),
      s: this.rand() < 0.3 ? 2 : 1,
    }));
    this.flash = 0;
  }

  /** Um passo de simulação (~15 por segundo). */
  step() {
    const { w, h } = this;
    this.tick++;
    this.flash = Math.max(0, this.flash - 1);

    // estrelas correm para a esquerda (parallax)
    for (const s of this.stars) {
      s.x -= s.s * 0.5;
      if (s.x < 0) {
        s.x += w;
        s.y = 6 + this.rand() * (h - 6);
      }
    }

    // inimigos surgem pela direita
    if (this.tick % 14 === 0 && this.enemies.length < 4) {
      this.enemies.push({ x: w + 1, y: 7 + Math.floor(this.rand() * (h - 9)), wob: this.rand() * 6 });
    }
    for (const e of this.enemies) {
      e.x -= 0.6;
      e.y += Math.sin((this.tick + e.wob * 10) / 6) * 0.25;
    }

    // "IA" da nave: persegue o inimigo mais próximo em Y
    const target = this.enemies.filter((e) => e.x > this.ship.x + 2).sort((a, b) => a.x - b.x)[0];
    const ty = target ? target.y : h / 2 + 3;
    this.ship.vy = Math.max(-0.7, Math.min(0.7, (ty - this.ship.y) * 0.3));
    this.ship.y = Math.max(7, Math.min(h - 2, this.ship.y + this.ship.vy));

    // atira
    if (this.tick % 5 === 0) this.shots.push({ x: this.ship.x + 3, y: Math.round(this.ship.y) });
    for (const s of this.shots) s.x += 2;
    this.shots = this.shots.filter((s) => s.x < w);

    // colisões
    for (const s of this.shots) {
      for (const e of this.enemies) {
        if (!e.dead && Math.abs(s.x - e.x) < 2.5 && Math.abs(s.y - e.y) < 2) {
          e.dead = true;
          s.dead = true;
          this.score = (this.score + 1) % 1000;
          this.flash = 3;
          this.booms.push({ x: e.x, y: e.y, t: 0 });
        }
      }
    }
    // inimigo que passa pela nave: explosão da nave e recomeço
    for (const e of this.enemies) {
      if (!e.dead && e.x < this.ship.x + 2 && Math.abs(e.y - this.ship.y) < 2) {
        e.dead = true;
        this.booms.push({ x: this.ship.x + 1, y: this.ship.y, t: 0, big: true });
        this.flash = 5;
        this.score = 0;
      }
    }
    this.shots = this.shots.filter((s) => !s.dead);
    this.enemies = this.enemies.filter((e) => !e.dead && e.x > -3);
    for (const b of this.booms) b.t++;
    this.booms = this.booms.filter((b) => b.t < (b.big ? 10 : 6));
  }

  /**
   * Desenha a cena chamando blit(chave, quadro, x, y) para cada sprite
   * (x, y = canto de cima-esquerda, em pixels do minijogo).
   */
  draw(blit) {
    const { w } = this;
    blit('ship_bg', 0, 0, 0);
    for (const s of this.stars) blit('ship_star', s.s === 2 ? 1 : 0, Math.floor(s.x), Math.floor(s.y));

    // nave: quadro 0 com chama (pisca a cada passo)
    blit('ship_player', this.tick % 2 === 0 ? 0 : 1, this.ship.x - 1, Math.round(this.ship.y) - 1);
    for (const s of this.shots) blit('ship_shot', 0, s.x - 1, s.y);
    for (const e of this.enemies) blit('ship_enemy', this.tick % 4 < 2 ? 0 : 1, Math.round(e.x) - 1, Math.round(e.y) - 1);
    for (const b of this.booms) {
      blit(b.big ? 'ship_boom_big' : 'ship_boom', b.t, Math.round(b.x) - 6, Math.round(b.y) - 6);
    }

    // placar (3 dígitos) e vidas
    [...String(this.score).padStart(3, '0')].forEach((d, i) => blit('ship_digits', +d, 1 + i * 4, 0));
    for (let i = 0; i < 3; i++) blit('ship_heart', 0, w - 3 - i * 4, 1);
  }

  /** Cor "média" da cena para tingir a luz da tela (número 0xRRGGBB). */
  lightColor() {
    if (this.flash > 0) return 0xf9c22b;
    return this.tick % 40 < 20 ? 0x4d9be6 : 0x8fd3ff;
  }
}
