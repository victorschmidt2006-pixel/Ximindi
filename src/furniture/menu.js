// Clique nos móveis: todo móvel abre o menu de ações (ver src/ui/MenuScene.js).
// Cada móvel pode oferecer:
//   ctx.seats              assentos (sentar/deitar/jogar), ver seats.js
//   ctx.actions()          lista extra: [{ id, label, icon, run }]  (ligar/desligar, usar...)
import { pickSeat } from './seats.js';

/** Liga o clique dos sprites do móvel ao menu. */
export function furnitureClickable(scene, ctx, gameObjects = [ctx.sprite]) {
  ctx.clickable = true;
  for (const go of gameObjects) {
    if (!go.input) go.setInteractive({ pixelPerfect: true, useHandCursor: true });
    go.on('pointerdown', (pointer) => {
      // colocando um móvel ou no construtor: o clique é do quarto, não abre menu
      if (scene.items?.placing || scene.editor || pointer.rightButtonDown()) return;
      scene.events.emit('furniture-click', { ctx, pointer });
    });
  }
}

const POSE = {
  lie: { label: 'deitar', icon: 'deitar' },
  sit: { label: 'sentar', icon: 'sentar' },
  play: { label: 'sentar e jogar', icon: 'jogar' },
};

/** Ações disponíveis num móvel para o personagem controlado. */
export function furnitureActions(scene, ctx, pointer) {
  const list = [];
  const actor = scene.walker;
  if (ctx.seats?.length) {
    const poses = [...new Set(ctx.seats.map((s) => s.pose))];
    for (const pose of poses) {
      list.push({
        id: `seat-${pose}`,
        ...POSE[pose],
        run: () => {
          const info = pickSeat(scene, ctx, ctx.seats, actor, pointer, pose);
          if (!info) return 'todos os lugares estão ocupados';
          scene.events.emit('furniture-interact', { ...info, ...(ctx.seatExtra ?? {}) });
          return null;
        },
      });
    }
  }
  for (const a of ctx.actions?.() ?? []) list.push(a);
  return list;
}
