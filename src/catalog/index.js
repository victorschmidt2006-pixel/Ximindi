// Catálogo de móveis (etapa 4). Cada categoria é um arquivo em src/catalog/items/<categoria>.js
// com a lista de itens; a arte de cada item é public/assets/moveis/catalogo/<categoria>/<id>.png.
// Contrato dos campos e do tamanho dos quadros: PLANO_EDITOR.md, "Contrato do catálogo de móveis".
import sala from './items/sala.js';
import quarto from './items/quarto.js';
import cozinha from './items/cozinha.js';
import banheiro from './items/banheiro.js';
import escritorio from './items/escritorio.js';
import tapetes from './items/tapetes.js';
import janelas from './items/janelas.js';
import jardim from './items/jardim.js';
import piscina from './items/piscina.js';
import festa from './items/festa.js';
import iluminacao from './items/iluminacao.js';
import plantas from './items/plantas.js';
import quadros from './items/quadros.js';
import utensilios from './items/utensilios.js';
import criancas from './items/criancas.js';
import pets from './items/pets.js';
import estruturas from './items/estruturas.js';
import rustico from './items/rustico.js';
import medieval from './items/medieval.js';
import plataforma from './items/plataforma.js';
import aquatico from './items/aquatico.js';
import fogo from './items/fogo.js';

/** Categorias na ordem do catálogo. icon = ícone de ui/retro/icones.png. */
export const CATEGORIES = [
  { id: 'sala', name: 'sala', items: sala },
  { id: 'quarto', name: 'quarto', items: quarto },
  { id: 'cozinha', name: 'cozinha', items: cozinha },
  { id: 'banheiro', name: 'banheiro', items: banheiro },
  { id: 'escritorio', name: 'escritório e gamer', items: escritorio },
  { id: 'tapetes', name: 'tapetes', items: tapetes },
  { id: 'janelas', name: 'cortinas e janelas', items: janelas },
  { id: 'jardim', name: 'jardim e área externa', items: jardim },
  { id: 'piscina', name: 'piscina', items: piscina },
  { id: 'festa', name: 'festa', items: festa },
  { id: 'iluminacao', name: 'iluminação', items: iluminacao },
  { id: 'plantas', name: 'plantas', items: plantas },
  { id: 'quadros', name: 'quadros e parede', items: quadros },
  { id: 'utensilios', name: 'utensílios', items: utensilios },
  { id: 'criancas', name: 'crianças', items: criancas },
  { id: 'pets', name: 'pets', items: pets },
  { id: 'estruturas', name: 'estruturas', items: estruturas },
  { id: 'rustico', name: 'tema rústico', items: rustico },
  { id: 'medieval', name: 'tema medieval', items: medieval },
  { id: 'plataforma', name: 'tema plataforma', items: plataforma },
  { id: 'aquatico', name: 'tema aquático', items: aquatico },
  { id: 'fogo', name: 'tema fogo', items: fogo },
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
