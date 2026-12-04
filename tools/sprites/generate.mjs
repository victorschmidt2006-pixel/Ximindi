// Gera todos os sprites do Ximindi: `npm run sprites:provisorios`
// Cada gerador exporta default (outDir) => string[] com o que foi salvo.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mascot from './mascot.mjs';
import logo from './logo.mjs';
import tiles from './tiles.mjs';
import avatars from './avatars.mjs';
import ownerCat from './ownerCat.mjs';
import modern from './modern/build.js';
import extras from './extras.mjs';
import chat from './chat.mjs';
import retroUi from './retroUi.mjs';
import builder from './builder.mjs';
import catalogo from './catalogo/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'public/assets');

const generators = { mascot, logo, tiles, modern, avatars, ownerCat, extras, chat, retroUi, builder, catalogo };
const only = process.argv[2];
for (const [name, gen] of Object.entries(generators)) {
  if (only && only !== name) continue;
  const files = await gen(out, process.argv[3]);
  console.log(`✔ ${name}: ${files.join(', ')}`);
}
