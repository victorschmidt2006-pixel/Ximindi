// Emotes: ícones que sobem da cabeça do avatar.
// Quadros da folha ui/emotes/emotes.png (16x16 cada), na mesma ordem.
export const EMOTES = [
  { id: 'coracao', label: 'coração', key: '1', typed: ['<3', '❤', '❤️'] },
  { id: 'risada', label: 'risada', key: '2', typed: ['kkk', 'haha', 'rsrs', ':D', 'xD'] },
  { id: 'zzz', label: 'sono', key: '3', typed: ['zzz'] },
  { id: 'raiva', label: 'raiva', key: '4', typed: ['>:(', 'grr'] },
  { id: 'nota', label: 'música', key: '5', typed: ['♪', '♫'] },
  { id: 'exclamacao', label: '!', key: '6', typed: ['!!'] },
  { id: 'pergunta', label: '?', key: '7', typed: ['??'] },
  { id: 'estrela', label: 'estrela', key: '8', typed: ['*-*'] },
  { id: 'beijo', label: 'beijo', key: '9', typed: [':*', 'beijo', 'bjs', 'bj'] },
];

export const EMOTE_FRAME = Object.fromEntries(EMOTES.map((e, i) => [e.id, i]));

/** Se o texto contém um atalho de emote (ex.: "<3", "kkk"), devolve o id. */
export function emoteInText(text) {
  const low = text.toLowerCase();
  for (const e of EMOTES) {
    for (const t of e.typed) {
      const tl = t.toLowerCase();
      // "kkk" vale também para "kkkkkk"; palavras curtas só soltas
      if (/^[a-z]+$/.test(tl) ? new RegExp(`(^|\\s)${tl}`).test(low) : low.includes(tl)) return e.id;
    }
  }
  return null;
}
