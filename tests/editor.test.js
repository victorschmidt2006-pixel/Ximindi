import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Room } from '../src/iso/Room.js';
import { findPath } from '../src/iso/Pathfinder.js';
import { newRoomDef, shapeRows, SIZES, SHAPES, GRID } from '../src/rooms/storage.js';
import { FLOORS, WALLPAPERS, builderAssets } from '../src/rooms/buildCatalog.js';
import { wallEdges } from '../src/rooms/RoomShell.js';
import * as ops from '../src/editor/ops.js';

const walk = (room, a, b) => findPath((x, y) => room.isWalkable(x, y), a, b, { canStep: (p, q) => room.canStep(p, q) });

test('todas as formas e tamanhos geram planta válida com porta na parede', () => {
  for (const s of SIZES) for (const sh of SHAPES) {
    const def = newRoomDef({ size: s.id, shape: sh.id });
    assert.equal(def.heightmap.length, GRID);
    assert.ok(ops.countFloors(def) > 0, `${s.id} ${sh.id}`);
    const room = new Room(def);
    assert.ok(wallEdges(room).some((e) => e.gx === def.door.gx && e.gy === def.door.gy), `porta fora da parede: ${s.id} ${sh.id}`);
  }
  assert.equal(shapeRows('quadrado', 6, 6).filter((r) => r.startsWith('000000x')).length, 6);
});

test('pôr/tirar piso, nunca deixa o quarto vazio, porta se ajeita sozinha', () => {
  const def = newRoomDef({ size: 'pequeno' });
  assert.equal(ops.setFloor(def, 7, 0, true), true);
  assert.equal(ops.setFloor(def, 7, 0, true), false);
  assert.equal(ops.setFloor(def, 30, 0, true), false); // fora da área
  const door = { ...def.door };
  ops.setFloor(def, door.gx, door.gy, false);
  assert.notDeepEqual(def.door, door);
  assert.deepEqual(def.spawn, def.door);
  const one = newRoomDef({ shape: 'livre' });
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) ops.setFloor(one, x, y, false);
  assert.equal(ops.countFloors(one), 1);
});

test('alturas: sobe só por escada ou rampa, e escada gira entre direções possíveis', () => {
  const def = newRoomDef({ size: 'pequeno' });
  for (let x = 3; x < 6; x++) ops.setHeight(def, x, 0, 1);
  let room = new Room(def);
  assert.deepEqual(walk(room, { gx: 0, gy: 3 }, { gx: 4, gy: 0 }), []); // sem escada não sobe
  assert.equal(typeof ops.placeStair(def, 0, 5, 'escada'), 'string'); // nada mais alto ao lado
  assert.equal(ops.placeStair(def, 4, 1, 'escada'), true);
  assert.equal(def.stairs['4,1'].dir, 'NE');
  room = new Room(def);
  const path = walk(room, { gx: 0, gy: 3 }, { gx: 4, gy: 0 });
  assert.ok(path.length > 0);
  assert.deepEqual(path.at(-2), { gx: 4, gy: 1 }); // passa pela escada
  assert.equal(room.standZ(4, 1), 0.5);
  assert.equal(room.standZ(4, 0), 1);
  // tirar o degrau de cima apaga a escada
  ops.setHeight(def, 4, 0, 0);
  assert.equal(def.stairs['4,1'], undefined);
  assert.equal(ops.setHeight(def, 0, 0, 12), true);
  assert.equal(ops.heightOf(def, 0, 0), 9);
});

test('pintar piso por tile e o quarto todo; porta só na parede', () => {
  const def = newRoomDef({ size: 'pequeno' });
  assert.equal(ops.paintFloor(def, 1, 1, 'lava'), true);
  assert.equal(def.floors['1,1'], 'lava');
  assert.equal(ops.paintFloor(def, 1, 1, def.floor), true);
  assert.equal(def.floors['1,1'], undefined);
  assert.equal(ops.paintAll(def, 'grama'), true);
  assert.equal(def.floor, 'grama');
  assert.equal(typeof ops.setDoor(def, 3, 3), 'string');
  assert.equal(ops.setDoor(def, 4, 0), true);
  assert.deepEqual(def.door, { gx: 4, gy: 0 });
});

test('catálogo do construtor: dezenas de opções e todo PNG existe', () => {
  assert.ok(FLOORS.length >= 15 && WALLPAPERS.length >= 20);
  for (const a of builderAssets()) assert.ok(fs.existsSync(`public/assets/${a.url}`), a.url);
});
