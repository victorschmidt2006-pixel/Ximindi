// Janela do CATÁLOGO e do INVENTÁRIO (etapa 4), visual retrô.
// Catálogo: categorias, busca, grade de itens, "colocar no quarto" (grátis por enquanto).
// Inventário: o que foi guardado; clicar coloca de novo.
import Phaser from 'phaser';
import { P } from '../art/palette.js';
import { rText, rButton, rWindow, rTabs, sfx, markUiClick, showTip, hideTip } from '../ui/retro.js';
import { CATEGORIES, ITEMS, ITEM_BY_ID, itemFrame, itemKey } from './index.js';
import { inventoryList } from './inventory.js';

export const CATALOG_SCENE = 'Catalogo';
const W = 640; const H = 600;
const COLS = 7; const ROWS = 3; const SLOT = 82;

export class CatalogScene extends Phaser.Scene {
  constructor() { super(CATALOG_SCENE); }

  init(data) { this.room = data.room; this.mode = data.mode ?? 0; }

  create() {
    this.cat = this.cat ?? CATEGORIES[0]?.id;
    this.page = 0; this.catPage = 0;
    this.query = '';
    this.selected = null;
    const x = this.scale.width - W - 12;
    this.win = rWindow(this, x, 56, W, H, { title: 'catálogo Ximindi', onClose: () => this.scene.stop() });
    this.origin = { x: x + 12, y: 56 + 40 };
    this.tabs = rTabs(this, 0, 0, ['catálogo', 'inventário'], (i) => { this.mode = i; this.page = 0; this.selected = null; this.draw(); });
    this.tabs.set(this.mode);
    this.win.body.add(this.tabs.container);
    this.body = this.add.container(0, 40);
    this.win.body.add(this.body);
    this.makeSearch();
    this.input.keyboard.on('keydown-ESC', () => this.win.close());
    this.events.once('shutdown', () => { hideTip(this); this.search?.destroy(); this.search = null; });
    this.draw();
  }

  makeSearch() {
    const el = document.createElement('input');
    el.type = 'text'; el.placeholder = 'buscar…'; el.maxLength = 24;
    Object.assign(el.style, {
      width: '200px', height: '26px', font: '20px monospace', color: '#ffffff', background: '#2e222f',
      border: '3px solid #625565', outline: 'none', padding: '0 6px',
    });
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', () => { this.query = el.value.trim().toLowerCase(); this.page = 0; this.draw(); });
    this.search = this.add.dom(this.origin.x + W - 24 - 112, this.origin.y + 16, el).setOrigin(0.5);
    this.searchEl = el;
  }

  /** Itens visíveis na aba atual. */
  list() {
    if (this.mode === 1) return inventoryList().map(({ id, n }) => ({ it: ITEM_BY_ID[id], n })).filter((x) => x.it);
    const q = this.query;
    const base = q
      ? ITEMS.filter((it) => it.name.toLowerCase().includes(q) || it.tags?.some((t) => t.includes(q)) || it.id.includes(q))
      : ITEMS.filter((it) => it.category === this.cat);
    return base.map((it) => ({ it }));
  }

