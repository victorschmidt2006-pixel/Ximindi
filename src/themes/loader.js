/** Enfileira no loader do Phaser uma lista de AssetDef (ver registry.js). */
export function queueThemeAssets(scene, assets) {
  for (const a of assets) {
    if (scene.textures.exists(a.key)) continue;
    if (a.type === 'spritesheet') scene.load.spritesheet(a.key, a.url, a.frameConfig);
    else scene.load.image(a.key, a.url);
  }
}
