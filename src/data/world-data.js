// Mundo Aberto Contínuo de Magnia (120 x 90 tiles)
// Contém 10 regiões interligadas, 8 Líderes de Ginásio (cada um de um tipo diferente),
// Centros Magnumon, M-Marts, Treinadores de rota, encontros com o Rival Kai,
// Quarteto dos Magnum e o Palácio da Liga M (batalha final contra o Rival Campeão).

export const MAP_W = 120;
export const MAP_H = 90;

// Códigos de tile (compactos em Uint8Array)
export const T = {
  GRASS:      0,  // Grama caminhável
  TALL_GRASS: 1,  // Grama alta (encontros selvagens!)
  PATH:       2,  // Estrada de terra/pedra
  WATER:      3,  // Água (atravessável com Prancha Maré)
  DEEP_WATER: 4,  // Água profunda (borda do mapa)
  TREE:       5,  // Árvore bloqueio
  SAND:       6,  // Areia do deserto / praia
  SAND_WILD:  7,  // Areia com pegadas (encontros deserto)
  SNOW:       8,  // Neve caminhável
  SNOW_WILD:  9,  // Neve funda (encontros glacial)
  ROCK_FLOOR: 10, // Piso de caverna/rocha
  ROCK_WILD:  11, // Rocha com cristais (encontros caverna)
  WALL:       12, // Parede de prédio
  ROOF_RED:   13, // Telhado Centro Magnumon
  ROOF_BLUE:  14, // Telhado M-Mart / Lab
  ROOF_GOLD:  15, // Telhado Ginásio / Liga M
  DOOR:       16, // Porta interativa
  BRIDGE:     17, // Ponte sobre água
  SWAMP:      18, // Solo de pântano
  SWAMP_WILD: 19, // Mato de pântano (encontros)
  MYSTIC:     20, // Solo místico
  MYSTIC_WILD:21, // Cristais místicos (encontros)
  FLOWER:     22, // Flores decorativas
  SIGN:       23, // Placa interativa
  MOUNTAIN:   24, // Montanha/rochedo bloqueio
  LAVA:       25  // Lava decorativa vulcão
};

export const SOLID_TILES = new Set([
  T.DEEP_WATER, T.TREE, T.WALL, T.ROOF_RED, T.ROOF_BLUE, T.ROOF_GOLD, T.MOUNTAIN, T.LAVA
]);

export const WILD_TILES = new Set([
  T.TALL_GRASS, T.SAND_WILD, T.SNOW_WILD, T.ROCK_WILD, T.SWAMP_WILD, T.MYSTIC_WILD
]);

export const REGIONS = [
  { id: 'prado',    name: 'Vila Aurora & Prado Brisa', x1: 0,  y1: 58, x2: 38, y2: 89, biome: 'prado',    lvMin: 3,  lvMax: 8,  fastTravel: { x: 14, y: 76 } },
  { id: 'floresta', name: 'Vila Verdejante & Floresta',x1: 0,  y1: 30, x2: 38, y2: 57, biome: 'floresta', lvMin: 7,  lvMax: 14, fastTravel: { x: 18, y: 46 } },
  { id: 'costa',    name: 'Porto Maré & Costa Azul',   x1: 39, y1: 58, x2: 78, y2: 89, biome: 'costa',    lvMin: 11, lvMax: 18, fastTravel: { x: 54, y: 74 } },
  { id: 'faisca',   name: 'Cidade Faísca',             x1: 39, y1: 30, x2: 78, y2: 57, biome: 'faisca',   lvMin: 16, lvMax: 24, fastTravel: { x: 56, y: 44 } },
  { id: 'caverna',  name: 'Serra Rocha & Caverna',     x1: 79, y1: 58, x2: 119,y2: 89, biome: 'caverna',  lvMin: 21, lvMax: 29, fastTravel: { x: 96, y: 74 } },
  { id: 'deserto',  name: 'Deserto Âmbar & Forte Chama',x1:79, y1: 30, x2: 119,y2: 57, biome: 'deserto',  lvMin: 26, lvMax: 34, fastTravel: { x: 98, y: 44 } },
  { id: 'pantano',  name: 'Vila Sombra & Pântano',     x1: 0,  y1: 0,  x2: 38, y2: 29, biome: 'pantano',  lvMin: 31, lvMax: 39, fastTravel: { x: 18, y: 18 } },
  { id: 'glacial',  name: 'Pico Glacial',              x1: 79, y1: 0,  x2: 119,y2: 29, biome: 'glacial',  lvMin: 36, lvMax: 44, fastTravel: { x: 98, y: 18 } },
  { id: 'mistico',  name: 'Vale Místico & Liga M',     x1: 39, y1: 0,  x2: 78, y2: 29, biome: 'mistico',  lvMin: 41, lvMax: 52, fastTravel: { x: 58, y: 20 } },
  { id: 'ilha',     name: 'Ilha dos Desafiadores',     x1: 56, y1: 78, x2: 76, y2: 88, biome: 'ilha',     lvMin: 45, lvMax: 58, fastTravel: null }
];

