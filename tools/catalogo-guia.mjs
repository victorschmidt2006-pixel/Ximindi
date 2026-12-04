// Atualiza a seção do catálogo no GUIA_ARTE.md (entre os marcadores catalogo:inicio/fim)
// a partir de src/catalog. Rode depois de criar móveis: `node tools/catalogo-guia.mjs`.
import fs from 'node:fs';
import { CATEGORIES, itemFrame } from '../src/catalog/index.js';

const START = '<!-- catalogo:inicio -->';
const END = '<!-- catalogo:fim -->';
const lugar = { floor: 'chão', flat: 'chão (pisável)', wall: 'parede' };
const total = CATEGORIES.reduce((n, c) => n + c.items.length, 0);

let md = `${START}\n## Catálogo de móveis: \`moveis/catalogo/<categoria>/<id>.png\`\n\n`;
md += `${total} itens em ${CATEGORIES.length} categorias. Contrato (tamanho do quadro, ordem dos quadros, encaixe): PLANO_EDITOR.md, "Contrato do catálogo de móveis". `;
md += 'Metadados em `src/catalog/items/<categoria>.js`; arte provisória em `tools/sprites/catalogo/<categoria>.mjs` (`npm run sprites:provisorios catalogo <categoria>`). ';
md += 'Quadros: para cada estado, [direção 0, direção 1] (chão) ou [parede esquerda, parede direita]. Para trocar a arte de um item, salve um PNG com o mesmo nome e o mesmo tamanho.\n';
for (const c of CATEGORIES) {
  md += `\n### ${c.name} (${c.items.length})\n\n| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |\n|---|---|---|---|---|---|\n`;
  for (const it of c.items) {
    const { fw, fh } = itemFrame(it);
    const st = it.states ?? 1;
    const peg = it.place === 'wall' ? `${it.w} de parede` : `${it.w}x${it.h}`;
    md += `| ${c.id}/${it.id}.png | ${it.name} | ${lugar[it.place]} | ${peg} | ${fw} x ${fh} | ${st * 2}${st > 1 ? ` (${st} estados)` : ''} |\n`;
  }
}
md += `${END}`;

const file = new URL('../GUIA_ARTE.md', import.meta.url);
let guia = fs.readFileSync(file, 'utf8');
if (guia.includes(START)) guia = guia.replace(new RegExp(`${START}[\\s\\S]*?${END}`), md);
else guia = guia.replace('\n## Cenário: `cenario/`', `\n${md}\n\n## Cenário: \`cenario/\``);
fs.writeFileSync(file, guia);
console.log(`GUIA_ARTE.md: ${total} itens`);
