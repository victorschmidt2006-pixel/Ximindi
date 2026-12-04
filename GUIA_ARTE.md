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

<!-- catalogo:inicio -->
## Catálogo de móveis: `moveis/catalogo/<categoria>/<id>.png`

344 itens em 22 categorias. Contrato (tamanho do quadro, ordem dos quadros, encaixe): PLANO_EDITOR.md, "Contrato do catálogo de móveis". Metadados em `src/catalog/items/<categoria>.js`; arte provisória em `tools/sprites/catalogo/<categoria>.mjs` (`npm run sprites:provisorios catalogo <categoria>`). Quadros: para cada estado, [direção 0, direção 1] (chão) ou [parede esquerda, parede direita]. Para trocar a arte de um item, salve um PNG com o mesmo nome e o mesmo tamanho.

### sala (8)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| sala/sala-sofa-vermelho.png | Sofá Ximindi vermelho | chão | 2x1 | 192 x 152 | 2 |
| sala/sala-poltrona-verde.png | Poltrona verde | chão | 1x1 | 128 x 120 | 2 |
| sala/sala-mesa-centro.png | Mesa de centro | chão | 2x1 | 192 x 120 | 2 |
| sala/sala-tapete-listrado.png | Tapete listrado | chão (pisável) | 2x2 | 256 x 128 | 2 |
| sala/sala-estante-livros.png | Estante de livros | chão | 1x1 | 128 x 184 | 2 |
| sala/sala-abajur-chao.png | Abajur de chão | chão | 1x1 | 128 x 174 | 4 (2 estados) |
| sala/sala-quadro-gato.png | Quadro do gatinho | parede | 1 de parede | 64 x 104 | 2 |
| sala/sala-cortina-vinho.png | Cortina vinho | parede | 1 de parede | 64 x 182 | 2 |

### quarto (22)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| quarto/quarto-cama-solteiro-azul.png | Cama de solteiro azul | chão | 1x2 | 192 x 154 | 2 |
| quarto/quarto-cama-solteiro-rosa.png | Cama de solteiro rosa | chão | 1x2 | 192 x 154 | 2 |
| quarto/quarto-cama-casal-vermelha.png | Cama de casal vermelha | chão | 2x2 | 256 x 190 | 2 |
| quarto/quarto-cama-casal-verde.png | Cama de casal verde | chão | 2x2 | 256 x 190 | 2 |
| quarto/quarto-cama-dossel.png | Cama com dossel | chão | 2x2 | 256 x 268 | 2 |
| quarto/quarto-beliche.png | Beliche | chão | 1x2 | 192 x 206 | 2 |
| quarto/quarto-futon.png | Futon baixinho | chão | 2x2 | 256 x 152 | 2 |
| quarto/quarto-criado-mudo.png | Criado-mudo | chão | 1x1 | 128 x 100 | 2 |
| quarto/quarto-criado-mudo-abajur.png | Criado-mudo com abajur | chão | 1x1 | 128 x 134 | 4 (2 estados) |
| quarto/quarto-guarda-roupa.png | Guarda-roupa | chão | 2x1 | 192 x 226 | 2 |
| quarto/quarto-guarda-roupa-branco.png | Guarda-roupa branco com espelho | chão | 2x1 | 192 x 226 | 2 |
| quarto/quarto-comoda.png | Cômoda de gavetas | chão | 2x1 | 192 x 146 | 2 |
| quarto/quarto-penteadeira.png | Penteadeira | chão | 1x1 | 128 x 156 | 2 |
| quarto/quarto-bau.png | Baú de pé de cama | chão | 1x1 | 128 x 94 | 2 |
| quarto/quarto-cabideiro.png | Cabideiro | chão | 1x1 | 128 x 168 | 2 |
| quarto/quarto-espelho-chao.png | Espelho de chão | chão | 1x1 | 128 x 176 | 2 |
| quarto/quarto-pufe-rosa.png | Pufe rosa | chão | 1x1 | 128 x 84 | 2 |
| quarto/quarto-pufe-roxo.png | Pufe roxo | chão | 1x1 | 128 x 84 | 2 |
| quarto/quarto-sapateira.png | Sapateira | chão | 1x1 | 128 x 108 | 2 |
| quarto/quarto-escrivaninha.png | Escrivaninha | chão | 2x1 | 192 x 126 | 2 |
| quarto/quarto-cadeira-estudo.png | Cadeira de estudo | chão | 1x1 | 128 x 116 | 2 |
| quarto/quarto-ursao.png | Ursão de pelúcia | chão | 1x1 | 128 x 110 | 2 |