// Os 8 Líderes de Ginásio — cada um de um tipo diferente!
export const GYM_LEADERS = [
  {
    id: 'gym_1', badgeId: 'insignia_broto', badgeName: 'Insígnia Broto', city: 'Vila Verdejante',
    name: 'Líder Flora', type: 'planta', x: 18, y: 44, sprite: 'leader_flora', rewardMoney: 800,
    intro: 'Bem-vindo ao Ginásio de Planta! Seu rival Kai passou por aqui e venceu fácil. Mostre o vínculo com seus Magnumons!',
    win: 'Que energia incrível! Você merece a Insígnia Broto!',
    team: [{ id: 10, lv: 10 }, { id: 11, lv: 12 }, { id: 80, lv: 13 }]
  },
  {
    id: 'gym_2', badgeId: 'insignia_onda', badgeName: 'Insígnia Onda', city: 'Porto Maré',
    name: 'Líder Marinho', type: 'agua', x: 54, y: 72, sprite: 'leader_marinho', rewardMoney: 1200, giftItem: 'prancha_mare',
    intro: 'O mar de Porto Maré não perdoa descuidos! Kai já levou minha insígnia — vamos ver se você segura a maré!',
    win: 'Você surfou a batalha com maestria! Leve a Insígnia Onda e a Prancha Maré para cruzar águas rasas!',
    team: [{ id: 21, lv: 16 }, { id: 35, lv: 18 }, { id: 2, lv: 20 }]
  },
  {
    id: 'gym_3', badgeId: 'insignia_raio', badgeName: 'Insígnia Raio', city: 'Cidade Faísca',
    name: 'Líder Volt', type: 'eletrico', x: 56, y: 42, sprite: 'leader_volt', rewardMoney: 1600,
    intro: 'BZZZT! Alta voltagem na área! Seu rival Kai já passou voando por aqui. Consegue acompanhar minha velocidade?',
    win: 'Eletrizante! A Insígnia Raio é sua!',
    team: [{ id: 14, lv: 22 }, { id: 41, lv: 24 }, { id: 43, lv: 25 }]
  },
  {
    id: 'gym_4', badgeId: 'insignia_rocha', badgeName: 'Insígnia Rocha', city: 'Serra Rocha',
    name: 'Líder Brava', type: 'terra', x: 96, y: 72, sprite: 'leader_brava', rewardMoney: 2100, giftItem: 'lanterna_cristal',
    intro: 'A rocha nunca recua! Kai mostrou força aqui, mas quero ver se sua estratégia quebra minha defesa!',
    win: 'Inabalável! Fique com a Insígnia Rocha e a Lanterna Cristalina!',
    team: [{ id: 45, lv: 27 }, { id: 49, lv: 29 }, { id: 91, lv: 30 }]
  },
  {
    id: 'gym_5', badgeId: 'insignia_chama', badgeName: 'Insígnia Chama', city: 'Forte Chama',
    name: 'Líder Brasa', type: 'fogo', x: 98, y: 42, sprite: 'leader_brasa', rewardMoney: 2600,
    intro: 'O calor de Forte Chama forja campeões! Kai saiu daqui com a quinta insígnia. Hora de testar sua chama!',
    win: 'Fogo puro! A Insígnia Chama agora brilha no seu porta-insígnias!',
    team: [{ id: 19, lv: 32 }, { id: 53, lv: 34 }, { id: 83, lv: 35 }, { id: 105, lv: 36 }]
  },
  {
    id: 'gym_6', badgeId: 'insignia_nevoa', badgeName: 'Insígnia Névoa', city: 'Vila Sombra',
    name: 'Líder Vesper', type: 'veneno', x: 18, y: 16, sprite: 'leader_vesper', rewardMoney: 3200,
    intro: 'Nas brumas de Vila Sombra, golpes Restauratórios salvam batalhas. Kai já venceu meus venenos — e você?',
    win: 'Brilhante controle de batalha! Receba a Insígnia Névoa!',
    team: [{ id: 29, lv: 37 }, { id: 57, lv: 38 }, { id: 93, lv: 39 }, { id: 103, lv: 41 }]
  },
  {
    id: 'gym_7', badgeId: 'insignia_cristal', badgeName: 'Insígnia Cristal', city: 'Pico Glacial',
    name: 'Líder Neve', type: 'gelo', x: 98, y: 16, sprite: 'leader_neve', rewardMoney: 3800,
    intro: 'O frio do Pico Glacial congela quem não se prepara. Kai já conquistou a sétima insígnia antes de você!',
    win: 'Sua determinação derreteu minha muralha de gelo! A Insígnia Cristal é sua!',
    team: [{ id: 61, lv: 42 }, { id: 65, lv: 43 }, { id: 99, lv: 44 }, { id: 115, lv: 46 }]
  },
  {
    id: 'gym_8', badgeId: 'insignia_mente', badgeName: 'Insígnia Mente', city: 'Vale Místico',
    name: 'Líder Oráculo', type: 'psiquico', x: 50, y: 18, sprite: 'leader_oraculo', rewardMoney: 4500, giftItem: 'passe_liga_m', giftBall: 'magnum_bola',
    intro: 'Enxergo o destino na sua frente: você é o único capaz de alcançar Kai na Liga M. Mostre sua sabedoria!',
    win: 'Você conquistou a Insígnia Mente! Com as 8 Insígnias, use o Passe da Liga M e esta Magnum-Bola lendária!',
    team: [{ id: 67, lv: 46 }, { id: 101, lv: 48 }, { id: 125, lv: 49 }, { id: 102, lv: 51 }]
  }
];

