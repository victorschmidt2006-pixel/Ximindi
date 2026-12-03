# Guia de estilo do Ximindi

Este é o guia visual do jogo. Toda arte nova (sprites, móveis, temas, UI) deve seguir estas regras para o jogo parecer uma coisa só.

## 1. Clima visual

- **Aconchegante e vivo.** Os quartos são pequenos mundos com coisas se mexendo: LEDs piscando, fumaça de café, plantas balançando, telas ligadas. Nada fica 100% parado por muito tempo.
- **Pixel art caprichada, nunca borrada.** Pixels nítidos (sem suavização), contorno escuro, luz vinda de cima-esquerda.
- **Luz conta a história.** De dia, cores claras e calmas. À noite, o quarto escurece e as fontes de luz (abajur, tela do PC, LEDs) pintam as paredes e os avatares.
- **Marca Ximindi:** preto + vermelho do gatinho com fone gamer. O vermelho `red` (#e83b3b) é a cor de destaque da interface e do logo.
- **100% original.** Nada de copiar personagens, móveis ou arte de outros jogos. Inspiração em estilo, sim; cópia, não.

## 2. Paleta: Resurrect 64

Fonte: <https://lospec.com/palette-list/resurrect-64> (by Kerrie Lake). **Só estas 64 cores.** Os scripts de `tools/sprites` recusam qualquer cor fora da paleta.

No código: `src/art/palette.js` exporta `PALETTE` (as 64 cores), `P` (nome → `0xRRGGBB`, para o Phaser) e `HEX` (nome → `'#rrggbb'`). Use os nomes, não hex soltos.

| Papel | Nome | Hex |
|---|---|---|
| Contorno padrão | `ink` | #2e222f |
| Pelo preto / sombra profunda | `night` | #3e3546 |
| Realce do preto | `smoke` | #625565 |
| Vermelho da marca | `red` | #e83b3b |
| Vermelho sombra | `redDark` | #ae2334 |
| Vermelho brilho | `coral` | #f68181 |
| LED / neon rosa | `pinkRed` | #f04f78 |
| Fundo do carregamento | `navy` | #323353 |
| Branco de brilho (usar pouco) | `white` | #ffffff |
| Branco suave | `mist` | #c7dcd0 |
| Pele clara / média / morena | `skinLight` / `skinMid` / `skinTan` | #fdcbb0 / #e6904e / #cd683d |
| Ouro (corrente, moedas) | `gold` | #f9c22b |

A lista completa de nomes está em `src/art/palette.js`.

**Rampas de sombreamento** (da luz para a sombra), para manter tudo coerente:

- Vermelho: `coral` → `red` → `redDark` → `bloodDark`
- Preto: `smoke` → `night` → `ink`
- Pele: `skinLight` → `peach` → `skinMid` → `skinTan` → `brown`
- Cinza frio (paredes modernas): `white` → `mist` → `fog` → `dusk`
- Madeira: `sand` → `wood` → `brown` → `brownDark`

## 3. Grade isométrica

- Projeção **2:1**. Tile = **128 x 64 px** (`TILE_W`, `TILE_H` em `src/iso/IsoMath.js`).
- `gx` cresce para baixo-direita, `gy` para baixo-esquerda. `gridToScreen(gx, gy)` dá o **centro** do losango.
- Degrau de altura (`z`) = 32 px.
- Paredes: ~240 px de altura (quase 4 tiles), com espessura visível no topo e piso de 28 px de espessura (corte de maquete), sempre nas bordas de trás do quarto (`gy = 0` à direita, `gx = 0` à esquerda).
- **Profundidade:** `depthFor(gx, gy, camada) = (gx + gy) * 100 + camada`. Camadas: 0 piso, 10 sombra, 50 avatar/móvel, 90 efeitos.
- Linhas isométricas em pixel art: degraus de **2 px na horizontal para 1 px na vertical**, sem "dentes" irregulares.

## 4. Personagens

Personagens principais: **o dono e a namorada** (referência: `docs/referencias/personagens-casal.png`). A arte final deve ser mais caprichada que a referência, mantendo a identidade:

- **Ele:** cabelo castanho cacheado, barba curta, camiseta bege, corrente dourada, calça preta larga, tênis branco.
- **Ela:** cabelo preto longo e liso, cropped verde-oliva, calça preta larga, tênis branco.

**Proporções (chibi)** — frame de **80 x 128 px**, âncora nos pés (centro-base):

| Parte | Altura aproximada |
|---|---|
| Cabeça (com cabelo) | ~22 px (um terço do corpo) |
| Tronco | ~16 px |
| Pernas + tênis | ~20 px |
| Folga acima (cabelo alto, acessórios) | ~6 px |

- Corpo ocupa uns 20–24 px de largura; cabeça um pouco mais larga que os ombros.
- Olhos de 2–3 px de altura com 1 px de brilho; boca de 2–3 px.
- Contorno `ink` de 1 px por fora; contornos internos podem usar o tom mais escuro da rampa (não `ink` puro) para não "pesar".
- Sombra no chão: elipse `ink` com ~35% de opacidade, desenhada pelo jogo (não no sprite).
- **Camadas do avatar comum** (PNGs separados, mesmo tamanho de frame): corpo/pele → roupa de baixo → roupa de cima → cabelo → acessório. Troca de cor por paleta (trocar a rampa inteira, não um tom só).

### Avatar do dono (exclusivo)

O **gatinho preto com fone gamer vermelho** é o avatar do dono e ninguém mais pode usar. Referência do mascote: `docs/referencias/mascote-gato-gamer.png`.

- Pelo `night` com realce `smoke`, olhos vermelhos (`red` + brilho `white`), presinha branca, bigodes `fog`.
- Fone `red` / `redDark` / `coral`, com **LED** pulsando (`pinkRed` ↔ `coral` ↔ `white`) e microfone.
- Moletom preto com bordas vermelhas.
- Extras: rabo balançando, orelhas mexendo, piscar, aura/partículas vermelhas sutis ao andar, selo "Dono".

### Mascote (logo e carregamento)

- `public/assets/mascot/mascot.png`: busto 48 x 48, 6 frames (parado, piscando, orelha mexendo; cada um com LED normal e aceso).
- `mascot-sticker.png`: mesma coisa com borda branca de "adesivo", como no logo do canal.
- Exibido ampliado em fator inteiro (x4) para manter os pixels nítidos.

## 5. Móveis e objetos

- O sprite do móvel tem âncora na **ponta de baixo** do losango da frente da pegada (`origin: {x: 0.5, y: 1}`).
- Largura do sprite = largura da pegada em tiles (1x1 → 64 px de base). Altura livre.
- Faces: topo mais claro, face esquerda média, face direita mais escura (luz de cima-esquerda).
- "Objetos vivos": todo móvel de destaque deve ter pelo menos um detalhe animado (2–8 frames, ou efeito por código).
- Spritesheets em fileira horizontal, frames do mesmo tamanho.

## 6. Interface

- Caixas e botões usam `ui/painel.png` (nine-slice): fundo `ink`, borda `red`.
- Texto `white` para títulos, `mist` para dicas.
- Fonte provisória: monoespaçada do sistema. Uma fonte pixel própria está planejada.
- Ícones desenhados em pixel art com a mesma paleta.

## 7. Arquivos e ferramentas

- **A arte atual é provisória.** A arte final entra trocando os PNGs em `public/assets/` (personagens, moveis, cenario, efeitos, ui). Tudo está listado no `GUIA_ARTE.md` com nome, tamanho e quadros.
- Nada visual é desenhado direto no código do jogo; o código só posiciona e anima os PNGs (exceto efeitos de luz).
- A arte provisória vem de `npm run sprites:provisorios` (`tools/sprites/generate.mjs`). **Esse comando sobrescreve os PNGs**: não rode depois de colocar a arte final.
- Helper de desenho: `tools/sprites/lib/PixelCanvas.mjs` (pixels, retângulos, elipses, polígonos, linhas, mapas ASCII, contorno automático, spritesheet).