### cozinha (21)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| cozinha/cozinha-geladeira.png | Geladeira | chão | 1x1 | 128 x 188 | 2 |
| cozinha/cozinha-geladeira-retro.png | Geladeira retrô vermelha | chão | 1x1 | 128 x 182 | 2 |
| cozinha/cozinha-fogao.png | Fogão | chão | 1x1 | 128 x 110 | 4 (2 estados) |
| cozinha/cozinha-pia.png | Pia de cozinha | chão | 1x1 | 128 x 120 | 2 |
| cozinha/cozinha-balcao.png | Balcão | chão | 1x1 | 128 x 104 | 2 |
| cozinha/cozinha-balcao-longo.png | Balcão longo | chão | 2x1 | 192 x 136 | 2 |
| cozinha/cozinha-ilha.png | Ilha de cozinha | chão | 2x1 | 192 x 136 | 2 |
| cozinha/cozinha-armario-alto.png | Armário alto | chão | 1x1 | 128 x 190 | 2 |
| cozinha/cozinha-lava-loucas.png | Lava-louças | chão | 1x1 | 128 x 104 | 2 |
| cozinha/cozinha-mesa-jantar.png | Mesa de jantar | chão | 2x1 | 192 x 124 | 2 |
| cozinha/cozinha-mesa-jantar-grande.png | Mesa de jantar grande | chão | 2x2 | 256 x 156 | 2 |
| cozinha/cozinha-mesa-redonda.png | Mesa redonda | chão | 1x1 | 128 x 92 | 2 |
| cozinha/cozinha-cadeira-madeira.png | Cadeira de madeira | chão | 1x1 | 128 x 116 | 2 |
| cozinha/cozinha-cadeira-branca.png | Cadeira branca | chão | 1x1 | 128 x 116 | 2 |
| cozinha/cozinha-banqueta-alta.png | Banqueta alta | chão | 1x1 | 128 x 98 | 2 |
| cozinha/cozinha-micro-ondas.png | Micro-ondas | chão | 1x1 | 128 x 86 | 4 (2 estados) |
| cozinha/cozinha-lixeira.png | Lixeira | chão | 1x1 | 128 x 92 | 2 |
| cozinha/cozinha-armario-parede.png | Armário de parede | parede | 1 de parede | 64 x 84 | 2 |
| cozinha/cozinha-coifa.png | Coifa | parede | 1 de parede | 64 x 94 | 2 |
| cozinha/cozinha-prateleira-temperos.png | Prateleira de temperos | parede | 1 de parede | 64 x 62 | 2 |
| cozinha/cozinha-relogio.png | Relógio de cozinha | parede | 1 de parede | 64 x 72 | 2 |

### banheiro (14)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| banheiro/banheiro-vaso.png | Vaso sanitário | chão | 1x1 | 128 x 108 | 2 |
| banheiro/banheiro-pia.png | Pia com gabinete | chão | 1x1 | 128 x 108 | 2 |
| banheiro/banheiro-pia-coluna.png | Pia de coluna | chão | 1x1 | 128 x 104 | 2 |
| banheiro/banheiro-banheira.png | Banheira | chão | 2x1 | 192 x 126 | 2 |
| banheiro/banheiro-banheira-pes.png | Banheira de pezinho | chão | 2x1 | 192 x 132 | 2 |
| banheiro/banheiro-chuveiro.png | Box com chuveiro | chão | 1x1 | 128 x 204 | 4 (2 estados) |
| banheiro/banheiro-cesto-roupa.png | Cesto de roupa | chão | 1x1 | 128 x 94 | 2 |
| banheiro/banheiro-balanca.png | Balança | chão (pisável) | 1x1 | 128 x 68 | 2 |
| banheiro/banheiro-tapete.png | Tapetinho de banheiro | chão (pisável) | 1x1 | 128 x 64 | 2 |
| banheiro/banheiro-armario.png | Armário de toalhas | chão | 1x1 | 128 x 154 | 2 |
| banheiro/banheiro-espelho.png | Espelho redondo | parede | 1 de parede | 64 x 88 | 2 |
| banheiro/banheiro-espelho-armario.png | Espelho com armário | parede | 1 de parede | 64 x 92 | 2 |
| banheiro/banheiro-toalheiro.png | Toalheiro com toalha | parede | 1 de parede | 64 x 76 | 2 |
| banheiro/banheiro-porta-papel.png | Porta-papel | parede | 1 de parede | 64 x 50 | 2 |

### escritório e gamer (19)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| escritorio/escritorio-mesa.png | Mesa de escritório | chão | 2x1 | 192 x 128 | 2 |
| escritorio/escritorio-mesa-gamer.png | Mesa gamer RGB | chão | 2x1 | 192 x 128 | 4 (2 estados) |
| escritorio/escritorio-mesa-l.png | Mesa em L | chão | 2x2 | 256 x 160 | 2 |
| escritorio/escritorio-cadeira-gamer.png | Cadeira gamer Ximindi | chão | 1x1 | 128 x 140 | 2 |
| escritorio/escritorio-cadeira-gamer-azul.png | Cadeira gamer azul | chão | 1x1 | 128 x 140 | 2 |
| escritorio/escritorio-cadeira-giratoria.png | Cadeira giratória | chão | 1x1 | 128 x 122 | 2 |
| escritorio/escritorio-arquivo.png | Arquivo de gavetas | chão | 1x1 | 128 x 128 | 2 |
| escritorio/escritorio-monitor.png | Monitor | chão | 1x1 | 128 x 104 | 4 (2 estados) |
| escritorio/escritorio-notebook.png | Notebook | chão | 1x1 | 128 x 84 | 4 (2 estados) |
| escritorio/escritorio-impressora.png | Impressora | chão | 1x1 | 128 x 84 | 2 |
| escritorio/escritorio-console-retro.png | Videogame retrô | chão | 1x1 | 128 x 78 | 2 |
| escritorio/escritorio-fliperama.png | Fliperama | chão | 1x1 | 128 x 188 | 4 (2 estados) |
| escritorio/escritorio-microfone.png | Microfone de stream | chão | 1x1 | 128 x 126 | 2 |
| escritorio/escritorio-ring-light.png | Ring light | chão | 1x1 | 128 x 172 | 4 (2 estados) |
| escritorio/escritorio-estante-colecao.png | Estante de colecionáveis | chão | 1x1 | 128 x 176 | 2 |
| escritorio/escritorio-quadro-branco.png | Quadro branco | parede | 2 de parede | 128 x 134 | 2 |
| escritorio/escritorio-mural-cortica.png | Mural de cortiça | parede | 1 de parede | 64 x 88 | 2 |
| escritorio/escritorio-poster-gamer.png | Pôster de nave | parede | 1 de parede | 64 x 104 | 2 |
| escritorio/escritorio-neon-ximindi-tv.png | Neon Ximindi TV | parede | 2 de parede | 128 x 114 | 4 (2 estados) |

