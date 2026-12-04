import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { ITEMS, CATEGORIES, itemFrame } from '../src/catalog/index.js';

test('catálogo: ids únicos, campos válidos e PNG do tamanho do contrato', () => {
  const seen = new Set();
  for (const it of ITEMS) {
    assert.ok(/^[a-z0-9-]+$/.test(it.id) && it.id.startsWith(`${it.category}-`), `id inválido: ${it.id}`);
    assert.ok(!seen.has(it.id), `id repetido: ${it.id}`);
    seen.add(it.id);
    assert.ok(['floor', 'flat', 'wall'].includes(it.place), `${it.id}: place`);
    assert.ok(it.name && it.w >= 1 && it.tall >= 0, `${it.id}: name/w/tall`);
    if (it.place !== 'wall') assert.ok(it.h >= 1, `${it.id}: h`);
    const file = `public/assets/moveis/catalogo/${it.category}/${it.id}.png`;
    assert.ok(fs.existsSync(file), `falta ${file}`);
    const png = PNG.sync.read(fs.readFileSync(file));
    const { fw, fh } = itemFrame(it);
    assert.equal(png.height, fh, `${it.id}: altura do quadro`);
    assert.equal(png.width, fw * 2 * (it.states ?? 1), `${it.id}: largura da folha`);
  }
  assert.ok(CATEGORIES.length >= 1);
});

test('colocação: cabe/não cabe, empilhar em cima de mesa e tapete, parede', async () => {
  const { Room } = await import('../src/iso/Room.js');
  const { newRoomDef } = await import('../src/rooms/storage.js');
  const { canPlace, canPlaceWall, blockedTiles, dropInvalid } = await import('../src/catalog/placement.js');
  const { ITEM_BY_ID } = await import('../src/catalog/index.js');
  const def = newRoomDef({ size: 'pequeno' });
  def.items = [];
  const room = new Room(def);
  const sofa = ITEM_BY_ID['sala-sofa-vermelho'];
  const mesa = ITEM_BY_ID['sala-mesa-centro'];
  const tapete = ITEM_BY_ID['sala-tapete-listrado'];
  assert.equal(canPlace(def, room, sofa, 5, 0, 0).ok, false); // 2 tiles: sai do piso
  assert.equal(canPlace(def, room, sofa, 5, 0, 1).ok, true); // girado cabe
  def.items.push({ uid: 'a', id: tapete.id, gx: 1, gy: 1, z: 0, dir: 0 });
  def.items.push({ uid: 'b', id: mesa.id, gx: 1, gy: 1, z: 1, dir: 0 });
  assert.equal(canPlace(def, room, mesa, 1, 2, 0).z, 1); // em cima do tapete
  const onTable = canPlace(def, room, ITEM_BY_ID['sala-abajur-chao'], 1, 1, 0);
  assert.ok(onTable.ok && onTable.z === 1 + mesa.top); // abajur em cima da mesa
  def.items.push({ uid: 'c', id: sofa.id, gx: 3, gy: 3, z: 0, dir: 0 });
  assert.equal(canPlace(def, room, mesa, 3, 3, 0).ok, false); // sofá não empilha
  assert.equal(canPlace(def, room, mesa, 0, 4, 0, { occupied: new Set(['1,4']) }).ok, false);
  assert.ok(blockedTiles(def.items).has('3,3') && !blockedTiles(def.items).has('1,2'));
  const quadro = ITEM_BY_ID['sala-quadro-gato'];
  assert.equal(canPlaceWall(room, quadro, 2, 0, 'right').ok, true);
  assert.equal(canPlaceWall(room, quadro, 2, 2, 'right').ok, false);
  // tirar o piso do sofá devolve ele
  def.heightmap[3] = `${def.heightmap[3].slice(0, 3)}x${def.heightmap[3].slice(4)}`;
  assert.deepEqual(dropInvalid(def, new Room(def)), [sofa.id]);
});
