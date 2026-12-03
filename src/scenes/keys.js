// Chaves das cenas e eventos globais (evita strings soltas espalhadas).
export const SCENES = {
  BOOT: 'Boot',
  LOADING: 'Loading',
  ROOM: 'Room',
  UI: 'UI',
};

export const EVENTS = {
  /** game.events: (isNight:boolean) — alternou dia/noite. */
  DAYNIGHT: 'daynight',
  /** RoomScene.events: ({gx, gy}) — clicou num tile com piso. */
  TILE_CLICK: 'tile-click',
  /** RoomScene.events: ({gx, gy} | null) — mouse passou sobre um tile. */
  TILE_HOVER: 'tile-hover',
};

export const REG = {
  IS_NIGHT: 'isNight',
};
