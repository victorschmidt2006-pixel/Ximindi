// Rampas de cor (luz -> sombra profunda) da Resurrect 64 e utilitários de acabamento:
// contorno seletivo (cada objeto contornado com o tom mais escuro da própria cor),
// arredondamento de quinas e materiais de 4 tons.

export const RAMPS = {
  purple: ['#eaaded', '#a884f3', '#905ea9', '#6b3e75', '#45293f'],
  pink: ['#ed8099', '#cf657f', '#a24b6f', '#753c54', '#45293f'],
  rose: ['#fca790', '#f68181', '#cf657f', '#a24b6f', '#753c54'],
  mauve: ['#9babb2', '#7f708a', '#625565', '#3e3546', '#2e222f'],
  plum: ['#966c6c', '#694f62', '#45293f', '#2e222f'],
  wood: ['#e6904e', '#cd683d', '#9e4539', '#7a3045', '#45293f'],
  woodLight: ['#fbb954', '#e6904e', '#cd683d', '#9e4539', '#7a3045'],
  brown: ['#ab947a', '#966c6c', '#694f62', '#45293f', '#2e222f'],
  green: ['#cddf6c', '#91db69', '#1ebc73', '#239063', '#165a4c'],
  sage: ['#b2ba90', '#92a984', '#547e64', '#374e4a', '#313638'],
  blue: ['#8fd3ff', '#4d9be6', '#4d65b4', '#484a77', '#323353'],
  teal: ['#8ff8e2', '#30e1b9', '#0eaf9b', '#0b8a8f', '#0b5e65'],
  red: ['#f68181', '#e83b3b', '#ae2334', '#6e2727', '#45293f'],
  orange: ['#fbb954', '#f79617', '#fb6b1d', '#ea4f36', '#b33831'],
  gold: ['#fbff86', '#f9c22b', '#f79617', '#fb6b1d', '#9e4539'],
  cream: ['#ffffff', '#fdcbb0', '#fca790', '#e6904e', '#cd683d'],
  white: ['#ffffff', '#c7dcd0', '#9babb2', '#7f708a', '#625565'],
  black: ['#625565', '#3e3546', '#2e222f', '#2e222f'],
  olive: ['#d5e04b', '#a2a947', '#676633', '#4c3e24', '#2e222f'],
};

// Mapa cor -> próxima cor mais escura (pela primeira rampa onde aparece).
const DARKER = new Map();
for (const ramp of Object.values(RAMPS)) {
  for (let i = 0; i < ramp.length - 1; i++) if (!DARKER.has(ramp[i])) DARKER.set(ramp[i], ramp[i + 1]);
}
DARKER.set('#2e222f', '#2e222f');

export function darker(hex, steps = 1) {
  let c = hex;
  for (let i = 0; i < steps; i++) c = DARKER.get(c) ?? '#2e222f';
  return c;
}

/** Material de 4 tons a partir de uma rampa: topo (luz), esquerda (base), direita (sombra), fundo. */
export function mat(rampName, start = 0) {
  const r = RAMPS[rampName];
  const g = (i) => r[Math.min(r.length - 1, start + i)];
  return { top: g(0), left: g(1), right: g(2), deep: g(3) };
}

/**
 * Contorno seletivo: cada pixel transparente vizinho de um opaco vira a versão
 * 2x mais escura da cor vizinha (em vez de preto puro para tudo).
 */
export function outlineSelective(cv, steps = 2) {
  const marks = [];
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++) {
      if (cv.alphaAt(x, y) > 0) continue;
      let src = null;
      for (const [dx, dy] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        if (cv.alphaAt(x + dx, y + dy) === 255) {
          src = cv.get(x + dx, y + dy);
          break;
        }
      }
      if (src) marks.push([x, y, darker(src, steps)]);
    }
  for (const [x, y, c] of marks) cv.set(x, y, c);
}

/** Arredonda quinas: remove pixels opacos com poucos vizinhos opacos (repete n vezes). */
export function roundOff(cv, times = 1, minNeighbors = 4) {
  for (let t = 0; t < times; t++) {
    const kill = [];
    for (let y = 0; y < cv.height; y++)
      for (let x = 0; x < cv.width; x++) {
        if (cv.alphaAt(x, y) === 0) continue;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && cv.alphaAt(x + dx, y + dy) > 0) n++;
        if (n < minNeighbors) kill.push([x, y]);
      }
    for (const [x, y] of kill) cv.clear(x, y);
  }
}

/** Escolhe um tom da rampa por intensidade 0..1 (0 = mais claro), com pontilhado na transição. */
export function rampAt(ramp, v, x, y) {
  const n = ramp.length;
  const f = Math.max(0, Math.min(n - 1, v * (n - 1)));
  const i = Math.floor(f);
  const frac = f - i;
  if (frac > 0.66 && i + 1 < n) return ramp[i + 1];
  if (frac > 0.4 && i + 1 < n && (x + y) % 2 === 0) return ramp[i + 1];
  return ramp[i];
}
