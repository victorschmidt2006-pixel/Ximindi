// Ícones 16x16 da interface (ui/retro/icones.png), na ordem da folha.
// Mesma ordem de tools/sprites/retroUi.mjs (ICON_ORDER).
export const ICONS = ['acenar', 'beijo', 'dancar', 'sentar', 'deitar', 'rir', 'apontar', 'perfil', 'jogar',
  'espreguicar', 'ligar', 'usar', 'fechar', 'som', 'mudo', 'amigo', 'presente', 'info',
  // construtor de quartos
  'pincel', 'borracha', 'porta', 'subir', 'descer', 'escada', 'rampa', 'desfazer', 'refazer', 'grade',
  'construir', 'salvar', 'quartos', 'lixeira', 'mais', 'menos', 'olho',
  // catálogo e inventário
  'girar', 'mover', 'caixa', 'sacola'];
export const ICON_FRAME = Object.fromEntries(ICONS.map((id, i) => [id, i]));
