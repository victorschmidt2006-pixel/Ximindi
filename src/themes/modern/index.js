// Tema Moderno (Fase 1): quarto do Ximindi com piso de tacos, parede de destaque,
// janela com vista (dia/noite), porta, quadro Ximindi TV, móveis modernos e o PC gamer.
// A arte é gerada por tools/sprites/modern (PNGs + manifest.json).
import { furniture, furnitureAssets } from './furniture.js';
import { getLighting } from '../../lighting/LightingSystem.js';
import manifest from './manifest.json';

const R = manifest.room;
const WALL_DEPTH = -200000; // mesma camada das paredes na RoomScene

/** Coloca uma decoração de parede alinhada à célula (gx, gy) do lado indicado. */
function wallDecor(scene, room, side, gx, gy, key, cfg, frame) {
  const c = room.toScreen(gx, gy);
  const img = scene.add.image(c.x + cfg.offset.x, c.y + cfg.offset.y, key, frame);
  img.setOrigin(cfg.origin.x, cfg.origin.y).setDepth(WALL_DEPTH + 500 + gx + gy);
  return img;
}

export default {
  id: 'modern',
  name: 'Moderno',
  customLighting: true,
  assets: [
    { type: 'image', key: 'modern_floor', url: R.floor.url },
    { type: 'image', key: 'modern_wall_left', url: R['wall-left'].url },
    { type: 'image', key: 'modern_wall_right', url: R['wall-right'].url },
    { type: 'image', key: 'modern_wall_left_led', url: R['wall-left'].led },
    { type: 'image', key: 'modern_wall_right_led', url: R['wall-right'].led },
    {
      type: 'spritesheet',
      key: 'modern_window',
      url: R.window.url,
      frameConfig: { frameWidth: R.window.frameWidth, frameHeight: R.window.frameHeight },
    },
    { type: 'image', key: 'modern_poster', url: R.poster.url },
    { type: 'image', key: 'modern_door', url: R.door.url },
    ...['shelf-left', 'shelf-right', 'socket-left', 'socket-right'].map((id) => ({
      type: 'image',
      key: `modern_${id.replace(/-/g, '_')}`,
      url: R[id].url,
    })),
    ...Object.entries(manifest.lighting).map(([k, url]) => ({
      type: 'image',
      key: `modern_${k.replace(/-/g, '_')}`,
      url,
    })),
    ...furnitureAssets,
  ],
  floor: { texture: 'modern_floor' },
  wall: {
    height: R['wall-right'].height,
    right: { texture: 'modern_wall_right', origin: R['wall-right'].origin, offset: R['wall-right'].offset },
    left: { texture: 'modern_wall_left', origin: R['wall-left'].origin, offset: R['wall-left'].offset },
  },
  furniture,

  /** Decoração das paredes + sistema de luz, depois que piso e móveis existem. */
  onRoomReady(scene, room) {
    const lighting = getLighting(scene);
    const deco = room.def.decor ?? {};

    // janela (2 células) na parede da direita: quadro 0 dia, 1 noite
    const win = deco.window ?? { gx: 2 };
    const winImg = wallDecor(scene, room, 'right', win.gx, 0, 'modern_window', R.window, 0);
    winImg.setData('emissive', true); // a vista é luz de fora; não escurece com o quarto
    // luz que entra pela janela (fria à noite = luar, suave)
    const wc = room.toScreen(win.gx + 0.5, 1);
    const moon = lighting.addLight({ x: wc.x, y: wc.y, radius: 170, color: 0x8fd3ff, intensity: 0.7, z: 0.4 });

    // porta
    if (room.door) wallDecor(scene, room, 'left', room.door.gx, room.door.gy, 'modern_door', R.door);
    // quadro Ximindi TV
    const poster = deco.poster ?? { gy: 6 };
    wallDecor(scene, room, 'left', 0, poster.gy, 'modern_poster', R.poster);

    // prateleiras com objetos e tomadas (posições configuráveis em room.def.decor)
    const shelves = deco.shelves ?? [
      { id: 'shelf-left', gx: 0, gy: 0 },
      { id: 'shelf-right', gx: 5, gy: 0 },
    ];
    const sockets = deco.sockets ?? [
      { side: 'right', gx: 7, gy: 0 },
      { side: 'left', gx: 0, gy: 4 },
    ];
    for (const sh of shelves) {
      const cfg = R[sh.id];
      wallDecor(scene, room, cfg.side, sh.gx, sh.gy, `modern_${sh.id.replace(/-/g, '_')}`, cfg);
    }
    for (const so of sockets) {
      const id = `socket-${so.side}`;
      wallDecor(scene, room, so.side, so.gx, so.gy, `modern_${id.replace(/-/g, '_')}`, R[id]);
    }

    // luz embutida (fita de LED na sanca das duas paredes): acende à noite
    const strips = [];
    for (let gx = 0; gx < room.widthX; gx++)
      if (room.hasFloor(gx, 0)) strips.push(wallDecor(scene, room, 'right', gx, 0, 'modern_wall_right_led', R['wall-right']));
    for (let gy = 0; gy < room.depthY; gy++)
      if (room.hasFloor(0, gy)) strips.push(wallDecor(scene, room, 'left', 0, gy, 'modern_wall_left_led', R['wall-left']));
    strips.forEach((s) => s.setData('emissive', true).setTint(0xf79617));

    const onChange = (t) => {
      winImg.setFrame(t > 0.5 ? 1 : 0);
      // vista mais escura no meio da transição (entardecer)
      const k = 1 - Math.sin(t * Math.PI) * 0.35;
      winImg.setTint(((255 * k) << 16) | ((255 * k) << 8) | (255 * (0.9 + 0.1 * k)));
      strips.forEach((s) => s.setAlpha(0.1 + t * 0.6));
      moon.setOn(t > 0.5);
    };
    scene.events.on('lighting-change', onChange);
    onChange(lighting.t);
    lighting.applyToAll();
  },
};
