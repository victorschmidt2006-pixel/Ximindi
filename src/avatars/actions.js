// Lista central das ações do avatar. Usada pelo menu de ações (clique no
// avatar), pelos atalhos de teclado e pelos comandos do chat (/acenar...).
// Para criar uma ação nova: adicione aqui e, se precisar, implemente o
// método no Actor (ou só no OwnerCat, se for exclusiva do gato).
//
//   who: 'all' (qualquer avatar) | 'cat' (só a skin do dono) | 'human'
//   toggle: repetir a ação volta a ficar parado
//   icon: quadro em ui/retro/icones.png (ver src/ui/icons.js)
//   target: a ação pode ser feita PARA outro avatar (acenar para, beijo)
//   menu: aparece no menu ao clicar no próprio avatar ('self') / em outro ('other')

export const ACTIONS = [
  { id: 'wave', label: 'acenar', icon: 'acenar', key: 'W', commands: ['acenar', 'oi', 'tchau'], who: 'all', target: true, menu: ['self', 'other'] },
  { id: 'kiss', label: 'mandar beijo', icon: 'beijo', key: 'B', commands: ['beijo', 'beijar'], who: 'all', target: true, menu: ['self', 'other'] },
  { id: 'dance', label: 'dançar', icon: 'dancar', key: 'D', commands: ['dancar', 'dançar', 'danca1'], who: 'all', toggle: true, menu: ['self'], styles: ['dance', 'dance2', 'dance3'] },
  { id: 'dance2', label: 'dança: balanço', icon: 'dancar', commands: ['danca2', 'balanco'], who: 'all', toggle: true },
  { id: 'dance3', label: 'dança: pulos', icon: 'dancar', commands: ['danca3', 'pulos'], who: 'all', toggle: true },
  { id: 'sit', label: 'sentar', icon: 'sentar', key: 'S', commands: ['sentar'], who: 'all', toggle: true, menu: ['self'] },
  { id: 'lie', label: 'deitar', icon: 'deitar', key: 'L', commands: ['deitar', 'dormir'], who: 'all', toggle: true, menu: ['self'] },
  { id: 'laugh', label: 'rir', icon: 'rir', key: 'R', commands: ['rir', 'risada'], who: 'all', menu: ['self'] },
  { id: 'point', label: 'apontar', icon: 'apontar', key: 'P', commands: ['apontar'], who: 'all', target: true, menu: ['self'] },
  { id: 'stretch', label: 'espreguiçar', icon: 'espreguicar', key: 'E', commands: ['espreguicar', 'espreguiçar'], who: 'cat', menu: ['self'] },
  { id: 'play', label: 'jogar', icon: 'jogar', key: 'J', commands: ['jogar'], who: 'all', toggle: true },
];

export const ACTION_BY_ID = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));
export const DANCES = ['dance', 'dance2', 'dance3'];

/** Comando do chat -> ação (sem a barra). */
export function actionForCommand(cmd) {
  const c = cmd.toLowerCase();
  return ACTIONS.find((a) => a.commands.includes(c)) ?? null;
}

export function canDo(action, actor) {
  if (!action || !actor) return false;
  if (action.who === 'cat') return !!actor.isOwnerSkin;
  if (action.who === 'human') return !actor.isOwnerSkin;
  return true;
}

/**
 * Executa a ação no personagem (chamado quando a mensagem volta da conexão).
 * target = outro personagem (para acenar/beijo/apontar PARA alguém).
 */
export function applyAction(actor, id, target) {
  const a = ACTION_BY_ID[id];
  if (!canDo(a, actor)) return false;
  if (a.toggle && actor.state === id) { actor.setState(actor.seat ? actor.seat.pose : 'idle'); return true; }
  if (target && target !== actor) actor.faceTowards?.(target);
  if (DANCES.includes(id)) { actor.dance(DANCES.indexOf(id) + 1); return true; }
  if (typeof actor[id] !== 'function') return false;
  actor[id]();
  return true;
}
