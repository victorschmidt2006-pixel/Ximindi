import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { P } from '../art/palette.js';
import { HALF_W, HALF_H, depthFor, tileAt } from '../iso/IsoMath.js';
import { Room } from '../iso/Room.js';
import { findPath } from '../iso/Pathfinder.js';
import { getTheme, getFurniture } from '../themes/registry.js';
import { installSimpleNight } from '../lighting/simpleNight.js';
import { installAvatars } from '../avatars/index.js';
import startRoom from '../rooms/startRoom.js';
import { ChatController } from '../chat/ChatController.js';
import { ChatScene, CHAT_SCENE } from '../chat/ChatScene.js';
import { MenuScene, MENU_SCENE } from '../ui/MenuScene.js';
import { furnitureClickable } from '../furniture/menu.js';
import { pickSeat } from '../furniture/seats.js';
import { wasUiClick } from '../ui/retro.js';

/** Camadas de profundidade fixas (o resto usa depthFor). */
export const DEPTH = {
  WALL: -200000,
  FLOOR: -100000,
  HOVER: -99000,
};

/**
 * Quarto isométrico. Monta piso, paredes e móveis a partir de um RoomDef + ThemeDef.
 * Expõe:
 *   this.room   — Room (isWalkable, setBlocked, toScreen…)
 *   this.theme  — ThemeDef ativo
 *   this.events — emite EVENTS.TILE_CLICK {gx, gy} e EVENTS.TILE_HOVER
 */
export class RoomScene extends Phaser.Scene {
  constructor() { super(SCENES.ROOM); }

  init(data) {
    this.roomDef = data?.room ?? startRoom;
  }

  create() {
    this.room = new Room(this.roomDef);
    this.theme = getTheme(this.room.themeId);
    this.furniture = [];
    if (this.registry.get(REG.IS_NIGHT) === undefined) this.registry.set(REG.IS_NIGHT, false);

    this.cameras.main.setBackgroundColor(P.ink);
    this.cameras.main.fadeIn(400, 46, 34, 47);

    this.drawFloor();
    if (this.theme.createRoomDecor) this.theme.createRoomDecor(this, this.room);
    else this.drawWalls();
    this.placeFurniture();
    this.setupInput();
    this.centerCamera();

    // Avatares: o dono (humano ou gato exclusivo) e a namorada. scene.walker = o controlado.
    const spawn = this.roomDef.spawn ?? { gx: 0, gy: 0 };
    installAvatars(this, spawn);
    // Chat com balões + ações/emotes (passam pela conexão da sala; hoje local).
    this.chat = new ChatController(this, this.avatars);
    if (!this.scene.get(CHAT_SCENE)) this.scene.add(CHAT_SCENE, ChatScene, false);
    this.scene.launch(CHAT_SCENE, { room: this });
    if (!this.scene.get(MENU_SCENE)) this.scene.add(MENU_SCENE, MenuScene, false);
    this.scene.launch(MENU_SCENE, { room: this });
    this.events.once('shutdown', () => { this.scene.stop(CHAT_SCENE); this.scene.stop(MENU_SCENE); });
    // "jogar no PC" (menu do PC) senta na cadeira gamer
    this.events.on('furniture-click-seat', ({ id, pose }) => {
      const ctx = this.furniture.find((f) => f.def.id === id && f.seats);
      const info = ctx && pickSeat(this, ctx, ctx.seats, this.walker, null, pose);
      if (info) this.events.emit('furniture-interact', { ...info, ...(ctx.seatExtra ?? {}) });
    });
    this.events.on(EVENTS.TILE_CLICK, (t) => {
      if (!this.walker) return;
      const path = findPath((x, y) => this.room.isWalkable(x, y), this.walker.currentTile, t);
      this.walker.followPath(path);
    });

    if (!this.theme.customLighting) installSimpleNight(this);
    this.theme.onRoomReady?.(this, this.room);
  }

  drawFloor() {
    const key = this.theme.floor?.texture && this.textures.exists(this.theme.floor.texture)
      ? this.theme.floor.texture : 'floor_default';
    for (const { gx, gy } of this.room.tiles()) {
      const p = this.room.toScreen(gx, gy);
      this.add.image(p.x, p.y, key).setDepth(DEPTH.FLOOR + gx + gy);
    }
  }

  /** Lados de parede: back-right (vizinho gy-1 sem piso) e back-left (vizinho gx-1 sem piso). */
  wallEdges() {
    const edges = [];
    for (const { gx, gy } of this.room.tiles()) {
      if (!this.room.hasFloor(gx, gy - 1)) edges.push({ gx, gy, side: 'right' });
      if (!this.room.hasFloor(gx - 1, gy)) edges.push({ gx, gy, side: 'left' });
    }
    return edges;
  }

