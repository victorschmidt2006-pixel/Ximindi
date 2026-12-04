// Kit de interface retrô (provisório): janelas, botões, abas, balões de ação,
// dica, slot de item e ícones 16x16. Tudo em public/assets/ui/retro/.
// Também gera os sons 8-bit em public/assets/sons/.
import fs from 'node:fs';
import path from 'node:path';
import { PixelCanvas, sheet } from './lib/PixelCanvas.mjs';

/** Retângulo com cantos "dentados" (degrau de `cut` px). */
function steppedRect(c, x, y, w, h, col, cut = 2) {
  for (let j = 0; j < h; j++) {
    const d = j < cut ? cut - j : j >= h - cut ? j - (h - cut - 1) : 0;
    c.fillRect(x + d, y + j, w - d * 2, 1, col);
  }
}

function window(fill, frame, light, dark) {
  const c = new PixelCanvas(32, 32);
  steppedRect(c, 0, 0, 32, 32, 'ink', 3);
  steppedRect(c, 1, 1, 30, 30, frame, 2);
  steppedRect(c, 4, 4, 24, 24, dark, 1);
  c.fillRect(5, 5, 22, 22, fill);
  c.fillRect(2, 2, 26, 1, light); c.fillRect(2, 2, 1, 26, light); // brilho do aro
  return c;
}

function shadow() {
  const c = new PixelCanvas(32, 32);
  steppedRect(c, 0, 0, 32, 32, 'ink', 3);
  return c;
}

function titleBar() {
  const c = new PixelCanvas(24, 16);
  steppedRect(c, 0, 0, 24, 16, 'ink', 2);
  c.fillRect(1, 1, 22, 14, 'red');
  c.fillRect(2, 1, 20, 1, 'coral');
  c.fillRect(1, 13, 22, 2, 'redDark');
  return c;
}

/** Botão com "lábio" embaixo (3 px). pressed = afundado (sem lábio, desce 2 px). */
function button(face, light, lip, pressed = false) {
  const c = new PixelCanvas(24, 24);
  const top = pressed ? 2 : 0;
  steppedRect(c, 0, top, 24, 24 - top, 'ink', 2);
  if (!pressed) c.fillRect(1, 18, 22, 4, lip);
  c.fillRect(1, top + 1, 22, (pressed ? 21 : 18) - 1, face);
  c.fillRect(2, top + 1, 20, 1, light);
  c.fillRect(1, top + 2, 1, 6, light);
  return c;
}

function tab(face, light, active) {
  const c = new PixelCanvas(24, 20);
  for (let j = 0; j < 20; j++) {
    const d = j < 2 ? 2 - j : 0;
    c.fillRect(d, j, 24 - d * 2, 1, 'ink');
  }
  c.fillRect(1, 1, 22, active ? 19 : 18, face);
  c.fillRect(2, 1, 20, 1, light);
  if (!active) c.fillRect(0, 19, 24, 1, 'ink');
  return c;
}

/** Balão redondo para os ícones do menu de ações (28x28). */
function actionBubble(fill, border) {
  const c = new PixelCanvas(28, 28);
  c.ellipse(13.5, 13.5, 13.6, 13.6, 'ink');
  c.ellipse(13.5, 13.5, 12, 12, border);
  c.ellipse(13.5, 13.5, 10.4, 10.4, fill);
  c.set(8, 6, 'white'); c.set(9, 5, 'white'); c.set(7, 7, 'white');
  return c;
}

function tooltip() {
  const c = new PixelCanvas(16, 16);
  steppedRect(c, 0, 0, 16, 16, 'gold', 2);
  c.fillRect(1, 1, 14, 14, 'ink');
  return c;
}

function slot(active) {
  const c = new PixelCanvas(40, 40);
  steppedRect(c, 0, 0, 40, 40, active ? 'gold' : 'ink', 2);
  c.fillRect(2, 2, 36, 36, active ? 'plum' : 'smoke');
  c.fillRect(2, 2, 36, 2, active ? 'purple' : 'night');
  c.fillRect(2, 2, 2, 36, active ? 'purple' : 'night');
  return c;
}

