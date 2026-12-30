# Magnumon 2.0

**Magnumon** é um RPG pixel art de mundo aberto construído em **HTML5 Canvas + ES Modules puros** (zero bibliotecas externas, zero inline scripts/styles, 100% compatível com CSP estrita) para rodar leve no navegador — tanto standalone quanto no portal **SLT Games** (`https://softwares.smellsliketech.com.br/games/magnumon/`).

## Novidades da Edição 2.0

### 1. Gráficos, Ambiente, Clima e Iluminação
- **Sombras dinâmicas**: herói, NPCs, árvores, placas e lampiões projetam sombras suaves no chão cujo ângulo acompanha a posição do sol ao longo do dia.
- **Biomas mais vivos**: variações de árvores (carvalhos, pinheiros floridos na Floresta, palmeiras na Costa Azul, árvores retorcidas no Pântano), grama alta animada ao vento, água com ondulação e reflexo de céu/lua, picos nevados, cratera vulcânica incandescente, cogumelos luminosos e runas místicas.
- **Ciclo Dia/Noite & Clima por região**: transição suave entre Alvorada, Dia, Entardecer e Noite + clima regional (chuva na Floresta, tempestade com relâmpagos em Cidade Faísca, neve no Pico Glacial, neblina e esporos no Pântano, brasas no Deserto/Vulcão, aurora no Vale Místico e vaga-lumes à noite).
- **Iluminação dinâmica**: lampiões urbanos, janelas acesas ao anoitecer, brilho nos Centros Magnumon, M-Marts, Ginásios, Palácio da Liga M, lava vulcânica e Lanterna Cristalina do jogador.

### 2. Roteiro, Diálogos e Missões ("A Convergência de Magnia")
- **História coerente e progressiva** acompanhando o protagonista, o arco de evolução do **Rival Kai**, os **8 Líderes de Ginásio**, o **Quarteto dos Magnum** e o despertar de **Magnumius (#164)**.
- **Sistema de Missões**: 11 capítulos da história principal com indicador de objetivo ativo no HUD + 6 missões secundárias com progresso e recompensas resgatáveis (M-Bolas, itens e M-Moedas).
- Diálogos naturais e completamente bilíngues (**PT-BR** e **EN**).

### 3. Habilidades / Moves e VFX de Batalha
- **80 habilidades temáticas** divididas nas 4 categorias (**Ofensivo**, **Especial**, **Restauratório** e **Assistencial**) com conjuntos exclusivos para iniciais, evoluções, guardiões e maior variedade entre os 164 Magnumons.
- **Motor dedicado de VFX (`src/engine/vfx.js`)**: 22 estilos visuais (lâminas, garras, ondas, chamas, relâmpagos, nevasca, feixes, meteoros, aura, escudo, cura, etc.), glow em golpes especiais, flashes sutis, screen shake configurável, popups flutuantes de dano/cura/boosts, badges de estágios de atributos e auras de status persistentes.

### 4. Experiência de Página Dedicada e Configurações Completas
- **Landing Page dedicada (`index.html`)** com vitrine pixel art animada, botão grande **"Jogar"** e acesso antecipado às **Configurações**.
- **Página de Jogo em Tela Cheia (`play.html`)** dedicada (não mais embutida dentro de outra página), com suporte real à **Fullscreen API** e saída nativa pela tecla **ESC**.
- **Menu de Configurações em 6 abas** (acessível antes e durante o jogo, persistido localmente):
  - **Qualidade**: Baixa, Média, Alta + controles individuais de sombras, clima e iluminação.
  - **Idioma**: Português (BR) e English em tempo real.
  - **Jogabilidade**: velocidade de texto (typewriter), animações e velocidade de batalha, ciclo dia/noite (Auto/Dia/Entardecer/Noite), auto-save e HUD de objetivo.
  - **Controles**: remapeamento livre de todas as teclas + D-Pad virtual (Automático / Sempre Visível / Oculto).
  - **Áudio**: volume mestre, música e SFX independentes + mudo.
  - **Geral**: tela cheia, contador de FPS/clima, screen shake, movimento reduzido e restauração de padrões/save.

## Arquitetura Modular

- `index.html` + `src/landing.js`: página de entrada com botão **Jogar** e pré-configurações.
- `play.html` + `src/magnumon.js`: página dedicada em tela cheia e orquestrador principal (`mountMagnumon`).
- `src/data/`: `types.js`, `moves.js`, `species.js`, `items.js`, `world-data.js`, `story.js`, `i18n.js`.
- `src/engine/`: `state.js`, `settings.js`, `audio.js`, `sprites.js`, `environment.js`, `vfx.js`, `battle.js`, `overworld.js`, `renderer.js`, `ui-settings.js`.

## Desenvolvimento e Validação

```bash
npm test
npm run build
npm run verify
```
