import { Avatar } from './Avatar.js';
import { OwnerCat } from './OwnerCat.js';
import { OWNER, canUseSkin } from './owner.js';
import { AVATARS_META } from './assets.js';
import { AvatarHud, AVATAR_HUD } from './AvatarHud.js';

export { Avatar, OwnerCat };
export { queueAvatarAssets } from './assets.js';

/** Cores que o botão "cores" percorre (rampas da Resurrect 64). */
const TOP_COLORS = { ele: ['cloth_beige', 'cloth_white', 'cloth_red', 'cloth_blue', 'cloth_teal', 'cloth_black'], ela: ['cloth_olive', 'cloth_black', 'cloth_red', 'cloth_teal', 'cloth_white', 'cloth_blue'] };
const HAIR_COLORS = { ele: ['hair_brown', 'hair_black', 'hair_blond', 'hair_pink'], ela: ['hair_black', 'hair_brown', 'hair_blond', 'hair_pink'] };

/** Tile livre mais próximo (para não nascer em cima de móvel ou de outro avatar). */
function freeTileNear(room, tile, taken) {
  for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const t = { gx: tile.gx + dx, gy: tile.gy + dy };
    if (room.isWalkable(t.gx, t.gy) && !taken.some((o) => o.gx === t.gx && o.gy === t.gy)) return t;
  }
  return tile;
}

/**
 * Coloca os personagens iniciais no quarto e liga os controles.
 * - Schmidt (dono): avatar humano, ou a skin exclusiva do gato
 * - Duda (Andriely, a namorada): avatar humana
 * scene.walker sempre aponta para o personagem controlado (a RoomScene usa
 * scene.walker no clique do chão).
 */
export function installAvatars(scene, spawn) {
  const room = scene.room;
  const a = freeTileNear(room, spawn, []);
  const b = freeTileNear(room, { gx: spawn.gx + 1, gy: spawn.gy }, [a]);
  const ctl = {
    scene,
    owner: null,
    girlfriend: new Avatar(scene, room, b, { preset: 'ela', name: 'Duda' }),
    ownerSkin: 'human', // o casal é o personagem principal; K vira o gato (só o dono)
    controlled: 'owner',
    topIdx: { ele: 0, ela: 0 }, hairIdx: { ele: 0, ela: 0 },
  };
  ctl.girlfriend.face('SW');

  ctl.makeOwner = (tile) => {
    if (ctl.ownerSkin === 'cat' && canUseSkin(OWNER.skin)) return new OwnerCat(scene, room, tile, { name: OWNER.name });
    return new Avatar(scene, room, tile, { preset: 'ele', name: OWNER.name });
  };
  ctl.owner = ctl.makeOwner(a);

  ctl.current = () => (ctl.controlled === 'owner' ? ctl.owner : ctl.girlfriend);
  ctl.sync = () => { scene.walker = ctl.current(); scene.events.emit('avatar-changed', ctl); };

  /** Troca a skin do dono (humano <-> gato) no mesmo lugar. */
  ctl.toggleOwnerSkin = () => {
    const next = ctl.ownerSkin === 'cat' ? 'human' : 'cat';
    if (next === 'cat' && !canUseSkin(OWNER.skin)) return;
    const old = ctl.owner; const tile = old.currentTile; const row = old.row;
    old.destroy();
    scene.chat?.actorReplaced(old);
    ctl.ownerSkin = next;
    ctl.owner = ctl.makeOwner(tile);
    ctl.owner.row = row;
    ctl.sync();
  };
  ctl.switchControlled = () => { ctl.controlled = ctl.controlled === 'owner' ? 'girlfriend' : 'owner'; ctl.sync(); };

  /** Percorre as cores da roupa de cima ou do cabelo (só avatar humano). */
  ctl.cycleColor = (what) => {
    const av = ctl.current();
    if (!(av instanceof Avatar)) return;
    const key = av.preset;
    const list = what === 'hair' ? HAIR_COLORS[key] : TOP_COLORS[key];
    const idx = what === 'hair' ? ctl.hairIdx : ctl.topIdx;
    idx[key] = (idx[key] + 1) % list.length;
    if (what === 'hair') {
      av.colors.hair = list[idx[key]];
      if (av.layers.hairBack) av.colors.hairBack = list[idx[key]];
      if (av.layers.beard) av.colors.beard = list[idx[key]];
      av.setPiece('hair');
    } else av.setPiece('top', undefined, list[idx[key]]);
  };

  // Contrato com o quarto/PC: o controlado vai até o assento e senta ou joga.
  scene.events.on('furniture-interact', (info) => {
    if (info?.seat) ctl.current().useSeat(info);
  });

  ctl.sync();
  scene.avatars = ctl;
  if (!scene.scene.get(AVATAR_HUD)) scene.scene.add(AVATAR_HUD, AvatarHud, false);
  scene.scene.launch(AVATAR_HUD, { room: scene });
  scene.events.once('shutdown', () => scene.scene.stop(AVATAR_HUD));
  return ctl;
}

export const AVATAR_PRESETS = AVATARS_META.presets;
