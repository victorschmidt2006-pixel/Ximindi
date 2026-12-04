import Phaser from 'phaser';
import { SCENES, EVENTS, REG } from './keys.js';
import { P } from '../art/palette.js';
import { HALF_W, HALF_H, depthFor, tileAt, STEP_H } from '../iso/IsoMath.js';
import { Room, STAIR_DELTA, isConnectorStair } from '../iso/Room.js';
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
import { loadRoom, currentRoomId, setCurrentRoomId, GRID } from '../rooms/storage.js';
import { FLOOR_DEPTH } from '../rooms/RoomShell.js';
import { EditorScene, EDITOR_SCENE } from '../editor/EditorScene.js';
import { CatalogScene, CATALOG_SCENE } from '../catalog/CatalogScene.js';
import { MENU_SCENE as MENUS } from '../ui/MenuScene.js';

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
    // último quarto aberto (salvo no navegador) ou o quarto inicial do Ximindi
    const saved = currentRoomId();
    this.roomDef = data?.room ?? (saved && loadRoom(saved)) ?? startRoom;
    setCurrentRoomId(this.roomDef.id === startRoom.id ? null : this.roomDef.id);
  }

  /** O quarto pode ser editado no construtor? (o quarto inicial do Ximindi é fixo) */
  get editable() { return !!this.theme?.editable; }

  create() {
    this.room = new Room(this.roomDef);
    this.theme = getTheme(this.room.themeId);
    this.furniture = [];
    if (this.registry.get(REG.IS_NIGHT) === undefined) this.registry.set(REG.IS_NIGHT, false);

    this.cameras.main.setBackgroundColor(P.ink);
    this.cameras.main.fadeIn(400, 46, 34, 47);

    if (!this.theme.drawsFloor) this.drawFloor();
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
      if (!this.walker || this.editor) return;
      // clicou numa escada espiral/de mão: sobe para o andar de cima
      const r = this.andarRooms?.[t.k ?? 0];
      const st = r?.stairAt(t.gx, t.gy);
      if (st && isConnectorStair(st) && this.andarRooms[(t.k ?? 0) + 1]) {
        const [dx, dy] = STAIR_DELTA[st.dir];
        this.walker.walkTo({ k: (t.k ?? 0) + 1, gx: t.gx + dx, gy: t.gy + dy });
        return;
      }
      this.walker.walkTo(t);
    });
    // o andar visível acompanha o personagem controlado
    this.events.on('actor-andar', ({ actor, k }) => {
      if (actor === this.walker && !this.editor) this.andares?.setActive(k);
      else this.andares?.syncActors();
    });
    this.events.on('avatar-changed', () => { if (this.andares && !this.editor) this.andares.setActive(this.walker?.andar ?? 0); });

    if (!this.theme.customLighting) installSimpleNight(this);
    this.theme.onRoomReady?.(this, this.room);
    this.events.once('shutdown', () => { this.scene.stop(EDITOR_SCENE); this.scene.stop(CATALOG_SCENE); });
    // quarto recém-criado: abre o construtor direto
    if (this.registry.get('abrirEditor')) { this.registry.set('abrirEditor', false); this.time.delayedCall(450, () => this.openEditor()); }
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

  /** Tile com piso sob o ponteiro (considera a altura dos pisos). */
  floorTileAt(ptr) {
    // andar ativo primeiro; se não acertou, os de baixo (que aparecem por baixo)
    const rooms = this.andarRooms ?? [this.room];
    const top = this.andares?.active ?? 0;
    for (let k = top; k >= 0; k--) {
      const t = rooms[k]?.pickTile(ptr.worldX, ptr.worldY);
      if (t) return { ...t, k };
    }
    return null;
  }

  /** Qualquer célula da área editável (com ou sem piso), para o editor. */
  cellAt(ptr) {
    const t = this.room.pickTile(ptr.worldX, ptr.worldY) ?? tileAt(ptr.worldX, ptr.worldY + (this.room.baseZ ?? 0) * STEP_H);
    return t.gx >= 0 && t.gy >= 0 && t.gx < GRID && t.gy < GRID ? t : null;
  }

  setupInput() {
    this.hover = this.add.image(0, 0, 'tile_hover').setDepth(DEPTH.HOVER).setVisible(false).setAlpha(0.8);
    this.input.mouse?.disableContextMenu();
    let lastCell = null;
    this.input.on('pointermove', (ptr) => {
      // arrastar com o botão direito move a câmera
      if (ptr.rightButtonDown()) {
        const cam = this.cameras.main;
        cam.scrollX -= (ptr.x - ptr.prevPosition.x) / cam.zoom;
        cam.scrollY -= (ptr.y - ptr.prevPosition.y) / cam.zoom;
        return;
      }
      if (this.items?.placing) {
        const wall = this.items.placing.it.place === 'wall';
        const c = wall ? this.cellAt(ptr) : this.floorTileAt(ptr);
        this.items.hover(c, ptr);
        this.hover.setVisible(false);
        return;
      }
      const t = this.editor ? this.cellAt(ptr) : this.floorTileAt(ptr);
      this.showHover(t);
      this.events.emit(EVENTS.TILE_HOVER, t && this.room.hasFloor(t.gx, t.gy) ? t : null);
      if (this.editor && t && ptr.leftButtonDown() && this.editor.stroking) {
        if (!lastCell || lastCell.gx !== t.gx || lastCell.gy !== t.gy) { lastCell = t; this.editor.paint(t, 'drag'); }
      }
    });
    this.input.on('pointerdown', (ptr) => {
      if (this.items?.placing && !wasUiClick(this)) {
        if (ptr.rightButtonDown()) { this.items.cancelPlacing(); return; }
        const err = this.items.commit();
        if (err) this.flash(err);
        return;
      }
      if (ptr.rightButtonDown()) return;
      // Ignora cliques que acertaram um objeto interativo (ex.: PC gamer) ou a interface.
      if (wasUiClick(this)) return;
      if (this.editor) {
        const t = this.cellAt(ptr);
        if (t) { lastCell = t; this.editor.beginStroke(); this.editor.paint(t, 'down'); }
        return;
      }
      if (this.input.hitTestPointer(ptr).length > 0) return;
      const t = this.floorTileAt(ptr);
      if (t) this.events.emit(EVENTS.TILE_CLICK, t);
    });
    const up = () => { lastCell = null; this.editor?.endStroke(); };
    this.input.on('pointerup', up);
    this.input.on('gameout', up);
    // rodinha do mouse: aproxima/afasta (100% ou 50%)
    this.input.on('wheel', (_p, _o, _dx, dy) => {
      const cam = this.cameras.main;
      const z = dy > 0 ? 0.5 : 1;
      if (cam.zoom === z) return;
      this.zoomAuto = false;
      cam.setZoom(z);
    });
    // colocando móvel: G gira, Esc cancela
    this.input.keyboard.on('keydown-G', () => this.items?.rotateGhost());
    this.input.keyboard.on('keydown-ESC', () => this.items?.cancelPlacing());
    // setas movem a câmera (quartos grandes)
    const keys = this.input.keyboard.createCursorKeys();
    this.events.on('update', (_t, dt) => {
      const v = (dt / 1000) * 600;
      const cam = this.cameras.main;
      if (document.activeElement?.tagName === 'INPUT') return;
      if (keys.left.isDown) cam.scrollX -= v;
      if (keys.right.isDown) cam.scrollX += v;
      if (keys.up.isDown) cam.scrollY -= v;
      if (keys.down.isDown) cam.scrollY += v;
    });
  }

  showHover(t) {
    const ok = !!t && (this.editor ? true : this.room.hasFloor(t.gx, t.gy));
    this.hover.setVisible(ok);
    if (!ok) return;
    const p = this.room.toScreen(t.gx, t.gy);
    this.hover.setPosition(p.x, p.y);
    this.hover.setDepth(this.room.heightAt(t.gx, t.gy) > 0 || this.room.stairAt(t.gx, t.gy) ? depthFor(t.gx, t.gy, 6) : DEPTH.HOVER);
    this.hover.setTint(this.editor && !this.room.hasFloor(t.gx, t.gy) ? P.gold : 0xffffff);
  }

  // ------------------------------------------------------------ construtor
  /** Aplica um RoomDef editado: recarrega o mapa, redesenha a casca e reposiciona os personagens. */
  applyDef(def) {
    this.roomDef = def;
    if (this.andares) this.andares.build();
    else { this.room.load(def); this.shell?.rebuild(); this.items?.rebuild(); }
    this.drawGhostGrid(!!this.editor?.showGhost);
    const ctl = this.avatars;
    if (!ctl) return;
    const rooms = this.andarRooms ?? [this.room];
    const taken = [];
    for (const a of [ctl.owner, ctl.girlfriend]) {
      if ((a.andar ?? 0) >= rooms.length) a.setAndar(0);
      const r = rooms[a.andar ?? 0] ?? this.room;
      a.room = r;
      const t = a.currentTile;
      let dest = t;
      if (!r.isWalkable(t.gx, t.gy) || taken.some((o) => o.k === a.andar && o.gx === t.gx && o.gy === t.gy)) {
        dest = this.freeTileNear(def.door ?? def.spawn ?? { gx: 0, gy: 0 }, taken, r) ?? t;
      }
      taken.push({ ...dest, k: a.andar });
      a.relocate(dest);
    }
    this.andares?.syncActors();
  }

  freeTileNear(tile, taken = [], room = this.room) {
    let best = null; let bd = Infinity;
    for (const t of room.tiles()) {
      if (!room.isWalkable(t.gx, t.gy) || taken.some((o) => o.gx === t.gx && o.gy === t.gy)) continue;
      const d = Math.abs(t.gx - tile.gx) + Math.abs(t.gy - tile.gy);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  /** Losangos apagados em toda a área editável (aba Planta). */
  drawGhostGrid(on) {
    this.ghost?.destroy();
    this.ghost = null;
    if (!on) return;
    const g = this.add.container(0, 0).setDepth(FLOOR_DEPTH - 20);
    for (let gy = 0; gy < GRID; gy++) for (let gx = 0; gx < GRID; gx++) {
      if (this.room.hasFloor(gx, gy)) continue;
      const c = this.room.toScreen(gx, gy);
      g.add(this.add.image(c.x, c.y, 'bld_grade').setTint(P.fog).setAlpha(0.3));
    }
    this.ghost = g;
  }

  flash(msg) { this.scene.get(MENUS)?.flash?.(msg); }

  /** Abre o catálogo (mode 0) ou o inventário (mode 1). */
  openCatalog(mode = 0) {
    if (!this.items) return false;
    if (!this.scene.get(CATALOG_SCENE)) this.scene.add(CATALOG_SCENE, CatalogScene, false);
    if (this.scene.isActive(CATALOG_SCENE)) this.scene.stop(CATALOG_SCENE);
    this.scene.launch(CATALOG_SCENE, { room: this, mode });
    return true;
  }

  /** Começa a colocar um item (vindo do catálogo ou do inventário). */
  beginPlacing(id, from) {
    if (!this.items) return false;
    if (this.editor) this.editor.win.close();
    this.items.startPlacing({ id, from });
    return true;
  }

  /** Abre/fecha o construtor (só em quartos editáveis). */
  toggleEditor() {
    if (this.editor) { this.editor.win.close(); return true; }
    return this.openEditor();
  }

  openEditor() {
    if (!this.editable) return false;
    this.items?.cancelPlacing();
    if (!this.scene.get(EDITOR_SCENE)) this.scene.add(EDITOR_SCENE, EditorScene, false);
    this.scene.launch(EDITOR_SCENE, { room: this });
    return true;
  }

  /** Troca de quarto (recria a cena com outro RoomDef). */
  switchRoom(def) {
    setCurrentRoomId(def.id === startRoom.id ? null : def.id);
    const game = this.game;
    this.cameras.main.fadeOut(250, 46, 34, 47);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // fora do passo do jogo: para, apaga e cria a cena de novo (sem sobrar ouvintes do quarto antigo)
      setTimeout(() => {
        game.scene.stop(SCENES.ROOM);
        game.scene.remove(SCENES.ROOM);
        game.scene.add(SCENES.ROOM, RoomScene, true, { room: def });
        game.scene.sendToBack(SCENES.ROOM);
        game.scene.getScene(SCENES.UI)?.scene.restart();
      }, 0);
    });
  }

  centerCamera() {
    if (this.shell) {
      const b = this.shell.bounds();
      const cam = this.cameras.main;
      // quarto grande: afasta a câmera (metade do tamanho, pixels continuam inteiros)
      if (this.zoomAuto !== false) cam.setZoom(b.x1 - b.x0 > 1150 || b.y1 - b.y0 > 600 ? 0.5 : 1);
      const shift = this.editor ? 222 / cam.zoom : 0; // o construtor ocupa a esquerda da tela
      cam.centerOn(Math.round((b.x0 + b.x1) / 2 - shift), Math.round((b.y0 + b.y1) / 2) + 20);
      return;
    }
    const a = this.room.toScreen(0, 0);
    const b = this.room.toScreen(this.room.widthX - 1, this.room.depthY - 1);
    const h = this.theme.wall?.height ?? 120;
    this.cameras.main.centerOn((a.x + b.x) / 2, (a.y + b.y) / 2 - h / 3);
  }
}
