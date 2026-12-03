// Quem é o dono do jogo. A skin do gato com fone vermelho é exclusiva dele.
//
// SUPOSIÇÃO (Fase 1): o jogo ainda é local, sem login, então quem abre o
// jogo é tratado como o dono. Para testar como visitante, abra com
// ?visitante na URL: o gato some das opções.
// Na Fase 3 (multiplayer) isto passa a vir do servidor (conta autenticada),
// e o servidor recusa a skin 'owner-cat' para qualquer outra conta.

export const OWNER = {
  /** Nome exibido do dono. */
  name: 'Schmidt',
  /** Id da skin exclusiva. */
  skin: 'owner-cat',
};

export function isOwner() {
  if (typeof window === 'undefined') return true;
  return !new URLSearchParams(window.location.search).has('visitante');
}

/** Pode este jogador usar esta skin? */
export function canUseSkin(skin) {
  return skin !== OWNER.skin || isOwner();
}
