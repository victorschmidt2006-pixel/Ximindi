// Móveis do tema Moderno (v2). Imagens e âncoras vêm do manifest.json gerado por
// tools/sprites/modern/build.js (rode `npm run sprites:provisorios modern` depois de mudar a arte).
import { depthFor } from '../../iso/IsoMath.js';
import { getLighting } from '../../lighting/LightingSystem.js';
import { PcGamer, PC_SPRITES } from '../../furniture/pc-gamer/PcGamer.js';
import manifest from './manifest.json';

const M = manifest.furniture;
export const key = (id) => `modern_${id.replace(/-/g, '_')}`;

function def(id, name, extra = {}) {
  const m = M[id];
  return { id: key(id), name, texture: key(id), footprint: m.footprint, blocks: true, origin: m.origin, ...extra };
}

function loopAnim(scene, sprite, texKey, frames, frameRate) {
  const animKey = `${texKey}_loop`;
  if (!scene.anims.exists(animKey)) {
    scene.anims.create({ key: animKey, frames: scene.anims.generateFrameNumbers(texKey, { frames }), frameRate, repeat: -1 });
  }
  sprite.play({ key: animKey, startFrame: Math.floor(Math.random() * frames.length) });
}

/** Objetos que ficam no chão sem bloquear e abaixo de quem pisa neles. */
const flat = (layer) => ({
  blocks: false,
  create(scene, ctx) {
    ctx.sprite.setDepth(-99500 + layer + ctx.gx + ctx.gy);
  },
});

/** Vapor subindo da caneca (sprite efeitos/vapor.png, 3 tamanhos de fumacinha). */
function steam(scene, x, y, depth) {
  scene.time.addEvent({
    delay: 380,
    loop: true,
    callback: () => {
      const p = scene.add.image(x + Math.round(Math.random() * 4 - 2), y, 'fx_steam', Math.floor(Math.random() * 3))
        .setDepth(depth).setAlpha(0.8);
      p.setData('emissive', true);
      scene.tweens.add({ targets: p, y: y - 18, x: p.x + (Math.random() < 0.5 ? -3 : 3), alpha: 0, duration: 1600, onComplete: () => p.destroy() });
    },
  });
}

/** Luz que acende ao anoitecer, com clique para alternar (abajur). */
function autoLamp(scene, ctx, m, color, radius, glowKey) {
  const lighting = getLighting(scene);
  const lx = ctx.sprite.x + m.light.x;
  const ly = ctx.sprite.y + m.light.y;
  const light = lighting.addLight({ x: lx, y: ly + 40, radius, color, intensity: 1.35, z: 0.5 });
  const glow = lighting.addGlow(lx, ly, glowKey, { scale: 0.7, depth: ctx.sprite.depth + 1, alpha: 0.5 });
  let manual = null;
  const sync = () => {
    const on = manual ?? lighting.isNight;
    ctx.sprite.setFrame(on ? 1 : 0);
    light.setOn(on);
    glow.setData('on', on);
    lighting.refreshGlows();
  };
  scene.events.on('lighting-change', sync);
  scene.game.events.on('daynight', () => (manual = null));
  ctx.sprite.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', () => {
    manual = !(manual ?? lighting.isNight);
    sync();
  });
  sync();
}

export const furniture = [
  def('bed', 'Cama de casal', {
    create(scene, ctx) {
      ctx.sprite.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', () =>
        scene.events.emit('furniture-interact', {
          id: ctx.def.id,
          action: 'sit',
          seat: { gx: ctx.gx + 1, gy: ctx.gy + 1 },
          facing: 'SW',
          approach: { gx: ctx.gx + 1, gy: ctx.gy + 2 },
        }),
      );
    },
  }),
  def('nightstand', 'Mesinha com abajur', {
    create(scene, ctx) {
      autoLamp(scene, ctx, M.nightstand, 0xf9c22b, 300, 'modern_glow_warm');
    },
  }),
  def('tv-rack', 'Rack com TV e videogame', {
    create(scene, ctx) {
      const m = M['tv-rack'];
      const lighting = getLighting(scene);
      const lx = ctx.sprite.x + m.light.x;
      const ly = ctx.sprite.y + m.light.y;
      const light = lighting.addLight({ x: lx, y: ly + 60, radius: 260, color: 0x4d65b4, intensity: 1.2, z: 0.45, on: false });
      const glow = lighting.addGlow(lx, ly - 20, 'modern_glow_cool', { scale: 1, depth: ctx.sprite.depth + 1, alpha: 0.22 });
      let on = false;
      const set = (v) => {
        on = v;
        ctx.sprite.setFrame(on ? 1 : 0);
        ctx.sprite.setData('emissive', false);
        light.setOn(on);
        glow.setData('on', on);
        lighting.refreshGlows();
      };
      // a tela "respira" devagar quando ligada
      scene.time.addEvent({ delay: 120, loop: true, callback: () => on && light.setBoost(1 + Math.sin(scene.time.now / 700) * 0.15) });
      ctx.sprite.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', () => set(!on));
      set(ctx.on ?? true);
    },
  }),
  def('gaming-desk', 'PC gamer com mesa', {
    create(scene, ctx) {
      const m = M['gaming-desk'];
      ctx.pc = new PcGamer(scene, ctx, m);
      steam(scene, ctx.sprite.x + m.steam.x, ctx.sprite.y + m.steam.y, ctx.sprite.depth + 2);
    },
  }),
  def('gaming-chair', 'Cadeira gamer', {
    blocks: false,
    create(scene, ctx) {
      const { sprite } = ctx;
      sprite.setDepth(depthFor(ctx.gx, ctx.gy, 40));
      const back = scene.add
        .image(sprite.x, sprite.y, `${ctx.def.texture}_back`)
        .setOrigin(sprite.originX, sprite.originY)
        .setDepth(depthFor(ctx.gx, ctx.gy, 60));
      const sit = () =>
        scene.events.emit('furniture-interact', {
          id: 'pc-gamer',
          action: 'play',
          seat: { gx: ctx.gx, gy: ctx.gy },
          facing: 'NE',
          approach: { gx: ctx.gx, gy: ctx.gy + 1 },
        });
      for (const go of [sprite, back]) go.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', sit);
    },
  }),
  def('rug', 'Tapete ondulado', flat(0)),
  def('cushion-sage', 'Almofada de chão (sálvia)', { blocks: false }),
  def('cushion-rose', 'Almofada de chão (rosa)', { blocks: false }),
  def('slippers', 'Pantufas', flat(5)),
  def('tall-plant', 'Figueira-lira', {
    create(scene, ctx) {
      loopAnim(scene, ctx.sprite, ctx.def.texture, [0, 1, 2, 3], 1.5);
    },
  }),
];

export const furnitureAssets = Object.entries(M).flatMap(([id, m]) => {
  const list = [{ type: 'spritesheet', key: key(id), url: m.url, frameConfig: { frameWidth: m.frameWidth, frameHeight: m.frameHeight } }];
  if (m.back) list.push({ type: 'image', key: `${key(id)}_back`, url: m.back });
  return list;
}).concat(Object.entries(PC_SPRITES).map(([k, v]) => (v.frameWidth
  ? { type: 'spritesheet', key: k, url: v.url, frameConfig: { frameWidth: v.frameWidth, frameHeight: v.frameHeight } }
  : { type: 'image', key: k, url: v.url })));
