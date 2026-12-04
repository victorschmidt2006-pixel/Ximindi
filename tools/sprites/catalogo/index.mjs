// Gera a arte provisória de TODAS as categorias do catálogo:
// cada arquivo tools/sprites/catalogo/<categoria>.mjs (menos iso.mjs e index.mjs).
// `npm run sprites:provisorios catalogo` (todas) ou `... catalogo sala` (uma só).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default async function generate(out, only) {
  const files = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.mjs') && !['iso.mjs', 'index.mjs'].includes(n)).sort()) {
    if (only && f !== `${only}.mjs`) continue;
    const mod = await import(path.join(dir, f));
    files.push(...await mod.default(out));
  }
  return files;
}