  draw() {
    hideTip(this);
    const b = this.body;
    b.removeAll(true);
    const add = (o) => { b.add(o); return o; };
    if (this.search) this.search.setVisible(this.mode === 0);
    let y = 0;
    if (this.mode === 0 && !this.query) {
      // categorias: 5 por linha, 3 linhas por página
      const per = 15;
      const pages = Math.ceil(CATEGORIES.length / per);
      const cats = CATEGORIES.slice(this.catPage * per, this.catPage * per + per);
      cats.forEach((c, i) => add(rButton(this, (i % 5) * 120, y + Math.floor(i / 5) * 34, 116, 30, c.name,
        () => { this.cat = c.id; this.page = 0; this.selected = null; this.draw(); }, { variant: c.id === this.cat ? 'red' : 'dark' })));
      y += Math.ceil(cats.length / 5) * 34;
      if (pages > 1) {
        add(rText(this, 0, y + 4, `categorias ${this.catPage + 1}/${pages}`, { color: P.fog }));
        add(rButton(this, 380, y, 100, 28, 'anteriores', () => { this.catPage = (this.catPage + pages - 1) % pages; this.draw(); }));
        add(rButton(this, 486, y, 100, 28, 'mais', () => { this.catPage = (this.catPage + 1) % pages; this.draw(); }));
        y += 34;
      }
    } else if (this.mode === 0) {
      add(rText(this, 0, y + 4, `busca: "${this.query}"`, { color: P.gold }));
      y += 34;
    } else {
      add(rText(this, 0, y + 4, 'seus itens guardados: clique para pôr no quarto', { color: P.mist }));
      y += 34;
    }
    y += 6;
    const list = this.list();
    const per = COLS * ROWS;
    const pages = Math.max(1, Math.ceil(list.length / per));
    this.page = Math.min(this.page, pages - 1);
    const shown = list.slice(this.page * per, this.page * per + per);
    if (!list.length) add(rText(this, 0, y + 20, this.mode ? 'o inventário está vazio.' : 'nada encontrado.', { color: P.fog }));
    shown.forEach(({ it, n }, i) => {
      const sx = (i % COLS) * (SLOT + 4); const sy = y + Math.floor(i / COLS) * (SLOT + 4);
      const on = this.selected === it.id;
      const bg = add(this.add.nineslice(sx, sy, on ? 'retro_slot-ativo' : 'retro_slot', undefined, SLOT, SLOT, 6, 6, 6, 6).setOrigin(0));
      const { fw, fh } = itemFrame(it);
      const sc = Math.min(1, (SLOT - 12) / fw, (SLOT - 12) / fh);
      add(this.add.image(sx + SLOT / 2, sy + SLOT / 2, itemKey(it.id), 0).setScale(sc));
      if (n) add(rText(this, sx + SLOT - 8, sy + SLOT - 6, `x${n}`, { color: P.gold, outline: true }).setOrigin(1, 1));
      bg.setInteractive({ useHandCursor: true })
        .on('pointerover', () => showTip(this, this.origin.x + sx + SLOT / 2, this.origin.y + 40 + sy, it.name))
        .on('pointerout', () => hideTip(this))
        .on('pointerdown', () => {
          markUiClick(this);
          sfx.play(this, 'clique', 0.3);
          if (this.selected === it.id) { this.place(it); return; }
          this.selected = it.id; this.draw();
        });
    });
    y += ROWS * (SLOT + 4) + 4;
    if (pages > 1) {
      add(rText(this, 0, y + 6, `página ${this.page + 1}/${pages}  (${list.length} itens)`, { color: P.fog }));
      add(rButton(this, 380, y, 100, 30, '◄ volta', () => { this.page = (this.page + pages - 1) % pages; this.draw(); }));
      add(rButton(this, 486, y, 100, 30, 'próx ►', () => { this.page = (this.page + 1) % pages; this.draw(); }));
    } else add(rText(this, 0, y + 6, `${list.length} itens`, { color: P.fog }));
    y += 40;

    // detalhe do selecionado
    const it = this.selected && ITEM_BY_ID[this.selected];
    if (it) {
      add(rText(this, 0, y, it.name, { color: P.gold }));
      const kind = it.place === 'wall' ? 'parede' : it.place === 'flat' ? 'no chão (dá para pisar)' : `${it.w}x${it.h} tiles`;
      const extra = [it.seat != null && 'sentar', it.bed != null && 'deitar', it.top != null && 'empilhar em cima', (it.states ?? 1) > 1 && 'liga/desliga'].filter(Boolean).join(', ');
      add(rText(this, 0, y + 26, `${kind}${extra ? ` · ${extra}` : ''}`, { color: P.mist, maxWidth: 380 }));
      add(rButton(this, 400, y + 2, 186, 40, { icon: 'sacola', text: 'colocar' }, () => this.place(it), { variant: 'red', tip: 'clique no quarto para pôr (G gira)' }));
    } else {
      add(rText(this, 0, y, 'clique num item para ver; clique de novo para colocar.', { color: P.fog }));
    }
  }

  place(it) {
    const ok = this.room.beginPlacing?.(it.id, this.mode === 1 ? 'inventory' : 'catalog');
    if (ok !== false) this.win.close();
  }
}