### tapetes (15)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| tapetes/tapetes-vermelho-borda.png | Tapete vermelho com borda | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-azul-borda.png | Tapete azul com borda | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-listras-menta.png | Tapete listrado menta | chão (pisável) | 2x1 | 192 x 96 | 2 |
| tapetes/tapetes-passadeira.png | Passadeira | chão (pisável) | 3x1 | 256 x 128 | 2 |
| tapetes/tapetes-xadrez.png | Tapete xadrez | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-bolinhas.png | Tapete de bolinhas | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-redondo-rosa.png | Tapete redondo rosa | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-redondo-alvo.png | Tapete redondo de círculos | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-redondo-pequeno.png | Tapetinho redondo | chão (pisável) | 1x1 | 128 x 64 | 2 |
| tapetes/tapetes-persa.png | Tapete persa | chão (pisável) | 3x2 | 320 x 160 | 2 |
| tapetes/tapetes-losango-ouro.png | Tapete losango dourado | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-gamer.png | Tapete gamer | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-grama.png | Tapete de grama | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-pele-urso.png | Tapete felpudo branco | chão (pisável) | 2x2 | 256 x 128 | 2 |
| tapetes/tapetes-gato.png | Tapete de gatinho | chão (pisável) | 2x2 | 256 x 128 | 2 |

### cortinas e janelas (15)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| janelas/janelas-dia.png | Janela (dia) | parede | 1 de parede | 64 x 128 | 2 |
| janelas/janelas-noite.png | Janela (noite) | parede | 1 de parede | 64 x 128 | 2 |
| janelas/janelas-mar.png | Janela com vista para o mar | parede | 1 de parede | 64 x 128 | 2 |
| janelas/janelas-cidade.png | Janela com vista da cidade | parede | 1 de parede | 64 x 128 | 2 |
| janelas/janelas-grande.png | Janelão | parede | 2 de parede | 128 x 174 | 2 |
| janelas/janelas-redonda.png | Janela redonda | parede | 1 de parede | 64 x 102 | 2 |
| janelas/janelas-vitral.png | Vitral | parede | 1 de parede | 64 x 142 | 2 |
| janelas/janelas-cortina-vermelha.png | Cortina vermelha | parede | 1 de parede | 64 x 182 | 4 (2 estados) |
| janelas/janelas-cortina-azul.png | Cortina azul | parede | 1 de parede | 64 x 182 | 4 (2 estados) |
| janelas/janelas-cortina-verde.png | Cortina verde | parede | 1 de parede | 64 x 182 | 4 (2 estados) |
| janelas/janelas-cortina-rosa.png | Cortina rosa | parede | 1 de parede | 64 x 182 | 4 (2 estados) |
| janelas/janelas-cortina-dupla.png | Cortina dupla larga | parede | 2 de parede | 128 x 224 | 4 (2 estados) |
| janelas/janelas-persiana.png | Persiana | parede | 1 de parede | 64 x 132 | 4 (2 estados) |
| janelas/janelas-cortina-contas.png | Cortina de contas | parede | 1 de parede | 64 x 162 | 2 |
| janelas/janelas-janela-cortina.png | Janela com cortininha | parede | 1 de parede | 64 x 132 | 2 |

### jardim e área externa (19)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| jardim/jardim-banco-praca.png | Banco de praça | chão | 2x1 | 192 x 142 | 2 |
| jardim/jardim-mesa-piquenique.png | Mesa de piquenique | chão | 2x2 | 256 x 158 | 2 |
| jardim/jardim-churrasqueira.png | Churrasqueira | chão | 1x1 | 128 x 134 | 4 (2 estados) |
| jardim/jardim-rede.png | Rede de descanso | chão | 2x1 | 192 x 156 | 2 |
| jardim/jardim-balanco.png | Balanço | chão | 2x1 | 192 x 196 | 2 |
| jardim/jardim-guarda-sol.png | Guarda-sol com mesinha | chão | 1x1 | 128 x 174 | 2 |
| jardim/jardim-cerca-branca.png | Cerca branca | chão | 2x1 | 192 x 142 | 2 |
| jardim/jardim-cerca-madeira.png | Cerca de madeira | chão | 2x1 | 192 x 136 | 2 |
| jardim/jardim-fonte.png | Fonte de pedra | chão | 2x2 | 256 x 198 | 2 |
| jardim/jardim-caixa-correio.png | Caixa de correio | chão | 1x1 | 128 x 120 | 2 |
| jardim/jardim-anao.png | Duende de jardim | chão | 1x1 | 128 x 104 | 2 |
| jardim/jardim-carrinho-mao.png | Carrinho de mão | chão | 1x1 | 128 x 94 | 2 |
| jardim/jardim-canteiro.png | Canteiro de flores | chão | 2x1 | 192 x 126 | 2 |
| jardim/jardim-horta.png | Horta | chão | 2x2 | 256 x 154 | 2 |
| jardim/jardim-arvore.png | Árvore | chão | 1x1 | 128 x 224 | 2 |
| jardim/jardim-pinheiro.png | Pinheiro | chão | 1x1 | 128 x 224 | 2 |
| jardim/jardim-pedra.png | Pedra grande | chão | 1x1 | 128 x 94 | 2 |
| jardim/jardim-caminho-pedras.png | Caminho de pedras | chão (pisável) | 1x1 | 128 x 64 | 2 |
| jardim/jardim-arbusto.png | Arbusto redondo | chão | 1x1 | 128 x 114 | 2 |

