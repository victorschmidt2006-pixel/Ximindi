# Guia de arte do Ximindi

Lista de **todos** os sprites que o jogo usa. É a referência para gerar a arte final e trocar os PNGs sem mexer no código.

> **Regra da casa:** sempre que alguém criar um item, móvel ou animação nova, adiciona a linha aqui no mesmo PR.

## Como trocar a arte

1. Gere o PNG novo com **o mesmo nome, o mesmo tamanho total e o mesmo tamanho de quadro** da tabela.
2. Substitua o arquivo em `public/assets/<pasta>/`.
3. Rode `npm run dev` e confira.

Regras que valem para todos os arquivos:

- **Fundo transparente** (PNG com canal alfa). Nenhum sprite tem cor de fundo, a não ser os marcados como "opaco".
- **Escala:** tile isométrico 2:1 de **128 x 64 px**. 1 pixel da arte = 1 pixel do jogo (exceto onde a tabela diz "exibido 2x" ou "4x").
- **Luz** vem de cima-esquerda.
- **Spritesheets:** quadros do mesmo tamanho, lado a lado da esquerda para a direita. Quando há **direções**, cada direção é uma linha (de cima para baixo).
- **Ponto de encaixe ("pés")**: o pixel do quadro que fica apoiado no chão. Se mudar, ajuste o `anchor`/`origin` no JSON indicado na seção.
- **Paleta:** a provisória usa a Resurrect 64. A arte final pode usar outras cores, **exceto** nas camadas dos avatares (ver seção Personagens).
- **Atenção:** `npm run sprites:provisorios` gera de novo a arte provisória e **sobrescreve** os PNGs. Depois de colocar a arte final, não rode esse comando.

## Pastas

```
public/assets/
  personagens/   avatar/ (camadas do avatar comum) e gato-dono/ (skin exclusiva)
  moveis/        moderno/ (móveis do tema; pc-gamer-tela/ = minijogo do PC)
  cenario/       moderno/ (piso, paredes, janela, decoração de parede) e padrao/
  efeitos/       sombra, vapor, faíscas e luz/ (manchas de luz)
  ui/            painéis, ícones, logo/, mascote/ e carregamento/
```

---

## Personagens

### Avatar comum (camadas): `personagens/avatar/`

O avatar é montado empilhando camadas. **Todas têm o mesmo formato:**

- Quadro **80 x 128 px**, folha de **720 x 512 px** = **9 colunas x 4 linhas**. Exibido 2x no jogo.
- Pés em **(40, 123)** de cada quadro.
- **Linhas = direções:** 0 SE (frente-direita), 1 SW (frente-esquerda), 2 NE (costas-direita), 3 NW (costas-esquerda).
- **Colunas = quadros:** idle0, idle1 (piscar), walk0, walk1, walk2, walk3, sit, wave0, wave1.
- Ordem das camadas (de trás para frente): cabelo de trás, corpo, tênis, calça, blusa, barba, cabelo, acessório.
- **Troca de cor:** cada camada é pintada com uma "rampa" de 4 a 5 tons, e o jogo troca esses tons exatos pelos de outra rampa. Pinte a arte nova **só com os tons da rampa padrão** da camada (lista em `personagens/avatar/avatars.json`, campo `ramps`), ou atualize as rampas nesse JSON.

| Arquivo | Camada | Rampa padrão | O que é |
|---|---|---|---|
| body/m.png | corpo | skin_tan | Corpo masculino (Schmidt) |
| body/f.png | corpo | skin_tan | Corpo feminino (Duda) |
| hair/curly.png | cabelo | hair_brown | Cabelo cacheado (Schmidt) |
| hair/long.png | cabelo | hair_brown | Cabelo longo liso, parte da frente (Duda) |
| hair/long_back.png | cabelo de trás | hair_brown | Cabelo longo, parte que fica atrás do corpo |
| beard/short.png | barba | hair_brown | Barba curta |
| top/tee_m.png | blusa | cloth_beige | Camiseta |
| top/crop_f.png | blusa | cloth_olive | Cropped |
| bottom/baggy_m.png | calça | cloth_black | Calça larga masculina |
| bottom/baggy_f.png | calça | cloth_black | Calça larga feminina |
| shoes/sneakers.png | tênis | cloth_white | Tênis branco |
| acc/chain.png | acessório | gold | Corrente dourada |
| acc/earrings.png | acessório | gold | Brincos |

