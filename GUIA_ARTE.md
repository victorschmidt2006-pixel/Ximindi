# Guia de arte do Ximindi

Lista de todos os sprites que o jogo usa, para gerar a arte final e trocar os PNGs sem mexer no código. Cada parte do jogo tem sua seção; quem criar um item, móvel ou animação novo atualiza a seção correspondente.

## Quarto moderno (cenário, móveis e luz)

Pasta: `public/assets/sprites/` (caminhos abaixo são relativos a ela). Fundo **transparente** (PNG RGBA) em todos. Escala: tile isométrico 2:1 de **128x64 px**, 1 pixel de arte = 1 pixel do jogo, luz vindo de cima-esquerda. Quadros de animação ficam lado a lado na horizontal (spritesheet), todos do mesmo tamanho.

Móveis têm uma direção só por enquanto (vista padrão: frente para baixo-esquerda/baixo-direita). Ao trocar a arte, mantenha o tamanho do quadro e o ponto de encaixe; se mudar, ajuste `src/themes/modern/manifest.json` (origin/anchor). O PC gamer também usa posições de LEDs, tela, luz e vapor guardadas no manifest.

| Tipo | Arquivo | Tamanho do quadro (px) | Quadros | O que é | Encaixe |
|---|---|---|---|---|---|
| cenário | room/modern/floor.png | 128x64 | 1 | Taco de madeira do piso (losango 128x64) | - |
| cenário | room/modern/floor-b.png | 128x64 | 1 | Variação do taco (reserva) | - |
| cenário | room/modern/wall-right.png | 75x278 | 1 | Parede de trás-direita, 1 tile (com lambri, rodapé e topo cortado) | vértice de cima do tile |
| cenário | room/modern/wall-right-corner.png | 86x284 | 1 | Mesma parede, tile do canto (topo cobre a quina) | vértice de cima do tile |
| cenário | room/modern/wall-left.png | 76x278 | 1 | Parede de trás-esquerda, 1 tile | vértice de cima do tile |
| cenário | room/modern/wall-end-right.png | 76x274 | 1 | Ponta cortada da parede direita (maquete) | vértice de cima do tile |
| cenário | room/modern/wall-end-left.png | 77x274 | 1 | Ponta cortada da parede esquerda (maquete) | vértice de cima do tile |
| cenário | room/modern/slab-left.png | 65x92 | 1 | Espessura do piso na frente-esquerda, 1 tile | vértice de cima do tile |
| cenário | room/modern/slab-left-wall.png | 77x92 | 1 | Idem, tile do canto (inclui espessura da parede) | vértice de cima do tile |
| cenário | room/modern/slab-right.png | 65x92 | 1 | Espessura do piso na frente-direita, 1 tile | vértice de cima do tile |
| cenário | room/modern/slab-right-wall.png | 77x92 | 1 | Idem, tile do canto | vértice de cima do tile |
| cenário | room/modern/window-view.png | 104x184 | 2 | Vista da janela (cidade): quadro 0 dia, 1 noite. Brilha no escuro | vértice de cima do tile |
| cenário | room/modern/window-frame.png | 147x272 | 1 | Moldura, peitoril com vasinho, varão com argolas e cortinas | vértice de cima do tile |
| cenário | room/modern/cork-board.png | 108x174 | 1 | Mural de cortiça com bilhetes e foto (parede esquerda, ~1,5 tile) | vértice de cima do tile |
| cenário | room/modern/frames.png | 114x144 | 1 | Quadros: paisagem, foto do casal e pôster Ximindi TV (parede esquerda, 2 tiles) | vértice de cima do tile |
| cenário | room/modern/shelf-tv.png | 134x186 | 1 | Prateleira acima da TV: livros, relógio digital (visor vazio, a hora é desenhada pelo jogo), ursinho, plantinha | vértice de cima do tile |
| cenário | room/modern/shelf-desk.png | 102x211 | 1 | Duas prateleiras acima do PC: porta-retrato, globo de neve, livros, bonequinho do gato, jiboia | vértice de cima do tile |
| cenário | room/modern/socket-left.png | 36x27 | 1 | Tomada (parede esquerda) | vértice de cima do tile |
| cenário | room/modern/socket-right.png | 34x28 | 1 | Tomada (parede direita) | vértice de cima do tile |
| cenário | room/modern/sunbeam.png | 164x162 | 1 | Feixe de sol no chão (brilho aditivo, só de dia) | vértice de cima do tile |
| cenário | room/modern/vignette.png | 320x180 | 1 | Vinheta dos cantos (escurece a tela, esticada para 1280x720) | - |
| móvel | furniture/modern/bed.png | 326x276 | 1 | Cama de casal com cabeceira, colcha, travesseiros e pelúcia do gatinho (ocupa 3x2 tiles) | pés: (163,273) |
| móvel | furniture/modern/nightstand.png | 134x180 | 2 | Mesinha de cabeceira com abajur: quadro 0 apagado, 1 aceso (ocupa 1x1 tiles) | pés: (67,177) |
| móvel | furniture/modern/tv-rack.png | 198x232 | 2 | Rack com TV e videogame: quadro 0 TV desligada, 1 ligada (ocupa 2x1 tiles) | pés: (99,229) |
| móvel | furniture/modern/gaming-desk.png | 198x242 | 1 | Mesa do PC gamer (monitor, gabinete, teclado, lanche, caneca, cabos). LEDs e tela são desenhados pelo jogo por cima, nas posições do manifest (ocupa 2x1 tiles) | pés: (99,239) |
| móvel | furniture/modern/gaming-chair.png | 134x200 | 1 | Cadeira gamer: assento (fica embaixo do avatar) (ocupa 1x1 tiles) | pés: (67,197) |
| móvel | furniture/modern/gaming-chair-back.png | 134x200 | 1 | Cadeira gamer: encosto (fica por cima do avatar) | pés: (67,197) |
| móvel | furniture/modern/rug.png | 326x170 | 1 | Tapete ondulado (ocupa 3x2 tiles) | pés: (163,167) |
| móvel | furniture/modern/cushion-sage.png | 134x94 | 1 | Almofada de chão verde (ocupa 1x1 tiles) | pés: (67,91) |
| móvel | furniture/modern/cushion-rose.png | 134x94 | 1 | Almofada de chão rosa (ocupa 1x1 tiles) | pés: (67,91) |
| móvel | furniture/modern/slippers.png | 134x82 | 1 | Pantufas (ocupa 1x1 tiles) | pés: (67,79) |
| móvel | furniture/modern/tall-plant.png | 134x240 | 4 | Figueira-lira em vaso (balança) (ocupa 1x1 tiles) | pés: (67,237) |
| luz | lighting/glow-warm.png | 192x96 | 1 | Mancha de luz warm (mistura aditiva) | centro |
| luz | lighting/glow-cool.png | 192x96 | 1 | Mancha de luz cool (mistura aditiva) | centro |
| luz | lighting/glow-white.png | 192x96 | 1 | Mancha de luz white (mistura aditiva) | centro |
| luz | lighting/glow-pink.png | 192x96 | 1 | Mancha de luz pink (mistura aditiva) | centro |

**Desenhado pelo jogo (não precisa de PNG):** cor dos LEDs RGB, conteúdo da tela do PC (minijogo da navezinha), dígitos do relógio digital e vapor da caneca.
