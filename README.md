# Ximindi

Jogo social isométrico em pixel art (arte atual provisória; a final entra trocando os PNGs, veja `GUIA_ARTE.md`), feito com [Phaser](https://phaser.io) e rodando no navegador. Ximindi é também o canal **Ximindi TV**: o jogo e o canal são uma marca só.

![Tela de carregamento](docs/tela-carregamento.png)

## Jogar online

**https://victorschmidt2006-pixel.github.io/Ximindi/**

Cada push na `main` publica sozinho pelo GitHub Actions (`.github/workflows/deploy.yml`). Na primeira vez, ative em *Settings > Pages > Source: GitHub Actions*.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run build` | Gera a versão final em `dist/` (pronta para o GitHub Pages) |
| `npm run preview` | Abre a versão de `dist/` localmente |
| `npm run sprites:provisorios` | Gera de novo a arte PROVISÓRIA (sobrescreve os PNGs; não rode depois de colocar a arte final) |
| `npm test` | Testa a matemática isométrica, o pathfinding, o minijogo e se todos os PNGs existem |

No jogo: clique no chão para andar; botão no canto (ou tecla **N**) alterna dia/noite.

## Estrutura

```
STYLE.md                 guia de estilo (paleta, proporções, tiles, clima)
GUIA_ARTE.md             lista de TODOS os sprites (arquivo, tamanho, quadros, direções)
docs/referencias/        imagens de referência (mascote, personagens)
public/assets/           todos os PNGs do jogo: personagens/ moveis/ cenario/ efeitos/ ui/
tools/sprites/           scripts que geram a arte provisória
src/
  main.js                configuração do Phaser
  art/palette.js         paleta Resurrect 64 (nomes -> cores)
  iso/                   grade isométrica: conversões, profundidade, A*, Room
  scenes/                Boot -> Loading -> Room (+ UI por cima)
  themes/                registro de temas; um tema por pasta (modern/, ...)
  rooms/                 definição dos quartos (heightmap, móveis, porta)
  lighting/              dia/noite e iluminação
  avatars/               avatares (casal) e gato do dono
  furniture/             objetos vivos (PC gamer)
```

### Adicionar um tema novo

1. Crie `src/themes/<id>/index.js` exportando um objeto de tema (formato documentado em `src/themes/registry.js`).
2. Registre em `src/themes/index.js`.
3. Gere os sprites do tema com um script em `tools/sprites/` salvando em `public/assets/cenario/<id>/` e `public/assets/moveis/<id>/`, e liste os arquivos no `GUIA_ARTE.md`.

## Roteiro

- **Fase 1 (agora):** guia de estilo, carregamento, quarto moderno, avatares (comum e do dono), PC gamer, móveis, dia/noite.
- **Fase 2:** outros temas (rústico, medieval, plataforma, aquático, fogo), catálogo de móveis (colocar, girar, mover), gatinho como pet.
- **Fase 3:** multiplayer com chat em balões, servidor em plano grátis, publicação no GitHub Pages.