### piscina (13)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| piscina/piscina-espreguicadeira.png | Espreguiçadeira | chão | 1x2 | 192 x 136 | 2 |
| piscina/piscina-espreguicadeira-azul.png | Espreguiçadeira azul | chão | 1x2 | 192 x 136 | 2 |
| piscina/piscina-boia-rosquinha.png | Boia de rosquinha | chão (pisável) | 1x1 | 128 x 74 | 2 |
| piscina/piscina-boia-pato.png | Boia de patinho | chão | 1x1 | 128 x 100 | 2 |
| piscina/piscina-trampolim.png | Trampolim | chão | 1x2 | 192 x 126 | 2 |
| piscina/piscina-escadinha.png | Escadinha de piscina | chão | 1x1 | 128 x 114 | 2 |
| piscina/piscina-ducha.png | Ducha | chão | 1x1 | 128 x 184 | 4 (2 estados) |
| piscina/piscina-salva-vidas.png | Cadeira de salva-vidas | chão | 1x1 | 128 x 174 | 2 |
| piscina/piscina-toalha.png | Toalha de praia | chão (pisável) | 1x2 | 192 x 96 | 2 |
| piscina/piscina-bola-praia.png | Bola de praia | chão | 1x1 | 128 x 84 | 2 |
| piscina/piscina-guarda-sol-listrado.png | Guarda-sol listrado | chão | 1x1 | 128 x 174 | 2 |
| piscina/piscina-bar-tropical.png | Barzinho tropical | chão | 2x1 | 192 x 196 | 2 |
| piscina/piscina-hidromassagem.png | Ofurô | chão | 2x2 | 256 x 158 | 4 (2 estados) |

### festa (15)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| festa/festa-bolo.png | Bolo de aniversário | chão | 1x1 | 128 x 100 | 4 (2 estados) |
| festa/festa-baloes.png | Cacho de balões | chão | 1x1 | 128 x 184 | 2 |
| festa/festa-caixa-som.png | Caixa de som | chão | 1x1 | 128 x 134 | 4 (2 estados) |
| festa/festa-mesa-dj.png | Mesa de DJ | chão | 2x1 | 192 x 140 | 4 (2 estados) |
| festa/festa-globo-espelhado.png | Globo espelhado | chão | 1x1 | 128 x 214 | 4 (2 estados) |
| festa/festa-pista-led.png | Piso de LED | chão (pisável) | 1x1 | 128 x 66 | 4 (2 estados) |
| festa/festa-mesa-doces.png | Mesa de doces | chão | 2x1 | 192 x 136 | 2 |
| festa/festa-presente.png | Presente | chão | 1x1 | 128 x 94 | 2 |
| festa/festa-presente-grande.png | Presentão | chão | 1x1 | 128 x 114 | 2 |
| festa/festa-pinhata.png | Pinhata de estrela | chão | 1x1 | 128 x 184 | 2 |
| festa/festa-microfone-karaoke.png | Karaokê | chão | 1x1 | 128 x 134 | 2 |
| festa/festa-maquina-fumaca.png | Máquina de fumaça | chão | 1x1 | 128 x 104 | 4 (2 estados) |
| festa/festa-bandeirinhas.png | Bandeirinhas | parede | 2 de parede | 128 x 94 | 2 |
| festa/festa-faixa-parabens.png | Faixa de parabéns | parede | 2 de parede | 128 x 100 | 2 |
| festa/festa-pisca-pisca.png | Pisca-pisca | parede | 1 de parede | 64 x 56 | 4 (2 estados) |

### iluminação (15)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| iluminacao/iluminacao-abajur-mesa.png | Abajur de mesa | chão | 1x1 | 128 x 104 | 4 (2 estados) |
| iluminacao/iluminacao-luminaria-arco.png | Luminária de arco | chão | 1x1 | 128 x 194 | 4 (2 estados) |
| iluminacao/iluminacao-luminaria-tripe.png | Luminária tripé | chão | 1x1 | 128 x 176 | 4 (2 estados) |
| iluminacao/iluminacao-lampada-lava.png | Luminária de lava | chão | 1x1 | 128 x 108 | 4 (2 estados) |
| iluminacao/iluminacao-poste.png | Poste de rua | chão | 1x1 | 128 x 224 | 4 (2 estados) |
| iluminacao/iluminacao-lampiao.png | Lampião | chão | 1x1 | 128 x 104 | 4 (2 estados) |
| iluminacao/iluminacao-vela.png | Vela | chão | 1x1 | 128 x 94 | 4 (2 estados) |
| iluminacao/iluminacao-candelabro.png | Candelabro | chão | 1x1 | 128 x 124 | 4 (2 estados) |
| iluminacao/iluminacao-luz-neon-azul.png | Tubo de neon azul | chão | 1x1 | 128 x 164 | 4 (2 estados) |
| iluminacao/iluminacao-cubo-led.png | Cubo de LED | chão | 1x1 | 128 x 98 | 4 (2 estados) |
| iluminacao/iluminacao-arandela.png | Arandela | parede | 1 de parede | 64 x 72 | 4 (2 estados) |
| iluminacao/iluminacao-tocha-parede.png | Tocha de parede | parede | 1 de parede | 64 x 82 | 4 (2 estados) |
| iluminacao/iluminacao-fita-led.png | Fita de LED | parede | 2 de parede | 128 x 74 | 4 (2 estados) |
| iluminacao/iluminacao-neon-gato.png | Neon de gatinho | parede | 1 de parede | 64 x 88 | 4 (2 estados) |
| iluminacao/iluminacao-neon-coracao.png | Neon de coração | parede | 1 de parede | 64 x 82 | 4 (2 estados) |

