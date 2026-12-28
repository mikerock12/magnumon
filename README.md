# Magnumon

**Magnumon** é um RPG de captura e batalha em **pixel art** e **mundo aberto**, inspirado nos clássicos jogos portáteis de Pokémon, construído em **HTML5 Canvas + ES Modules puros** (sem bibliotecas externas) para rodar direto no navegador com máxima leveza — inclusive dentro do portal **SLT Games** (`https://softwares.smellsliketech.com.br/games/magnumon/`).

## Recursos Principais

- **164 Magnumons exclusivos** (`#001` a `#164`), divididos em dois grupos:
  - **82 Espécies Leves** (`#001`–`#082`): ideais para começar a jornada, incluindo os três parceiros iniciais **Polvix** (Água), **Tauruno** (Lutador) e **Besorvo** (Inseto).
  - **82 Espécies Desafiadoras** (`#083`–`#164`): mais raras e poderosas, espalhadas por cavernas, vulcões, pântanos, picos glaciais, ruínas místicas e a Ilha dos Desafiadores, culminando no lendário **#164 Magnumius**.
- **Mundo aberto contínuo em pixel art (`120 × 90` tiles)**: 10 regiões conectadas (Vila Aurora, Vila Verdejante, Porto Maré, Cidade Faísca, Serra Rocha, Deserto Âmbar, Vila Sombra, Pico Glacial, Vale Místico e Ilha dos Desafiadores), com Centros Magnumon (cura + Box PC), M-Marts e viagem rápida pelo **Mapa de Magnia**.
- **Batalha por turnos clássica** com painel de 4 opções: **Batalha**, **Item**, **Magnumon** e **Fugir**.
- **4 categorias de ataque**:
  - **Ofensivo**: ataques diretos/físicos que causam dano.
  - **Especial**: poderes psíquicos, mágicos e elementais.
  - **Restauratório**: recuperam HP e curam efeitos negativos (**Envenenado**, **Queimando**, **Paralisado** e **Congelado**).
  - **Assistencial**: aumentam atributos do Magnumon durante a batalha.
- **3 categorias de itens**: **Itens Comuns** (poções, antídotos, reviver, éter), **M-Bolas** (M-Bola, Super M-Bola, Ultra M-Bola e Magnum-Bola) e **Itens Chave** (Magnudex, Mapa de Magnia, Botas Turbo, Porta-Insígnias, Prancha Maré, Lanterna Cristalina e Passe da Liga M).
- **Jornada completa**: treinadores pelo caminho, encontros selvagens, **8 Líderes de Ginásio** (cada um de um tipo diferente), encontros recorrentes com o **Rival Kai**, o **Quarteto dos Magnum** na **Liga M** e a batalha final contra o Rival Campeão para conquistar o título de **Mestre dos Magnumons**.
- **Ultra leve e compatível com CSP estrita**: zero scripts/estilos inline, áudio chiptune 8-bit sintetizado via Web Audio API, controles por teclado, mouse e toque (D-Pad + A/B), e salvamento automático local.

## Controles

| Ação | Teclado | Mouse / Toque |
| --- | --- | --- |
| Mover | Setas ou `W A S D` | D-Pad virtual |
| Correr (Botas Turbo) | Segurar `Shift` | Segurar `B` |
| Interagir / Confirmar | `Z`, `Enter` ou `Espaço` | Botão `A` ou clique |
| Voltar / Fechar | `X` ou `Esc` | Botão `B` |
| Mapa de Magnia | `M` | Botão `Mapa / Viagem` |

## Desenvolvimento e Validação

```bash
npm test
npm run build
npm run verify
```