### Gato do dono (skin exclusiva): `personagens/gato-dono/`

| Arquivo | Tamanho | Quadros | Direções | O que é |
|---|---|---|---|---|
| cat.png | 1680 x 512 (quadro 80 x 128) | 21 colunas | 4 linhas (SE, SW, NE, NW) | Gato completo. Colunas: idle0, idle_blink, idle_ear, walk0-3, sit, wave0-1, dance0-3, lie0-1, stretch0-2 (visto de lado), play0-1. Pés em (40, 123) |
| led.png | 1680 x 512 (quadro 80 x 128) | 21 | 4 | Só os pixels do LED do fone, nos mesmos quadros do cat.png (o jogo faz pulsar com brilho aditivo) |
| tail.png | 320 x 512 (quadro 80 x 128) | 4 (balanço) | 4 | Rabo, separado para balançar |
| badge.png | 11 x 9 | 1 | - | Coroa do selo "Dono" ao lado do nome |

Posições e animações: `personagens/gato-dono/owner-cat.json`.

---

## Móveis: `moveis/moderno/`

Móveis têm uma direção por enquanto. Encaixe = pés do quadro. Dados em `src/themes/modern/manifest.json`.

| Arquivo | Tamanho total | Quadro | Quadros | O que é | Pés |
|---|---|---|---|---|---|
| bed.png | 326 x 276 | 326 x 276 | 1 | Cama de casal com cabeceira, colcha, travesseiros e pelúcia (3x2 tiles) | (163, 273) |
| nightstand.png | 268 x 180 | 134 x 180 | 2 | Mesinha com abajur: 0 apagado, 1 aceso (1x1) | (67, 177) |
| tv-rack.png | 396 x 232 | 198 x 232 | 2 | Rack com TV e videogame: 0 TV desligada, 1 ligada (2x1) | (99, 229) |
| gaming-desk.png | 198 x 242 | 198 x 242 | 1 | Mesa do PC gamer com monitor (tela apagada), gabinete, teclado, lanche, caneca, cabos (2x1) | (99, 239) |
| gaming-chair.png | 134 x 200 | 134 x 200 | 1 | Cadeira gamer: assento (fica embaixo do avatar) (1x1) | (67, 197) |
| gaming-chair-back.png | 134 x 200 | 134 x 200 | 1 | Cadeira gamer: encosto (fica por cima do avatar) | (67, 197) |
| rug.png | 326 x 170 | 326 x 170 | 1 | Tapete ondulado (3x2) | (163, 167) |
| cushion-sage.png | 134 x 94 | 134 x 94 | 1 | Almofada de chão verde (1x1) | (67, 91) |
| cushion-rose.png | 134 x 94 | 134 x 94 | 1 | Almofada de chão rosa (1x1) | (67, 91) |
| slippers.png | 134 x 82 | 134 x 82 | 1 | Pantufas (1x1) | (67, 79) |
| tall-plant.png | 536 x 240 | 134 x 240 | 4 | Figueira em vaso balançando (1x1) | (67, 237) |

### PC gamer

| Arquivo | Tamanho total | Quadro | Quadros | O que é |
|---|---|---|---|---|
| pc-gamer-leds.png | 2376 x 242 | 198 x 242 | 12 | Só os LEDs RGB da mesa (gabinete, fans, teclado, mouse, fita), mesmo enquadramento do gaming-desk.png. Cada quadro é um passo do arco-íris; o jogo toca em loop quando o PC está ligado |

**Tela do minijogo:** `moveis/moderno/pc-gamer-tela/`. A tela tem **35 x 22 pixels de jogo**; o jogo amplia 2x e inclina na face do monitor. Fundo transparente, exceto `fundo.png` e `boot.png` (opacos).

