import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../src/iso/Room.js';
import { newRoomDef } from '../src/rooms/storage.js';
import { andarView, andarCount, addAndar, removeAndar, placeConnector, andarHeight, MAX_ANDARES } from '../src/rooms/andares.js';
import { findPathMulti } from '../src/iso/MultiPath.js';
import * as ops from '../src/editor/ops.js';

const sobrado = () => {
  const def = newRoomDef({ name: 't', size: 'pequeno', shape: 'quadrado' });
  assert.equal(addAndar(def), true);
  return def;
};
const roomsOf = (def) => Array.from({ length: andarCount(def) }, (_, k) => new Room(andarView(def, k)));
const free = (rooms) => (k, x, y) => rooms[k].isWalkable(x, y);

test('novo andar copia a planta de baixo, fica uma parede acima e não tem porta', () => {
  const def = sobrado();
  const up = andarView(def, 1);
  assert.equal(andarCount(def), 2);
  assert.deepEqual(up.heightmap, def.heightmap.map((r) => r.replace(/[0-9]/g, '0')));
  assert.equal(up.baseZ, andarHeight(def));
  assert.equal(up.door, null);
  const r = new Room(up);
  assert.equal(r.heightAt(0, 0), andarHeight(def));
});

test('a vista do andar grava no andar certo e mantém as opções gerais', () => {
  const def = sobrado();
  const up = andarView(def, 1);
  ops.setFloor(up, 0, 0, false);
  assert.equal(def.andares[0].heightmap[0][0], 'x');
  assert.notEqual(def.heightmap[0][0], 'x');
  up.floor = 'tabua';
  assert.equal(def.floor, 'tabua');
});

test('limite de andares e apagar andar devolve os móveis', () => {
  const def = sobrado();
  while (andarCount(def) < MAX_ANDARES) addAndar(def);
  assert.equal(typeof addAndar(def), 'string');
  def.andares[0].items.push({ uid: 'a', id: 'sofa', gx: 0, gy: 0, dir: 0 });
  assert.deepEqual(removeAndar(def, 1), ['sofa']);
  assert.equal(andarCount(def), MAX_ANDARES - 1);
});

test('escada espiral liga os andares e o caminho sobe e desce', () => {
  const def = sobrado();
  assert.equal(typeof placeConnector(def, 1, 1, 1, 'espiral'), 'string'); // não há andar 2
  const up = andarView(def, 1);
  ops.setFloor(up, 2, 2, false); // buraco em cima do conector
  assert.equal(placeConnector(def, 0, 2, 2, 'espiral'), true);
  const st = def.stairs['2,2'];
  assert.equal(st.kind, 'espiral');
  let rooms = roomsOf(def);
  const path = findPathMulti(rooms, { k: 0, gx: 0, gy: 4 }, { k: 1, gx: 0, gy: 0 }, free(rooms));
  assert.ok(path.length, 'achou caminho para cima');
  assert.ok(path.some((s) => s.connector && s.k === 1));
  assert.deepEqual(path.at(-1), { k: 1, gx: 0, gy: 0, connector: undefined });
  const down = findPathMulti(rooms, { k: 1, gx: 0, gy: 0 }, { k: 0, gx: 0, gy: 4 }, free(rooms));
  assert.ok(down.some((s) => s.connector && s.k === 0));
  // sem conector não há caminho
  delete def.stairs['2,2'];
  rooms = roomsOf(def);
  assert.deepEqual(findPathMulti(rooms, { k: 0, gx: 0, gy: 4 }, { k: 1, gx: 0, gy: 0 }, free(rooms)), []);
});

test('clicar de novo no conector gira a direção', () => {
  const def = sobrado();
  ops.setFloor(andarView(def, 1), 2, 2, false);
  placeConnector(def, 0, 2, 2, 'mao');
  const d1 = def.stairs['2,2'].dir;
  placeConnector(def, 0, 2, 2, 'mao');
  assert.notEqual(def.stairs['2,2'].dir, d1);
  assert.equal(def.stairs['2,2'].kind, 'mao');
});
