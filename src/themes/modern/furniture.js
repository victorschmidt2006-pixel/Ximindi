// Móveis do tema Moderno. As imagens e âncoras vêm do manifest.json gerado por
// tools/sprites/modern/build.js (rode `npm run sprites modern` depois de mudar a arte).
import { depthFor } from '../../iso/IsoMath.js';
import { getLighting } from '../../lighting/LightingSystem.js';
import { PcGamer } from '../../furniture/pc-gamer/PcGamer.js';
import manifest from './manifest.json';

const M = manifest.furniture;
export const key = (id) => `modern_${id.replace(/-/g, '_')}`;

/** Monta um FurnitureDef a partir do manifest. */
function def(id, name, extra = {}) {
  const m = M[id];
  return {
    id: key(id),
    name,
    texture: key(id),
    footprint: m.footprint,
    blocks: true,
    origin: m.origin,
    ...extra,
  };
}

/** Animação em loop simples a partir dos quadros da spritesheet. */
function loopAnim(scene, sprite, texKey, frames, frameRate) {
  const animKey = `${texKey}_loop`;
  if (!scene.anims.exists(animKey)) {
    scene.anims.create({ key: animKey, frames: scene.anims.generateFrameNumbers(texKey, { frames }), frameRate, repeat: -1 });
  }
  sprite.play({ key: animKey, startFrame: Math.floor(Math.random() * frames.length) });
}

export const furniture = [
  def('sofa', 'Sofá modular', {
    create(scene, ctx) {
      // clicar no sofá: o avatar senta (contrato com a thread dos avatares)
      ctx.sprite.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', () => {
        scene.events.emit('furniture-interact', {
          id: ctx.def.id,
          action: 'sit',
          seat: { gx: ctx.gx, gy: ctx.gy },
          facing: 'SE',
          approach: { gx: ctx.gx + 1, gy: ctx.gy },
        });
      });
    },
  }),
  def('coffee-table', 'Mesa de centro'),
  def('rug', 'Tapete listrado', {
    blocks: false,
    create(scene, ctx) {
      // tapete fica no chão, abaixo de tudo que está em cima dele
      ctx.sprite.setDepth(-99500 + ctx.gx + ctx.gy);
    },
  }),
  def('tv', 'TV com rack', {
    create(scene, ctx) {
      const m = M.tv;
      const lighting = getLighting(scene);
      // luz azulada da TV, na frente da tela
      const light = lighting.addLight({
        x: ctx.sprite.x + 26,
        y: ctx.sprite.y - 40,
        radius: 120,
        color: 0x4d65b4,
        intensity: 1.1,
        on: false,
      });
      let on = false;
      ctx.sprite.setInteractive({ pixelPerfect: true, useHandCursor: true }).on('pointerdown', () => {
        on = !on;
        ctx.sprite.setFrame(on ? 1 : 0);
        light.setOn(on);
      });
      void m;
    },
  }),
  def('floor-lamp', 'Abajur de chão', {
    create(scene, ctx) {
      const m = M['floor-lamp'];
      const lighting = getLighting(scene);
      const lx = ctx.sprite.x + m.light.x;
      const ly = ctx.sprite.y + m.light.y;
      const light = lighting.addLight({ x: lx, y: ly + 30, radius: 230, color: 0xf9c22b, intensity: 1.25, z: 0.5 });
      const glow = lighting.addGlow(lx, ly, 'modern_glow_warm', { scale: 0.55, depth: ctx.sprite.depth + 1, alpha: 0.5 });
      // regra: acende sozinho ao anoitecer, apaga ao amanhecer; clique alterna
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
    },
  }),
  def('plant', 'Costela-de-adão', {
    create(scene, ctx) {
      loopAnim(scene, ctx.sprite, ctx.def.texture, [0, 1, 2, 3], 2);
    },
  }),
  def('bookshelf', 'Estante de nichos'),
  def('gaming-chair', 'Cadeira gamer', {
    blocks: false, // o avatar senta nela
    create(scene, ctx) {
      const { sprite } = ctx;
      // assento abaixo do avatar (camada 40), encosto por cima (camada 60)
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
  def('gaming-desk', 'PC gamer com mesa', {
    create(scene, ctx) {
      ctx.pc = new PcGamer(scene, ctx, M['gaming-desk']);
    },
  }),
];

/** Assets dos móveis para o loader (spritesheets com os quadros). */
export const furnitureAssets = Object.entries(M).flatMap(([id, m]) => {
  const list = [
    {
      type: 'spritesheet',
      key: key(id),
      url: m.url,
      frameConfig: { frameWidth: m.frameWidth, frameHeight: m.frameHeight },
    },
  ];
  if (m.back) list.push({ type: 'image', key: `${key(id)}_back`, url: m.back });
  return list;
});