| Arquivo | Tamanho total | Quadro | Quadros | O que é |
|---|---|---|---|---|
| fundo.png | 35 x 22 | 35 x 22 | 1 | Espaço com a linha do placar (opaco) |
| boot.png | 420 x 22 | 35 x 22 | 12 | Tela de ligar: logo X e barra enchendo (opaco) |
| nave.png | 10 x 3 | 5 x 3 | 2 | Navezinha: 0 com chama, 1 sem chama (coluna 0 = chama) |
| inimigo.png | 6 x 3 | 3 x 3 | 2 | Inimigo: 0 com brilho, 1 sem |
| tiro.png | 2 x 1 | 2 x 1 | 1 | Tiro |
| estrela.png | 2 x 1 | 1 x 1 | 2 | Estrela: 0 fraca, 1 forte |
| explosao.png | 78 x 13 | 13 x 13 | 6 | Explosão pequena (inimigo), centro (6, 6) |
| explosao-grande.png | 130 x 13 | 13 x 13 | 10 | Explosão grande (nave), centro (6, 6) |
| digitos.png | 30 x 5 | 3 x 5 | 10 | Números 0 a 9 do placar |
| coracao.png | 3 x 3 | 3 x 3 | 1 | Vida |

---

### Assentos (sentar, deitar, jogar)

Os pontos onde o personagem senta ou deita **não fazem parte do PNG**: ficam em `src/themes/modern/furniture.js` (constantes `BED` e `CHAIR` e o campo `seats` de cada móvel; formato explicado em `src/furniture/seats.js`). Se a arte final mudar a altura do colchão, do assento ou a posição do travesseiro, ajuste ali:

| Móvel | Pose | Ajuste |
|---|---|---|
| Cama de casal | deitar (2 vagas) | `BED.z` = altura do colchão (46 px); `BED.feet` = onde ficam os pés, cabeça no travesseiro; `BED.cat` = onde o gato deita |
| Cadeira gamer | jogar (virado para o PC) | `CHAIR.z` = altura do assento (26 px), `CHAIR.dx/dy` = ajuste fino. Personagem fica entre o assento e o encosto |
| Almofadas de chão | sentar | `z: 14` |

**Deitar do avatar comum (provisório):** ainda não há quadros de "deitado"; o jogo gira o quadro `idle0` (frente) ao longo da cama. Na arte final, dá para criar quadros `lie` próprios no `avatars.json`.

---

## Cenário: `cenario/`

Encaixe "topo do tile" = vértice de cima do losango do tile. Dados em `src/themes/modern/manifest.json`.