// O Quarteto dos Magnum (4 batalhas em sequência antes do Rival na Liga M)
export const QUARTETO_MAGNUM = [
  {
    id: 'quarteto_1', name: 'Magnum Kael', title: '1º do Quarteto dos Magnum', type: 'inseto', sprite: 'quarteto_kael', rewardMoney: 5000,
    intro: 'Eu sou Kael, do Quarteto dos Magnum! Seu rival Kai passou por nós há pouco. Prepare-se para a velocidade dos Insetos!',
    win: 'Impressionante! Siga adiante para enfrentar a segunda guardiã do Quarteto.',
    team: [{ id: 9, lv: 52 }, { id: 96, lv: 53 }, { id: 122, lv: 54 }, { id: 157, lv: 55 }]
  },
  {
    id: 'quarteto_2', name: 'Magnum Tora', title: '2ª do Quarteto dos Magnum', type: 'lutador', sprite: 'quarteto_tora', rewardMoney: 5500,
    intro: 'Sou Tora! Força pura e disciplina marcial definem o Quarteto dos Magnum. Mostre seu espírito de luta!',
    win: 'Seus golpes têm alma! Avance para o salão das Sombras.',
    team: [{ id: 6, lv: 54 }, { id: 110, lv: 55 }, { id: 126, lv: 56 }, { id: 155, lv: 57 }]
  },
  {
    id: 'quarteto_3', name: 'Magnum Nyx', title: '3ª do Quarteto dos Magnum', type: 'sombra', sprite: 'quarteto_nyx', rewardMoney: 6000,
    intro: 'Bem-vindo à escuridão da Liga M. Sou Nyx. Kai superou minhas ilusões — será que você consegue?',
    win: 'Sua luz atravessou as sombras! Apenas Valkor separa você da sala do Campeão.',
    team: [{ id: 98, lv: 56 }, { id: 112, lv: 57 }, { id: 124, lv: 58 }, { id: 159, lv: 59 }]
  },
  {
    id: 'quarteto_4', name: 'Magnum Valkor', title: '4º do Quarteto dos Magnum', type: 'dragao', sprite: 'quarteto_valkor', rewardMoney: 6800,
    intro: 'Eu sou Valkor, o último muro do Quarteto dos Magnum! Derrote meus Dragões e enfrente o Campeão que acabou de vencer todos nós!',
    win: 'Formidável! As portas da Sala do Campeão estão abertas... mas alguém conhecido já chegou antes de você!',
    team: [{ id: 86, lv: 58 }, { id: 114, lv: 59 }, { id: 128, lv: 60 }, { id: 158, lv: 61 }]
  }
];

