import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { ShipGame, SHIP_SPRITES } from '../src/furniture/pc-gamer/ShipGame.js';

const frames = Object.fromEntries(Object.entries(SHIP_SPRITES).map(([k, v]) => {
  const png = PNG.sync.read(fs.readFileSync(`public/assets/${v.url}`));
  return [k, v.frameWidth ? (png.width / v.frameWidth) * (png.height / v.frameHeight) : 1];
}));

test('minijogo da tela roda em loop usando só os sprites dos PNGs', () => {
  const g = new ShipGame(35, 22);
  for (let i = 0; i < 600; i++) {
    g.step();
    g.draw((key, frame) => {
      assert.ok(key in frames, `sprite desconhecido: ${key}`);
      assert.ok(frame >= 0 && frame < frames[key], `${key} sem o quadro ${frame}`);
    });
  }
  assert.equal(g.tick, 600);
});
