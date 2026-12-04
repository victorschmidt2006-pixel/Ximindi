// Editor de quartos (etapa 3): janela retrô por cima do quarto, com abas
// Planta / Piso / Parede / Altura / Quarto, desfazer e refazer (Ctrl+Z / Ctrl+Y).
// Mexe no RoomDef do quarto aberto, redesenha na hora e salva no navegador.
import Phaser from 'phaser';
import { P } from '../art/palette.js';
import { rText, rButton, rWindow, rTabs, sfx, markUiClick, showTip, hideTip } from '../ui/retro.js';
import { FLOORS, WALLPAPERS, BASE_COLORS, FLOOR_BY_ID } from '../rooms/buildCatalog.js';
import { shellOptions, WALL_HEIGHT_RANGE, BASE_SIZE_RANGE } from '../rooms/RoomShell.js';
import { SIZES, SHAPES, saveRoom } from '../rooms/storage.js';
import * as ops from './ops.js';
import { andarView, andarCount, addAndar, removeAndar, placeConnector, MAX_ANDARES } from '../rooms/andares.js';
import { STAIR_STYLES } from '../rooms/buildCatalog.js';
import { addToInventory } from '../catalog/inventory.js';

export const EDITOR_SCENE = 'Editor';
const TABS = ['planta', 'piso', 'parede', 'altura', 'quarto'];
const WIN = { x: 12, y: 56, w: 420, h: 590 };

export class EditorScene extends Phaser.Scene {
  constructor() { super(EDITOR_SCENE); }

  init(data) { this.room = data.room; }

