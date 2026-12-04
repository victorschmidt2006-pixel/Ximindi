# Plano: editor de quartos e interface do Ximindi

Plano das próximas fases do jogo. Tudo é original do Ximindi: nomes, arte e regras próprias, sem copiar o Habbo nem outro jogo. A arte é provisória, e cada PNG novo entra no `GUIA_ARTE.md` no mesmo PR.

**Como entregamos:** uma etapa de cada vez. Cada etapa vai para o `main` e é publicada no site para o Schmidt testar. Os quartos ficam salvos no `localStorage` por enquanto, num formato JSON que depois vai para o servidor da Fase 3 sem mudanças.

---

## Ordem de entrega

| Etapa | O que entra | Situação |
|---|---|---|
| 1 | Fonte pixel legível em toda a interface. Conferir sentar e deitar | entregue |
| 2 | Menu de ações pelo clique (avatar, outro avatar, móvel), com visual retrô | entregue junto com a etapa 1, para teste |
| 3 | Editor de planta, pisos, paredes, alturas e escadas | entregue para teste |
| 4 | Catálogo, inventário, colocação, empilhamento e itens de parede | |
| 5 | Iluminação e configurações do quarto (acesso, permissões, navegador de quartos) | |
| 6 | Móveis funcionais e sistema de lógica para minigames | |
| 7 | Avatar e visual (guarda-roupa, outfits, efeitos, itens de mão) | futura |
| 8 | Chat avançado | futura |
| 9 | Social (amigos, mensageiro, perfil, grupos, eventos) | futura |
| 10 | Economia (moedas, loja, trocas, raros, presentes) | futura |
| 11 | Conquistas e emblemas | futura |
| 12 | Pets e bots | futura |
| 13 | Áreas públicas e jogos | futura |
| 14 | Extras (câmera, enquetes, moderação) | futura |

---

## 1. Fonte e interface retrô (base de tudo)

- **Fonte:** bitmap gerada da VT323 (licença OFL), com tamanho nativo de 25 px. Ela só aparece em escala inteira (1x no texto, 2x em títulos), sem anti-aliasing. Existe uma versão com contorno de 1 px para textos sobre o cenário. Os arquivos ficam em `ui/fonte/` e são gerados por `tools/fonte/gerar-fonte.cjs`.
- **Kit retrô** (`src/ui/retro.js`):
  - `rText`: texto.
  - `rButton`: botão que afunda, com hover e som.
  - `rWindow`: janela com sombra dura, cantos dentados, textura, título e botão de fechar.
  - `rTabs`: abas.
  - `showTip`: dica (tooltip).
  - `sfx`: sons 8-bit, com opção de desligar que fica salva.
- As peças da interface são PNGs em `ui/retro/`. Cores da Resurrect 64, com destaque em vermelho Ximindi.

## 2. Ações pelo clique

- **Clicar no seu avatar** abre balões ao redor dele:
  - acenar, mandar beijo, dançar (três estilos num submenu), sentar, deitar, rir e apontar;
  - espreguiçar, só para o gato;
  - levantar, quando estiver sentado ou deitado.
- **Clicar em outro avatar** abre: ver perfil (janela retrô), acenar para ele e mandar beijo (o seu avatar se vira para ele). "Adicionar amigo" e "dar presente" aparecem desativados, como "em breve".
- **Clicar num móvel** mostra as ações daquele móvel. O contrato é `ctx.seats` mais `ctx.actions()` (ver `src/furniture/menu.js`).
- Toda ação passa pela conexão da sala (`LocalConnection`), com `{ t: 'action', action, target }`. É a mesma mensagem que o servidor vai repassar no multiplayer.

## 3. Editor de planta, pisos, paredes e alturas (etapa 3)

Situação: **entregue para teste**. Botão "construir" (no topo) abre a janela; "quartos" lista, cria e apaga quartos. O Quarto do Ximindi (tema moderno) é fixo; o construtor funciona nos quartos novos (tema `construtor`).

### Formato do quarto (JSON salvo no navegador, chave `ximindi:quartos`)

```json
{
  "id": "qabc123", "name": "Meu quarto 1", "theme": "construtor", "version": 1,
  "heightmap": ["000112xxxx…", "…"],
  "door": { "gx": 0, "gy": 5 }, "spawn": { "gx": 0, "gy": 5 },
  "floor": "madeira-clara", "floors": { "3,2": "lava" },
  "stairs": { "3,2": { "dir": "NE", "kind": "escada" } },
  "wall": { "paper": "lisa-creme", "height": 4, "thick": false, "hidden": false },
  "base": { "color": "terra", "size": 1 },
  "grid": false,
  "furniture": []
}
```