// O Rival Kai — aparece em encontros ao longo da jornada e como Campeão Final da Liga M!
export function getRivalTeam(stage, playerStarterId) {
  // Kai escolhe um dos outros dois iniciais (com contra-estratégia)
  const rivalStarter = playerStarterId === 1 ? 7 : playerStarterId === 4 ? 1 : 4;
  const rMid = rivalStarter + 1;
  const rFinal = rivalStarter + 2;
  if (stage === 1) return [{ id: rivalStarter, lv: 6 }];
  if (stage === 2) return [{ id: 14, lv: 15 }, { id: rMid, lv: 18 }];
  if (stage === 3) return [{ id: 45, lv: 28 }, { id: 19, lv: 30 }, { id: rMid, lv: 32 }];
  // Batalha Final na Liga M: Kai já derrotou os 8 líderes e o Quarteto dos Magnum antes do protagonista!
  return [
    { id: 88, lv: 60 },
    { id: 106, lv: 61 },
    { id: 100, lv: 61 },
    { id: 102, lv: 62 },
    { id: rFinal, lv: 63 },
    { id: 132, lv: 64 }
  ];
}

// Treinadores encontrados pelo caminho no mundo aberto
export const ROUTE_TRAINERS = [
  { id: 'tr_1', name: 'Treinador Lucas',  x: 18, y: 63, sprite: 'trainer_boy',  rewardMoney: 260, intro: 'Nossos olhares se cruzaram! Vamos testar nossos Magnumons!', win: 'Uau, seu inicial é muito forte!', team: [{ id: 10, lv: 5 }, { id: 13, lv: 6 }] },
  { id: 'tr_2', name: 'Treinadora Bia',   x: 24, y: 51, sprite: 'trainer_girl', rewardMoney: 340, intro: 'Adoro os Magnumons Leves da Floresta Sussurrante!', win: 'Você luta super bem!', team: [{ id: 25, lv: 10 }, { id: 15, lv: 11 }] },
  { id: 'tr_3', name: 'Pescador Duda',    x: 45, y: 74, sprite: 'trainer_boy',  rewardMoney: 480, intro: 'Olha o que capturei na Costa Azul com minhas M-Bolas!', win: 'Essa onda virou contra mim!', team: [{ id: 34, lv: 14 }, { id: 36, lv: 15 }] },
  { id: 'tr_4', name: 'Técnica Sofia',    x: 56, y: 52, sprite: 'trainer_girl', rewardMoney: 620, intro: 'Meus Magnumons Elétricos estão carregados no máximo!', win: 'Bateria descarregada...', team: [{ id: 40, lv: 19 }, { id: 42, lv: 21 }] },
  { id: 'tr_5', name: 'Explorador Igor',  x: 86, y: 74, sprite: 'trainer_boy',  rewardMoney: 820, intro: 'Aqui na Serra Rocha já aparecem espécies Desafiadoras!', win: 'Que equipe preparada!', team: [{ id: 48, lv: 24 }, { id: 75, lv: 25 }] },
  { id: 'tr_6', name: 'Viajante Clara',   x: 92, y: 50, sprite: 'trainer_girl', rewardMoney: 1050, intro: 'O Deserto Âmbar é só para treinadores corajosos!', win: 'Você aguenta o calor mesmo!', team: [{ id: 52, lv: 29 }, { id: 55, lv: 30 }, { id: 83, lv: 31 }] },
  { id: 'tr_7', name: 'Caçador Neto',     x: 25, y: 24, sprite: 'trainer_boy',  rewardMoney: 1350, intro: 'Cuidado com veneno e sombras no Pântano Nebuloso!', win: 'Seus golpes Restauratórios fizeram diferença!', team: [{ id: 59, lv: 34 }, { id: 97, lv: 36 }] },
  { id: 'tr_8', name: 'Alpinista Lia',    x: 88, y: 22, sprite: 'trainer_girl', rewardMoney: 1650, intro: 'No Pico Glacial os Magnumons congelam quem piscar!', win: 'Aquecedor ligado com sucesso!', team: [{ id: 63, lv: 39 }, { id: 65, lv: 41 }, { id: 99, lv: 42 }] },
  { id: 'tr_9', name: 'Sábio Renan',      x: 58, y: 25, sprite: 'trainer_boy',  rewardMoney: 2100, intro: 'Antes da Liga M, prove que domina espécies Desafiadoras!', win: 'Você tem potencial de Mestre dos Magnumons!', team: [{ id: 101, lv: 45 }, { id: 125, lv: 46 }, { id: 113, lv: 47 }] }
];

