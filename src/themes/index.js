// Registra todos os temas do jogo. Para criar um tema novo:
//   1. crie src/themes/<id>/index.js exportando default um ThemeDef
//   2. importe e registre aqui
// Temas planejados (Fase 2): rustic, medieval, platform, aquatic, fire.
import { registerTheme } from './registry.js';
import modern from './modern/index.js';
import construtor from './construtor/index.js';

registerTheme(modern);
registerTheme(construtor);
