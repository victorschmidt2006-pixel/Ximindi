// Assets dos avatares (casal em camadas + gato do dono) e criação das
// texturas recoloridas (troca de cor por rampa inteira da Resurrect 64).
import { AVATARS_META } from './generated/avatarsMeta.js';
import { OWNER_CAT_META } from './generated/ownerCatMeta.js';

export const avatarKey = (piece) => `av_${piece.replace(/\//g, '_')}`;
export const CAT_KEYS = { body: 'owner_cat', led: 'owner_cat_led', tail: 'owner_cat_tail', badge: 'owner_badge' };

/** Enfileira tudo no loader (chamar no preload da LoadingScene, com path 'assets/'). */
export function queueAvatarAssets(scene) {
  const fc = { frameWidth: AVATARS_META.frameWidth, frameHeight: AVATARS_META.frameHeight };
  for (const [piece, info] of Object.entries(AVATARS_META.pieces)) {
    scene.load.spritesheet(avatarKey(piece), `personagens/avatar/${info.file}`, fc);
  }
  const cc = { frameWidth: OWNER_CAT_META.frameWidth, frameHeight: OWNER_CAT_META.frameHeight };
  scene.load.spritesheet(CAT_KEYS.body, 'personagens/gato-dono/cat.png', cc);
  scene.load.spritesheet(CAT_KEYS.led, 'personagens/gato-dono/led.png', cc);
  scene.load.spritesheet(CAT_KEYS.tail, 'personagens/gato-dono/tail.png', cc);
  scene.load.image(CAT_KEYS.badge, 'personagens/gato-dono/badge.png');
}

const hexToRgb = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];

/**
 * Devolve a chave de uma textura da peça com a rampa trocada.
 * ex.: recolorPiece(scene, 'body/m', 'skin_light') troca toda a rampa de pele.
 * Mantém a paleta: cada tom da rampa original vira o tom equivalente da nova.
 */
export function recolorPiece(scene, piece, targetRamp) {
  const info = AVATARS_META.pieces[piece];
  const srcKey = avatarKey(piece);
  const srcRampName = info && Object.values(info.ramps)[0];
  if (!targetRamp || targetRamp === srcRampName) return srcKey;
  const key = `${srcKey}__${targetRamp}`;
  if (scene.textures.exists(key)) return key;
  const from = AVATARS_META.ramps[srcRampName], to = AVATARS_META.ramps[targetRamp];
  if (!from || !to) return srcKey;
  const map = new Map();
  for (const t of ['d', 's', 'b', 'l', 'h']) if (from[t] && to[t]) map.set(from[t], hexToRgb(to[t]));
  const img = scene.textures.get(srcKey).getSourceImage();
  const canvas = scene.textures.createCanvas(key, img.width, img.height);
  const ctx = canvas.context;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, img.width, img.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const hex = ((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).padStart(6, '0');
    const to2 = map.get(hex);
    if (to2) { d[i] = to2[0]; d[i + 1] = to2[1]; d[i + 2] = to2[2]; }
  }
  ctx.putImageData(data, 0, 0);
  // registra os frames como numa spritesheet
  const { frameWidth: fw, frameHeight: fh } = AVATARS_META;
  const cols = img.width / fw, rows = img.height / fh;
  for (let i = 0; i < cols * rows; i++) canvas.add(i, 0, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh);
  canvas.refresh();
  return key;
}

export { AVATARS_META, OWNER_CAT_META };
