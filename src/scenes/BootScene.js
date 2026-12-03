import Phaser from 'phaser';
import { SCENES } from './keys.js';

/** Carrega só o necessário para a tela de carregamento (mascote + logo). */
export class BootScene extends Phaser.Scene {
  constructor() { super(SCENES.BOOT); }

  preload() {
    this.load.setPath('assets/sprites/');
    this.load.spritesheet('mascot', 'mascot/mascot.png', { frameWidth: 128, frameHeight: 132 });
    this.load.image('mascot-glow', 'mascot/mascot-glow.png');
    this.load.image('logo', 'logo/logo.png');
  }

  create() {
    this.scene.start(SCENES.LOADING);
  }
}
