// Sprites que antes eram desenhados direto no código do jogo:
//   - minijogo da tela do PC, LEDs RGB do PC, dígitos do relógio
//   - vapor, sombra dos personagens, faísca de partículas
//   - interface (painéis, ícones) e tela de carregamento
// Tudo vira PNG em public/assets/, listado no GUIA_ARTE.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = path.join(ROOT, 'src/themes/modern/manifest.json');

// ---------------------------------------------------------------- minijogo
// Glifos 3x5 dos números
const DIGITS = [
  '111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111',
];

function digitSheet(color, extraColon = false) {
  const frames = DIGITS.map((g) => {
    const c = new PixelCanvas(3, 5);
    for (let k = 0; k < 15; k++) if (g[k] === '1') c.set(k % 3, (k / 3) | 0, color);
    return c;
  });
  if (extraColon) {
    const c = new PixelCanvas(3, 5);
    c.set(0, 1, color); c.set(0, 3, color);
    frames.push(c);
  }
  return sheet(frames);
}

/** Tamanho da área do minijogo (em "pixels de jogo"; a tela mostra cada um em 2x2). */
export function shipGameSize() {
  const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const s = m.furniture['gaming-desk'].screen;
  return { w: Math.floor(s.w / 2), h: Math.floor(s.h / 2) };
}

function shipGame(out) {
  const dir = `${out}/moveis/moderno/pc-gamer-tela`;
  const { w, h } = shipGameSize();
  const files = [];
  const save = (c, name) => { c.save(`${dir}/${name}`); files.push(`moveis/moderno/pc-gamer-tela/${name}`); };

  // Fundo do espaço com a linha do placar
  const bg = new PixelCanvas(w, h);
  bg.fillRect(0, 0, w, h, 'ink');
  bg.fillRect(0, 5, w, 1, 'dusk');
  save(bg, 'fundo.png');

  // Estrela: quadro 0 apagada, 1 brilhante
  const star = (c) => { const s = new PixelCanvas(1, 1); s.set(0, 0, c); return s; };
  save(sheet([star('dusk'), star('mist')]), 'estrela.png');

  // Nave 5x3 (coluna 0 = chama). Quadro 0 com chama, 1 sem.
  const ship = (flame) => {
    const c = new PixelCanvas(5, 3);
    c.stamp(0, 0, [
      '.dS..',
      `${flame ? 'F' : '.'}SSSW`,
      '.dS..',
    ], { d: 'blue', S: 'skyLight', W: 'mist', F: 'gold' });
    return c;
  };
  save(sheet([ship(true), ship(false)]), 'nave.png');

  // Inimigo 3x3. Quadro 0 com brilho, 1 sem.
  const enemy = (spark) => {
    const c = new PixelCanvas(3, 3);
    c.stamp(0, 0, [`${spark ? 'G' : '.'}D.`, 'RRD', '.D.'], { R: 'red', D: 'redDark', G: 'gold' });
    return c;
  };
  save(sheet([enemy(true), enemy(false)]), 'inimigo.png');

  const shot = new PixelCanvas(2, 1);
  shot.fillRect(0, 0, 2, 1, 'cyan');
  save(shot, 'tiro.png');

  // Explosões: anel de 8 pontos crescendo (13x13, centro 6,6)
  const boom = (frames, k) => sheet(Array.from({ length: frames }, (_, t) => {
    const c = new PixelCanvas(13, 13);
    const col = t < 2 ? 'white' : t < 4 ? 'gold' : 'orange';
    const r = t * k;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      c.set(6 + Math.round(Math.cos(ang) * r), 6 + Math.round(Math.sin(ang) * r), col);
    }
    return c;
  }));
  save(boom(6, 0.5), 'explosao.png');
  save(boom(10, 0.6), 'explosao-grande.png');

  save(digitSheet('leaf'), 'digitos.png');

  const heart = new PixelCanvas(3, 3);
  heart.stamp(0, 0, ['R.R', 'RRR', '.R.'], { R: 'red' });
  save(heart, 'coracao.png');

  // Tela de boot: 12 quadros (X da marca + barra enchendo)
  const boot = sheet(Array.from({ length: 12 }, (_, i) => {
    const c = new PixelCanvas(w, h);
    c.fillRect(0, 0, w, h, 'ink');
    const cx = Math.floor(w / 2); const cy = Math.floor(h / 2) - 3;
    for (let k = -3; k <= 3; k++) { c.set(cx + k, cy + k, 'red'); c.set(cx + k, cy - k, 'red'); }
    const prog = Math.floor(((i + 1) / 12) * (w - 10));
    for (let x = 0; x < w - 10; x++) c.set(5 + x, cy + 6, x < prog ? 'red' : 'smoke');
    return c;
  }));
  save(boot, 'boot.png');
  return files;
}

// ---------------------------------------------------------------- LEDs do PC
/** Arco-íris dos LEDs (mesma ordem do jogo). */
export const LED_RAINBOW = ['red', 'orange', 'amber', 'gold', 'leaf', 'green', 'cyan', 'skyLight', 'sky', 'lilac', 'violet', 'pinkRed'];

function pcLeds(out) {
  const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).furniture['gaming-desk'];
  const frames = LED_RAINBOW.map((_, f) => {
    const c = new PixelCanvas(m.frameWidth, m.frameHeight);
    for (const l of m.leds) {
      const idx = Math.floor((((l.p + f / LED_RAINBOW.length) % 1) + 1) % 1 * LED_RAINBOW.length);
      c.set(l.x + m.anchor.x, l.y + m.anchor.y, LED_RAINBOW[idx]);
    }
    return c;
  });
  sheet(frames).save(`${out}/moveis/moderno/pc-gamer-leds.png`);
  return ['moveis/moderno/pc-gamer-leds.png'];
}