| Arquivo | Tamanho total | Quadros | O que é | Encaixe |
|---|---|---|---|---|
| moderno/floor.png | 128 x 64 | 1 | Taco de madeira do piso (losango) | centro do tile |
| moderno/floor-b.png | 128 x 64 | 1 | Variação do taco (reserva) | centro do tile |
| moderno/wall-right.png | 75 x 278 | 1 | Parede de trás-direita, 1 tile (lambri, rodapé, topo cortado) | topo do tile |
| moderno/wall-right-corner.png | 86 x 284 | 1 | Mesma parede, tile do canto | topo do tile |
| moderno/wall-left.png | 76 x 278 | 1 | Parede de trás-esquerda, 1 tile | topo do tile |
| moderno/wall-end-right.png | 76 x 274 | 1 | Ponta cortada da parede direita (maquete) | topo do tile |
| moderno/wall-end-left.png | 77 x 274 | 1 | Ponta cortada da parede esquerda (maquete) | topo do tile |
| moderno/slab-left.png | 65 x 92 | 1 | Espessura do piso, frente-esquerda | topo do tile |
| moderno/slab-left-wall.png | 77 x 92 | 1 | Idem, tile do canto | topo do tile |
| moderno/slab-right.png | 65 x 92 | 1 | Espessura do piso, frente-direita | topo do tile |
| moderno/slab-right-wall.png | 77 x 92 | 1 | Idem, tile do canto | topo do tile |
| moderno/window-view.png | 208 x 184 (quadro 104 x 184) | 2 | Vista da janela: 0 dia, 1 noite (cidade) | topo do tile |
| moderno/window-frame.png | 147 x 272 | 1 | Moldura, peitoril com vasinho, varão com argolas e cortinas | topo do tile |
| moderno/cork-board.png | 108 x 174 | 1 | Mural de cortiça com bilhetes e foto | topo do tile |
| moderno/frames.png | 114 x 144 | 1 | Quadros: paisagem, foto do casal, pôster Ximindi TV | topo do tile |
| moderno/shelf-tv.png | 134 x 186 | 1 | Prateleira acima da TV: livros, relógio digital (visor vazio), ursinho, plantinha | topo do tile |
| moderno/relogio-digitos.png | 33 x 5 (quadro 3 x 5) | 11 | Números do relógio digital: 0 a 9 e dois-pontos (quadro 10). O jogo monta a hora real e inclina no visor | visor do shelf-tv |
| moderno/shelf-desk.png | 102 x 211 | 1 | Prateleiras acima do PC: porta-retrato, globo de neve, livros, bonequinho, jiboia | topo do tile |
| moderno/socket-left.png | 36 x 27 | 1 | Tomada (parede esquerda) | topo do tile |
| moderno/socket-right.png | 34 x 28 | 1 | Tomada (parede direita) | topo do tile |
| moderno/sunbeam.png | 164 x 162 | 1 | Feixe de sol no chão (brilho aditivo, só de dia) | topo do tile |
| moderno/vignette.png | 320 x 180 | 1 | Vinheta dos cantos, esticada para 1280 x 720 | tela toda |
| padrao/floor.png | 128 x 64 | 1 | Piso reserva para temas sem arte | centro do tile |
| padrao/tile-hover.png | 128 x 64 | 1 | Contorno do tile sob o mouse | centro do tile |
| padrao/grade.png | 128 x 64 | 1 | Contorno branco do losango: grade opcional e área vazia do construtor (o jogo põe transparência e cor) | centro do tile |

### Construtor de quartos: `cenario/pisos/`, `cenario/paredes/`, `cenario/escadas/`

Gerados por `npm run sprites:provisorios builder` (`tools/sprites/builder.mjs`). A lista de ids e nomes fica em `src/rooms/buildCatalog.js`: para um piso ou papel novo, crie o PNG com o id e acrescente uma linha lá.

| Arquivo | Tamanho total | Quadros | O que é | Encaixe |
|---|---|---|---|---|
| pisos/&lt;id&gt;.png (17 pisos) | 128 x 64 | 1 | Piso de um tile: madeira-clara, madeira-escura, tacos, azulejo-branco, azulejo-xadrez, azulejo-azul, carpete-vermelho, carpete-roxo, carpete-azul, carpete-rosa, grama, areia, pedra, marmore, metal, xadrez-retro, gelo | centro do tile |
| pisos/agua.png, pisos/lava.png | 512 x 64 (quadro 128 x 64) | 4 | Pisos animados (4 quadros/s) | centro do tile |
| pisos/lado.png | 128 x 64 (quadro 64 x 64) | 2 | Lateral de 1 nível (32 px) do piso elevado e da base: 0 frente-esquerda, 1 frente-direita. Em tons NEUTROS (branco/cinza): o jogo pinta com a cor da lateral do piso ou da base | canto de cima-esquerdo no vértice esquerdo (0) ou de baixo (1) do tile |
| paredes/&lt;id&gt;.png (24 papéis) | 1024 x 64 (quadro 64 x 64) | 16 | Papel de parede em faixas de 32 px de altura: quadros 0 a 7 = parede esquerda de cima para baixo, 8 a 15 = parede direita. A faixa 7/15 é a de baixo (com rodapé); o jogo empilha faixas conforme a altura escolhida e repete as do meio. Ids: lisa-creme, lisa-branca, lisa-vermelha, lisa-roxa, lisa-azul, lisa-verde, lisa-escura, lisa-rosa, listras-vinho, listras-menta, listras-finas, listras-noite, bolinhas-rosa, bolinhas-azul, xadrez-cinza, xadrez-gamer, tijolo-vermelho, tijolo-branco, lambri-madeira, meia-parede, galaxia, ondas-mar, losangos, losangos-ouro | aresta de trás do tile |
| paredes/topo.png | 256 x 44 (quadro 64 x 44) | 4 | Topo da parede (espessura): 0 esquerda fina, 1 direita fina, 2 esquerda grossa, 3 direita grossa | em cima da última faixa |
| paredes/porta.png | 128 x 160 (quadro 64 x 160) | 2 | Porta: 0 na parede esquerda, 1 na direita (pé da porta na aresta do piso, 128 px abaixo do topo do quadro) | aresta de trás do tile |
| escadas/escada.png | 2048 x 96 (quadro 128 x 96) | 16 | Escada de 1 nível em 4 estilos (madeira, pedra, metal, vidro) x 4 direções (NE, NW, SE, SW), lado a lado. Quadro = estilo * 4 + direção. Vértice de cima do tile em y = 32 do quadro | quadro centrado no tile, 64 px acima do centro |
| escadas/rampa.png | 512 x 96 (quadro 128 x 96) | 4 | Rampa de 1 nível, mesmas direções | idem |
| escadas/espiral.png | 128 x 96 | 1 | Um trecho de escada espiral com 1 nível de altura. O jogo empilha o mesmo quadro até chegar no andar de cima (cada cópia 32 px acima) | como a escada |
| escadas/mao.png | 512 x 96 (quadro 128 x 96) | 4 | Um trecho de escada de mão (1 nível), encostada no lado da direção NE, NW, SE, SW. Também é empilhada até o andar de cima | como a escada |

