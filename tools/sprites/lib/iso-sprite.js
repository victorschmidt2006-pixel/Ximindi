// Ajudantes para montar sprites de móveis isométricos e exportar com metadados.
import { PixelCanvas, iso, isoBox, pointInPoly } from './canvas.js';
import { C } from './palette.js';
import { savePNG } from './png.js';

const MARGIN = 3;
/** Unidades de mundo por tile (tile de 128x64 px na tela). */
export const U = 64;

/**
 * Cria uma tela para um móvel com pegada (fw x fh tiles) e altura máxima em px.
 * Coordenadas de mundo: x de 0 a fw*64, y de 0 a fh*64, z para cima.
 * O ponto (0,0,0) é o vértice de cima do losango da pegada.
 */
export function furnitureCanvas(fw, fh, heightPx) {
  const width = (fw + fh) * U + MARGIN * 2;
  const height = (fw + fh) * (U / 2) + heightPx + MARGIN * 2;
  const cv = new PixelCanvas(width, height);
  const ox = fh * U + MARGIN;
  const oy = heightPx + MARGIN;
  const P = (x, y, z = 0) => iso(ox, oy, x, y, z);
  const box = (x, y, z, sx, sy, sz, faces) => isoBox(cv, ox, oy, x, y, z, sx, sy, sz, faces);
  return {
    cv,
    ox,
    oy,
    P,
    box,
    fw,
    fh,
    /**
     * Sombra suave de contato no chão (desenhar DEPOIS do outline): núcleo ~30%
     * e borda pontilhada ~15%, só onde ainda está transparente.
     */
    shadow(x, y, sx, sy, pad = 3, target = cv) {
      const inner = [P(x, y), P(x + sx, y), P(x + sx, y + sy), P(x, y + sy)];
      const outer = [P(x - pad, y - pad), P(x + sx + pad, y - pad), P(x + sx + pad, y + sy + pad), P(x - pad, y + sy + pad)];
      const marks = [];
      for (let py = 0; py < cv.height; py++)
        for (let px = 0; px < cv.width; px++) {
          if (target.alphaAt(px, py) > 0) continue;
          if (pointInPoly(px + 0.5, py + 0.5, inner)) marks.push([px, py, 80]);
          else if (pointInPoly(px + 0.5, py + 0.5, outer) && (px + py) % 2 === 0) marks.push([px, py, 40]);
        }
      for (const [px, py, a] of marks) target.set(px, py, C.ink, a);
    },
    /** Sombra projetada (deslocada para baixo-direita, como luz vinda de cima-esquerda). */
    castShadow(x, y, sx, sy, len = 10, target = cv) {
      this.shadow(x + 2, y + 2, sx + len * 0.6, sy + len * 0.3, 4, target);
    },
    /**
     * Metadados de encaixe, no padrão da RoomScene da base: x no centro da pegada,
     * y na ponta de baixo do losango do tile da frente (gx+w-1, gy+h-1).
     */
    meta() {
      const ax = ox + (U / 2) * (fw - fh);
      const ay = oy + (U / 2) * (fw + fh);
      return {
        width,
        height,
        footprint: { w: fw, h: fh },
        anchor: { x: ax, y: ay },
        origin: { x: +(ax / width).toFixed(5), y: +(ay / height).toFixed(5) },
      };
    },
  };
}

/** Junta vários quadros (mesmo tamanho) lado a lado numa spritesheet horizontal. */
export function sheet(frames) {
  const w = frames[0].width;
  const h = frames[0].height;
  const out = new PixelCanvas(w * frames.length, h);
  frames.forEach((f, i) => out.blit(f, i * w, 0));
  return { canvas: out, frameWidth: w, frameHeight: h, frames: frames.length };
}

export function save(cv, path) {
  savePNG(cv, path);
}