// Pontos de serviço (Centros Magnumon, M-Marts, Laboratório, Liga M, Rival no mapa)
export const INTERACTABLES = [
  // Laboratório do Prof. Magnus (Vila Aurora)
  { id: 'prof_magnus', type: 'lab',    name: 'Prof. Magnus', x: 14, y: 72, sprite: 'prof' },
  // Centros Magnumon (Curar equipe + Box PC dos 164 Magnumons)
  { id: 'center_1', type: 'center', name: 'Centro Vila Aurora',    x: 8,  y: 74, sprite: 'nurse' },
  { id: 'center_2', type: 'center', name: 'Centro Vila Verdejante',x: 12, y: 46, sprite: 'nurse' },
  { id: 'center_3', type: 'center', name: 'Centro Porto Maré',     x: 48, y: 74, sprite: 'nurse' },
  { id: 'center_4', type: 'center', name: 'Centro Cidade Faísca',  x: 50, y: 44, sprite: 'nurse' },
  { id: 'center_5', type: 'center', name: 'Centro Serra Rocha',    x: 90, y: 74, sprite: 'nurse' },
  { id: 'center_6', type: 'center', name: 'Centro Forte Chama',    x: 92, y: 44, sprite: 'nurse' },
  { id: 'center_7', type: 'center', name: 'Centro Vila Sombra',    x: 12, y: 18, sprite: 'nurse' },
  { id: 'center_8', type: 'center', name: 'Centro Pico Glacial',   x: 92, y: 18, sprite: 'nurse' },
  { id: 'center_9', type: 'center', name: 'Centro Liga M',         x: 64, y: 16, sprite: 'nurse' },
  // M-Marts (Comprar Itens Comuns e M-Bolas)
  { id: 'mart_1',   type: 'mart',   name: 'M-Mart Aurora',         x: 20, y: 74, sprite: 'clerk' },
  { id: 'mart_2',   type: 'mart',   name: 'M-Mart Porto Maré',     x: 60, y: 74, sprite: 'clerk' },
  { id: 'mart_3',   type: 'mart',   name: 'M-Mart Forte Chama',    x: 104,y: 44, sprite: 'clerk' },
  { id: 'mart_4',   type: 'mart',   name: 'M-Mart Liga M',         x: 68, y: 16, sprite: 'clerk' },
  // Encontros com o Rival Kai no mundo aberto
  { id: 'rival_2',  type: 'rival',  stage: 2, name: 'Rival Kai',   x: 42, y: 74, sprite: 'rival', intro: 'Ei! Já venci a Flora e o Marinho antes de você! Vamos ver se você está no meu nível!', win: 'Humpf! Você melhorou, mas ainda estou na frente. Nos vemos na Serra Rocha!' },
  { id: 'rival_3',  type: 'rival',  stage: 3, name: 'Rival Kai',   x: 82, y: 74, sprite: 'rival', intro: 'Atrasado de novo! Eu já tenho mais insígnias e capturei espécies Desafiadoras!', win: 'Impressionante... Vou correr para conquistar as 8 Insígnias e dominar a Liga M primeiro!' },
  // Entrada do Palácio da Liga M (Quarteto dos Magnum + Batalha Final vs Rival Kai)
  { id: 'liga_m',   type: 'liga',   name: 'Guardião da Liga M',    x: 58, y: 10, sprite: 'guard' },
  // Encontro especial do Lendário #164 Magnumius na Ilha dos Desafiadores
  { id: 'boss_magnumius', type: 'legendary', speciesId: 164, level: 55, name: 'Magnumius (#164)', x: 66, y: 83, sprite: 'legendary' }
];

