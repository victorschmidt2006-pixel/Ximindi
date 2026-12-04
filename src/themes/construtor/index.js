// Tema "construtor": quartos montados pelo jogador no editor (etapa 3).
// Não tem cenário fixo: a casca (pisos, paredes, porta, escadas) é montada pela
// RoomShell a partir do RoomDef, e é redesenhada a cada mudança do editor.
import { builderAssets } from '../../rooms/buildCatalog.js';
import { RoomShell } from '../../rooms/RoomShell.js';
import { catalogAssets } from '../../catalog/index.js';
import { ItemLayer } from '../../catalog/ItemLayer.js';

export default {
  id: 'construtor',
  name: 'Construtor',
  editable: true,
  drawsFloor: true,
  assets: [...builderAssets(), ...catalogAssets()],
  furniture: [],
  createRoomDecor(scene, room) {
    scene.shell = new RoomShell(scene, room);
    scene.shell.rebuild();
    // móveis do catálogo (etapa 4)
    scene.items = new ItemLayer(scene);
    scene.items.rebuild();
  },
};
