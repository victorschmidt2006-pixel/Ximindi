// Arte provisória da categoria TAPETES (src/catalog/items/tapetes.js).
import items from '../../../src/catalog/items/tapetes.js';
import { saveCategory } from './iso.mjs';
import { rug } from './kit/kit.mjs';

const art = {
  'tapetes-vermelho-borda': (S) => rug(S, { col: 'red', alt: 'gold' }),
  'tapetes-azul-borda': (S) => rug(S, { col: 'blue', alt: 'skyLight' }),
  'tapetes-listras-menta': (S) => rug(S, { col: 'ice', alt: 'teal', pattern: 'listras' }),
  'tapetes-passadeira': (S) => { rug(S, { col: 'crimson', alt: 'gold', pattern: 'borda' }); },
  'tapetes-xadrez': (S) => rug(S, { col: 'mist', alt: 'ink', pattern: 'xadrez' }),
  'tapetes-bolinhas': (S) => rug(S, { col: 'pink', alt: 'white', pattern: 'bolinhas' }),
  'tapetes-redondo-rosa': (S) => rug(S, { shape: 'round', col: 'pink', alt: 'pinkRed' }),
  'tapetes-redondo-alvo': (S) => rug(S, { shape: 'round', col: 'navy', alt: 'gold', pattern: 'circulos' }),
  'tapetes-redondo-pequeno': (S) => rug(S, { shape: 'round', col: 'leaf', alt: 'green' }),
  'tapetes-persa': (S) => { rug(S, { col: 'bloodDark', alt: 'sand' }); rug(S, { col: 'bloodDark', alt: 'sand', pattern: 'losango', m: 0.3 }); S.disc(1.5, 1, 0.2, 0, 'navy'); },
  'tapetes-losango-ouro': (S) => { rug(S, { col: 'purple', alt: 'gold', pattern: 'losango' }); S.disc(1, 1, 0.25, 0, 'purple'); },
  'tapetes-gamer': (S) => { rug(S, { col: 'ink', alt: 'red' }); S.poly([[0.6, 0.9, 0], [1.4, 0.9, 0], [1.4, 1.1, 0], [0.6, 1.1, 0]], 'red'); S.poly([[0.9, 0.6, 0], [1.1, 0.6, 0], [1.1, 1.4, 0], [0.9, 1.4, 0]], 'red'); },
  'tapetes-grama': (S) => { rug(S, { col: 'green', alt: 'greenDark', pattern: 'bolinhas', m: 0.05 }); },
  'tapetes-pele-urso': (S) => { S.disc(1, 1, 1.2, 0, 'mist'); S.disc(1, 1, 1.0, 0, 'white'); for (const [a, b] of [[0.3, 0.3], [1.7, 1.7], [1.7, 0.3], [0.3, 1.7]]) S.disc(a, b, 0.25, 0, 'mist'); S.disc(0.25, 1.0, 0.3, 0, 'white'); },
  'tapetes-gato': (S) => {
    S.disc(1, 1.05, 1.15, 0, 'ink'); S.disc(1, 1.05, 0.95, 0, 'night');
    S.poly([[0.155, 0.705, 0], [0.4, 1.18, 0], [0.46, 0.65, 0]], 'ink'); S.poly([[0.705, 0.155, 0], [1.18, 0.4, 0], [0.65, 0.46, 0]], 'ink');
    S.poly([[0.22, 0.72, 0], [0.4, 1.0, 0], [0.45, 0.72, 0]], 'pink'); S.poly([[0.72, 0.22, 0], [1.0, 0.4, 0], [0.72, 0.45, 0]], 'pink');
    S.disc(0.805, 1.085, 0.14, 0, 'gold'); S.disc(1.085, 0.805, 0.14, 0, 'gold'); S.disc(0.805, 1.085, 0.05, 0, 'ink'); S.disc(1.085, 0.805, 0.05, 0, 'ink');
    for (let k = 0; k < 3; k++) S.line([0.3 + k * 0.03, 0.98 + k * 0.03, 0], [0.98 + k * 0.03, 0.3 + k * 0.03, 0], 'red');
    S.disc(1.1, 1.13, 0.06, 0, 'pink');
  },
};

export default function generate(out) { return saveCategory(out, 'tapetes', items, art); }
