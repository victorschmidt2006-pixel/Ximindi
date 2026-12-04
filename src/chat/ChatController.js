import { LocalConnection, cleanText } from '../net/LocalConnection.js';
import { ACTIONS, ACTION_BY_ID, actionForCommand, applyAction, canDo } from '../avatars/actions.js';
import { EMOTES, emoteInText } from './emotes.js';
import { ChatBubbles } from './ChatBubbles.js';
import { OWNER } from '../avatars/owner.js';

export const CHAT_EVENTS = {
  /** RoomScene.events: ({name, text, mode, owner, system}) — linha nova no histórico. */
  LOG: 'chat-log',
};

const HELP = [
  'ações: /acenar /beijo /rir /apontar /sentar /deitar',
  'danças: /dancar /danca2 /danca3 · clique no avatar!',
  'gato do dono: /espreguicar',
  'outros: /gritar <texto>  /limpar',
  'emotes no texto: <3 kkk zzz grr ?? !!',
];

/**
 * Liga o chat e as ações ao quarto. Tudo passa pela conexão (hoje local,
 * no multiplayer um WebSocket): o jogador ENVIA, e só quando a mensagem
 * VOLTA da conexão o balão aparece / a ação acontece. Assim o mesmo código
 * mostra as mensagens dos outros jogadores na Fase 3.
 *
 *   scene.chat.submit('oi!')         texto digitado (aceita /comandos)
 *   scene.chat.doAction('dance')     botão de ação
 *   scene.chat.doEmote('coracao')    botão de emote
 */
export class ChatController {
  constructor(scene, avatars) {
    this.scene = scene;
    this.avatars = avatars;
    this.bubbles = new ChatBubbles(scene);
    this.conn = new LocalConnection((id) => this.whoIs(id));

    this.conn.on('chat', (m) => this.onChat(m));
    this.conn.on('action', (m) => {
      const a = this.actorFor(m.from.id);
      if (a) applyAction(a, m.action, m.target ? this.actorFor(m.target) : null);
    });
    // poses com emote (beijo, rir, apontar) mostram o ícone sobre a cabeça
    scene.events.on('actor-emote', ({ actor, id }) => this.bubbles.emote(actor, id));
    this.conn.on('emote', (m) => { const a = this.actorFor(m.from.id); if (a) this.bubbles.emote(a, m.emote); });

    scene.events.once('shutdown', () => this.destroy());
  }

  // ---- quem é quem (no multiplayer isto vem da lista de jogadores da sala)
  get myId() { return this.avatars.controlled === 'owner' ? 'owner' : 'duda'; }

  actorFor(id) {
    if (id === 'owner') return this.avatars.owner;
    if (id === 'duda') return this.avatars.girlfriend;
    return null;
  }

  whoIs(id) {
    if (id === 'owner') return { id, name: OWNER.name, owner: true };
    if (id === 'duda') return { id, name: 'Duda', owner: false };
    return null;
  }

  // ---- enviar --------------------------------------------------------------
  /** Texto digitado no chat. Devolve true se algo foi enviado. */
  submit(raw) {
    const text = cleanText(raw);
    if (!text) return false;
    if (text.startsWith('/')) return this.command(text.slice(1));
    const err = this.conn.send({ t: 'chat', from: this.myId, text, mode: 'say' });
    if (err) { this.system(err); return false; }
    const emo = emoteInText(text);
    if (emo) this.conn.send({ t: 'emote', from: this.myId, emote: emo });
    return true;
  }

  command(body) {
    const [cmd, ...rest] = body.split(' ');
    const arg = rest.join(' ');
    const c = cmd.toLowerCase();
    if (c === 'ajuda' || c === 'help' || c === '?') { HELP.forEach((l) => this.system(l)); return true; }
    if (c === 'gritar' || c === 'g') {
      if (!arg) { this.system('use: /gritar <texto>'); return false; }
      const err = this.conn.send({ t: 'chat', from: this.myId, text: arg, mode: 'shout' });
      if (err) this.system(err);
      return !err;
    }
    if (c === 'limpar') { this.scene.events.emit(CHAT_EVENTS.LOG, { clear: true }); return true; }
    const emo = EMOTES.find((e) => e.id === c || e.label === c);
    if (emo) return this.doEmote(emo.id);
    const action = actionForCommand(c);
    if (action) {
      if (!canDo(action, this.avatars.current())) { this.system(`/${c} é exclusivo do gato do dono`); return false; }
      return this.doAction(action.id);
    }
    this.system(`comando desconhecido: /${cmd} (veja /ajuda)`);
    return false;
  }

  /** Ação do personagem controlado; target = id de outro jogador (acenar PARA alguém). */
  doAction(id, target) {
    if (!ACTION_BY_ID[id]) return false;
    return !this.conn.send({ t: 'action', from: this.myId, action: id, ...(target ? { target } : {}) });
  }

  /** Id de jogador de um personagem (inverso de actorFor). */
  idOf(actor) {
    if (actor === this.avatars.owner) return 'owner';
    if (actor === this.avatars.girlfriend) return 'duda';
    return null;
  }

  doEmote(id) {
    const err = this.conn.send({ t: 'emote', from: this.myId, emote: id });
    if (err) this.system(err);
    return !err;
  }

  // ---- receber -------------------------------------------------------------
  onChat(m) {
    const actor = this.actorFor(m.from.id);
    if (actor) this.bubbles.say(actor, m.from.name, m.text, m.mode);
    this.scene.events.emit(CHAT_EVENTS.LOG, { name: m.from.name, text: m.text, mode: m.mode, owner: m.from.owner });
  }

  system(text) { this.scene.events.emit(CHAT_EVENTS.LOG, { system: true, text }); }

  /** Chamado quando um personagem é recriado (troca de skin). */
  actorReplaced(oldActor) { this.bubbles.forget(oldActor); }

  destroy() { this.bubbles.destroy(); this.conn.destroy(); }
}

export { ACTIONS, EMOTES };
