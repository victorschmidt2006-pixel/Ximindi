import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Todo PNG citado no código (caminho fixo entre aspas) precisa existir em public/assets/.
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

test('todos os PNGs citados em src/ existem em public/assets/', () => {
  const missing = [];
  for (const file of walk('src').filter((f) => /\.(js|json)$/.test(f))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/["'`]([a-z0-9\-_/]+\.png)["'`]/gi)) {
      // as peças do avatar são relativas à pasta personagens/avatar/
      const base = file.includes('avatarsMeta') ? 'public/assets/personagens/avatar' : 'public/assets';
      if (!fs.existsSync(path.join(base, m[1]))) missing.push(`${file}: ${m[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('nenhum desenho de forma direto no código do jogo', () => {
  // Efeitos de luz (LightingSystem, simpleNight, aura do gato) podem usar formas; o resto usa PNGs.
  const allowed = new Set(['src/lighting/LightingSystem.js', 'src/lighting/simpleNight.js', 'src/avatars/OwnerCat.js', 'src/scenes/RoomScene.js']);
  const offenders = [];
  for (const file of walk('src').filter((f) => f.endsWith('.js'))) {
    if (allowed.has(file.split(path.sep).join('/'))) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (/add\.(graphics|rectangle|ellipse|circle|triangle|polygon)\(|fillRect\(|__WHITE/.test(text)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
});

test('ordem dos ícones da interface bate com o gerador', async () => {
  const { ICON_ORDER } = await import('../tools/sprites/retroUi.mjs');
  const { ICONS } = await import('../src/ui/icons.js');
  assert.deepEqual(ICONS, ICON_ORDER);
});
