/** Enfileira no loader do Phaser uma lista de AssetDef (ver registry.js). */
export function queueThemeAssets(scene, assets) {
  for (const a of assets) {
    if (a.type === 'audio') { if (!scene.cache.audio.exists(a.key)) scene.load.audio(a.key, a.url); continue; }
    if (scene.textures.exists(a.key)) continue;
    if (a.type === 'spritesheet') scene.load.spritesheet(a.key, a.url, a.frameConfig);
    else if (a.type === 'bitmapFont') scene.load.bitmapFont(a.key, a.url, a.xml);
    else scene.load.image(a.key, a.url);
  }
}
