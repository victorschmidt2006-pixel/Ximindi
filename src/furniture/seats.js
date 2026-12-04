// Assentos dos móveis: onde o personagem senta, deita ou joga.
//
// Cada móvel descreve seus assentos em coordenadas RELATIVAS ao tile de
// origem do móvel (ctx.gx, ctx.gy), assim o mesmo móvel funciona em qualquer
// lugar do quarto:
//
//   {
//     pose: 'sit' | 'lie' | 'play',
//     at: { gx, gy },        ponto dos PÉS (pode ser fracionário), relativo ao móvel
//     z: 40,                 altura em px acima do chão (colchão, assento)
//     dx, dy,                ajuste fino em px na tela (opcional)
//     facing: 'SE'|'SW'|'NE'|'NW',
//     approach: { gx, gy },  tile livre ao lado, onde o personagem chega andando e para onde volta ao levantar
//     layer: 1,              camada: soma à profundidade do sprite do móvel (1 = logo na frente dele)
//     rotation,              só para 'lie' do avatar comum (radianos); padrão = deitado ao longo do eixo gx
//     catAt, catZ, catLayer  posição/altura/camada diferente para o gato (opcional)
//   }
//
// Ao clicar no móvel, o personagem controlado vai para o primeiro assento livre
// (ou para o mais perto do clique, se houver vários).

import { gridToScreen } from '../iso/IsoMath.js';

export function seatInfo(ctx, s, i, actor) {
  const isCat = !!actor?.isOwnerSkin;
  const at = (isCat && s.catAt) || s.at;
  const z = (isCat && s.catZ !== undefined ? s.catZ : s.z) ?? 0;
  const floorZ = ctx.room.heightAt(ctx.gx, ctx.gy);
  const p = gridToScreen(ctx.gx + at.gx, ctx.gy + at.gy, floorZ);
  return {
    id: ctx.def.id,
    key: `${ctx.def.id}@${ctx.gx},${ctx.gy}#${i}`,
    action: s.pose,
    facing: s.facing,
    seat: { gx: Math.round(ctx.gx + at.gx), gy: Math.round(ctx.gy + at.gy) },
    approach: { gx: ctx.gx + s.approach.gx, gy: ctx.gy + s.approach.gy },
    place: {
      x: Math.round(p.x + (s.dx ?? 0)),
      y: Math.round(p.y - z + (s.dy ?? 0)),
      depth: ctx.sprite.depth + ((isCat && s.catLayer) || s.layer || 1) + i * 0.01,
      rotation: s.rotation,
    },
  };
}

/** Escolhe o assento: livre e mais perto do ponto clicado (coordenadas do mundo). */
export function pickSeat(scene, ctx, seats, actor, pointer) {
  const taken = scene.seatsTaken ?? new Map();
  const infos = seats.map((s, i) => seatInfo(ctx, s, i, actor));
  const mine = infos.find((x) => taken.get(x.key) === actor);
  const free = infos.filter((x) => !taken.has(x.key) || taken.get(x.key) === actor);
  if (!free.length) return null;
  if (!pointer || free.length === 1) return free.find((x) => x !== mine) ?? free[0];
  const d = (x) => (x.place.x - pointer.worldX) ** 2 + (x.place.y - pointer.worldY) ** 2;
  return free.sort((a, b) => d(a) - d(b))[0];
}

/**
 * Torna os sprites do móvel clicáveis para sentar/deitar.
 * extra = campos a mais no evento 'furniture-interact' (ex.: { id: 'pc-gamer' } para ligar o PC).
 */
export function makeSeatable(scene, ctx, seats, gameObjects = [ctx.sprite], extra = {}) {
  ctx.seats = seats;
  const onClick = (pointer) => {
    const actor = scene.walker;
    const info = pickSeat(scene, ctx, seats, actor, pointer);
    if (info) scene.events.emit('furniture-interact', { ...info, ...extra });
  };
  for (const go of gameObjects) go.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', onClick);
}