---

## Catálogo de móveis: `moveis/catalogo/<categoria>/`

Regras de tamanho e encaixe no `PLANO_EDITOR.md` ("Contrato do catálogo de móveis"). Resumo: móvel de chão com pegada w x h e altura `tall` tem quadros de `(w+h)*64` x `((w+h)*32 + tall)`, ordem [dir. 0, dir. 1] por estado; item de parede tem quadros de `w*64` x `(w*32 + tall)`, ordem [parede esq., parede dir.]. Gerados por `npm run sprites:provisorios catalogo` (`tools/sprites/catalogo/`). A lista de ids, nomes e medidas fica em `src/catalog/items/<categoria>.js`.

| Categoria | Itens (id: pegada, tall, quadros) |
|---|---|
| sala | sala-sofa-vermelho (2x1, 56, 2), sala-poltrona-verde (1x1, 56, 2), sala-mesa-centro (2x1, 24, 2), sala-tapete-listrado (2x2 plano, 0, 2), sala-estante-livros (1x1, 120, 2), sala-abajur-chao (1x1, 110, 4: desligado/ligado), sala-quadro-gato (parede 1, 72, 2), sala-cortina-vinho (parede 1, 150, 2) |

---

## Efeitos: `efeitos/`

| Arquivo | Tamanho total | Quadros | O que é |
|---|---|---|---|
| sombra.png | 26 x 11 | 1 | Sombra no chão sob os personagens (o jogo aplica transparência e escala) |
| vapor.png | 12 x 4 (quadro 4 x 4) | 3 | Fumacinha da caneca, 3 tamanhos |
| faisca.png | 4 x 4 | 1 | Partícula (aura do gato, faíscas do carregamento). Branca: o jogo pinta de vermelho/laranja |
| luz/glow-warm.png | 192 x 96 | 1 | Mancha de luz quente (abajur), brilho aditivo |
| luz/glow-cool.png | 192 x 96 | 1 | Mancha de luz fria (telas) |
| luz/glow-white.png | 192 x 96 | 1 | Mancha de luz branca |
| luz/glow-pink.png | 192 x 96 | 1 | Mancha de luz rosa (LEDs) |

---

## Interface: `ui/`