### plantas (15)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| plantas/plantas-samambaia.png | Samambaia | chão | 1x1 | 128 x 120 | 2 |
| plantas/plantas-costela-adao.png | Folhagem grande | chão | 1x1 | 128 x 134 | 2 |
| plantas/plantas-cacto.png | Cacto | chão | 1x1 | 128 x 124 | 2 |
| plantas/plantas-cacto-mini.png | Cactinho | chão | 1x1 | 128 x 94 | 2 |
| plantas/plantas-suculenta.png | Suculenta | chão | 1x1 | 128 x 86 | 2 |
| plantas/plantas-palmeira.png | Palmeira de vaso | chão | 1x1 | 128 x 174 | 2 |
| plantas/plantas-bambu.png | Bambu | chão | 1x1 | 128 x 174 | 2 |
| plantas/plantas-vaso-flores-vermelhas.png | Vaso de flores vermelhas | chão | 1x1 | 128 x 114 | 2 |
| plantas/plantas-vaso-flores-amarelas.png | Vaso de flores amarelas | chão | 1x1 | 128 x 114 | 2 |
| plantas/plantas-girassol.png | Girassol | chão | 1x1 | 128 x 154 | 2 |
| plantas/plantas-bonsai.png | Bonsai | chão | 1x1 | 128 x 104 | 2 |
| plantas/plantas-arvore-vaso.png | Arvorezinha de vaso | chão | 1x1 | 128 x 164 | 2 |
| plantas/plantas-trepadeira.png | Trepadeira | parede | 1 de parede | 64 x 152 | 2 |
| plantas/plantas-vaso-suspenso.png | Vaso suspenso | parede | 1 de parede | 64 x 102 | 2 |
| plantas/plantas-jardim-vertical.png | Jardim vertical | parede | 2 de parede | 128 x 154 | 2 |

### quadros e parede (17)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| quadros/quadros-paisagem.png | Quadro de paisagem | parede | 1 de parede | 64 x 92 | 2 |
| quadros/quadros-por-do-sol.png | Quadro pôr do sol | parede | 1 de parede | 64 x 92 | 2 |
| quadros/quadros-abstrato.png | Quadro abstrato | parede | 1 de parede | 64 x 104 | 2 |
| quadros/quadros-grande-mar.png | Quadrão do mar | parede | 2 de parede | 128 x 134 | 2 |
| quadros/quadros-retrato-duda.png | Retrato da Duda | parede | 1 de parede | 64 x 98 | 2 |
| quadros/quadros-foto-casal.png | Foto do casal | parede | 1 de parede | 64 x 82 | 2 |
| quadros/quadros-disco-ouro.png | Disco de ouro | parede | 1 de parede | 64 x 92 | 2 |
| quadros/quadros-placa-play.png | Placa de inscritos Ximindi TV | parede | 1 de parede | 64 x 98 | 2 |
| quadros/quadros-relogio-gato.png | Relógio de gatinho | parede | 1 de parede | 64 x 102 | 2 |
| quadros/quadros-espelho-sol.png | Espelho sol | parede | 1 de parede | 64 x 92 | 2 |
| quadros/quadros-prateleira-livros.png | Prateleira de livros | parede | 1 de parede | 64 x 62 | 2 |
| quadros/quadros-prateleira-plantas.png | Prateleira com vasinhos | parede | 1 de parede | 64 x 66 | 2 |
| quadros/quadros-tv-parede.png | TV de parede | parede | 2 de parede | 128 x 128 | 4 (2 estados) |
| quadros/quadros-mapa-mundi.png | Mapa-múndi | parede | 2 de parede | 128 x 128 | 2 |
| quadros/quadros-calendario.png | Calendário | parede | 1 de parede | 64 x 82 | 2 |
| quadros/quadros-guitarra.png | Guitarra pendurada | parede | 1 de parede | 64 x 128 | 2 |
| quadros/quadros-chapeus.png | Cabide de chapéus | parede | 1 de parede | 64 x 68 | 2 |