function texture() {
  const c = new PixelCanvas(16, 16);
  // pontinhos esparsos (o jogo desenha isto com transparência sobre o fundo da janela)
  for (const [x, y] of [[1, 2], [6, 5], [11, 1], [14, 9], [3, 11], [9, 13], [12, 6], [5, 15]]) c.set(x, y, 'mauve');
  return c;
}

// ------------------------------------------------------------------ ícones
// 16x16, desenhados com legendas de 1 letra. Ordem = quadro (ver src/ui/icons.js).
const K = 'ink';
const ICONS = {
  acenar: [[
    '................',
    '....#..#.#......',
    '...#S##S#S#.....',
    '...#S#S#S#S#....',
    '...#S#S#S#S#....',
    '.#.#SSSSSSS#....',
    '#S##SSSSSSS#....',
    '#SS#SSSSSSS#....',
    '.#SSSSSSSSS#....',
    '..#SSSSSSS#.....',
    '...#SSSSS#......',
    '....#####.......',
    '..........#..#..',
    '...........##...',
    '..........#..#..',
    '................',
  ], { S: 'peach', '#': K }],
  beijo: [[
    '................',
    '................',
    '................',
    '..##.....##.....',
    '.#RR#...#RR#....',
    '#RRRR#.#RRRR#...',
    '#RCRRR#RRRRR#...',
    '#RRRRRRRRRRR#...',
    '.##DDDDDDD##....',
    '..#RRRRRRR#.....',
    '...#RRRRR#......',
    '....#####...#.#.',
    '...........#####',
    '............###.',
    '.............#..',
    '................',
  ], { R: 'red', C: 'coral', D: 'redDark', '#': K }],
  dancar: [[
    '........####....',
    '........#CC#....',
    '........#C.#....',
    '........#C.#....',
    '........#C.#....',
    '.....####C.#....',
    '....#CCCCC.#....',
    '....#CCCC.##....',
    '.....####.......',
    '................',
    '.#..........#...',
    '#G#........#G#..',
    '.#.#......#.#...',
    '...#G#..#G#.....',
    '....#....#......',
    '................',
  ], { C: 'cyan', G: 'gold', '#': K }],
  sentar: [[
    '................',
    '...#######......',
    '...#WWWWW#......',
    '...#WVVVW#......',
    '...#WVVVW#......',
    '...#WVVVW#......',
    '...#WWWWW#......',
    '...#WWWWW######.',
    '...#WWWWWWWWWW#.',
    '...#VVVVVVVVVV#.',
    '...############.',
    '...#V#......#V#.',
    '...#V#......#V#.',
    '...#V#......#V#.',
    '...###......###.',
    '................',
  ], { W: 'purple', V: 'plum', '#': K }],
  deitar: [[
    '................',
    '................',
    '.###............',
    '.#P#............',
    '.#P#.....ZZ.....',
    '.#P#......Z.....',
    '.#P####..ZZ.....',
    '.#PWW#RRRRRRRR#.',
    '.#PWW#RRRRRRRR#.',
    '.#P#############',
    '.#P#DDDDDDDDDDD#',
    '.#################',
    '.#..#........#..',
    '................',
    '................',
    '................',
  ], { P: 'lilac', W: 'white', R: 'red', D: 'redDark', Z: 'mist', '#': K }],
  rir: [[
    '................',
    '.....######.....',
    '...##GGGGGG##...',
    '..#GGGGGGGGGG#..',
    '.#GG#GGGGGG#GG#.',
    '.#G#G#GGGG#G#G#.',
    '#GGGGGGGGGGGGGG#',
    '#GG##########GG#',
    '#GG#WWWWWWWW#GG#',
    '#GGG#RRRRRR#GGG#',
    '.#GGG######GGG#.',
    '.#GGGGGGGGGGGG#.',
    '..##GGGGGGGG##..',
    '....########....',
    '................',
    '................',
  ], { G: 'gold', W: 'white', R: 'red', '#': K }],
  apontar: [[
    '................',
    '................',
    '................',
    '.....########...',
    '....#SSSSSSSS#..',
    '...#SSSSSSSSS#..',
    '..#SS#########..',
    '.#SSS#SSS#......',
    '.#SSSS###.......',
    '.#SSS#SSS#......',
    '.#SSSS###.......',
    '..#SS#SS#.......',
    '...#####........',
    '................',
    '................',
    '................',
  ], { S: 'peach', '#': K }],
  perfil: [[
    '................',
    '.##############.',
    '.#BBBBBBBBBBBB#.',
    '.#B####BBBBBBB#.',
    '.#B#SS#B#####B#.',
    '.#B#SS#BBBBBBB#.',
    '.#B#RR#B####BB#.',
    '.#B####BBBBBBB#.',
    '.#BBBBBBB####B#.',
    '.#BBBBBBBBBBBB#.',
    '.##############.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { B: 'mist', S: 'peach', R: 'red', '#': K }],
  jogar: [[
    '................',
    '................',
    '................',
    '...##########...',
    '..#VVVVVVVVVV#..',
    '.#VV#VVVVVV#VV#.',
    '.#V###VVVVR#VV#.',
    '.#VV#VVVVVVV#V#.',
    '.#VVVVV##VVVVV#.',
    '.#VVVV#..#VVVV#.',
    '..####....####..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { V: 'purple', R: 'red', '#': K }],
  espreguicar: [[
    '................',
    '................',
    '.#.#............',
    '.###............',
    '#K#K#...........',
    '#KKK#...........',
    '.#KK#.......#...',
    '..#KK#.....#K#..',
    '...#KKKKKKKK#...',
    '....#KKKKKKK#...',
    '....#K#...#K#...',
    '...#K#.....#K#..',
    '..##.......##...',
    '................',
    '................',
    '................',
  ], { K: 'night', '#': 'red' }],
  ligar: [[
    '................',
    '.......##.......',
    '.......GG.......',
    '...##..GG..##...',
    '..#G...GG...G#..',
    '.#G....GG....G#.',
    '.#G....##....G#.',
    '.#G..........G#.',
    '.#G..........G#.',
    '..#G........G#..',
    '...#GG....GG#...',
    '....##GGGG##....',
    '......####......',
    '................',
    '................',
    '................',
  ], { G: 'green', '#': K }],
  usar: [[
    '................',
    '.......#........',
    '......#G#.......',
    '.....#GGG#......',
    '..####GWG####...',
    '..#GGGGWGGGG#...',
    '...#GGGGGGG#....',
    '....#GGGGG#.....',
    '....#GG#GG#.....',
    '...#GG#.#GG#....',
    '...##.....##....',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { G: 'gold', W: 'white', '#': K }],
  fechar: [[
    '................',
    '................',
    '..##.......##...',
    '..#R#.....#R#...',
    '...#R#...#R#....',
    '....#R#.#R#.....',
    '.....#RRR#......',
    '......#R#.......',
    '.....#RRR#......',
    '....#R#.#R#.....',
    '...#R#...#R#....',
    '..#R#.....#R#...',
    '..##.......##...',
    '................',
    '................',
    '................',
  ], { R: 'white', '#': K }],
  som: [[
    '................',
    '................',
    '.......#........',
    '......##....#...',
    '.....#M#..#..#..',
    '.####MM#...#..#.',
    '.#MMMMM#.#..#.#.',
    '.#MMMMM#.#..#.#.',
    '.#MMMMM#.#..#.#.',
    '.####MM#...#..#.',
    '.....#M#..#..#..',
    '......##....#...',
    '.......#........',
    '................',
    '................',
    '................',
  ], { M: 'mist', '#': K }],
  mudo: [[
    '................',
    '................',
    '.......#........',
    '......##........',
    '.....#M#........',
    '.####MM#.R...R..',
    '.#MMMMM#..R.R...',
    '.#MMMMM#...R....',
    '.#MMMMM#..R.R...',
    '.####MM#.R...R..',
    '.....#M#........',
    '......##........',
    '.......#........',
    '................',
    '................',
    '................',
  ], { M: 'mist', R: 'red', '#': K }],
  amigo: [[
    '................',
    '.....####.......',
    '....#SSSS#......',
    '....#SSSS#......',
    '....#SSSS#......',
    '.....####.......',
    '...#BBBBBB#.....',
    '..#BBBBBBBB#....',
    '..#BBBBBBBB#.#..',
    '..#BBBBBBBB##G##',
    '..##########GGG#',
    '.............#G#',
    '..............#.',
    '................',
    '................',
    '................',
  ], { S: 'peach', B: 'blue', G: 'green', '#': K }],
  presente: [[
    '................',
    '....##...##.....',
    '...#Y#.#Y#......',
    '....#Y#Y#.......',
    '.############...',
    '.#RRRRYRRRRR#...',
    '.############...',
    '..#RRRRYRRR#....',
    '..#RRRRYRRR#....',
    '..#RRRRYRRR#....',
    '..#RRRRYRRR#....',
    '..##########....',
    '................',
    '................',
    '................',
    '................',
  ], { R: 'red', Y: 'gold', '#': K }],
  info: [[
    '................',
    '.....######.....',
    '...##BBBBBB##...',
    '..#BBBBWWBBBB#..',
    '..#BBBBWWBBBB#..',
    '.#BBBBBBBBBBBB#.',
    '.#BBBBWWWBBBBB#.',
    '.#BBBBBWWBBBBB#.',
    '.#BBBBBWWBBBBB#.',
    '..#BBBBWWBBBB#..',
    '..#BBBWWWWBBB#..',
    '...##BBBBBB##...',
    '.....######.....',
    '................',
    '................',
    '................',
  ], { B: 'blue', W: 'white', '#': K }],
  // ---- construtor de quartos (etapa 3)
  pincel: [[
    '...........###..',
    '..........#RR#..',
    '.........#RRR#..',
    '........#RRR#...',
    '.......#RRR#....',
    '......#WWW#.....',
    '.....#WWW#......',
    '....#BBB#.......',
    '...#BBBB#.......',
    '..#BBBB#........',
    '.#BBBB#.........',
    '.#BBB#..........',
    '#BBB#...........',
    '#B##............',
    '##..............',
    '................',
  ], { R: 'red', W: 'fog', B: 'gold', '#': K }],
  borracha: [[
    '................',
    '................',
    '........####....',
    '.......#PPPP#...',
    '......#PPPPPP#..',
    '.....#PPPPPPP#..',
    '....#WWPPPPP#...',
    '...#WWWWPPP#....',
    '..#WWWWWWP#.....',
    '..#WWWWWW#......',
    '...#WWWW#.......',
    '....####........',
    '................',
    '..##########....',
    '................',
    '................',
  ], { P: 'pink', W: 'mist', '#': K }],
  porta: [[
    '................',
    '...##########...',
    '...#WWWWWWWW#...',
    '...#W######W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDDGW#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '...#W#DDDD#W#...',
    '..############..',
    '................',
    '................',
  ], { W: 'wood', D: 'brown', G: 'gold', '#': K }],
  subir: [[
    '................',
    '.......##.......',
    '......#GG#......',
    '.....#GGGG#.....',
    '....#GGGGGG#....',
    '...#GGGGGGGG#...',
    '...####GG####...',
    '......#GG#......',
    '......#GG#......',
    '......#GG#......',
    '......#GG#......',
    '......####......',
    '................',
    '..############..',
    '..#SSSSSSSSSS#..',
    '..############..',
  ], { G: 'green', S: 'fog', '#': K }],
  descer: [[
    '................',
    '......####......',
    '......#RR#......',
    '......#RR#......',
    '......#RR#......',
    '......#RR#......',
    '...####RR####...',
    '...#RRRRRRRR#...',
    '....#RRRRRR#....',
    '.....#RRRR#.....',
    '......#RR#......',
    '.......##.......',
    '................',
    '..############..',
    '..#SSSSSSSSSS#..',
    '..############..',
  ], { R: 'red', S: 'fog', '#': K }],
  escada: [[
    '................',
    '................',
    '..........#####.',
    '..........#TTT#.',
    '..........#SSS#.',
    '.......####SSS#.',
    '.......#TTTSSS#.',
    '.......#SSSSSS#.',
    '....####SSSSSS#.',
    '....#TTTSSSSSS#.',
    '....#SSSSSSSSS#.',
    '.####SSSSSSSSS#.',
    '.#TTTSSSSSSSSS#.',
    '.#SSSSSSSSSSSS#.',
    '.##############.',
    '................',
  ], { T: 'beige', S: 'wood', '#': K }],
  rampa: [[
    '................',
    '................',
    '.............##.',
    '...........##T#.',
    '.........##TTS#.',
    '.......##TTSSS#.',
    '.....##TTSSSSS#.',
    '...##TTSSSSSSS#.',
    '.##TTSSSSSSSSS#.',
    '.#TSSSSSSSSSSS#.',
    '.#SSSSSSSSSSSS#.',
    '.#SSSSSSSSSSSS#.',
    '.#SSSSSSSSSSSS#.',
    '.##############.',
    '................',
    '................',
  ], { T: 'beige', S: 'wood', '#': K }],
  desfazer: [[
    '................',
    '................',
    '.....#..........',
    '....##..........',
    '...#Y#######....',
    '..#YYYYYYYYY#...',
    '...#Y######YY#..',
    '....##.....#YY#.',
    '.....#......#Y#.',
    '............#Y#.',
    '...........#YY#.',
    '......#####YY#..',
    '......#YYYYY#...',
    '......######....',
    '................',
    '................',
  ], { Y: 'gold', '#': K }],
  refazer: [[
    '................',
    '................',
    '..........#.....',
    '..........##....',
    '....#######Y#...',
    '...#YYYYYYYYY#..',
    '..#YY######Y#...',
    '.#YY#.....##....',
    '.#Y#......#.....',
    '.#Y#............',
    '.#YY#...........',
    '..#YY#####......',
    '...#YYYYY#......',
    '....######......',
    '................',
    '................',
  ], { Y: 'gold', '#': K }],
  grade: [[
    '................',
    '.......##.......',
    '.....##..##.....',
    '...##..##..##...',
    '.##..##..##..##.',
    '#..##..##..##..#',
    '.##..##..##..##.',
    '#..##..##..##..#',
    '.##..##..##..##.',
    '...##..##..##...',
    '.....##..##.....',
    '.......##.......',
    '................',
    '................',
    '................',
    '................',
  ], { '#': 'skyLight' }],
  construir: [[
    '................',
    '..#####.........',
    '.#GGGGG#........',
    '.#GGGGGG#.......',
    '.#GG####G#......',
    '..##...#GG#.....',
    '........#GG#....',
    '.........#WW#...',
    '..........#WW#..',
    '...........#WW#.',
    '............#WW#',
    '.............##.',
    '................',
    '................',
    '................',
    '................',
  ], { G: 'fog', W: 'wood', '#': K }],
  salvar: [[
    '................',
    '.############...',
    '.#BB#WWWW#BB##..',
    '.#BB#WWWW#BBBB#.',
    '.#BB#WW#W#BBBB#.',
    '.#BB######BBBB#.',
    '.#BBBBBBBBBBBB#.',
    '.#BB########BB#.',
    '.#BB#MMMMMM#BB#.',
    '.#BB#M####M#BB#.',
    '.#BB#MMMMMM#BB#.',
    '.#BB#M####M#BB#.',
    '.#BB#MMMMMM#BB#.',
    '.##############.',
    '................',
    '................',
  ], { B: 'blue', W: 'fog', M: 'mist', '#': K }],
  quartos: [[
    '................',
    '.......##.......',
    '.....##RR##.....',
    '...##RRRRRR##...',
    '.##RRRRRRRRRR##.',
    '#RRRRRRRRRRRRRR#',
    '################',
    '.#WWWWWWWWWWWW#.',
    '.#WW###WW###WW#.',
    '.#WW#Y#WW#D#WW#.',
    '.#WW###WW#D#WW#.',
    '.#WWWWWWW#D#WW#.',
    '.#WWWWWWW#D#WW#.',
    '.##############.',
    '................',
    '................',
  ], { R: 'red', W: 'beige', Y: 'gold', D: 'brown', '#': K }],
  lixeira: [[
    '................',
    '......####......',
    '..############..',
    '..#FFFFFFFFFF#..',
    '..############..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '...#FMFMFMFMF#..',
    '....#########...',
    '................',
    '................',
    '................',
  ], { F: 'fog', M: 'mist', '#': K }],
  mais: [[
    '................',
    '................',
    '......####......',
    '......#GG#......',
    '......#GG#......',
    '..#####GG#####..',
    '..#GGGGGGGGGG#..',
    '..#GGGGGGGGGG#..',
    '..#####GG#####..',
    '......#GG#......',
    '......#GG#......',
    '......####......',
    '................',
    '................',
    '................',
    '................',
  ], { G: 'green', '#': K }],
  menos: [[
    '................',
    '................',
    '................',
    '................',
    '................',
    '..############..',
    '..#RRRRRRRRRR#..',
    '..#RRRRRRRRRR#..',
    '..############..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { R: 'red', '#': K }],
  olho: [[
    '................',
    '................',
    '................',
    '.....######.....',
    '...##WWWWWW##...',
    '..#WWWW##WWWW#..',
    '.#WWWW#BB#WWWW#.',
    '#WWWW#BKKB#WWWW#',
    '.#WWWW#BB#WWWW#.',
    '..#WWWW##WWWW#..',
    '...##WWWWWW##...',
    '.....######.....',
    '................',
    '................',
    '................',
    '................',
  ], { W: 'white', B: 'blue', K: 'ink', '#': K }],
  // ---- catálogo e inventário (etapa 4)
  girar: [[
    '................',
    '.....######.....',
    '...##GGGGGG##...',
    '..#GG######GG#..',
    '.#GG#......#GG#.',
    '.#G#........#G#.',
    '#GG#.........#..',
    '#G#.......#####.',
    '#G#........#GG#.',
    '#GG#........#G#.',
    '.#GG#......#GG#.',
    '..#GG######GG#..',
    '...##GGGGGG##...',
    '.....######.....',
    '................',
    '................',
  ], { G: 'cyan', '#': K }],
  mover: [[
    '.......##.......',
    '......#WW#......',
    '.....#WWWW#.....',
    '......#WW#......',
    '...#..#WW#..#...',
    '..#W###WW###W#..',
    '.#WWWWWWWWWWWW#.',
    '#WWWWWWWWWWWWWW#',
    '.#WWWWWWWWWWWW#.',
    '..#W###WW###W#..',
    '...#..#WW#..#...',
    '......#WW#......',
    '.....#WWWW#.....',
    '......#WW#......',
    '.......##.......',
    '................',
  ], { W: 'white', '#': K }],
  caixa: [[
    '................',
    '................',
    '..############..',
    '.#BBBBBBBBBBBB#.',
    '.#BBBBBTTBBBBB#.',
    '.##############.',
    '..#WWWWTTWWWW#..',
    '..#WWWWTTWWWW#..',
    '..#WWWWWWWWWW#..',
    '..#WW######WW#..',
    '..#WW#....#WW#..',
    '..#WW######WW#..',
    '..#WWWWWWWWWW#..',
    '..############..',
    '................',
    '................',
  ], { B: 'brown', W: 'wood', T: 'beige', '#': K }],
  sacola: [[
    '................',
    '.....######.....',
    '....#......#....',
    '....#......#....',
    '..############..',
    '..#RRRRRRRRRR#..',
    '..#RRRRRRRRRR#..',
    '..#RRRYYYRRRR#..',
    '..#RRYRRRYRRR#..',
    '..#RRRYYYRRRR#..',
    '..#RRYRRRYRRR#..',
    '..#RRRYYYRRRR#..',
    '..#RRRRRRRRRR#..',
    '..############..',
    '................',
    '................',
  ], { R: 'red', Y: 'gold', '#': K }],
};

export const ICON_ORDER = Object.keys(ICONS);

// ------------------------------------------------------------------ sons 8-bit
function wav(file, notes, { vol = 0.25, rate = 22050 } = {}) {
  const samples = [];
  for (const [freq, ms, wave = 'square'] of notes) {
    const n = Math.round((rate * ms) / 1000);
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      const env = Math.min(1, (n - i) / (rate * 0.012)); // corta sem estalo
      let v = 0;
      if (freq > 0) {
        const ph = (t * freq) % 1;
        v = wave === 'square' ? (ph < 0.5 ? 1 : -1) : wave === 'tri' ? 1 - 4 * Math.abs(ph - 0.5) : Math.random() * 2 - 1;
      }
      samples.push(Math.round(128 + v * vol * env * 127));
    }
  }
  const data = Buffer.from(samples);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate, 28); h.writeUInt16LE(1, 32); h.writeUInt16LE(8, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

function sounds(out) {
  const d = `${out}/sons`;
  wav(`${d}/abrir.wav`, [[523, 40], [659, 40], [784, 60]]);
  wav(`${d}/fechar.wav`, [[784, 40], [659, 40], [523, 60]]);
  wav(`${d}/clique.wav`, [[1046, 25], [0, 10], [1318, 25]], { vol: 0.18 });
  wav(`${d}/mensagem.wav`, [[880, 45, 'tri'], [1174, 70, 'tri']], { vol: 0.4 });
  wav(`${d}/erro.wav`, [[196, 70], [0, 20], [147, 110]], { vol: 0.2 });
  return ['sons/abrir.wav', 'sons/fechar.wav', 'sons/clique.wav', 'sons/mensagem.wav', 'sons/erro.wav'];
}

export default function generate(out) {
  const d = `${out}/ui/retro`;
  const files = [];
  const save = (c, name) => { c.save(`${d}/${name}`); files.push(`ui/retro/${name}`); };
  save(window('night', 'red', 'coral', 'redDark'), 'janela.png');
  save(shadow(), 'sombra.png');
  save(titleBar(), 'titulo.png');
  save(button('smoke', 'mauve', 'night'), 'botao.png');
  save(button('mauve', 'dusk', 'night'), 'botao-hover.png');
  save(button('night', 'smoke', 'night', true), 'botao-apertado.png');
  save(button('red', 'coral', 'redDark'), 'botao-vermelho.png');
  save(button('coral', 'pinkRed', 'redDark'), 'botao-vermelho-hover.png');
  save(button('redDark', 'red', 'redDark', true), 'botao-vermelho-apertado.png');
  save(tab('smoke', 'mauve', false), 'aba.png');
  save(tab('night', 'red', true), 'aba-ativa.png');
  save(actionBubble('white', 'mist'), 'balao-acao.png');
  save(actionBubble('white', 'gold'), 'balao-acao-hover.png');
  save(tooltip(), 'dica.png');
  save(slot(false), 'slot.png');
  save(slot(true), 'slot-ativo.png');
  save(texture(), 'textura.png');
  const frames = ICON_ORDER.map((id) => {
    const [rows, legend] = ICONS[id];
    const c = new PixelCanvas(16, 16);
    c.stamp(0, 0, rows.map((r) => r.slice(0, 16)), legend);
    return c;
  });
  save(sheet(frames), 'icones.png');
  return [...files, ...sounds(out)];
}
