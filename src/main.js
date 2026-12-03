import Phaser from 'phaser';
import { GAME } from './config.js';
import { P } from './art/palette.js';
import { BootScene } from './scenes/BootScene.js';
import { LoadingScene } from './scenes/LoadingScene.js';
import { RoomScene } from './scenes/RoomScene.js';
import { UIScene } from './scenes/UIScene.js';
import './themes/index.js'; // registra todos os temas

const game = new Phaser.Game({
  // WebGL é necessário para a iluminação dinâmica (Lighting do Phaser 4).
  type: Phaser.WEBGL,
  parent: 'game',
  width: GAME.width,
  height: GAME.height,
  backgroundColor: P.ink,
  pixelArt: true,
  roundPixels: true,
  // <input> do chat por cima do canvas (escala junto com o jogo)
  dom: { createContainer: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, LoadingScene, RoomScene, UIScene],
});

// Útil para depurar no console do navegador: window.ximindi
window.ximindi = game;
