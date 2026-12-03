// Tema Moderno (Fase 1, v2 em 128x64): quarto em corte de maquete com piso de tacos,
// paredes com lambri, janela com a cidade (dia/noite) e cortinas, mural de cortiça,
// quadros, prateleiras cheias de objetos e o PC gamer. Arte gerada por tools/sprites/modern.
import Phaser from 'phaser';
import { furniture, furnitureAssets } from './furniture.js';
import { getLighting } from '../../lighting/LightingSystem.js';
import manifest from './manifest.json';
import { SkewedScreen } from '../../art/SkewedScreen.js';

const R = manifest.room;
const WALL_DEPTH = -200000; // mesma camada das paredes na RoomScene
const FLOOR_DEPTH = -100000;
const k = (id) => `modern_${id.replace(/-/g, '_')}`;

/** Põe uma peça da casca/decoração no vértice de cima do tile (gx, gy). */
function put(scene, room, id, gx, gy, depth, frame) {
  const c = room.toScreen(gx, gy);
  const cfg = R[id];
  return scene.add
    .image(c.x, c.y - 32, k(id), frame)
    .setOrigin(cfg.origin.x, cfg.origin.y)
    .setDepth(depth);
}

/** Relógio digital (hora real do jogador), montado com cenario/moderno/relogio-digitos.png. */
function makeClock(scene, room, gx) {
  const area = R['shelf-tv'].clock;
  if (!area) return;
  const screen = new SkewedScreen(scene, area.w, area.h, { scale: 1, shear: 0.5 });
  const c = room.toScreen(gx, 0);
  const img = scene.add.image(c.x + area.x, c.y - 32 + area.y, screen.key).setOrigin(0, 0).setDepth(WALL_DEPTH + 900);
  img.setData('emissive', true);
  const draw = () => {
    const d = new Date();
    const str = `${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
    screen.render((blit) => {
      [...str].forEach((ch, i) => blit('modern_clock_digits', +ch, 1 + i * 4 + (i > 1 ? 2 : 0), 2));
      if (d.getSeconds() % 2 === 0) blit('modern_clock_digits', 10, 9, 2); // dois-pontos piscando
    });
  };
  draw();
  scene.time.addEvent({ delay: 1000, loop: true, callback: draw });
  scene.events.once('shutdown', () => screen.destroy());
}

export default {
  id: 'modern',
  name: 'Moderno',
  customLighting: true,
  assets: [
    ...Object.entries(R).map(([id, cfg]) =>
      cfg.frameWidth
        ? { type: 'spritesheet', key: k(id), url: cfg.url, frameConfig: { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight } }
        : { type: 'image', key: k(id), url: cfg.url },
    ),
    ...Object.entries(manifest.lighting).map(([id, url]) => ({ type: 'image', key: k(id), url })),
    ...furnitureAssets,
    { type: 'spritesheet', key: 'modern_clock_digits', url: 'cenario/moderno/relogio-digitos.png', frameConfig: { frameWidth: 3, frameHeight: 5 } },
  ],
  floor: { texture: 'modern_floor' },
  wall: { height: manifest.wallHeight },
  furniture,

  /** Casca do quarto como maquete cortada: paredes com espessura, pontas e borda do piso. */
  createRoomDecor(scene, room) {
    const W = room.widthX;
    const D = room.depthY;
    for (let gx = 0; gx < W; gx++) if (room.hasFloor(gx, 0)) put(scene, room, gx === 0 ? 'wall-right-corner' : 'wall-right', gx, 0, WALL_DEPTH + gx);
    for (let gy = 0; gy < D; gy++) if (room.hasFloor(0, gy)) put(scene, room, 'wall-left', 0, gy, WALL_DEPTH + gy);
    put(scene, room, 'wall-end-right', W - 1, 0, WALL_DEPTH + 300);
    put(scene, room, 'wall-end-left', 0, D - 1, WALL_DEPTH + 300);
    for (let gx = 0; gx < W; gx++) put(scene, room, gx === 0 ? 'slab-left-wall' : 'slab-left', gx, D - 1, FLOOR_DEPTH - 10);
    for (let gy = 0; gy < D; gy++) put(scene, room, gy === 0 ? 'slab-right-wall' : 'slab-right', W - 1, gy, FLOOR_DEPTH - 10);
  },

  /** Decoração das paredes + luzes, depois que piso e móveis existem. */
  onRoomReady(scene, room) {
    const lighting = getLighting(scene);
    const deco = room.def.decor ?? {};
    const D1 = WALL_DEPTH + 500;

    // janela: vista (emissiva) + moldura, peitoril, vasinho e cortinas (recebem luz)
    const win = deco.window ?? { gx: 1 };
    const view = put(scene, room, 'window-view', win.gx, 0, D1, 0).setData('emissive', true);
    put(scene, room, 'window-frame', win.gx, 0, D1 + 1);

    for (const d of deco.wall ?? []) put(scene, room, d.id, d.gx ?? 0, d.gy ?? 0, D1 + 2);
    if (deco.clock) makeClock(scene, room, deco.clock.gx);

    // luz natural de dia: feixe de sol no chão + luz quente vinda da janela
    const beam = put(scene, room, 'sunbeam', win.gx, 0, FLOOR_DEPTH + 500);
    beam.setBlendMode(Phaser.BlendModes.ADD).setData('emissive', true);
    const wc = room.toScreen(win.gx + 1, 1);
    const sun = lighting.addLight({ x: wc.x, y: wc.y - 60, radius: 520, color: 0xfbb954, intensity: 0.9, z: 0.5, nightOnly: false, dayOnly: true });
    // à noite: luz fria/rosada da cidade entrando pela janela
    const city = lighting.addLight({ x: wc.x, y: wc.y - 40, radius: 330, color: 0xa884f3, intensity: 0.9, z: 0.45 });

    // cantos mais escuros (vinheta), mais forte à noite
    const vig = scene.add
      .image(scene.scale.width / 2, scene.scale.height / 2, 'modern_vignette')
      .setScale(scene.scale.width / 320, scene.scale.height / 180)
      .setScrollFactor(0)
      .setDepth(2e6)
      .setData('emissive', true);

    const onChange = (t) => {
      view.setFrame(t > 0.5 ? 1 : 0);
      const dusk = 1 - Math.sin(t * Math.PI) * 0.4; // entardecer escurece a vista no meio
      const g = Math.round(255 * dusk);
      view.setTint((255 << 16) | (g << 8) | Math.round(255 * (0.85 + 0.15 * dusk)));
      beam.setAlpha(0.32 * (1 - t));
      vig.setAlpha(0.35 + 0.65 * t);
      city.setOn(t > 0.3);
      void sun;
    };
    scene.events.on('lighting-change', onChange);
    onChange(lighting.t);
    lighting.applyToAll();
  },
};
