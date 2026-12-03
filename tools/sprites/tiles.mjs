// Tiles base (fallback) usados quando um tema não traz os seus.
// Piso: losango 64x32 (TILE_W x TILE_H), com borda clara em cima e escura embaixo.
// Os temas desenham seus próprios pisos/paredes em sprites/room/<tema>/.
import { PixelCanvas } from './lib/PixelCanvas.mjs';

export function diamond({ fill, light, dark, pattern }) {
  const W = 64; const H = 32;
  const c = new PixelCanvas(W, H);
  for (let y = 0; y < H; y++) {
    // largura da linha do losango 2:1
    const half = y < H / 2 ? (y + 1) * 2 : (H - y) * 2;
    for (let x = W / 2 - half; x < W / 2 + half; x++) {
      let col = fill;
      if (pattern) col = pattern(x, y) ?? fill;
      c.set(x, y, col);
    }
  }
  // Bordas: luz nas arestas de cima, sombra nas de baixo
  for (let y = 0; y < H; y++) {
    const half = y < H / 2 ? (y + 1) * 2 : (H - y) * 2;
    const l = W / 2 - half; const r = W / 2 + half - 1;
    if (y < H / 2) { c.set(l, y, light); c.set(l + 1, y, light); c.set(r, y, light); c.set(r - 1, y, light); }
    else { c.set(l, y, dark); c.set(l + 1, y, dark); c.set(r, y, dark); c.set(r - 1, y, dark); }
  }
  return c;
}

export default function generate(out) {
  diamond({ fill: 'fog', light: 'mist', dark: 'dusk' }).save(`${out}/room/default/floor.png`);
  const hover = new PixelCanvas(64, 32);
  // Contorno de seleção (só as bordas do losango)
  for (let y = 0; y < 32; y++) {
    const half = y < 16 ? (y + 1) * 2 : (32 - y) * 2;
    for (const x of [32 - half, 32 - half + 1, 32 + half - 1, 32 + half - 2]) hover.set(x, y, 'white');
  }
  hover.save(`${out}/room/default/tile-hover.png`);
  return ['room/default/floor.png', 'room/default/tile-hover.png'];
}
