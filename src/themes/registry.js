// Registro de temas. Cada tema é um módulo em src/themes/<id>/index.js que
// exporta default um objeto ThemeDef e é registrado em src/themes/index.js.
//
// ThemeDef = {
//   id: 'modern',                      // único, minúsculo
//   name: 'Moderno',                   // nome exibido
//   assets: [AssetDef],                // tudo que o tema precisa carregar
//   floor?: { texture: 'chave' },      // imagem 64x32 do piso (senão usa o padrão)
//   wall?: {                           // paredes desenhadas por tile de borda
//     height?: 120,                    // altura da parede em px (fallback desenhado)
//     colors?: { left, right, top },   // cores do fallback (números 0xRRGGBB)
//     right?: { texture, origin:{x,y}, offset:{x,y} }, // parede de trás-direita (gy = 0)
//     left?:  { texture, origin:{x,y}, offset:{x,y} }, // parede de trás-esquerda (gx = 0)
//   },
//   furniture: [FurnitureDef],         // móveis do tema (ver abaixo)
//   createRoomDecor?(scene, room),     // desenha paredes/janelas próprias (substitui as paredes padrão)
//   onRoomReady?(scene, room),         // chamado depois do piso e dos móveis (ex.: ligar luzes)
// }
//
// AssetDef = { type: 'image' | 'spritesheet', key, url, frameConfig? }
//   url relativa a public/assets/sprites/
//
// FurnitureDef = {
//   id: 'modern_sofa', name: 'Sofá modular',
//   texture: 'chave', frame?: 0,
//   footprint: { w: 2, h: 1 },         // tiles ocupados (em gx, gy)
//   blocks: true,                      // bloqueia a passagem?
//   origin: { x: 0.5, y: 1 },          // âncora da imagem (padrão: centro-base)
//   offset?: { x, y },                 // ajuste fino em px
//   create?(scene, ctx),               // para objetos vivos; ctx = { gx, gy, rot, room, sprite, def }
// }

const themes = new Map();

export function registerTheme(def) {
  if (!def?.id) throw new Error('Tema sem id');
  if (themes.has(def.id)) throw new Error(`Tema repetido: ${def.id}`);
  themes.set(def.id, { assets: [], furniture: [], ...def });
}

export function getTheme(id) {
  const t = themes.get(id);
  if (!t) throw new Error(`Tema não registrado: ${id}`);
  return t;
}

export function listThemes() {
  return [...themes.values()];
}

/** Procura um móvel em todos os temas pelo id. */
export function getFurniture(id) {
  for (const t of themes.values()) {
    const f = t.furniture.find((x) => x.id === id);
    if (f) return { ...f, theme: t.id };
  }
  return null;
}
