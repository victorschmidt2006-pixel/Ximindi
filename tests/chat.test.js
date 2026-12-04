import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LocalConnection, cleanText, CHAT_MAX } from '../src/net/LocalConnection.js';
import { emoteInText, EMOTES } from '../src/chat/emotes.js';
import { ACTIONS, actionForCommand, applyAction, canDo } from '../src/avatars/actions.js';

const who = (id) => (id === 'a' ? { id, name: 'A', owner: true } : null);

test('limpa o texto do chat', () => {
  assert.equal(cleanText('  oi\n\ttudo   bem  '), 'oi tudo bem');
  assert.equal(cleanText('x'.repeat(500)).length, CHAT_MAX);
});

test('conexão local devolve a mensagem com id, hora e remetente', async () => {
  const c = new LocalConnection(who);
  const got = [];
  c.on('chat', (m) => got.push(m));
  assert.equal(c.send({ t: 'chat', from: 'a', text: ' oi ' }), null);
  assert.equal(got.length, 0, 'chega depois, como na rede');
  await Promise.resolve();
  assert.equal(got[0].text, 'oi');
  assert.equal(got[0].from.name, 'A');
  assert.equal(got[0].mode, 'say');
  assert.ok(got[0].id && got[0].ts);
});

test('recusa vazio, desconhecido e flood', () => {
  const c = new LocalConnection(who);
  assert.ok(c.send({ t: 'chat', from: 'a', text: '   ' }));
  assert.ok(c.send({ t: 'chat', from: 'z', text: 'oi' }));
  for (let i = 0; i < 5; i++) assert.equal(c.send({ t: 'chat', from: 'a', text: `m${i}` }), null);
  assert.match(c.send({ t: 'chat', from: 'a', text: 'spam' }), /calma/);
});

test('atalhos de emote no texto', () => {
  assert.equal(emoteInText('te amo <3'), 'coracao');
  assert.equal(emoteInText('kkkkkk'), 'risada');
  assert.equal(emoteInText('oi tudo bem'), null);
  assert.equal(EMOTES.length, 9);
});

test('comandos e ações do avatar', () => {
  assert.equal(actionForCommand('dancar').id, 'dance');
  assert.equal(actionForCommand('Acenar').id, 'wave');
  assert.equal(actionForCommand('voar'), null);
  const stretch = ACTIONS.find((a) => a.id === 'stretch');
  assert.equal(canDo(stretch, { isOwnerSkin: false }), false);
  assert.equal(canDo(stretch, { isOwnerSkin: true }), true);
  const calls = [];
  const actor = { state: 'idle', dance() { calls.push('dance'); this.state = 'dance'; }, setState(s) { calls.push(s); this.state = s; } };
  applyAction(actor, 'dance');
  applyAction(actor, 'dance'); // de novo = parar
  assert.deepEqual(calls, ['dance', 'idle']);
});