### utensílios (26)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| utensilios/utensilios-prato-comida.png | Prato de comida | chão | 1x1 | 128 x 76 | 2 |
| utensilios/utensilios-pilha-pratos.png | Pilha de pratos | chão | 1x1 | 128 x 80 | 2 |
| utensilios/utensilios-xicara.png | Xícara de café | chão | 1x1 | 128 x 76 | 2 |
| utensilios/utensilios-bule.png | Bule de chá | chão | 1x1 | 128 x 86 | 2 |
| utensilios/utensilios-panela.png | Panela | chão | 1x1 | 128 x 82 | 2 |
| utensilios/utensilios-frigideira.png | Frigideira com ovo | chão | 1x1 | 128 x 72 | 2 |
| utensilios/utensilios-liquidificador.png | Liquidificador | chão | 1x1 | 128 x 98 | 2 |
| utensilios/utensilios-torradeira.png | Torradeira | chão | 1x1 | 128 x 84 | 2 |
| utensilios/utensilios-cafeteira.png | Cafeteira | chão | 1x1 | 128 x 94 | 4 (2 estados) |
| utensilios/utensilios-fruteira.png | Fruteira | chão | 1x1 | 128 x 82 | 2 |
| utensilios/utensilios-pizza.png | Pizza | chão | 1x1 | 128 x 70 | 2 |
| utensilios/utensilios-garrafa-suco.png | Jarra de suco | chão | 1x1 | 128 x 88 | 2 |
| utensilios/utensilios-pilha-livros.png | Pilha de livros | chão | 1x1 | 128 x 86 | 2 |
| utensilios/utensilios-livro-aberto.png | Livro aberto | chão | 1x1 | 128 x 70 | 2 |
| utensilios/utensilios-radio.png | Rádio | chão | 1x1 | 128 x 86 | 4 (2 estados) |
| utensilios/utensilios-vitrola.png | Vitrola | chão | 1x1 | 128 x 94 | 4 (2 estados) |
| utensilios/utensilios-telefone.png | Telefone antigo | chão | 1x1 | 128 x 78 | 2 |
| utensilios/utensilios-ventilador.png | Ventilador | chão | 1x1 | 128 x 124 | 4 (2 estados) |
| utensilios/utensilios-aspirador.png | Aspirador | chão | 1x1 | 128 x 114 | 2 |
| utensilios/utensilios-vassoura.png | Vassoura e balde | chão | 1x1 | 128 x 134 | 2 |
| utensilios/utensilios-maquina-lavar.png | Máquina de lavar | chão | 1x1 | 128 x 120 | 4 (2 estados) |
| utensilios/utensilios-tabua-passar.png | Tábua de passar | chão | 2x1 | 192 x 130 | 2 |
| utensilios/utensilios-violao.png | Violão no suporte | chão | 1x1 | 128 x 134 | 2 |
| utensilios/utensilios-globo-terrestre.png | Globo terrestre | chão | 1x1 | 128 x 98 | 2 |
| utensilios/utensilios-mala.png | Mala de viagem | chão | 1x1 | 128 x 104 | 2 |
| utensilios/utensilios-caixas-mudanca.png | Caixas de mudança | chão | 1x1 | 128 x 114 | 2 |

### crianças (14)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| criancas/criancas-berco.png | Berço | chão | 1x2 | 192 x 148 | 2 |
| criancas/criancas-cama-carro.png | Cama carrinho | chão | 1x2 | 192 x 140 | 2 |
| criancas/criancas-bau-brinquedos.png | Baú de brinquedos | chão | 1x1 | 128 x 100 | 2 |
| criancas/criancas-cavalinho.png | Cavalinho de balanço | chão | 1x1 | 128 x 110 | 2 |
| criancas/criancas-blocos.png | Blocos de montar | chão | 1x1 | 128 x 90 | 2 |
| criancas/criancas-trenzinho.png | Trenzinho | chão | 2x1 | 192 x 126 | 2 |
| criancas/criancas-escorregador.png | Escorregador | chão | 1x2 | 192 x 166 | 2 |
| criancas/criancas-piscina-bolinhas.png | Piscina de bolinhas | chão | 2x2 | 256 x 150 | 2 |
| criancas/criancas-mesinha.png | Mesinha infantil | chão | 1x1 | 128 x 82 | 2 |
| criancas/criancas-cadeirinha.png | Cadeirinha | chão | 1x1 | 128 x 98 | 2 |
| criancas/criancas-tenda.png | Cabaninha | chão | 2x2 | 256 x 218 | 2 |
| criancas/criancas-pelucia-gato.png | Pelúcia de gatinho | chão | 1x1 | 128 x 94 | 2 |
| criancas/criancas-mobile.png | Móbile de estrelas | parede | 1 de parede | 64 x 102 | 2 |
| criancas/criancas-lousa.png | Lousinha de giz | parede | 1 de parede | 64 x 88 | 2 |

### pets (12)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| pets/pets-caminha-gato.png | Caminha de gato | chão | 1x1 | 128 x 80 | 2 |
| pets/pets-caminha-redonda.png | Caminha redonda | chão | 1x1 | 128 x 80 | 2 |
| pets/pets-arranhador.png | Arranhador | chão | 1x1 | 128 x 174 | 2 |
| pets/pets-casinha-cachorro.png | Casinha de cachorro | chão | 1x1 | 128 x 128 | 2 |
| pets/pets-tigela-racao.png | Tigela de ração | chão | 1x1 | 128 x 72 | 2 |
| pets/pets-tigela-agua.png | Tigela de água | chão | 1x1 | 128 x 72 | 2 |
| pets/pets-caixa-areia.png | Caixa de areia | chão | 1x1 | 128 x 78 | 2 |
| pets/pets-aquario-peixes.png | Aquário de peixinhos | chão | 1x1 | 128 x 104 | 2 |
| pets/pets-gaiola.png | Gaiola de passarinho | chão | 1x1 | 128 x 154 | 2 |
| pets/pets-bolinha-la.png | Novelo de lã | chão | 1x1 | 128 x 74 | 2 |
| pets/pets-osso.png | Ossinho | chão | 1x1 | 128 x 70 | 2 |
| pets/pets-prateleira-gato.png | Prateleira de gato | parede | 1 de parede | 64 x 62 | 2 |