- **Planta:** grade fixa de 20 x 20; cada caractere é um tile. `x` = sem piso, `0` a `9` = altura. Lido por `src/iso/Room.js`.
- **Formas prontas** (`src/rooms/storage.js`): tamanhos pequeno 6x6, médio 10x10, grande 14x14, enorme 20x20; formas quadrado, em L, em U, corredor, ilhas e livre. Pincel e borracha põem e tiram tiles um por um (dá para arrastar).
- **Porta:** ferramenta "porta" num piso encostado na parede do fundo. Os personagens chegam nela. Se o piso da porta some, ela pula sozinha para outro tile de parede.
- **Alturas:** subir, descer e "nível" (pinta uma altura escolhida). Palco, mezanino e piscina rebaixada são só tiles em alturas diferentes. Pisos elevados mostram as laterais com a cor do piso.
- **Escadas e rampas:** clique no piso de baixo encostado num piso 1 nível acima; clicar de novo gira entre as direções possíveis. O caminho (`Pathfinder` + `Room.canStep`) só sobe ou desce 1 nível por escada/rampa, e o avatar sobe suave (z interpolado no `Actor`). Escada que perde o degrau de cima some.
- **Paredes:** aparecem no primeiro tile de cada linha (esquerda) e de cada coluna (direita), com o topo nivelado acima do piso mais alto da borda. Altura 2 a 8 faixas de 32 px, fina ou grossa, ou escondidas. 24 papéis de parede.
- **Base (maquete):** espessura 0 a 2 e 5 cores, aparece embaixo das bordas da frente.
- **Pisos:** 19 tipos (madeiras, tacos, azulejos, carpetes, grama, areia, pedra, mármore, metal, xadrez, gelo, água e lava animadas). Pintar tile a tile ou o quarto todo. Efeitos de água, lava e gelo ficam para a etapa 6.
- **Interface:** janela retrô "construtor de quartos" com abas planta, piso, parede, altura e quarto (renomear, grade, centralizar câmera). Desfazer/refazer com botões e Ctrl+Z / Ctrl+Y. Tudo salva sozinho.
- **Câmera:** botão direito do mouse arrasta, setas movem, rodinha aproxima/afasta (100% ou 50%). Quartos grandes abrem em 50%.
- **Código:** `src/rooms/RoomShell.js` (desenha a casca), `src/rooms/buildCatalog.js` (pisos e papéis), `src/rooms/storage.js` (salvar, formas), `src/editor/ops.js` (operações testadas em `tests/editor.test.js`), `src/editor/EditorScene.js` (janela), `src/editor/roomsWindow.js` (meus quartos).

## 4. Catálogo, inventário e colocação (etapa 4)

- **Definição de móvel** (`src/themes/<tema>/` mais o catálogo central): id, nome, tema, categoria, pegada (w x h), altura de empilhar, se bloqueia, assentos, ações, luz e quadros por direção (4 direções: SE, SW, NE, NW).
- **Categorias:** sala, quarto, cozinha, banheiro, escritório/gamer, jardim, piscina, festa, iluminação, decoração e pets.
- **Temas:** moderno, rústico, medieval, plataforma, aquático e fogo, com espaço para outros.
- **Primeiro lote:** pelo menos 60 móveis provisórios, cerca de 10 por tema, incluindo tapetes de vários tamanhos, plantas e luminárias.
- **Catálogo:** janela retrô com abas de categoria, filtro por tema, busca, grade de itens (`slot.png`) e prévia do item girando nas 4 direções.
- **Inventário:** guarda o que foi comprado ou retirado do quarto. Por enquanto tudo é grátis; moedas podem vir depois.
- **Colocação:** fantasma do móvel seguindo o mouse, verde se cabe e vermelho se não. Dá para girar (tecla R), mover (arrastar), guardar (volta ao inventário), selecionar vários itens (Shift ou retângulo) e mover o grupo.
- **Empilhar:** cada móvel tem "altura de topo", e o de cima pousa nessa altura. Uma ferramenta de altura fina permite ajustar em passos de 1/4 de nível. A profundidade de desenho considera a altura.
- **Itens de parede:**
  - janelas com vistas (cidade, praia, floresta, espaço, chuva) e luz entrando;
  - quadros, pôsteres, prateleiras, relógios, espelhos, TVs de parede, neons, bandeiras e cortinas;
  - posição livre ao longo da parede (`{ lado, offset, altura }`).

## 5. Iluminação e configurações (etapa 5)

- **Regulador de luz do quarto:** brilho, cor (tinta) e efeitos (pulsar, disco, aurora). O sistema atual de luzes (`src/lighting/LightingSystem.js`) já suporta luzes pontuais. Neons, velas e lareiras ganham luz própria.
- **Fundo/céu atrás do quarto:** cor ou PNG (noite estrelada, pôr do sol, espaço).
- **Configurações:** nome, descrição, categoria, miniatura (captura do quarto), acesso (aberto, campainha, senha ou fechado), permissão de construir para amigos e máximo de visitantes.
- **Navegador de quartos:** janela com abas Públicos, Populares, Amigos e Meus. Localmente lista só os quartos salvos; no servidor vira lista real.

