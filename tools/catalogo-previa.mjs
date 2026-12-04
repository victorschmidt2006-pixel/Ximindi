// Monta uma prancha com o 1º quadro de cada item (para conferir o catálogo de relance).
// `node tools/catalogo-previa.mjs <saida.png> [categoria...]`
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { CATEGORIES, itemFrame } from '../src/catalog/index.js';

const [out, ...only] = process.argv.slice(2);
const cats = CATEGORIES.filter((c) => !only.length || only.includes(c.id));
const cell = 200; const cols = 8; const scale = 1;
const rows = cats.reduce((n, c) => n + Math.ceil(c.items.length / cols), 0);
const W = cols * cell; const H = rows * cell + cats.length * 8;
const img = new PNG({ width: W, height: H });
const bg = [[0x3e, 0x35, 0x46], [0x48, 0x4a, 0x77]];
let y0 = 0;
cats.forEach((c, ci) => {
  const nr = Math.ceil(c.items.length / cols);
  for (let y = y0; y < y0 + nr * cell + 8 && y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; const b = bg[ci % 2]; img.data[i] = b[0]; img.data[i + 1] = b[1]; img.data[i + 2] = b[2]; img.data[i + 3] = 255;
  }
  c.items.forEach((it, k) => {
    const src = PNG.sync.read(fs.readFileSync(`public/assets/moveis/catalogo/${c.id}/${it.id}.png`));
    const { fw, fh } = itemFrame(it);
    const s = Math.min(scale, (cell - 8) / fw, (cell - 8) / fh);
    const cx = (k % cols) * cell + Math.floor((cell - fw * s) / 2); const cy = y0 + Math.floor(k / cols) * cell + Math.floor((cell - fh * s) / 2);
    for (let y = 0; y < fh * s; y++) for (let x = 0; x < fw * s; x++) {
      const si = (Math.floor(y / s) * src.width + Math.floor(x / s)) * 4;
      if (src.data[si + 3] < 128) continue;
      const di = ((cy + y) * W + cx + x) * 4;
      for (let q = 0; q < 4; q++) img.data[di + q] = src.data[si + q];
    }
  });
  y0 += nr * cell + 8;
});
fs.writeFileSync(out, PNG.sync.write(img));
console.log(`${out}: ${cats.reduce((n, c) => n + c.items.length, 0)} itens`);