### estruturas (21)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| estruturas/estruturas-coluna-classica.png | Coluna clássica | chão | 1x1 | 128 x 214 | 2 |
| estruturas/estruturas-coluna-tijolo.png | Pilar de tijolo | chão | 1x1 | 128 x 214 | 2 |
| estruturas/estruturas-coluna-madeira.png | Pilar de madeira | chão | 1x1 | 128 x 214 | 2 |
| estruturas/estruturas-meia-parede.png | Meia parede | chão | 2x1 | 192 x 146 | 2 |
| estruturas/estruturas-parede-inteira.png | Parede divisória | chão | 2x1 | 192 x 226 | 2 |
| estruturas/estruturas-biombo.png | Biombo | chão | 2x1 | 192 x 186 | 2 |
| estruturas/estruturas-divisoria-vidro.png | Divisória de vidro | chão | 2x1 | 192 x 206 | 2 |
| estruturas/estruturas-grade-ferro.png | Grade de ferro | chão | 2x1 | 192 x 156 | 2 |
| estruturas/estruturas-guarda-corpo.png | Guarda-corpo de vidro | chão | 2x1 | 192 x 136 | 2 |
| estruturas/estruturas-corrimao.png | Corrimão de madeira | chão | 2x1 | 192 x 136 | 2 |
| estruturas/estruturas-cerca-viva.png | Cerca viva | chão | 2x1 | 192 x 146 | 2 |
| estruturas/estruturas-portao.png | Portão | chão | 2x1 | 192 x 166 | 2 |
| estruturas/estruturas-arco.png | Arco de passagem | chão | 2x1 | 192 x 236 | 2 |
| estruturas/estruturas-porta.png | Porta de madeira | parede | 1 de parede | 64 x 152 | 4 (2 estados) |
| estruturas/estruturas-porta-vidro.png | Porta de vidro | parede | 1 de parede | 64 x 152 | 4 (2 estados) |
| estruturas/estruturas-degrau.png | Degrau | chão | 1x1 | 128 x 80 | 2 |
| estruturas/estruturas-plataforma.png | Plataforma | chão | 2x2 | 256 x 160 | 2 |
| estruturas/estruturas-escada-decorativa.png | Escada decorativa | chão | 1x2 | 192 x 166 | 2 |
| estruturas/estruturas-escada-espiral.png | Escada espiral decorativa | chão | 2x2 | 256 x 278 | 2 |
| estruturas/estruturas-escada-mao.png | Escada de mão | chão | 1x1 | 128 x 184 | 2 |
| estruturas/estruturas-lareira.png | Lareira de tijolo | chão | 2x1 | 192 x 196 | 4 (2 estados) |

### tema rústico (14)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| rustico/rustico-balcao-madeira.png | Balcão de madeira | chão | 2x1 | 192 x 138 | 2 |
| rustico/rustico-pia-pedra.png | Pia de pedra | chão | 1x1 | 128 x 108 | 2 |
| rustico/rustico-fogao-lenha.png | Fogão a lenha | chão | 2x1 | 192 x 186 | 4 (2 estados) |
| rustico/rustico-mesa-tronco.png | Mesa de tronco | chão | 2x1 | 192 x 124 | 2 |
| rustico/rustico-banco-tronco.png | Banco de tronco | chão | 2x1 | 192 x 114 | 2 |
| rustico/rustico-cadeira-palha.png | Cadeira de palha | chão | 1x1 | 128 x 118 | 2 |
| rustico/rustico-cadeira-balanco.png | Cadeira de balanço | chão | 1x1 | 128 x 124 | 2 |
| rustico/rustico-barril.png | Barril | chão | 1x1 | 128 x 104 | 2 |
| rustico/rustico-lenha.png | Pilha de lenha | chão | 1x1 | 128 x 94 | 2 |
| rustico/rustico-cesto-palha.png | Cesto de palha | chão | 1x1 | 128 x 88 | 2 |
| rustico/rustico-armario-louca.png | Cristaleira rústica | chão | 1x1 | 128 x 184 | 2 |
| rustico/rustico-tapete-trancado.png | Tapete trançado | chão (pisável) | 2x2 | 256 x 128 | 2 |
| rustico/rustico-ferradura.png | Ferradura na parede | parede | 1 de parede | 64 x 62 | 2 |
| rustico/rustico-panelas-penduradas.png | Panelas penduradas | parede | 1 de parede | 64 x 82 | 2 |

### tema medieval (13)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| medieval/medieval-trono.png | Trono | chão | 1x1 | 128 x 174 | 2 |
| medieval/medieval-bau-tesouro.png | Baú do tesouro | chão | 1x1 | 128 x 98 | 4 (2 estados) |
| medieval/medieval-armadura.png | Armadura | chão | 1x1 | 128 x 174 | 2 |
| medieval/medieval-mesa-banquete.png | Mesa de banquete | chão | 3x1 | 256 x 164 | 2 |
| medieval/medieval-banco-pedra.png | Banco de pedra | chão | 2x1 | 192 x 116 | 2 |
| medieval/medieval-braseiro.png | Braseiro de pé | chão | 1x1 | 128 x 124 | 4 (2 estados) |
| medieval/medieval-estante-pergaminhos.png | Estante de pergaminhos | chão | 1x1 | 128 x 174 | 2 |
| medieval/medieval-suporte-armas.png | Suporte de espadas | chão | 1x1 | 128 x 144 | 2 |
| medieval/medieval-cama-real.png | Cama real | chão | 2x2 | 256 x 268 | 2 |
| medieval/medieval-estandarte-vermelho.png | Estandarte vermelho | parede | 1 de parede | 64 x 152 | 2 |
| medieval/medieval-estandarte-azul.png | Estandarte azul | parede | 1 de parede | 64 x 152 | 2 |
| medieval/medieval-escudo.png | Escudo com espadas | parede | 1 de parede | 64 x 92 | 2 |
| medieval/medieval-tocha.png | Tocha medieval | parede | 1 de parede | 64 x 88 | 4 (2 estados) |