// ---------------------------------------------------------------- relógio, efeitos
function clockAndEffects(out) {
  digitSheet('pinkRed', true).save(`${out}/cenario/moderno/relogio-digitos.png`);

  const steam = sheet([2, 3, 4].map((s) => {
    const c = new PixelCanvas(4, 4);
    const o = Math.floor((4 - s) / 2);
    c.fillRect(o, o, s, s, 'mist');
    if (s > 2) { c.clear(o, o); c.clear(o + s - 1, o + s - 1); }
    return c;
  }));
  steam.save(`${out}/efeitos/vapor.png`);

  const shadow = new PixelCanvas(26, 11);
  shadow.ellipse(12.5, 5, 12.5, 5, 'ink');
  shadow.save(`${out}/efeitos/sombra.png`);

  const spark = new PixelCanvas(4, 4);
  spark.fillRect(0, 0, 4, 4, 'white');
  spark.save(`${out}/efeitos/faisca.png`);
  return ['cenario/moderno/relogio-digitos.png', 'efeitos/vapor.png', 'efeitos/sombra.png', 'efeitos/faisca.png'];
}

// ---------------------------------------------------------------- interface
function panel(fill, border) {
  const c = new PixelCanvas(24, 24);
  c.fillRect(1, 1, 22, 22, border);
  c.fillRect(3, 3, 18, 18, fill);
  c.fillRect(2, 0, 20, 1, border); c.fillRect(2, 23, 20, 1, border);
  c.fillRect(0, 2, 1, 20, border); c.fillRect(23, 2, 1, 20, border);
  c.fillRect(3, 3, 18, 1, 'plum'); // brilho interno
  return c;
}

function ui(out) {
  panel('ink', 'red').save(`${out}/ui/painel.png`);
  panel('plum', 'coral').save(`${out}/ui/painel-hover.png`);

  const sun = new PixelCanvas(24, 24);
  sun.ellipse(11.5, 11.5, 5.5, 5.5, 'gold');
  sun.ellipse(10.5, 10.5, 2.5, 2.5, 'sand');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    sun.line(11.5 + Math.cos(a) * 8, 11.5 + Math.sin(a) * 8, 11.5 + Math.cos(a) * 10.5, 11.5 + Math.sin(a) * 10.5, 'amber');
  }
  sun.save(`${out}/ui/icone-dia.png`);

  const moon = new PixelCanvas(24, 24);
  moon.ellipse(11.5, 11.5, 8, 8, 'mist');
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    if (((x - 15.5) ** 2 + (y - 8) ** 2) < 49) moon.clear(x, y);
  }
  moon.set(8, 14, 'fog'); moon.set(10, 17, 'fog'); moon.set(6, 11, 'fog');
  moon.save(`${out}/ui/icone-noite.png`);

  // Tela de carregamento (fundo em 320x180, exibido 4x)
  const bg = new PixelCanvas(320, 180);
  bg.fillRect(0, 0, 320, 180, 'ink');
  const cy = 75;
  bg.ellipse(160, cy, 200, 144, 'plum');
  bg.ellipse(160, cy, 104, 72, 'purple');
  // borda pontilhada (dither) entre os anéis
  for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
    const d1 = ((x - 160) / 104) ** 2 + ((y - cy) / 72) ** 2;
    const d2 = ((x - 160) / 200) ** 2 + ((y - cy) / 144) ** 2;
    if (d1 > 0.86 && d1 <= 1 && (x + y) % 2 === 0) bg.set(x, y, 'plum');
    if (d2 > 0.86 && d2 <= 1 && (x + y) % 2 === 0) bg.set(x, y, 'ink');
  }
  bg.save(`${out}/ui/carregamento/fundo.png`);

  const glow = new PixelCanvas(100, 100);
  glow.ellipse(49.5, 49.5, 50, 50, 'bloodDark');
  glow.ellipse(49.5, 49.5, 35, 35, 'redDark');
  glow.save(`${out}/ui/carregamento/brilho.png`);

  const star = sheet(['mist', 'coral'].map((c) => { const s = new PixelCanvas(1, 1); s.set(0, 0, c); return s; }));
  star.save(`${out}/ui/carregamento/estrela.png`);

  const frame = new PixelCanvas(428, 22);
  frame.fillRect(0, 0, 428, 22, 'redDark');
  frame.fillRect(2, 2, 424, 18, 'ink');
  frame.fillRect(4, 4, 420, 14, 'plum');
  frame.save(`${out}/ui/carregamento/barra-moldura.png`);

  const fill = new PixelCanvas(420, 14);
  fill.fillRect(0, 0, 420, 14, 'red');
  fill.fillRect(0, 0, 420, 4, 'coral');
  fill.fillRect(0, 11, 420, 3, 'redDark');
  fill.save(`${out}/ui/carregamento/barra-cheia.png`);

  return ['ui/painel.png', 'ui/painel-hover.png', 'ui/icone-dia.png', 'ui/icone-noite.png',
    'ui/carregamento/fundo.png', 'ui/carregamento/brilho.png', 'ui/carregamento/estrela.png',
    'ui/carregamento/barra-moldura.png', 'ui/carregamento/barra-cheia.png'];
}

export default function generate(out) {
  return [...shipGame(out), ...pcLeds(out), ...clockAndEffects(out), ...ui(out)];
}
