// Conexão com a "sala". Hoje é local (tudo roda no navegador); na Fase 3
// troca por uma conexão de rede (WebSocket) com a MESMA interface:
//
//   conn.send(msg)            cliente -> servidor
//   conn.on(type, fn)         servidor -> cliente (msg já validada, com id e ts)
//   conn.off(type, fn)
//
// Mensagens que o cliente envia:
//   { t: 'chat',   from, text, mode: 'say' | 'shout' }
//   { t: 'action', from, action, target? } // acenar, sentar, dançar... (target = id de outro jogador)
//   { t: 'emote',  from, emote }           // coração, risada, zzz...
// O servidor devolve as mesmas mensagens para TODOS na sala, com:
//   id (número), ts (ms), from = { id, name, owner }
//
// A validação abaixo (tamanho, flood, quem é dono) é a mesma que o servidor
// fará; aqui ela só protege o jogo local de bugs.

export const CHAT_MAX = 120;
const FLOOD = { max: 5, windowMs: 4000 };

export function cleanText(text) {
  return String(text ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CHAT_MAX);
}

export class LocalConnection {
  /** @param {(id:string)=>({id,name,owner}|null)} whoIs  diz quem é o jogador pelo id */
  constructor(whoIs) {
    this.whoIs = whoIs;
    this.handlers = new Map();
    this.nextId = 1;
    this.sent = new Map(); // id do jogador -> horários das últimas mensagens
  }

  on(type, fn) {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set());
    this.handlers.get(type).add(fn);
    return this;
  }

  off(type, fn) { this.handlers.get(type)?.delete(fn); return this; }

  /** Devolve null se aceitou, ou o motivo da recusa. */
  send(msg) {
    const out = this.validate(msg);
    if (typeof out === 'string') return out;
    // como na rede, a resposta chega depois (assíncrona)
    queueMicrotask(() => this.emit(out));
    return null;
  }

  validate(msg) {
    const from = this.whoIs(msg?.from);
    if (!from) return 'jogador desconhecido';
    const base = { id: this.nextId, ts: Date.now(), from };
    if (msg.t === 'chat') {
      const text = cleanText(msg.text);
      if (!text) return 'mensagem vazia';
      if (this.isFlooding(from.id)) return 'calma! muitas mensagens seguidas';
      this.nextId++;
      return { ...base, t: 'chat', text, mode: msg.mode === 'shout' ? 'shout' : 'say' };
    }
    if (msg.t === 'action' && typeof msg.action === 'string') {
      this.nextId++;
      const target = typeof msg.target === 'string' && this.whoIs(msg.target) ? msg.target : undefined;
      return { ...base, t: 'action', action: msg.action, ...(target ? { target } : {}) };
    }
    if (msg.t === 'emote' && typeof msg.emote === 'string') {
      if (this.isFlooding(from.id)) return 'calma! muitos emotes seguidos';
      this.nextId++;
      return { ...base, t: 'emote', emote: msg.emote };
    }
    return 'mensagem inválida';
  }

  isFlooding(id) {
    const now = Date.now();
    const list = (this.sent.get(id) ?? []).filter((t) => now - t < FLOOD.windowMs);
    if (list.length >= FLOOD.max) { this.sent.set(id, list); return true; }
    list.push(now);
    this.sent.set(id, list);
    return false;
  }

  emit(msg) {
    for (const fn of this.handlers.get(msg.t) ?? []) fn(msg);
    for (const fn of this.handlers.get('*') ?? []) fn(msg);
  }

  destroy() { this.handlers.clear(); }
}
