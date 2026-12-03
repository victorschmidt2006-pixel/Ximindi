// Minijogo de navezinha que roda sozinho na tela do PC gamer.
// Desenha num buffer de poucos pixels (ex.: 38x21) usando só cores da paleta.
// Não depende do Phaser: dá para testar em Node.

const COL = {
  space: '#2e222f',
  star1: '#7f708a',
  star2: '#c7dcd0',
  ship: '#8fd3ff',
  shipDark: '#4d65b4',
  flame: '#f9c22b',
  shot: '#30e1b9',
  enemy: '#e83b3b',
  enemyDark: '#ae2334',
  boom1: '#ffffff',
  boom2: '#f9c22b',
  boom3: '#fb6b1d',
  score: '#91db69',
};

// Glifos 3x5 para o placar
const DIGITS = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001001001001',
  '111101111101111',
  '111101111001111',
];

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

  /** Desenha no plot(x, y, cor). */
  draw(plot) {
    const { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) plot(x, y, COL.space);
    for (const s of this.stars) plot(Math.floor(s.x), Math.floor(s.y), s.s === 2 ? COL.star2 : COL.star1);

    // nave (5x3) com chama piscando
    const sx = this.ship.x;
    const sy = Math.round(this.ship.y);
    plot(sx, sy - 1, COL.shipDark);
    plot(sx, sy, COL.ship);
    plot(sx + 1, sy, COL.ship);
    plot(sx + 2, sy, COL.ship);
    plot(sx + 3, sy, COL.star2);
    plot(sx + 1, sy - 1, COL.ship);
    plot(sx, sy + 1, COL.shipDark);
    plot(sx + 1, sy + 1, COL.ship);
    if (this.tick % 2 === 0) plot(sx - 1, sy, COL.flame);

    for (const s of this.shots) {
      plot(s.x, s.y, COL.shot);
      plot(s.x - 1, s.y, COL.shot);
    }
    for (const e of this.enemies) {
      const ex = Math.round(e.x);
      const ey = Math.round(e.y);
      plot(ex, ey, COL.enemy);
      plot(ex - 1, ey, COL.enemy);
      plot(ex + 1, ey, COL.enemyDark);
      plot(ex, ey - 1, COL.enemyDark);
      plot(ex, ey + 1, COL.enemyDark);
      if (this.tick % 4 < 2) plot(ex - 1, ey - 1, COL.boom2);
    }
    for (const b of this.booms) {
      const r = b.big ? b.t * 0.6 : b.t * 0.5;
      const c = b.t < 2 ? COL.boom1 : b.t < 4 ? COL.boom2 : COL.boom3;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        plot(Math.round(b.x + Math.cos(ang) * r), Math.round(b.y + Math.sin(ang) * r), c);
      }
    }

    // placar (3 dígitos) e barra de topo
    for (let x = 0; x < w; x++) plot(x, 5, COL.star1);
    const str = String(this.score).padStart(3, '0');
    [...str].forEach((d, i) => {
      const g = DIGITS[+d];
      for (let k = 0; k < 15; k++) if (g[k] === '1') plot(1 + i * 4 + (k % 3), (k / 3) | 0, COL.score);
    });
    // vidas (coraçõezinhos) no canto direito
    for (let i = 0; i < 3; i++) {
      plot(w - 3 - i * 4, 1, COL.enemy);
      plot(w - 1 - i * 4, 1, COL.enemy);
      plot(w - 3 - i * 4, 2, COL.enemy);
      plot(w - 2 - i * 4, 2, COL.enemy);
      plot(w - 1 - i * 4, 2, COL.enemy);
      plot(w - 2 - i * 4, 3, COL.enemy);
    }
  }

  /** Cor "média" da cena para tingir a luz da tela (número 0xRRGGBB). */
  lightColor() {
    if (this.flash > 0) return 0xf9c22b;
    return this.tick % 40 < 20 ? 0x4d9be6 : 0x8fd3ff;
  }
}