  drawWalls() {
    const wall = this.theme.wall ?? {};
    const h = wall.height ?? 120;
    const col = { left: P.mist, right: P.fog, top: P.white, base: P.dusk, ...(wall.colors ?? {}) };
    const g = this.add.graphics().setDepth(DEPTH.WALL);
    const door = this.room.door;

    for (const e of this.wallEdges()) {
      const art = wall[e.side];
      const c = this.room.toScreen(e.gx, e.gy);
      if (art?.texture && this.textures.exists(art.texture)) {
        const o = art.offset ?? { x: e.side === 'right' ? 16 : -16, y: -8 };
        const img = this.add.image(c.x + o.x, c.y + o.y, art.texture);
        img.setOrigin(art.origin?.x ?? 0.5, art.origin?.y ?? 1).setDepth(DEPTH.WALL + e.gx + e.gy);
        continue;
      }
      // Fallback desenhado: face da parede sobre a aresta de trás do tile.
      const top = { x: c.x, y: c.y - HALF_H };
      const side = e.side === 'right' ? { x: c.x + HALF_W, y: c.y } : { x: c.x - HALF_W, y: c.y };
      const face = [side, top, { x: top.x, y: top.y - h }, { x: side.x, y: side.y - h }];
      g.fillStyle(col[e.side]).fillPoints(face, true);
      // Rodapé
      g.fillStyle(col.base).fillPoints([side, top, { x: top.x, y: top.y - 6 }, { x: side.x, y: side.y - 6 }], true);
      // Borda de cima (espessura da parede)
      g.lineStyle(2, col.top).lineBetween(top.x, top.y - h, side.x, side.y - h);
      // Porta
      if (door && e.side === 'left' && door.gx === e.gx && door.gy === e.gy) {
        const inset = (t) => ({ x: side.x + (top.x - side.x) * t, y: side.y + (top.y - side.y) * t });
        const a = inset(0.2); const b = inset(0.8);
        g.fillStyle(P.ink).fillPoints([a, b, { x: b.x, y: b.y - 78 }, { x: a.x, y: a.y - 78 }], true);
        g.lineStyle(2, P.dusk).strokePoints([a, { x: a.x, y: a.y - 78 }, { x: b.x, y: b.y - 78 }, b], false);
      }
    }
    // Linha da quina entre as duas paredes
    const corner = this.room.toScreen(0, 0);
    g.lineStyle(1, P.dusk).lineBetween(corner.x, corner.y - HALF_H, corner.x, corner.y - HALF_H - h);
  }

  placeFurniture() {
    for (const item of this.roomDef.furniture ?? []) {
      const def = getFurniture(item.id);
      if (!def) { console.warn(`[Ximindi] móvel desconhecido: ${item.id}`); continue; }
      const w = def.footprint?.w ?? 1;
      const h = def.footprint?.h ?? 1;
      const fx = item.gx + w - 1;
      const fy = item.gy + h - 1;
      const p = this.room.toScreen(fx, fy);
      const o = def.offset ?? { x: 0, y: 0 };
      // x no centro da pegada; y na ponta de baixo do losango da frente
      const cx = this.room.toScreen(item.gx + (w - 1) / 2, item.gy + (h - 1) / 2).x;
      const sprite = this.add.sprite(cx + o.x, p.y + HALF_H + o.y, def.texture, def.frame ?? 0)
        .setOrigin(def.origin?.x ?? 0.5, def.origin?.y ?? 1)
        .setDepth(depthFor(fx, fy, 50));
      if (def.blocks !== false) this.room.blockFootprint(item.gx, item.gy, w, h);
      const ctx = { gx: item.gx, gy: item.gy, rot: item.rot ?? 0, room: this.room, sprite, def };
      def.create?.(this, ctx);
      // todo móvel abre o menu ao ser clicado (os planos no chão, como tapete, não)
      if (!ctx.clickable && !def.noClick) furnitureClickable(this, ctx);
      this.furniture.push(ctx);
    }
  }

  setupInput() {
    this.hover = this.add.image(0, 0, 'tile_hover').setDepth(DEPTH.HOVER).setVisible(false).setAlpha(0.8);
    this.input.on('pointermove', (ptr) => {
      const t = tileAt(ptr.worldX, ptr.worldY);
      const ok = this.room.hasFloor(t.gx, t.gy);
      this.hover.setVisible(ok);
      if (ok) {
        const p = this.room.toScreen(t.gx, t.gy);
        this.hover.setPosition(p.x, p.y);
      }
      this.events.emit(EVENTS.TILE_HOVER, ok ? t : null);
    });
    this.input.on('pointerdown', (ptr) => {
      // Ignora cliques que acertaram um objeto interativo (ex.: PC gamer).
      if (this.input.hitTestPointer(ptr).length > 0 || wasUiClick(this)) return;
      const t = tileAt(ptr.worldX, ptr.worldY);
      if (this.room.hasFloor(t.gx, t.gy)) this.events.emit(EVENTS.TILE_CLICK, t);
    });
  }

  centerCamera() {
    const a = this.room.toScreen(0, 0);
    const b = this.room.toScreen(this.room.widthX - 1, this.room.depthY - 1);
    const h = this.theme.wall?.height ?? 120;
    this.cameras.main.centerOn((a.x + b.x) / 2, (a.y + b.y) / 2 - h / 3);
  }
}
