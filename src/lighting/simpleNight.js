// Noite provisória: escurece a câmera do quarto com um véu azul.
// A iluminação dinâmica de verdade (luz de abajur, tela do PC) substitui isto.
import { P } from '../art/palette.js';
import { EVENTS, REG } from '../scenes/keys.js';

export function installSimpleNight(scene) {
  const cam = scene.cameras.main;
  const veil = scene.add.rectangle(0, 0, scene.scale.width * 4, scene.scale.height * 4, P.navy)
    .setOrigin(0.5).setScrollFactor(0).setDepth(1e9).setAlpha(0)
    .setPosition(scene.scale.width / 2, scene.scale.height / 2);
  veil.setBlendMode('MULTIPLY');
  const apply = (night, instant = false) => {
    scene.tweens.add({ targets: veil, alpha: night ? 0.75 : 0, duration: instant ? 0 : 600 });
  };
  apply(scene.registry.get(REG.IS_NIGHT) === true, true);
  scene.game.events.on(EVENTS.DAYNIGHT, apply);
  scene.events.once('shutdown', () => scene.game.events.off(EVENTS.DAYNIGHT, apply));
  return { veil, cam };
}
