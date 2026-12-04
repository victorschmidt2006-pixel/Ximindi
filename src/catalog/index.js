// Catálogo de móveis (etapa 4). Cada categoria é um arquivo em src/catalog/items/<categoria>.js
// com a lista de itens; a arte de cada item é public/assets/moveis/catalogo/<categoria>/<id>.png.
// Contrato dos campos e do tamanho dos quadros: PLANO_EDITOR.md, "Contrato do catálogo de móveis".
import sala from './items/sala.js';

/** Categorias na ordem do catálogo. icon = ícone de ui/retro/icones.png. */
export const CATEGORIES = [
  { id: 'sala', name: 'sala', items: sala },
];

export const ITEMS = CATEGORIES.flatMap((c) => c.items.map((it) => ({ states: 1, category: c.id, ...it })));
export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));

/** Tamanho do quadro e ponto de encaixe (em px dentro do quadro) de um item numa direção (0 ou 1). */
export function itemFrame(it, dir = 0) {
  if (it.place === 'wall') {
    const fw = it.w * 64; const fh = it.w * 32 + it.tall;
    return { fw, fh, ox: fw / 2, oy: fh - it.w * 16 };
  }
  const fw = (it.w + it.h) * 64; const fh = (it.w + it.h) * 32 + it.tall;
  return { fw, fh, ox: (dir ? it.h : it.w) * 64, oy: fh };
}

/** Pegada (em tiles) de um item de chão girado. */
export function footprint(it, dir = 0) { return dir ? { w: it.h, h: it.w } : { w: it.w, h: it.h }; }

export const itemKey = (id) => `cat_${id}`;

/** Assets para o loader (chave cat_<id>). */
export function catalogAssets() {
  return ITEMS.map((it) => {
    const { fw, fh } = itemFrame(it);
    return { type: 'spritesheet', key: itemKey(it.id), url: `moveis/catalogo/${it.category}/${it.id}.png`, frameConfig: { frameWidth: fw, frameHeight: fh } };
  });
}
