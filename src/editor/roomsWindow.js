// Janela "meus quartos": entrar, criar e apagar quartos salvos no navegador.
import { P } from '../art/palette.js';
import { rText, rButton, rWindow } from '../ui/retro.js';
import startRoom from '../rooms/startRoom.js';
import { listRooms, loadRoom, saveRoom, deleteRoom, newRoomDef, SIZES, SHAPES } from '../rooms/storage.js';

const MAX_ROWS = 5;

/**
 * scene = cena de interface onde a janela aparece; room = RoomScene.
 * msg = aviso opcional no topo (ex.: o quarto inicial não pode ser editado).
 */
export function openRoomsWindow(scene, room, msg) {
  scene.roomsWin?.destroy();
  const W = 520; const H = 600;
  const win = rWindow(scene, Math.round(scene.scale.width / 2 - W / 2), 56, W, H, {
    title: 'meus quartos', onClose: () => { if (scene.roomsWin === win) scene.roomsWin = null; },
  });
  win.setDepth(5000);
  scene.roomsWin = win;
  const state = { size: 'medio', shape: 'quadrado', confirm: null };
  const body = scene.add.container(0, 0);
  win.body.add(body);

  const draw = () => {
    body.removeAll(true);
    const add = (o) => { body.add(o); return o; };
    let y = 0;
    if (msg) { add(rText(scene, 0, y, msg, { color: P.coral, maxWidth: W - 24 })); y += 56; }
    const current = room.roomDef.id;
    const rows = [{ id: startRoom.id, name: `${startRoom.name} (fixo)`, fixed: true }, ...listRooms()].slice(0, MAX_ROWS + 1);
    for (const r of rows) {
      const here = r.id === current;
      add(rText(scene, 0, y + 8, `${here ? '► ' : ''}${r.name}`, { color: here ? P.gold : P.white }));
      if (!here) {
        add(rButton(scene, W - 24 - 170, y, 110, 34, 'entrar', () => {
          const def = r.fixed ? startRoom : loadRoom(r.id);
          if (def) { win.close(); room.switchRoom(def); }
        }));
      }
      if (!r.fixed) {
        const sure = state.confirm === r.id;
        add(rButton(scene, W - 24 - 54, y, 54, 34, sure ? 'sim?' : { icon: 'lixeira' }, () => {
          if (!sure) { state.confirm = r.id; draw(); return; }
          deleteRoom(r.id);
          state.confirm = null;
          if (here) { win.close(); room.switchRoom(startRoom); return; }
          draw();
        }, { variant: sure ? 'red' : 'dark', tip: sure ? 'clique de novo para apagar' : 'apagar quarto' }));
      }
      y += 42;
    }
    y += 10;
    add(rText(scene, 0, y, 'novo quarto', { color: P.gold, scale: 1 }));
    y += 30;
    SIZES.forEach((s, i) => add(rButton(scene, i * 122, y, 116, 34, s.name, () => { state.size = s.id; draw(); }, { variant: state.size === s.id ? 'red' : 'dark' })));
    y += 42;
    SHAPES.forEach((s, i) => add(rButton(scene, (i % 3) * 164, y + Math.floor(i / 3) * 40, 158, 34, s.name, () => { state.shape = s.id; draw(); }, { variant: state.shape === s.id ? 'red' : 'dark' })));
    y += 88;
    add(rButton(scene, 0, y, 260, 40, { icon: 'construir', text: 'criar e construir' }, () => {
      const n = listRooms().length + 1;
      const def = newRoomDef({ name: `Meu quarto ${n}`, size: state.size, shape: state.shape });
      saveRoom(def);
      scene.registry.set('abrirEditor', true);
      win.close();
      room.switchRoom(def);
    }, { variant: 'red' }));
  };
  draw();
  return win;
}
