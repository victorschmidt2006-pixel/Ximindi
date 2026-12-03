// Gera todos os PNGs do tema Moderno (v2, tile 128x64) + src/themes/modern/manifest.json
// (âncoras, quadros, LEDs e tela do PC, relógio etc.).
// Uso: npm run sprites:provisorios modern   (ou: node tools/sprites/modern/build.js)
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { save, sheet } from '../lib/iso-sprite.js';
import * as R from './room.js';
import * as F from './furniture.js';
import { lightBlob } from './lights.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const r5 = (v) => +v.toFixed(5);

export default function generate(outDir = resolve(root, 'public/assets')) {
  const saved = [];
  const put = (cv, rel) => {
    save(cv, `${outDir}/${rel}`);
    saved.push(rel);
    return rel;
  };
  mkdirSync(`${outDir}/moveis/moderno`, { recursive: true });
  const manifest = { wallHeight: R.WALL_H, slab: R.SLAB, room: {}, furniture: {}, lighting: {} };

  // --- casca do quarto e decoração (encaixe: vértice de cima do tile, offset 0,-32)
  manifest.room.floor = { url: put(R.floorTile(0), 'cenario/moderno/floor.png') };
  manifest.room['floor-b'] = { url: put(R.floorTile(1), 'cenario/moderno/floor-b.png') };
  const pieceEntry = (id, res, extra = {}) => {
    manifest.room[id] = {
      url: put(res.cv, `cenario/moderno/${id}.png`),
      origin: { x: r5(res.origin.x), y: r5(res.origin.y) },
      ...extra,
    };
  };
  pieceEntry('wall-right', R.wallCell('right', 1));
  pieceEntry('wall-right-corner', R.wallCell('right', 0));
  pieceEntry('wall-left', R.wallCell('left', 1));
  pieceEntry('wall-end-right', R.wallEnd('right'));
  pieceEntry('wall-end-left', R.wallEnd('left'));
  pieceEntry('slab-left', R.slabEdge('left'));
  pieceEntry('slab-left-wall', R.slabEdge('left', true));
  pieceEntry('slab-right', R.slabEdge('right'));
  pieceEntry('slab-right-wall', R.slabEdge('right', true));
  {
    const day = R.windowView(false);
    const night = R.windowView(true);
    if (day.cv.width !== night.cv.width || day.cv.height !== night.cv.height) throw new Error('vista: tamanhos diferentes');
    const sh = sheet([day.cv, night.cv]);
    manifest.room['window-view'] = {
      url: put(sh.canvas, 'cenario/moderno/window-view.png'),
      frameWidth: sh.frameWidth,
      frameHeight: sh.frameHeight,
      origin: { x: r5(day.origin.x), y: r5(day.origin.y) },
    };
  }
  pieceEntry('window-frame', R.windowFrame());
  pieceEntry('cork-board', R.corkBoard());
  pieceEntry('frames', R.frames());
  {
    const st = R.shelfTv();
    pieceEntry('shelf-tv', st, { clock: st.clock });
  }
  pieceEntry('shelf-desk', R.shelfDesk());
  pieceEntry('socket-left', R.socket('left'));
  pieceEntry('socket-right', R.socket('right'));
  pieceEntry('sunbeam', R.sunbeam());
  manifest.room.vignette = { url: put(R.vignette(), 'cenario/moderno/vignette.png') };

  // --- móveis (encaixe padrão da RoomScene)
  const emit = (id, res) => {
    const sh = sheet(res.frames);
    const meta = res.meta;
    manifest.furniture[id] = {
      url: put(sh.canvas, `moveis/moderno/${id}.png`),
      frameWidth: sh.frameWidth,
      frameHeight: sh.frameHeight,
      frames: sh.frames,
      ...meta,
      origin: { x: r5(meta.anchor.x / sh.frameWidth), y: r5(meta.anchor.y / sh.frameHeight) },
    };
    return manifest.furniture[id];
  };
  emit('bed', F.bed());
  emit('nightstand', F.nightstand());
  emit('tv-rack', F.tvRack());
  emit('gaming-desk', F.gamingDesk());
  {
    const chair = F.gamingChair();
    emit('gaming-chair', chair).back = put(chair.back, 'moveis/moderno/gaming-chair-back.png');
  }
  emit('rug', F.rug());
  emit('cushion-sage', F.floorCushion(0));
  emit('cushion-rose', F.floorCushion(1));
  emit('slippers', F.slippers());
  emit('tall-plant', F.tallPlant());

  // --- manchas de luz (brilho aditivo)
  for (const tone of ['warm', 'cool', 'white', 'pink']) {
    manifest.lighting[`glow-${tone}`] = put(lightBlob(96, tone), `efeitos/luz/glow-${tone}.png`);
  }

  writeFileSync(resolve(root, 'src/themes/modern/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  saved.push('../../src/themes/modern/manifest.json');
  return saved;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Tema moderno gerado:', generate().length, 'arquivos');
}
