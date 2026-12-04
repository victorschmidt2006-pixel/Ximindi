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