  create() {
    this.tab = 0;
    this.tool = { planta: 'piso', altura: 'subir' };
    this.brush = shellOptions(this.room.roomDef).floor;
    this.level = 1;
    this.size = 'medio';
    this.shape = 'quadrado';
    this.undoStack = [];
    this.redoStack = [];
    this.stroking = false;

    this.win = rWindow(this, WIN.x, WIN.y, WIN.w, WIN.h, { title: 'construtor de quartos', onClose: () => this.finish() });
    const body = this.win.body;
    this.tabs = rTabs(this, 0, 0, TABS, (i) => this.setTab(i));
    body.add(this.tabs.container);
    this.content = this.add.container(0, 42);
    body.add(this.content);
    this.footer = this.add.container(0, this.win.inner.h - 40);
    body.add(this.footer);
    this.buildFooter();
    this.setTab(0);

    this.room.editor = this;
    this.andar = this.room.andares?.active ?? 0;
    this.stairStyle = 'madeira';
    this.room.drawGhostGrid(this.showGhost);
    this.room.centerCamera();
    this.room.events.emit('editor-open', true);

    const kb = this.input.keyboard;
    kb.on('keydown-Z', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); } });
    kb.on('keydown-Y', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); this.redo(); } });
    this.events.once('shutdown', () => this.detach());
  }

  get def() { return this.room.roomDef; }
  /** RoomDef do andar que está sendo editado (o térreo é o próprio def). */
  get editDef() { return andarView(this.room.roomDef, Math.min(this.andar, andarCount(this.room.roomDef) - 1)); }

  setAndar(k) {
    this.andar = Math.max(0, Math.min(k, andarCount(this.def) - 1));
    this.room.andares?.setActive(this.andar);
    this.room.drawGhostGrid(this.showGhost);
    this.room.centerCamera();
    this.refresh();
  }
  get showGhost() { return this.tab === 0; }

  /** Fecha pelo X da janela. */
  finish() { this.scene.stop(); }

  detach() {
    hideTip(this);
    this.input.keyboard.removeAllListeners();
    if (this.room.editor === this) this.room.editor = null;
    if (this.room.sys.isActive()) {
      this.room.drawGhostGrid(false);
      this.room.andares?.setActive(this.room.walker?.andar ?? 0);
      this.room.centerCamera();
      this.room.showHover(null);
      this.room.events.emit('editor-open', false);
    }
    this.save();
  }

  save() { if (this.def?.theme === 'construtor') saveRoom(this.def); }

  // ------------------------------------------------------------ mudanças + desfazer
  /** Uma mudança vinda de um botão: guarda o estado anterior para desfazer. */
  commit(fn) {
    const before = JSON.stringify(this.def);
    const res = fn(this.editDef);
    if (typeof res === 'string') { this.toast(res); return; }
    if (JSON.stringify(this.def) === before) return;
    this.undoStack.push(before);
    this.redoStack = [];
    this.room.applyDef(this.def);
    this.save();
    this.refresh();
  }

  beginStroke() { this.stroking = true; this.strokeBefore = JSON.stringify(this.def); this.strokeSeen = new Set(); }

  endStroke() {
    if (!this.stroking) return;
    this.stroking = false;
    if (JSON.stringify(this.def) !== this.strokeBefore) {
      this.undoStack.push(this.strokeBefore);
      if (this.undoStack.length > 100) this.undoStack.shift();
      this.redoStack = [];
      this.save();
      this.refreshFooter();
    }
  }

  undo() { this.travel(this.undoStack, this.redoStack); }
  redo() { this.travel(this.redoStack, this.undoStack); }
  travel(from, to) {
    if (!from.length) { sfx.play(this, 'erro', 0.25); return; }
    to.push(JSON.stringify(this.def));
    const def = JSON.parse(from.pop());
    this.room.applyDef(def);
    this.save();
    sfx.play(this, 'clique', 0.3);
    this.refresh();
  }

  /** Clique/arrasto no quarto (chamado pela RoomScene). */
  paint(t, mode) {
    const d = this.editDef; const { gx, gy } = t;
    const key = `${gx},${gy}`;
    let res = false;
    const tab = TABS[this.tab];
    if (tab === 'planta') {
      const tool = this.tool.planta;
      if (tool === 'piso') res = ops.setFloor(d, gx, gy, true);
      else if (tool === 'apagar') res = ops.setFloor(d, gx, gy, false);
      else if (tool === 'porta' && mode === 'down') res = ops.setDoor(d, gx, gy);
    } else if (tab === 'piso') {
      res = ops.paintFloor(d, gx, gy, this.brush);
    } else if (tab === 'altura') {
      const tool = this.tool.altura;
      if (this.strokeSeen?.has(key) && (tool === 'subir' || tool === 'descer')) return;
      this.strokeSeen?.add(key);
      if (tool === 'subir') res = ops.setHeight(d, gx, gy, ops.heightOf(d, gx, gy) + 1);
      else if (tool === 'descer') res = ops.setHeight(d, gx, gy, ops.heightOf(d, gx, gy) - 1);
      else if (tool === 'nivel') res = ops.setHeight(d, gx, gy, this.level);
      else if ((tool === 'escada' || tool === 'rampa') && mode === 'down') {
        res = ops.placeStair(d, gx, gy, tool);
        if (res === true && tool === 'escada') d.stairs[key].style = this.stairStyle;
      } else if ((tool === 'espiral' || tool === 'mao') && mode === 'down') res = placeConnector(this.def, this.andar, gx, gy, tool);
      else if (tool === 'tirar') res = ops.removeStair(d, gx, gy);
    } else return;
    if (typeof res === 'string') { if (mode === 'down') this.toast(res); return; }
    if (res) {
      this.room.applyDef(this.def);
      sfx.play(this, 'clique', 0.15);
      if (tab === 'planta' || tab === 'quarto') this.refreshInfo?.();
    }
  }

  toast(text) {
    this.flashText?.destroy();
    const t = rText(this, this.scale.width / 2, 96, text, { outline: true, color: P.coral }).setOrigin(0.5);
    this.flashText = t;
    sfx.play(this, 'erro', 0.3);
    this.tweens.add({ targets: t, alpha: 0, y: 76, delay: 1500, duration: 400, onComplete: () => t.destroy() });
  }

  // ------------------------------------------------------------ painel
  setTab(i) {
    this.tab = i;
    this.tabs.set(i);
    this.room.drawGhostGrid?.(this.showGhost);
    this.refresh();
  }

  refresh() {
    hideTip(this);
    this.content.removeAll(true);
    this.refreshInfo = null;
    const c = this.content;
    const add = (o) => { c.add(o); return o; };
    const text = (x, y, s, opt) => add(rText(this, x, y, s, opt));
    const btn = (x, y, w, h, label, fn, opt) => add(rButton(this, x, y, w, h, label, fn, opt));
    const radio = (x, y, w, label, active, fn, tip) => btn(x, y, w, 38, label, fn, { variant: active ? 'red' : 'dark', tip });
    const stepper = (y, label, value, onMinus, onPlus) => {
      text(0, y + 7, label, { color: P.mist });
      btn(232, y, 38, 34, { icon: 'menos' }, onMinus);
      text(296, y + 7, String(value), { color: P.gold }).setOrigin(0.5, 0);
      btn(322, y, 38, 34, { icon: 'mais' }, onPlus);
    };
    const tab = TABS[this.tab];
    const def = this.def;
    const o = shellOptions(def);

    if (tab === 'planta') {
      text(0, 0, 'ferramenta', { color: P.gold });
      const tools = [['piso', 'pincel', 'pôr piso'], ['apagar', 'borracha', 'tirar'], ['porta', 'porta', 'porta']];
      tools.forEach(([id, icon, label], i) => radio(i * 132, 26, 126, { icon, text: label }, this.tool.planta === id, () => { this.tool.planta = id; this.refresh(); }));
      text(0, 80, 'tamanho', { color: P.gold });
      SIZES.forEach((s, i) => radio(i * 99, 106, 94, s.name, this.size === s.id, () => { this.size = s.id; this.refresh(); }));
      text(0, 156, 'forma', { color: P.gold });
      SHAPES.forEach((s, i) => radio((i % 3) * 132, 182 + Math.floor(i / 3) * 44, 126, s.name, this.shape === s.id, () => { this.shape = s.id; this.refresh(); }));
      btn(0, 278, 264, 38, { icon: 'construir', text: 'refazer a planta' }, () => this.commit((d) => ops.applyShape(d, this.size, this.shape)), { variant: 'red', tip: 'troca a planta pelo tamanho e forma escolhidos' });
      const info = text(0, 330, '', { color: P.fog });
      this.refreshInfo = () => info.setText(`${ops.countFloors(this.editDef)} pisos neste andar`);
      this.refreshInfo();
      // andares
      const n = andarCount(def);
      text(0, 364, `andar ${this.andar === 0 ? 'térreo' : `${this.andar}º`} (${n} no total)`, { color: P.gold });
      btn(0, 392, 44, 36, { icon: 'descer' }, () => this.setAndar(this.andar - 1), { tip: 'andar de baixo', disabled: this.andar === 0 });
      btn(50, 392, 44, 36, { icon: 'subir' }, () => this.setAndar(this.andar + 1), { tip: 'andar de cima', disabled: this.andar >= n - 1 });
      btn(100, 392, 150, 36, { icon: 'mais', text: 'novo andar' }, () => { this.commit((v) => addAndar(this.def)); this.setAndar(andarCount(this.def) - 1); }, { disabled: n >= MAX_ANDARES, tip: 'cria um andar em cima de todos' });
      btn(256, 392, 140, 36, { icon: 'lixeira', text: 'apagar' }, () => {
        if (!this.confirmDel) { this.confirmDel = true; this.toast('clique de novo para apagar este andar'); this.time.delayedCall(2500, () => { this.confirmDel = false; }); return; }
        this.confirmDel = false;
        const k = this.andar;
        this.commit(() => { const ids = removeAndar(this.def, k); (ids || []).forEach((id) => addToInventory(id)); return ids ? true : false; });
        this.setAndar(k - 1);
      }, { disabled: this.andar === 0, tip: 'apaga o andar (móveis vão para o inventário)' });
    }

    if (tab === 'piso') {
      text(0, 0, 'clique ou arraste nos pisos para pintar', { color: P.mist });
      FLOORS.forEach((f, i) => {
        const x = (i % 4) * 99; const y = 28 + Math.floor(i / 4) * 60;
        const on = this.brush === f.id;
        const bg = add(this.add.nineslice(x, y, on ? 'retro_slot-ativo' : 'retro_slot', undefined, 94, 56, 6, 6, 6, 6).setOrigin(0));
        add(this.add.image(x + 47, y + 28, `bld_piso_${f.id}`, 0).setScale(0.625));
        bg.setInteractive({ useHandCursor: true })
          .on('pointerover', () => showTip(this, WIN.x + 12 + x + 47, WIN.y + 82 + y, f.name))
          .on('pointerout', () => hideTip(this))
          .on('pointerdown', () => { markUiClick(this); sfx.play(this, 'clique', 0.3); this.brush = f.id; this.refresh(); });
      });
      text(0, 334, `pincel: ${FLOOR_BY_ID[this.brush]?.name ?? ''}`, { color: P.gold });
      btn(0, 364, 300, 38, { icon: 'pincel', text: 'pintar o quarto todo' }, () => this.commit((d) => ops.paintAll(d, this.brush)), { variant: 'red' });
      text(0, 414, 'água, lava e gelo por enquanto são só visuais (efeitos na etapa 6).', { color: P.fog, maxWidth: 390 });
    }

    if (tab === 'parede') {
      WALLPAPERS.forEach((w, i) => {
        const x = (i % 6) * 66; const y = Math.floor(i / 6) * 58;
        const on = o.wall.paper === w.id;
        const bg = add(this.add.nineslice(x, y, on ? 'retro_slot-ativo' : 'retro_slot', undefined, 62, 54, 6, 6, 6, 6).setOrigin(0));
        add(this.add.image(x + 31, y + 27, `bld_parede_${w.id}`, 12).setScale(0.75));
        bg.setInteractive({ useHandCursor: true })
          .on('pointerover', () => showTip(this, WIN.x + 12 + x + 31, WIN.y + 82 + y, w.name))
          .on('pointerout', () => hideTip(this))
          .on('pointerdown', () => { markUiClick(this); this.commit((d) => { d.wall = { ...o.wall, paper: w.id }; }); });
      });
      const setWall = (patch) => this.commit((d) => { d.wall = { ...shellOptions(d).wall, ...patch }; });
      const setBase = (patch) => this.commit((d) => { d.base = { ...shellOptions(d).base, ...patch }; });
      const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
      stepper(240, 'altura da parede', o.wall.height, () => setWall({ height: clamp(o.wall.height - 1, WALL_HEIGHT_RANGE) }), () => setWall({ height: clamp(o.wall.height + 1, WALL_HEIGHT_RANGE) }));
      text(0, 289, 'espessura', { color: P.mist });
      radio(150, 282, 100, 'fina', !o.wall.thick, () => setWall({ thick: false }));
      radio(258, 282, 100, 'grossa', o.wall.thick, () => setWall({ thick: true }));
      stepper(326, 'base do chão', o.base.size, () => setBase({ size: clamp(o.base.size - 1, BASE_SIZE_RANGE) }), () => setBase({ size: clamp(o.base.size + 1, BASE_SIZE_RANGE) }));
      const bi = Math.max(0, BASE_COLORS.findIndex((b) => b.id === o.base.color));
      text(0, 371, 'cor da base', { color: P.mist });
      btn(150, 364, 208, 38, BASE_COLORS[bi].name, () => setBase({ color: BASE_COLORS[(bi + 1) % BASE_COLORS.length].id }), { tip: 'trocar a cor da base' });
      btn(0, 408, 260, 38, { icon: 'olho', text: o.wall.hidden ? 'mostrar paredes' : 'esconder paredes' }, () => setWall({ hidden: !o.wall.hidden }));
    }

    if (tab === 'altura') {
      text(0, 0, 'ferramenta', { color: P.gold });
      const tools = [['subir', 'subir', 'subir'], ['descer', 'descer', 'descer'], ['nivel', 'grade', 'nível'],
        ['escada', 'escada', 'escada'], ['rampa', 'rampa', 'rampa'], ['tirar', 'borracha', 'tirar'],
        ['espiral', 'girar', 'espiral'], ['mao', 'escada', 'de mão']];
      tools.forEach(([id, icon, label], i) => radio((i % 3) * 132, 26 + Math.floor(i / 3) * 44, 126, { icon, text: label }, this.tool.altura === id,
        () => { this.tool.altura = id; this.refresh(); }, { tirar: 'tirar escada ou rampa', espiral: 'escada espiral até o andar de cima', mao: 'escada de mão até o andar de cima' }[id]));
      STAIR_STYLES.forEach((st, i) => radio(i * 99, 158, 94, st.name, this.stairStyle === st.id, () => { this.stairStyle = st.id; this.tool.altura = 'escada'; this.refresh(); }, 'estilo da escada'));
      stepper(210, 'nível escolhido', this.level, () => { this.level = Math.max(0, this.level - 1); this.refresh(); }, () => { this.level = Math.min(9, this.level + 1); this.refresh(); });
      text(0, 256, [
        'alturas de 0 a 9: palcos, mezaninos e piscinas.',
        'escada/rampa: clique no piso de BAIXO, encostado num piso 1 nível acima. clique de novo para girar.',
        'espiral/de mão: liga este andar ao de cima. o tile de cima, ao lado, precisa ter piso.',
      ].join('\n'), { color: P.mist, maxWidth: 390 });
    }

    if (tab === 'quarto') {
      text(0, 0, 'nome do quarto', { color: P.gold });
      text(0, 28, def.name ?? '', { scale: 1, color: P.white });
      btn(0, 60, 180, 38, { icon: 'pincel', text: 'renomear' }, () => this.rename());
      btn(0, 116, 260, 38, { icon: 'grade', text: o.grid ? 'esconder grade' : 'mostrar grade' }, () => this.commit((d) => { d.grid = !shellOptions(d).grid; }));
      btn(0, 162, 260, 38, { icon: 'olho', text: 'centralizar câmera' }, () => this.room.centerCamera());
      btn(0, 208, 260, 38, { icon: 'quartos', text: 'meus quartos' }, () => this.room.events.emit('open-rooms'));
      text(0, 266, 'tudo é salvo sozinho no seu navegador.\n\nctrl+z desfaz, ctrl+y refaz.\nbotão direito do mouse ou as setas movem a câmera. a rodinha aproxima e afasta.', { color: P.mist, maxWidth: 390 });
    }
    this.refreshFooter();
  }

  buildFooter() { this.refreshFooter(); }

  refreshFooter() {
    const f = this.footer;
    f.removeAll(true);
    f.add(rButton(this, 0, 0, 120, 38, { icon: 'desfazer', text: 'voltar' }, () => this.undo(), { tip: 'desfazer [ctrl+z]', disabled: !this.undoStack.length }));
    f.add(rButton(this, 126, 0, 120, 38, { icon: 'refazer', text: 'refazer' }, () => this.redo(), { tip: 'refazer [ctrl+y]', disabled: !this.redoStack.length }));
    f.add(rButton(this, 252, 0, 144, 38, { icon: 'salvar', text: 'pronto' }, () => this.win.close(), { variant: 'red', tip: 'fechar o construtor (já está salvo)' }));
  }

  /** Campo de texto (DOM) para o nome do quarto. */
  rename() {
    this.nameInput?.destroy();
    const el = document.createElement('input');
    el.type = 'text';
    el.maxLength = 28;
    el.value = this.def.name ?? '';
    Object.assign(el.style, {
      width: '300px', height: '30px', font: '22px monospace', color: '#ffffff', background: '#2e222f',
      border: '3px solid #e83b3b', outline: 'none', padding: '0 6px',
    });
    const dom = this.add.dom(WIN.x + 12 + 160, WIN.y + 82 + 79, el).setOrigin(0.5);
    this.nameInput = dom;
    setTimeout(() => { el.focus(); el.select(); }, 30);
    const done = (ok) => {
      if (!this.nameInput) return;
      const v = el.value.trim().slice(0, 28);
      this.nameInput = null;
      dom.destroy();
      if (ok && v) {
        this.commit((d) => { d.name = v; });
        this.room.events.emit('room-renamed', v);
      }
    };
    el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); });
    el.addEventListener('blur', () => done(true));
  }
}
