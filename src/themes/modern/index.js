// Tema Moderno (Fase 1). Esta é a versão mínima da base: piso e paredes
// com cores próprias. Os móveis, o PC gamer e as texturas finais do tema
// são feitos na thread do quarto moderno e entram aqui.
import { P } from '../../art/palette.js';

export default {
  id: 'modern',
  name: 'Moderno',
  assets: [],
  floor: { texture: 'floor_default' },
  wall: {
    height: 120,
    colors: { left: P.mist, right: P.fog, top: P.white, base: P.dusk },
  },
  furniture: [],
};
