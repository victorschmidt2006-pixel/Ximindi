// Ícones 16x16 da interface (ui/retro/icones.png), na ordem da folha.
// Mesma ordem de tools/sprites/retroUi.mjs (ICON_ORDER).
export const ICONS = ['acenar', 'beijo', 'dancar', 'sentar', 'deitar', 'rir', 'apontar', 'perfil', 'jogar',
  'espreguicar', 'ligar', 'usar', 'fechar', 'som', 'mudo', 'amigo', 'presente', 'info'];
export const ICON_FRAME = Object.fromEntries(ICONS.map((id, i) => [id, i]));
