// Lista central das ações do avatar. Usada pelos botões (AvatarHud), pelos
// atalhos de teclado e pelos comandos do chat (/acenar, /dancar...).
// Para criar uma ação nova: adicione aqui e implemente o método no Actor
// (ou só no OwnerCat, se for exclusiva do gato).
//
//   who: 'all' (qualquer avatar) | 'cat' (só a skin do dono) | 'human'
//   toggle: clicar de novo volta a ficar parado

export const ACTIONS = [
  { id: 'wave', label: 'acenar', key: 'W', commands: ['acenar', 'oi', 'tchau'], who: 'all' },
  { id: 'sit', label: 'sentar', key: 'S', commands: ['sentar'], who: 'all', toggle: true },
  { id: 'dance', label: 'dançar', key: 'D', commands: ['dancar', 'dançar'], who: 'all', toggle: true },
  { id: 'play', label: 'jogar', key: 'J', commands: ['jogar'], who: 'all', toggle: true },
  { id: 'lie', label: 'deitar', key: 'L', commands: ['deitar', 'dormir'], who: 'all', toggle: true },
  { id: 'stretch', label: 'espreguiçar', key: 'E', commands: ['espreguicar', 'espreguiçar'], who: 'cat' },
];

export const ACTION_BY_ID = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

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

/** Executa a ação no personagem (chamado quando a mensagem volta da conexão). */
export function applyAction(actor, id) {
  const a = ACTION_BY_ID[id];
  if (!canDo(a, actor) || typeof actor[id] !== 'function') return false;
  if (a.toggle && actor.state === id) actor.setState('idle');
  else actor[id]();
  return true;
}
