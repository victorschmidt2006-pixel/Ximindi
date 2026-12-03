// Iluminação dinâmica do quarto (dia/noite, abajur, luz de tela) usando o
// sistema de luzes do Phaser 4 (this.lights + setLighting). Só funciona em WebGL;
// no Canvas o jogo continua funcionando, só sem luz.
//
// Como usar (a RoomScene não precisa fazer mais nada além disso):
//   const lighting = new LightingSystem(scene);
//   lighting.addLight({ x, y, radius, color, intensity, nightOnly: true });
//   lighting.addGlow(x, y, 'glow-warm', { scale, depth });
// Objetos com go.setData('emissive', true) não recebem sombra (brilham no escuro).

import Phaser from 'phaser';
import { EVENTS, REG } from '../scenes/keys.js';

export const LIGHTING_EVENTS = {
  /** scene.events: (t) — 0 = dia pleno, 1 = noite plena; disparado a cada passo da transição. */
  CHANGE: 'lighting-change',
};

// Cores de luz ambiente. São "cores de luz", não de pixel; escolhidas a partir
// de tons da paleta (branco de dia, azul-noite #323353 clareado à noite).
const DAY_AMBIENT = 0xf2e8f0;
const NIGHT_AMBIENT = 0x3b2f55;

function lerpColor(a, b, t) {
  const ar = (a >> 16) & 255,
    ag = (a >> 8) & 255,
    ab = a & 255;
  const br = (b >> 16) & 255,
    bg = (b >> 8) & 255,
    bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

export class LightingSystem {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.t = 0; // 0 dia, 1 noite
    this.lights = [];
    this.glows = [];
    this.dayAmbient = opts.dayAmbient ?? DAY_AMBIENT;
    this.nightAmbient = opts.nightAmbient ?? NIGHT_AMBIENT;
    this.enabled = scene.sys.game.renderer.type === Phaser.WEBGL && !!scene.lights;

    if (this.enabled) {
      scene.lights.enable();
      scene.lights.setAmbientColor(this.dayAmbient);
    }

    // aplica luz automaticamente em tudo que entra na cena (inclusive avatares)
    this._pending = new Set();
    this._onAdded = (go) => this._pending.add(go);
    scene.sys.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this._onAdded);
    scene.sys.events.on(Phaser.Scenes.Events.POST_UPDATE, this._flush, this);
    this._sweep = scene.time.addEvent({ delay: 500, loop: true, callback: () => this.applyToAll() });
    this.applyToAll();

    // dia/noite vindo da UIScene (contrato com a base)
    const game = scene.sys.game;
    this._onDayNight = (isNight) => this.setNight(isNight);
    game.events.on(EVENTS.DAYNIGHT, this._onDayNight);
    const startNight = game.registry.get(REG.IS_NIGHT) === true;
    this.setNight(startNight, false);

    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  get isNight() {
    return this.t > 0.5;
  }

  /** Liga a iluminação num objeto (e nos filhos, se for Container). */
  apply(go) {
    if (!this.enabled || !go || go.active === false) return;
    if (go.getData && go.getData('emissive')) {
      if (go.setLighting && go.lighting) go.setLighting(false);
      return;
    }
    if (go.list && Array.isArray(go.list)) {
      go.list.forEach((c) => this.apply(c));
      return;
    }
    // só imagens/sprites (texto e gráficos ficam como estão)
    if (go.setLighting && go.texture && !go.lighting && go.type !== 'Text') go.setLighting(true);
  }

  applyToAll() {
    this.scene.children.list.forEach((go) => this.apply(go));
  }

  _flush() {
    if (!this._pending.size) return;
    this._pending.forEach((go) => this.apply(go));
    this._pending.clear();
  }

  /**
   * Cria uma luz pontual. Opções: x, y, radius, color, intensity, z (fração do raio),
   * nightOnly (só aparece à noite), on (ligada?).
   * Devolve um controle { setOn, setColor, setIntensity, setPosition, light }.
   */
  addLight(opts) {
    const entry = {
      on: opts.on ?? true,
      base: opts.intensity ?? 1,
      boost: 1,
      nightOnly: opts.nightOnly ?? true,
      dayOnly: opts.dayOnly ?? false,
      light: null,
    };
    if (this.enabled) {
      entry.light = this.scene.lights.addLight(
        opts.x,
        opts.y,
        opts.radius ?? 160,
        opts.color ?? 0xffffff,
        0,
      );
      entry.light.setZNormal?.(opts.z ?? 0.35);
    }
    const ctl = {
      light: entry.light,
      setOn: (v) => {
        entry.on = v;
        this._refreshLight(entry);
        return ctl;
      },
      setColor: (c) => {
        entry.light?.setColor(c);
        return ctl;
      },
      setIntensity: (v) => {
        entry.base = v;
        this._refreshLight(entry);
        return ctl;
      },
      setBoost: (v) => {
        entry.boost = v;
        this._refreshLight(entry);
        return ctl;
      },
      setPosition: (x, y) => {
        if (entry.light) {
          entry.light.x = x;
          entry.light.y = y;
        }
        return ctl;
      },
      get on() {
        return entry.on;
      },
    };
    this.lights.push(entry);
    this._refreshLight(entry);
    return ctl;
  }

  /**
   * Brilho aditivo (mancha de luz em pixel art) desenhado por cima,
   * mais forte à noite. Devolve a Image (use .setData('on', false) para apagar).
   */
  addGlow(x, y, key, { scale = 2, depth = 100000, alpha = 0.55, dayAlpha = 0, nightOnly = true, dayOnly = false } = {}) {
    const img = this.scene.add.image(x, y, key).setScale(scale).setDepth(depth);
    img.setBlendMode(Phaser.BlendModes.ADD);
    img.setData('emissive', true);
    img.setData('on', true);
    const g = { img, alpha, dayAlpha, nightOnly, dayOnly };
    this.glows.push(g);
    this._refreshGlow(g);
    return img;
  }

  _refreshLight(entry) {
    if (!entry.light) return;
    let k = entry.nightOnly ? 0.15 + 0.85 * this.t : 1;
    if (entry.dayOnly) k = 1 - this.t;
    entry.light.setIntensity(entry.on ? entry.base * entry.boost * k : 0);
  }

  _refreshGlow(g) {
    const on = g.img.getData('on') !== false;
    let k = g.nightOnly ? g.dayAlpha + (g.alpha - g.dayAlpha) * this.t : g.alpha;
    if (g.dayOnly) k = g.alpha * (1 - this.t);
    g.img.setAlpha(on ? k : 0);
  }

  refreshGlows() {
    this.glows.forEach((g) => this._refreshGlow(g));
  }

  /** Define o quanto é noite (0..1) imediatamente. */
  setT(t) {
    this.t = Phaser.Math.Clamp(t, 0, 1);
    if (this.enabled) this.scene.lights.setAmbientColor(lerpColor(this.dayAmbient, this.nightAmbient, this.t));
    this.lights.forEach((e) => this._refreshLight(e));
    this.refreshGlows();
    this.scene.events.emit(LIGHTING_EVENTS.CHANGE, this.t);
  }

  /** Transição suave para dia/noite. */
  setNight(isNight, animate = true) {
    const target = isNight ? 1 : 0;
    this._tween?.stop();
    if (!animate) {
      this.setT(target);
      return;
    }
    const state = { t: this.t };
    this._tween = this.scene.tweens.add({
      targets: state,
      t: target,
      duration: 1400,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.setT(state.t),
    });
  }

  destroy() {
    const game = this.scene.sys.game;
    game.events.off(EVENTS.DAYNIGHT, this._onDayNight);
    if (this.scene.__lighting === this) this.scene.__lighting = null;
    this.scene.sys.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this._onAdded);
    this.scene.sys.events.off(Phaser.Scenes.Events.POST_UPDATE, this._flush, this);
    this._sweep?.remove();
    this._tween?.stop();
  }
}

/** Devolve o sistema de luz da cena, criando na primeira chamada. */
export function getLighting(scene) {
  if (!scene.__lighting) scene.__lighting = new LightingSystem(scene);
  return scene.__lighting;
}
