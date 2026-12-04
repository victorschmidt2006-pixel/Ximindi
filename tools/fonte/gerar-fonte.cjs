// Converte a fonte VT323 (SIL Open Font License, ver OFL-VT323.txt) em fonte
// BITMAP para o jogo: PNG + XML (formato BMFont) em public/assets/ui/fonte/.
//   texto.png / texto.xml                 letras brancas (o jogo pinta com tint)
//   texto-contorno.png / texto-contorno.xml  letras brancas com contorno escuro de 1 px
// O VT323 é desenhado numa grade de 40 unidades: em 25 px cada pixel da fonte
// cai exatamente num pixel da tela, então o resultado é nítido (sem borrão).
// Uso: node tools/fonte/gerar-fonte.cjs   (precisa do Playwright/Chromium)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const SIZE = 25;          // tamanho nativo (1 px da fonte = 1 px da tela)
const CELL_H = 26;        // altura da linha
const BASE = 20;          // linha de base dentro da célula
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'public/assets/ui/fonte');

const CHARS = [];
for (let c = 32; c < 127; c++) CHARS.push(String.fromCharCode(c));
CHARS.push(...'ÁÀÂÃÉÊÍÓÔÕÚÜÇáàâãéêíóôõúüç·…°ºª«»¡¿'.split(''));

// Símbolos que a VT323 não tem: desenhados aqui (mesma grade, # = pixel)
const EXTRA = {
  '♛': ['#..#..#', '#..#..#', '##.#.##', '#######', '#######', '.......', '#######'],
  '♥': ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
  '♪': ['...###', '...#..', '...#..', '...#..', '.###..', '####..', '.##...'],
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const woff = fs.readFileSync(path.join(__dirname, 'vt323.woff')).toString('base64');
  const result = await p.evaluate(async ({ woff, CHARS, EXTRA, SIZE, CELL_H, BASE }) => {
    const ff = new FontFace('vt', `url(data:font/woff;base64,${woff})`);
    await ff.load(); document.fonts.add(ff);
    const glyphs = [];
    const c = document.createElement('canvas'); c.width = 40; c.height = CELL_H;
    const t = c.getContext('2d', { willReadFrequently: true });
    t.font = `${SIZE}px vt`;
    for (const ch of CHARS) {
      t.clearRect(0, 0, 40, CELL_H);
      t.fillStyle = '#fff'; t.fillText(ch, 2, BASE);
      const adv = Math.round(t.measureText(ch).width);
      const d = t.getImageData(0, 0, 40, CELL_H).data;
      const px = [];
      for (let y = 0; y < CELL_H; y++) for (let x = 0; x < 40; x++) if (d[(y * 40 + x) * 4 + 3] > 110) px.push([x - 2, y]);
      glyphs.push({ ch, adv, px });
    }
    for (const [ch, rows] of Object.entries(EXTRA)) {
      const px = [];
      rows.forEach((r, y) => [...r].forEach((v, x) => { if (v === '#') px.push([x + 1, BASE - rows.length + y]); }));
      glyphs.push({ ch, adv: 10, px });
    }
    return glyphs;
  }, { woff, CHARS, EXTRA, SIZE, CELL_H, BASE });
  await b.close();

  const { PNG } = require(path.join(ROOT, 'node_modules/pngjs'));
  for (const outline of [false, true]) {
    const name = outline ? 'texto-contorno' : 'texto';
    const pad = outline ? 1 : 0;
    const cw = 14 + pad * 2; const ch = CELL_H + pad * 2; const perRow = 16;
    const rows = Math.ceil(result.length / perRow);
    const png = new PNG({ width: cw * perRow, height: ch * rows });
    const put = (x, y, rgb) => { const i = (y * png.width + x) * 4; png.data[i] = rgb[0]; png.data[i + 1] = rgb[1]; png.data[i + 2] = rgb[2]; png.data[i + 3] = 255; };
    const chars = [];
    result.forEach((g, i) => {
      const ox = (i % perRow) * cw; const oy = Math.floor(i / perRow) * ch;
      const minX = g.px.length ? Math.min(0, ...g.px.map((q) => q[0])) : 0;
      if (outline) for (const [x, y] of g.px) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ox + pad + x - minX + dx, oy + pad + y + dy, [0x2e, 0x22, 0x2f]);
      for (const [x, y] of g.px) put(ox + pad + x - minX, oy + pad + y, [255, 255, 255]);
      chars.push(`<char id="${g.ch.codePointAt(0)}" x="${ox}" y="${oy}" width="${cw}" height="${ch}" xoffset="${minX - pad}" yoffset="${-pad}" xadvance="${g.adv}" page="0" chnl="15" />`);
    });
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, `${name}.png`), PNG.sync.write(png));
    fs.writeFileSync(path.join(OUT, `${name}.xml`), `<?xml version="1.0"?>
<font>
  <info face="${name}" size="${SIZE}" bold="0" italic="0" charset="" unicode="1" stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="0,0" />
  <common lineHeight="${CELL_H}" base="${BASE}" scaleW="${png.width}" scaleH="${png.height}" pages="1" packed="0" />
  <pages><page id="0" file="${name}.png" /></pages>
  <chars count="${chars.length}">
    ${chars.join('\n    ')}
  </chars>
</font>
`);
    console.log(`✔ ui/fonte/${name}.png (${result.length} caracteres)`);
  }
})();
