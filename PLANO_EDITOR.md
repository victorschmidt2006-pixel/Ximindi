# Plano: editor de quartos e interface do Ximindi

Plano das próximas fases do jogo. Tudo é original do Ximindi: nomes, arte e regras próprias, sem copiar o Habbo nem outro jogo. A arte é provisória, e cada PNG novo entra no `GUIA_ARTE.md` no mesmo PR.

**Como entregamos:** uma etapa de cada vez. Cada etapa vai para o `main` e é publicada no site para o Schmidt testar. Os quartos ficam salvos no `localStorage` por enquanto, num formato JSON que depois vai para o servidor da Fase 3 sem mudanças.

---

## Ordem de entrega

| Etapa | O que entra | Situação |
|---|---|---|
| 1 | Fonte pixel legível em toda a interface. Conferir sentar e deitar | entregue |
| 2 | Menu de ações pelo clique (avatar, outro avatar, móvel), com visual retrô | entregue junto com a etapa 1, para teste |
| 3 | Editor de planta, pisos, paredes, alturas e escadas | próxima |
| 4 | Catálogo, inventário, colocação, empilhamento e itens de parede | |
| 5 | Iluminação e configurações do quarto (acesso, permissões, navegador de quartos) | |
| 6 | Móveis funcionais e sistema de lógica para minigames | |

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

### Formato do quarto (JSON salvo)

```json
{
  "id": "quarto-123", "nome": "Meu quarto", "versao": 1,
  "planta": ["xx0000", "x00000", "011100"],
  "porta": { "gx": 0, "gy": 2, "lado": "esquerda" },
  "piso": { "padrao": "madeira-clara", "tiles": { "3,2": "azulejo-azul" } },
  "parede": { "estampa": "listras-vinho", "altura": 3, "espessura": 1, "esconder": false },
  "base": { "espessura": 1, "cor": "terra" },
  "itens": [], "itensParede": [], "luz": {}, "config": {}
}
```

- **Planta:** cada caractere é um tile. `x` significa sem piso, e `0` a `9` é a altura do piso. O motor atual (`src/iso/Room.js`, `heightmap`) já lê esse formato.
- **Formas:** um pincel desenha e apaga tiles um por um. Há modelos prontos de tamanho (pequeno 6x6, médio 10x10, grande 16x16, enorme 24x24) e de formato (L, U, corredor, ilha, livre).
- **Porta:** é escolhida clicando numa borda de parede. O avatar nasce nela.
- **Alturas:** o pincel de altura sobe ou desce de 0 a 9. Palco, mezanino e piscina rebaixada são só tiles mais altos ou mais baixos.
- **Escadas e rampas:**
  - Um tile marcado como escada liga duas alturas vizinhas.
  - O pathfinding (`src/iso/Pathfinder.js`) passa a aceitar subir ou descer 1 nível só por escada ou rampa. Hoje ele não olha a altura.
  - O avatar sobe e desce de forma suave, e o `z` dele é interpolado no `Actor`.
- **Paredes:**
  - Acompanham a altura do piso da borda.
  - Altura e espessura são ajustáveis, e as paredes podem ser escondidas.
  - A base tem estilo "maquete", com a borda lateral do chão aparecendo.
- **Pisos:** madeira, azulejo, carpete, grama, areia, pedra, água, lava e gelo, cada um um PNG de tile 128x64 em `cenario/pisos/`. Também dá para pintar tiles individuais. Água, lava e gelo têm animação (quadros) e regras: lava não deixa pisar e gelo escorrega, o que fica para a etapa 6.
- **Papéis de parede:** dezenas de estampas e cores em `cenario/paredes/` (PNG por lado, esquerda e direita).
- **Interface:** uma janela retrô "Construir" com abas Planta, Piso, Parede e Altura. Tem grade de ajuda opcional e desfazer/refazer (pilha de comandos, Ctrl+Z e Ctrl+Y).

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

## Arquitetura comum

- **Comandos do editor:** toda alteração (pintar tile, colocar móvel) é um comando com `aplicar()` e `desfazer()`. Isso dá desfazer/refazer de graça e, no multiplayer, vira a mensagem enviada ao servidor.
- **Salvar:** `src/rooms/storage.js` lê e grava o JSON no `localStorage` (`ximindi:quartos`). A mesma interface depois fala com o servidor.
- **Arte:** cada piso, parede, móvel e item de interface novo é um PNG em `public/assets/` e uma linha no `GUIA_ARTE.md`.