### tema plataforma (12)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| plataforma/plataforma-bloco-tijolo.png | Bloco de tijolo | chão | 1x1 | 128 x 128 | 2 |
| plataforma/plataforma-bloco-surpresa.png | Bloco surpresa | chão | 1x1 | 128 x 128 | 4 (2 estados) |
| plataforma/plataforma-bloco-grama.png | Bloco de grama | chão | 1x1 | 128 x 128 | 2 |
| plataforma/plataforma-bloco-pedra.png | Bloco de pedra | chão | 1x1 | 128 x 128 | 2 |
| plataforma/plataforma-moeda.png | Moeda gigante | chão | 1x1 | 128 x 114 | 2 |
| plataforma/plataforma-cano.png | Cano azul-piscina | chão | 1x1 | 128 x 134 | 2 |
| plataforma/plataforma-bandeira.png | Bandeira de chegada | chão | 1x1 | 128 x 224 | 2 |
| plataforma/plataforma-mola.png | Mola | chão | 1x1 | 128 x 94 | 2 |
| plataforma/plataforma-estrela.png | Estrela brilhante | chão | 1x1 | 128 x 114 | 4 (2 estados) |
| plataforma/plataforma-cogumelo.png | Cogumelo roxo gigante | chão | 1x1 | 128 x 124 | 2 |
| plataforma/plataforma-espinhos.png | Espinhos | chão (pisável) | 1x1 | 128 x 78 | 2 |
| plataforma/plataforma-nuvem.png | Nuvem fofa | chão | 2x1 | 192 x 156 | 2 |

### tema aquático (13)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| aquatico/aquatico-aquario-grande.png | Aquário grande | chão | 2x1 | 192 x 176 | 2 |
| aquatico/aquatico-cadeira-concha.png | Cadeira-concha | chão | 1x1 | 128 x 120 | 2 |
| aquatico/aquatico-sofa-concha.png | Sofá-concha | chão | 2x1 | 192 x 156 | 2 |
| aquatico/aquatico-alga.png | Alga alta | chão | 1x1 | 128 x 164 | 2 |
| aquatico/aquatico-coral.png | Coral | chão | 1x1 | 128 x 120 | 2 |
| aquatico/aquatico-bau-pirata.png | Baú afundado | chão | 1x1 | 128 x 100 | 2 |
| aquatico/aquatico-ancora.png | Âncora | chão | 1x1 | 128 x 144 | 2 |
| aquatico/aquatico-bolhas.png | Coluna de bolhas | chão | 1x1 | 128 x 184 | 4 (2 estados) |
| aquatico/aquatico-estrela-mar.png | Estrela-do-mar | chão (pisável) | 1x1 | 128 x 68 | 2 |
| aquatico/aquatico-mesa-agua-viva.png | Mesa água-viva | chão | 1x1 | 128 x 104 | 4 (2 estados) |
| aquatico/aquatico-tapete-areia.png | Tapete de areia | chão (pisável) | 2x2 | 256 x 128 | 2 |
| aquatico/aquatico-janela-submarino.png | Janela de submarino | parede | 1 de parede | 64 x 102 | 2 |
| aquatico/aquatico-rede-pesca.png | Rede de pesca | parede | 2 de parede | 128 x 144 | 2 |

### tema fogo (11)

| Arquivo | Nome | Onde | Pegada | Quadro | Quadros |
|---|---|---|---|---|---|
| fogo/fogo-poca-lava.png | Poça de lava | chão (pisável) | 2x2 | 256 x 132 | 4 (2 estados) |
| fogo/fogo-braseiro.png | Braseiro | chão | 1x1 | 128 x 114 | 4 (2 estados) |
| fogo/fogo-chao-rachado.png | Chão rachado brilhando | chão (pisável) | 1x1 | 128 x 64 | 4 (2 estados) |
| fogo/fogo-rocha-vulcanica.png | Rocha vulcânica | chão | 1x1 | 128 x 114 | 2 |
| fogo/fogo-trono-obsidiana.png | Trono de obsidiana | chão | 1x1 | 128 x 174 | 2 |
| fogo/fogo-fogueira.png | Fogueira | chão | 1x1 | 128 x 114 | 4 (2 estados) |
| fogo/fogo-cristal-magma.png | Cristal de magma | chão | 1x1 | 128 x 134 | 4 (2 estados) |
| fogo/fogo-mesa-basalto.png | Mesa de basalto | chão | 2x1 | 192 x 126 | 2 |
| fogo/fogo-sofa-brasa.png | Sofá brasa | chão | 2x1 | 192 x 152 | 2 |
| fogo/fogo-vulcaozinho.png | Vulcãozinho | chão | 2x2 | 256 x 208 | 4 (2 estados) |
| fogo/fogo-tocha-chamas.png | Tocha de chamas | parede | 1 de parede | 64 x 92 | 4 (2 estados) |
<!-- catalogo:fim -->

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