export const SIGNS = [
  { x: 14, y: 77, text: 'VILA AURORA — Fale com o Prof. Magnus (norte) para escolher seu primeiro Magnumon!' },
  { x: 18, y: 47, text: 'VILA VERDEJANTE — Ginásio 1: Líder Flora (Tipo Planta).' },
  { x: 54, y: 75, text: 'PORTO MARÉ — Ginásio 2: Líder Marinho (Tipo Água). Ao sul fica a Ilha dos Desafiadores!' },
  { x: 56, y: 45, text: 'CIDADE FAÍSCA — Ginásio 3: Líder Volt (Tipo Elétrico).' },
  { x: 96, y: 75, text: 'SERRA ROCHA — Ginásio 4: Líder Brava (Tipo Terra). Espécies Desafiadoras surgem aqui!' },
  { x: 98, y: 45, text: 'FORTE CHAMA — Ginásio 5: Líder Brasa (Tipo Fogo).' },
  { x: 18, y: 19, text: 'VILA SOMBRA — Ginásio 6: Líder Vesper (Tipo Veneno).' },
  { x: 98, y: 19, text: 'PICO GLACIAL — Ginásio 7: Líder Neve (Tipo Gelo).' },
  { x: 50, y: 20, text: 'VALE MÍSTICO — Ginásio 8: Líder Oráculo (Tipo Psíquico). Ao norte: Palácio da Liga M!' },
  { x: 58, y: 12, text: 'PALÁCIO DA LIGA M — Exige 8 Insígnias. Vença o Quarteto dos Magnum e o Campeão para virar Mestre!' }
];

