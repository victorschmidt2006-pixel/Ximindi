// Chat e emotes (provisórios): balões de fala e ícones de emote.
// Tudo listado no GUIA_ARTE.md, seção "Interface: ui/".
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';

/** Balão esticável 24x24 (nine-slice com bordas de 6 px). */
function bubble(fill, border, shine) {
  const c = new PixelCanvas(24, 24);
  c.fillRect(1, 1, 22, 22, border);
  c.fillRect(2, 0, 20, 1, border); c.fillRect(2, 23, 20, 1, border);
  c.fillRect(0, 2, 1, 20, border); c.fillRect(23, 2, 1, 20, border);
  c.fillRect(2, 2, 20, 20, fill);
  c.fillRect(3, 2, 18, 1, shine);
  return c;
}

/** Ponta do balão (aponta para baixo, para a cabeça do avatar). 12x8. */
function tail(fill, border) {
  const c = new PixelCanvas(12, 8);
  c.stamp(0, 0, [
    'BFFFFFFFFFFB',
    '.BFFFFFFFFB.',
    '..BFFFFFFB..',
    '...BFFFFB...',
    '....BFFB....',
    '.....BB.....',
    '............',
    '............',
  ], { B: border, F: fill });
  return c;
}

// Emotes 16x16 (exibidos 2x). Ordem = quadro na folha (ver src/chat/emotes.js).
const EMOTES = {
  coracao: [[
    '................',
    '................',
    '...RRR....RRR...',
    '..RCCRR..RRRRR..',
    '.RCWCRRRRRRRRRR.',
    '.RCCRRRRRRRRRRD.',
    '.RRRRRRRRRRRRRD.',
    '.RRRRRRRRRRRRRD.',
    '..RRRRRRRRRRRD..',
    '...RRRRRRRRRD...',
    '....RRRRRRRD....',
    '.....RRRRRD.....',
    '......RRRD......',
    '.......RD.......',
    '................',
    '................',
  ], { R: 'red', C: 'coral', W: 'white', D: 'redDark' }],
  risada: [[
    '................',
    '.....GGGGGG.....',
    '...GGGGGGGGGG...',
    '..GGGGGGGGGGGG..',
    '.GGGKGGGGGGKGGG.',
    '.GGKGKGGGGKGKGG.',
    '.GGGGGGGGGGGGGG.',
    '.GGGGGGGGGGGGGG.',
    '.GGKKKKKKKKKKGG.',
    '.GGKWWWWWWWWKGG.',
    '.GGGKRRRRRRKGGG.',
    '..GGGKKKKKKGGG..',
    '...GGGGGGGGGG...',
    '.....AAAAAA.....',
    '................',
    '................',
  ], { G: 'gold', A: 'amber', K: 'ink', W: 'white', R: 'red' }],
  zzz: [[
    '................',
    '.........LLLLLL.',
    '............LL..',
    '...........LL...',
    '..........LL....',
    '.........LLLLLL.',
    '....MMMM........',
    '......MM........',
    '.....MM.........',
    '....MMMM........',
    '................',
    '.SSS............',
    '...S............',
    '..S.............',
    '.SSS............',
    '................',
  ], { L: 'lilac', M: 'mist', S: 'fog' }],
  raiva: [[
    '................',
    '................',
    '...RR......RR...',
    '...RRR....RRR...',
    '....RRR..RRR....',
    '.....RR..RR.....',
    '................',
    '.RRRR......RRRR.',
    '.RRRR......RRRR.',
    '................',
    '.....RR..RR.....',
    '....RRR..RRR....',
    '...RRR....RRR...',
    '...RR......RR...',
    '................',
    '................',
  ], { R: 'red' }],
  nota: [[
    '................',
    '.......CCCCCCC..',
    '.......CCCCCCC..',
    '.......C.....C..',
    '.......C.....C..',
    '.......C.....C..',
    '.......C.....C..',
    '.......C.....C..',
    '.......C.....C..',
    '....CCCC..CCCC..',
    '...CCCCC.CCCCC..',
    '...CCCCC.CCCCC..',
    '....CCC...CCC...',
    '................',
    '................',
    '................',
  ], { C: 'cyan' }],
  exclamacao: [[
    '................',
    '......GGGG......',
    '......GGGG......',
    '......GGGG......',
    '......GGGG......',
    '......GGGG......',
    '.......GG.......',
    '.......GG.......',
    '.......GG.......',
    '................',
    '......GGGG......',
    '......GGGG......',
    '................',
    '................',
    '................',
    '................',
  ], { G: 'gold' }],
  pergunta: [[
    '................',
    '.....SSSSSS.....',
    '....SSSSSSSS....',
    '....SS....SS....',
    '..........SS....',
    '.........SSS....',
    '.......SSSS.....',
    '.......SS.......',
    '.......SS.......',
    '................',
    '.......SS.......',
    '.......SS.......',
    '................',
    '................',
    '................',
    '................',
  ], { S: 'skyLight' }],
  estrela: [[
    '................',
    '.......GG.......',
    '.......GG.......',
    '......GSSG......',
    '......GSSG......',
    '.GGGGGSSSSGGGGG.',
    '..GSSSSSSSSSSG..',
    '...GSSSSSSSSG...',
    '....GSSSSSSG....',
    '....GSSSSSSG....',
    '...GSSSGGSSSG...',
    '...GSSG..GSSG...',
    '..GSG......GSG..',
    '..GG........GG..',
    '................',
    '................',
  ], { G: 'amber', S: 'gold' }],
  beijo: [[
    '................',
    '................',
    '................',
    '................',
    '...RRR....RRR...',
    '..RCCRR..RRRRR..',
    '.RCRRRRRRRRRRRR.',
    'RRRRRRRRRRRRRRRR',
    '.DDDDDDDDDDDDDD.',
    '..RRRRRRRRRRRR..',
    '...RRRRRRRRRR...',
    '....RRRRRRRR....',
    '......RRRR......',
    '................',
    '................',
    '................',
  ], { R: 'red', C: 'coral', D: 'redDark' }],
};

export const EMOTE_ORDER = Object.keys(EMOTES);

export default function generate(out) {
  bubble('white', 'ink', 'white').save(`${out}/ui/chat/balao.png`);
  bubble('ink', 'red', 'plum').save(`${out}/ui/chat/balao-dono.png`);
  bubble('sand', 'amber', 'white').save(`${out}/ui/chat/balao-grito.png`);
  tail('white', 'ink').save(`${out}/ui/chat/ponta.png`);
  tail('ink', 'red').save(`${out}/ui/chat/ponta-dono.png`);
  tail('sand', 'amber').save(`${out}/ui/chat/ponta-grito.png`);

  const frames = EMOTE_ORDER.map((id) => {
    const [rows, legend] = EMOTES[id];
    const c = new PixelCanvas(16, 16);
    c.stamp(0, 0, rows, legend);
    return c;
  });
  sheet(frames).save(`${out}/ui/emotes/emotes.png`);

  return ['ui/chat/balao.png', 'ui/chat/balao-dono.png', 'ui/chat/balao-grito.png',
    'ui/chat/ponta.png', 'ui/chat/ponta-dono.png', 'ui/chat/ponta-grito.png', 'ui/emotes/emotes.png'];
}
