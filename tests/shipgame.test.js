import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShipGame } from '../src/furniture/pc-gamer/ShipGame.js';
import { R64 } from '../tools/sprites/lib/palette.js';

test('minijogo da tela roda em loop só com cores da paleta', () => {
  const g = new ShipGame(38, 21);
  const used = new Set();
  for (let i = 0; i < 600; i++) {
    g.step();
    g.draw((x, y, c) => used.add(c));
  }
  for (const c of used) assert.ok(R64.includes(c), `cor fora da Resurrect 64: ${c}`);
  assert.ok(g.tick === 600);
});