// Constrói o mapa determinístico 120 x 90 em memória (ultra-leve!)
export function generateWorldMap() {
  const map = new Uint8Array(MAP_W * MAP_H);
  const set = (x, y, t) => { if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) map[y * MAP_W + x] = t; };
  const fill = (x1, y1, x2, y2, t) => {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) set(x, y, t);
  };

  // 1. Base de cada bioma
  fill(0, 0, MAP_W - 1, MAP_H - 1, T.GRASS);
  fill(0, 0, 38, 29, T.SWAMP);        // Pântano Nebuloso
  fill(39, 0, 78, 29, T.MYSTIC);      // Vale Místico & Liga M
  fill(79, 0, 119, 29, T.SNOW);       // Pico Glacial
  fill(79, 30, 119, 57, T.SAND);      // Deserto Âmbar
  fill(79, 58, 119, 89, T.ROCK_FLOOR);// Serra Rocha
  fill(39, 58, 78, 89, T.SAND);       // Costa Azul
  fill(46, 77, 78, 89, T.WATER);      // Mar do Sul (atravessável com Prancha Maré)

  // Ilha dos Desafiadores no mar do sul
  fill(58, 80, 74, 86, T.MYSTIC);
  fill(60, 81, 72, 85, T.MYSTIC_WILD);
  fill(64, 82, 68, 84, T.PATH);

  // Bordas do continente
  for (let x = 0; x < MAP_W; x++) { set(x, 0, T.MOUNTAIN); set(x, 1, T.MOUNTAIN); set(x, MAP_H - 1, T.DEEP_WATER); }
  for (let y = 0; y < MAP_H; y++) { set(0, y, T.TREE); set(1, y, T.TREE); set(MAP_W - 1, y, T.MOUNTAIN); set(MAP_W - 2, y, T.MOUNTAIN); }

  // 2. Zonas ricas de grama alta / encontros selvagens por bioma
  const patches = [
    // Prado Brisa (Leves)
    [4, 60, 12, 68, T.TALL_GRASS], [24, 60, 34, 70, T.TALL_GRASS], [26, 78, 36, 86, T.TALL_GRASS],
    // Floresta Sussurrante (Leves + alguns raros)
    [4, 34, 13, 42, T.TALL_GRASS], [24, 33, 35, 43, T.TALL_GRASS], [5, 50, 15, 56, T.TALL_GRASS],
    // Costa Azul (Água/Praia)
    [41, 61, 50, 69, T.TALL_GRASS], [64, 61, 75, 71, T.TALL_GRASS],
    // Cidade Faísca
    [41, 33, 49, 41, T.TALL_GRASS], [63, 33, 75, 43, T.TALL_GRASS], [62, 48, 75, 55, T.TALL_GRASS],
    // Caverna Cristalina / Serra Rocha (mistura Leves + Desafiadores!)
    [82, 60, 91, 68, T.ROCK_WILD], [103, 60, 115, 70, T.ROCK_WILD], [102, 78, 115, 86, T.ROCK_WILD],
    // Deserto Âmbar & Vulcão (Desafiadores!)
    [82, 33, 91, 41, T.SAND_WILD], [106, 33, 116, 42, T.SAND_WILD], [83, 49, 95, 55, T.SAND_WILD],
    // Pântano Nebuloso (Desafiadores!)
    [4, 5, 13, 13, T.SWAMP_WILD], [24, 5, 35, 14, T.SWAMP_WILD], [4, 21, 14, 28, T.SWAMP_WILD],
    // Pico Glacial (Desafiadores!)
    [82, 5, 91, 13, T.SNOW_WILD], [104, 5, 115, 14, T.SNOW_WILD], [103, 21, 115, 28, T.SNOW_WILD],
    // Vale Místico (Desafiadores raríssimos!)
    [41, 5, 47, 14, T.MYSTIC_WILD], [69, 5, 76, 14, T.MYSTIC_WILD], [41, 22, 48, 28, T.MYSTIC_WILD], [67, 22, 76, 28, T.MYSTIC_WILD]
  ];
  for (const [x1, y1, x2, y2, t] of patches) fill(x1, y1, x2, y2, t);

  // Detalhes decorativos de lava no canto vulcânico e lagos
  fill(112, 48, 116, 52, T.LAVA);
  fill(28, 74, 34, 77, T.WATER);

  // 3. Rede de estradas principais interligando todo o Mundo Aberto
  // Eixo horizontal Sul (Vila Aurora <-> Porto Maré <-> Serra Rocha)
  fill(8, 74, 102, 76, T.PATH);
  // Eixo horizontal Central (Vila Verdejante <-> Cidade Faísca <-> Forte Chama)
  fill(12, 44, 106, 46, T.PATH);
  // Eixo horizontal Norte (Vila Sombra <-> Vale Místico <-> Pico Glacial)
  fill(12, 17, 102, 19, T.PATH);
  // Eixo vertical Oeste (Vila Aurora <-> Vila Verdejante <-> Vila Sombra)
  fill(17, 16, 19, 76, T.PATH);
  // Eixo vertical Central (Porto Maré <-> Cidade Faísca <-> Vale Místico <-> Liga M)
  fill(56, 8, 59, 76, T.PATH);
  // Eixo vertical Leste (Serra Rocha <-> Forte Chama <-> Pico Glacial)
  fill(96, 16, 99, 76, T.PATH);

  // Ponte sobre o lago de Vila Aurora
  fill(28, 74, 34, 76, T.BRIDGE);

  // 4. Prédios icônicos (Laboratório, 8 Ginásios, Centros Magnumon, M-Marts e Palácio da Liga M)
  const buildHouse = (cx, cy, roof, w = 5, h = 3) => {
    const x1 = cx - Math.floor(w / 2);
    const y1 = cy - h;
    fill(x1, y1, x1 + w - 1, y1 + 1, roof);
    fill(x1, y1 + 2, x1 + w - 1, y1 + h - 1, T.WALL);
    set(cx, y1 + h - 1, T.DOOR);
  };

  // Vila Aurora: Lab, Centro, Mart
  buildHouse(14, 72, T.ROOF_BLUE, 7, 4); // Lab do Prof. Magnus
  buildHouse(8,  74, T.ROOF_RED,  5, 3);
  buildHouse(20, 74, T.ROOF_BLUE, 5, 3);

  // Centros e M-Marts nas cidades
  buildHouse(12, 46, T.ROOF_RED, 5, 3);
  buildHouse(48, 74, T.ROOF_RED, 5, 3);
  buildHouse(60, 74, T.ROOF_BLUE,5, 3);
  buildHouse(50, 44, T.ROOF_RED, 5, 3);
  buildHouse(90, 74, T.ROOF_RED, 5, 3);
  buildHouse(92, 44, T.ROOF_RED, 5, 3);
  buildHouse(104,44, T.ROOF_BLUE,5, 3);
  buildHouse(12, 18, T.ROOF_RED, 5, 3);
  buildHouse(92, 18, T.ROOF_RED, 5, 3);
  buildHouse(64, 16, T.ROOF_RED, 5, 3);
  buildHouse(68, 16, T.ROOF_BLUE,5, 3);

  // Os 8 Ginásios com telhado dourado
  for (const gym of GYM_LEADERS) buildHouse(gym.x, gym.y, T.ROOF_GOLD, 5, 3);

  // Palácio da Liga M no topo norte!
  buildHouse(58, 10, T.ROOF_GOLD, 11, 5);
  fill(54, 10, 62, 13, T.PATH);

  // 5. Árvores/rochas decorativas em bordas de biomas (mantendo passagens largas abertas)
  for (let i = 0; i < 160; i++) {
    const rx = 3 + ((i * 37 + 11) % (MAP_W - 6));
    const ry = 3 + ((i * 53 + 17) % (MAP_H - 6));
    const cur = map[ry * MAP_W + rx];
    if (cur === T.GRASS && (i % 3 === 0)) set(rx, ry, T.FLOWER);
    else if ((cur === T.GRASS || cur === T.SWAMP) && rx % 5 === 0 && ry % 6 === 0) set(rx, ry, T.TREE);
    else if ((cur === T.ROCK_FLOOR || cur === T.SNOW) && rx % 7 === 0 && ry % 7 === 0) set(rx, ry, T.MOUNTAIN);
  }

  // 6. Placas
  for (const s of SIGNS) set(s.x, s.y, T.SIGN);

  // Garante que todos os NPCs, ginásios, spawns e fast-travel ficam em tiles livres
  for (const reg of REGIONS) if (reg.fastTravel) set(reg.fastTravel.x, reg.fastTravel.y, T.PATH);
  for (const item of [...INTERACTABLES, ...ROUTE_TRAINERS, ...GYM_LEADERS]) {
    const cur = map[item.y * MAP_W + item.x];
    if (SOLID_TILES.has(cur)) set(item.x, item.y, T.PATH);
    if (item.y + 1 < MAP_H && SOLID_TILES.has(map[(item.y + 1) * MAP_W + item.x])) set(item.x, item.y + 1, T.PATH);
  }

  return map;
}

export function getRegionAt(x, y) {
  // Verifica a Ilha dos Desafiadores primeiro (dentro da área da Costa Azul)
  const island = REGIONS[REGIONS.length - 1];
  if (x >= island.x1 && x <= island.x2 && y >= island.y1 && y <= island.y2) return island;
  for (const r of REGIONS) {
    if (r.id === 'ilha') continue;
    if (x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2) return r;
  }
  return REGIONS[0];
}
