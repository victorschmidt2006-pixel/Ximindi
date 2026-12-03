import test from 'node:test';
import assert from 'node:assert/strict';
import { gridToScreen, screenToGrid, tileAt, depthFor } from '../src/iso/IsoMath.js';
import { findPath } from '../src/iso/Pathfinder.js';
import { Room } from '../src/iso/Room.js';
import { PALETTE, P } from '../src/art/palette.js';

test('paleta tem 64 cores únicas', () => {
  assert.equal(PALETTE.length, 64);
  assert.equal(new Set(PALETTE).size, 64);
  assert.equal(P.red, 0xe83b3b);
});

test('grade <-> tela é inversível', () => {
  for (const [gx, gy] of [[0, 0], [3, 5], [9, 1]]) {
    const s = gridToScreen(gx, gy);
    assert.deepEqual(tileAt(s.x, s.y), { gx, gy });
    const g = screenToGrid(s.x, s.y);
    assert.ok(Math.abs(g.gx - gx) < 1e-9 && Math.abs(g.gy - gy) < 1e-9);
  }
  assert.deepEqual(gridToScreen(1, 0), { x: 32, y: 16 });
});

test('profundidade: mais à frente desenha por cima', () => {
  assert.ok(depthFor(2, 2) > depthFor(2, 1));
  assert.ok(depthFor(1, 1, 50) > depthFor(1, 1, 10));
});

test('A* contorna obstáculos e não corta quina', () => {
  const room = new Room({ id: 't', theme: 'x', heightmap: ['00000', '0xxx0', '00000'] });
  const path = findPath((x, y) => room.isWalkable(x, y), { gx: 0, gy: 1 }, { gx: 4, gy: 1 });
  assert.ok(path.length > 0);
  assert.deepEqual(path.at(-1), { gx: 4, gy: 1 });
  for (const t of path) assert.ok(room.isWalkable(t.gx, t.gy));
  // passos de no máximo 1 tile
  let prev = { gx: 0, gy: 1 };
  for (const t of path) {
    assert.ok(Math.abs(t.gx - prev.gx) <= 1 && Math.abs(t.gy - prev.gy) <= 1);
    if (t.gx !== prev.gx && t.gy !== prev.gy) {
      assert.ok(room.isWalkable(t.gx, prev.gy) && room.isWalkable(prev.gx, t.gy), 'cortou quina');
    }
    prev = t;
  }
});

test('A* sem caminho devolve []', () => {
  const room = new Room({ id: 't', theme: 'x', heightmap: ['0x0'] });
  assert.deepEqual(findPath((x, y) => room.isWalkable(x, y), { gx: 0, gy: 0 }, { gx: 2, gy: 0 }), []);
});