| Arquivo | Tamanho total | Quadros | O que é |
|---|---|---|---|
| painel.png | 24 x 24 | 1 | Painel/botão esticável (nine-slice: bordas de 6 px não esticam). Usado no nome do quarto, botão dia/noite e botões de ação |
| painel-hover.png | 24 x 24 | 1 | Mesmo painel com o mouse em cima |
| icone-dia.png | 24 x 24 | 1 | Ícone de sol do botão dia/noite |
| icone-noite.png | 24 x 24 | 1 | Ícone de lua |
| logo/logo.png | 178 x 42 | 1 | Logo "XIMINDI" (exibido 3x na tela de carregamento) |
| mascote/mascot.png | 256 x 132 (quadro 128 x 132) | 2 | Gatinho mascote em busto: 0 normal, 1 piscando (exibido 3x) |
| mascote/mascot-glow.png | 128 x 132 | 1 | Só os aros do fone do mascote, para o brilho pulsante |
| mascote/favicon.png | 32 x 32 | 1 | Ícone da aba do navegador |
| carregamento/fundo.png | 320 x 180 | 1 | Fundo da tela de carregamento (opaco, exibido 4x = 1280 x 720) |
| carregamento/brilho.png | 100 x 100 | 1 | Brilho vermelho atrás do mascote (aditivo, exibido 4x) |
| carregamento/estrela.png | 2 x 1 (quadro 1 x 1) | 2 | Estrelinha: 0 branca, 1 rosa (exibida 4x) |
| carregamento/barra-moldura.png | 428 x 22 | 1 | Moldura da barra de progresso |
| carregamento/barra-cheia.png | 420 x 14 | 1 | Barra cheia (o jogo mostra só a parte já carregada) |
| chat/balao.png | 24 x 24 | 1 | Balão de fala comum (nine-slice: bordas de 6 px não esticam). Texto escuro por cima |
| chat/balao-dono.png | 24 x 24 | 1 | Balão de fala do gato do dono (nine-slice). Texto claro por cima |
| chat/balao-grito.png | 24 x 24 | 1 | Balão do /gritar (nine-slice). Texto escuro em negrito |
| chat/ponta.png | 12 x 8 | 1 | Ponta do balão comum, apontando para baixo. A linha de cima encosta na borda de baixo do balão |
| chat/ponta-dono.png | 12 x 8 | 1 | Ponta do balão do dono |
| chat/ponta-grito.png | 12 x 8 | 1 | Ponta do balão do grito |
| emotes/emotes.png | 144 x 16 (quadro 16 x 16) | 9 | Emotes que sobem da cabeça (exibidos 2x; 1.5x nos botões). Ordem: 0 coração, 1 risada, 2 sono (zzz), 3 raiva, 4 nota musical, 5 exclamação, 6 interrogação, 7 estrela, 8 beijo (lábios) |

---

## Interface retrô: `ui/retro/`, `ui/fonte/` e `sons/`

Peças "esticáveis" (nine-slice) mantêm as bordas e esticam o meio; mantenha a largura das bordas indicada.

