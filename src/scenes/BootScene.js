import Phaser from 'phaser';
import { SCENES } from './keys.js';
import { BOOT_ASSETS } from '../assets.js';
import { queueThemeAssets } from '../themes/loader.js';

/** Carrega só o necessário para a tela de carregamento (mascote, logo, fundo). */
export class BootScene extends Phaser.Scene {
  constructor() { super(SCENES.BOOT); }

  preload() {
    this.load.setPath('assets/');
    queueThemeAssets(this, BOOT_ASSETS);
  }

  create() {
    this.scene.start(SCENES.LOADING);
  }
}
