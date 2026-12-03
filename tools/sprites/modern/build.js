// Gera todos os PNGs do tema Moderno + src/themes/modern/manifest.json
// (âncoras, quadros, posição dos LEDs e da tela do PC gamer).
// Uso: npm run sprites modern   (ou: node tools/sprites/modern/build.js)
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { save, sheet } from '../lib/iso-sprite.js';
import { floorTile, wallCell, windowRight, posterLeft, doorLeft, shelfLeft, shelfRight, socket, WALL_H } from './room.js';
import * as F from './furniture.js';
import { lightBlob } from './lights.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const r5 = (v) => +v.toFixed(5);

/** Gera tudo dentro de outDir (= public/assets/sprites). URLs no manifest são relativas a ele. */
export default function generate(outDir = resolve(root, 'public/assets/sprites')) {
  const saved = [];
  const put = (cv, rel) => {
    save(cv, `${outDir}/${rel}`);
    saved.push(rel);
    return rel;
  };
  mkdirSync(`${outDir}/furniture/modern`, { recursive: true });
  const manifest = { room: {}, furniture: {}, lighting: {} };

  // --- quarto
  manifest.room.floor = { url: put(floorTile(0), 'room/modern/floor.png') };
  for (const side of ['left', 'right']) {
    const w = wallCell(side);
    manifest.room[`wall-${side}`] = {
      url: put(w.cv, `room/modern/wall-${side}.png`),
      led: put(w.led, `room/modern/wall-${side}-led.png`),
      origin: { x: r5(w.origin.x), y: r5(w.origin.y) },
      offset: side === 'right' ? { x: 16, y: -8 } : { x: -16, y: -8 },
      height: WALL_H,
    };
  }
  {
    const day = windowRight(false);
    const sh = sheet([day.cv, windowRight(true).cv]);
    manifest.room.window = {
      url: put(sh.canvas, 'room/modern/window.png'),
      frameWidth: sh.frameWidth,
      frameHeight: sh.frameHeight,
      origin: { x: r5(day.origin.x), y: r5(day.origin.y) },
      offset: { x: 16, y: -8 },
    };
  }
  for (const [id, fn] of [
    ['poster', posterLeft],
    ['door', doorLeft],
  ]) {
    const p = fn();
    manifest.room[id] = {
      url: put(p.cv, `room/modern/${id}.png`),
      origin: { x: r5(p.origin.x), y: r5(p.origin.y) },
      offset: { x: -16, y: -8 },
    };
  }

  for (const [id, fn, side] of [
    ['shelf-left', shelfLeft, 'left'],
    ['shelf-right', shelfRight, 'right'],
    ['socket-left', () => socket('left'), 'left'],
    ['socket-right', () => socket('right'), 'right'],
  ]) {
    const p = fn();
    manifest.room[id] = {
      url: put(p.cv, `room/modern/${id}.png`),
      origin: { x: r5(p.origin.x), y: r5(p.origin.y) },
      offset: side === 'right' ? { x: 16, y: -8 } : { x: -16, y: -8 },
      side,
    };
  }

  // --- móveis
  const emit = (id, res) => {
    const sh = sheet(res.frames);
    const meta = res.meta;
    manifest.furniture[id] = {
      url: put(sh.canvas, `furniture/modern/${id}.png`),
      frameWidth: sh.frameWidth,
      frameHeight: sh.frameHeight,
      frames: sh.frames,
      ...meta,
      origin: { x: r5(meta.anchor.x / sh.frameWidth), y: r5(meta.anchor.y / sh.frameHeight) },
    };
    return manifest.furniture[id];
  };
  emit('sofa', F.sofa());
  emit('coffee-table', F.coffeeTable());
  emit('rug', F.rug());
  emit('tv', F.tv());
  emit('floor-lamp', F.floorLamp());
  emit('plant', F.plant());
  emit('bookshelf', F.bookshelf());
  {
    const chair = F.gamingChair();
    emit('gaming-chair', chair).back = put(chair.back, 'furniture/modern/gaming-chair-back.png');
  }
  emit('gaming-desk', F.gamingDesk());

  // --- manchas de luz (brilho aditivo)
  for (const tone of ['warm', 'cool', 'white']) {
    manifest.lighting[`glow-${tone}`] = put(lightBlob(64, tone), `lighting/glow-${tone}.png`);
  }

  writeFileSync(resolve(root, 'src/themes/modern/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  saved.push('../../src/themes/modern/manifest.json');
  return saved;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Tema moderno gerado:', generate().length, 'arquivos');
}