| Arquivo | Tamanho | Quadros | O que é |
|---|---|---|---|
| retro/janela.png | 32 x 32 | 1 | Janela (nine-slice, bordas 8): contorno escuro, aro vermelho com cantos dentados, fundo escuro |
| retro/sombra.png | 32 x 32 | 1 | Sombra dura da janela (nine-slice 8), desenhada 5 px para baixo/direita com transparência |
| retro/titulo.png | 24 x 16 | 1 | Barra de título vermelha (nine-slice 6); também a placa do nome do quarto |
| retro/textura.png | 16 x 16 | 1 | Textura sutil repetida dentro das janelas (só alguns pontinhos; resto transparente) |
| retro/botao.png | 24 x 24 | 1 | Botão escuro (nine-slice 6) com "lábio" de 3 px embaixo |
| retro/botao-hover.png | 24 x 24 | 1 | Botão com o mouse em cima |
| retro/botao-apertado.png | 24 x 24 | 1 | Botão afundado (sem lábio, 2 px mais baixo) |
| retro/botao-vermelho*.png | 24 x 24 | 1 cada | Mesmo trio na cor vermelha (botões de destaque e fechar) |
| retro/aba.png / aba-ativa.png | 24 x 20 | 1 cada | Abas das janelas (catálogo, inventário) |
| retro/balao-acao.png / balao-acao-hover.png | 28 x 28 | 1 cada | Balão redondo do menu de ações ao redor do avatar (exibido 1.5x) |
| retro/dica.png | 16 x 16 | 1 | Fundo da dica (tooltip), nine-slice 4 |
| retro/slot.png / slot-ativo.png | 40 x 40 | 1 cada | Quadradinho da grade de itens (catálogo/inventário) |
| retro/icones.png | 624 x 16 (quadro 16 x 16) | 39 | Ícones (exibidos 1.5x ou 2x). Ordem: 0 acenar, 1 beijo, 2 dançar, 3 sentar, 4 deitar, 5 rir, 6 apontar, 7 perfil, 8 jogar, 9 espreguiçar, 10 ligar, 11 usar, 12 fechar, 13 som, 14 mudo, 15 amigo, 16 presente, 17 info; construtor: 18 pincel, 19 borracha, 20 porta, 21 subir, 22 descer, 23 escada, 24 rampa, 25 desfazer, 26 refazer, 27 grade, 28 construir, 29 salvar, 30 quartos, 31 lixeira, 32 mais, 33 menos, 34 olho; catálogo: 35 girar, 36 mover, 37 caixa (inventário/guardar), 38 sacola (catálogo) |
| fonte/texto.png + texto.xml | 224 x 234 | 133 letras | Fonte bitmap (formato BMFont), letras BRANCAS: o jogo pinta com a cor. Gerada da VT323 (licença OFL) por `node tools/fonte/gerar-fonte.cjs`. Tamanho nativo 25 px, sempre em escala inteira |
| fonte/texto-contorno.png + .xml | 256 x 252 | 133 letras | Mesma fonte com contorno escuro de 1 px (nomes sobre o cenário, histórico do chat) |

Para trocar a fonte por outra: gere um par PNG + XML no formato BMFont com o mesmo nome (`texto` e `texto-contorno`), letras brancas e sem anti-aliasing.

**Sons 8-bit** (`sons/`, WAV mono, gerados por `npm run sprites:provisorios retroUi`; podem ser trocados por .wav com o mesmo nome): abrir.wav (abrir menu/janela), fechar.wav, clique.wav (botões), mensagem.wav (nova mensagem no chat), erro.wav. O botão de som (tecla M) liga/desliga e lembra a escolha.

### Poses provisórias do avatar comum

Sem quadros próprios ainda; o jogo reaproveita os quadros existentes: **dança 1** (vira e pula), **dança 2** (balanço, corpo inclina), **dança 3** (pulos), **beijo** (`wave1` + emote de beijo), **rir** (`idle0` tremendo + emote de risada), **apontar** (`wave0` + emote "!"), **deitar** (`idle0` girado). Na arte final, crie colunas novas (`dance`, `kiss`, `laugh`, `point`, `lie`) no `avatars.json` e as animações com esses nomes.

---

## O que continua no código (não é sprite)

- **Textos**: fonte bitmap de `ui/fonte/` (só o campo de digitar do chat usa um `<input>` invisível do navegador).
- **Dança do avatar comum:** ainda não tem quadros próprios; reaproveita `wave0`, `idle0` e `wave1`, vira de lado e dá pulinhos. Quando a arte final tiver dança, crie colunas novas e a animação `dance` no `avatars.json`.
- **Efeitos de luz:** iluminação dinâmica, escurecer à noite, cor da luz das telas e do gabinete, brilho aditivo.
- **Lógica** do minijogo, relógio e animações: só posicionam e trocam quadros dos PNGs acima.
- **Paredes de reserva** da RoomScene: só aparecem num tema que ainda não tenha PNGs de parede.
- **Construtor de quartos:** o jogo só monta os PNGs do construtor (empilha faixas de parede, pinta as laterais neutras com a cor do piso/base). Nada é desenhado à mão no código.
- **Campo do nome do quarto:** como o chat, usa um `<input>` do navegador enquanto você digita.