## 6. Móveis funcionais e "Lógica Ximindi" (etapa 6)

- **Móveis funcionais:**
  - portas e portões (abrem e fecham, bloqueiam ou liberam o tile);
  - teleportes em pares, no mesmo quarto ou em outro;
  - esteiras que movem avatares e itens;
  - pisos que mudam de cor ao pisar;
  - placas de pressão;
  - dados, roleta, placar e cronômetro.
- **Nuvem de Balões:** minigame com cores e regras configuradas pelo dono do quarto.
- **Lógica Ximindi** (criar jogos sem código): blocos colocados no quarto e ligados entre si.
  - **Gatilhos:** ao pisar, ao clicar, ao dizer uma palavra, a cada X segundos, ao entrar no quarto.
  - **Efeitos:** teleportar, mover item, trocar estado de um móvel, dar ponto, tirar vida, mostrar mensagem.
  - **Condições:** se tem item, se está em tal tile, se o placar passou de X, se é o dono.
  - Cada bloco tem uma janela retrô de configuração. As ligações ficam salvas no JSON do quarto (`logica: [...]`).
  - O motor roda num "relógio" de 100 ms, igual no cliente e (depois) no servidor.

---

# Etapas futuras (depois da etapa 6)

Pedidas pelo Schmidt em 04/12/2026. Ficam registradas aqui e só começam depois que a etapa 6 estiver pronta.

## 7. Avatar e visual
- Guarda-roupa completo:
  - corpo, tom de pele, rosto, cabelo e barba;
  - roupas (camiseta, calça, sapato, jaqueta, chapéu, acessórios);
  - troca de cores, usando o sistema de rampas que já existe em `src/avatars/assets.js`.
- Salvar visuais favoritos (outfits).
- Efeitos de avatar (brilho, fogo, aura, raio, nuvem), alguns raros.
- Itens de mão recebidos de móveis: bebidas, comidas, flores e sorvete.
- Sentar no chão, andar mais rápido com duplo clique e olhar para quem está falando.

## 8. Chat avançado
- Estilos de balão escolhíveis (cores e formatos).
- Comandos com dois-pontos (`:dançar`, `:sentar`, `:acenar`), além dos `/comandos` atuais.
- Gritar (já existe `/gritar`), sussurrar para uma pessoa só e histórico completo do chat.
- Filtro de palavrão configurável.

## 9. Social
- Lista de amigos com status online e "seguir até o quarto".
- Mensageiro privado entre amigos.
- Perfil do jogador: lema, emblemas, data de entrada e quartos dele. A janela de perfil atual vira a base.
- Grupos/clubes com emblema próprio, quarto-sede e fórum simples.
- Eventos: criar um evento no quarto, que aparece em destaque no navegador de quartos.

## 10. Economia
- Moedas do jogo e recompensa diária por entrar.
- Loja/catálogo com preços e páginas temáticas.
- Trocas seguras entre jogadores, numa janela de troca com confirmação dupla.
- Itens raros e limitados, com numeração (ex.: 12/100).
- Presentes embrulhados com mensagem.

## 11. Conquistas e emblemas
- Conquistas por atividade: decorar, fazer amigos, jogar minigames e tempo online.
- Emblemas para exibir no perfil.
- Ranking de quartos e de jogadores.

## 12. Pets e bots
- Pets que seguem o dono, comem, dormem e fazem truques. O gatinho Ximindi é o pet especial.
- Bots que o dono coloca no quarto: garçom que entrega bebida, recepcionista que dá boas-vindas e bot de frases.

## 13. Áreas públicas e jogos
- Lobby público de entrada, praça, café e piscina pública.
- Minigames oficiais: corrida, pega-pega, guerra de bolas de neve e quiz.
- Jukebox com músicas 8-bit e um compositor simples de músicas.

## 14. Extras
- Câmera: tirar foto do quarto e salvar ou compartilhar.
- Enquetes no quarto.
- Ferramentas de moderação para o dono do quarto: silenciar, expulsar, banir e ver denúncias. Parte disso já estava prevista para as ferramentas de admin do dono.

Regra para todas as etapas: nomes e arte ORIGINAIS do Ximindi, arte provisória substituível em `assets/` e listada no `GUIA_ARTE.md`.

---

## Arquitetura comum

- **Comandos do editor:** toda alteração (pintar tile, colocar móvel) é um comando com `aplicar()` e `desfazer()`. Isso dá desfazer/refazer de graça e, no multiplayer, vira a mensagem enviada ao servidor.
- **Salvar:** `src/rooms/storage.js` lê e grava o JSON no `localStorage` (`ximindi:quartos`). A mesma interface depois fala com o servidor.
- **Arte:** cada piso, parede, móvel e item de interface novo é um PNG em `public/assets/` e uma linha no `GUIA_ARTE.md`.
