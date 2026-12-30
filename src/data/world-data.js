// Mundo Aberto Contínuo de Magnia (120 x 90 tiles) — Edição 2.0
// Contém 10 regiões interligadas com perfis climáticos e de iluminação,
// 8 Líderes de Ginásio (cada um de um tipo diferente), Centros Magnumon, M-Marts,
// lampiões urbanos, Treinadores de rota, encontros progressivos com o Rival Kai,
// Quarteto dos Magnum e o Palácio da Liga M.

export const MAP_W = 120;
export const MAP_H = 90;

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
  { id: 'prado',    name: 'Vila Aurora & Prado Brisa',  nameEn: 'Aurora Village & Breeze Meadow',  x1: 0,  y1: 58, x2: 38, y2: 89, biome: 'prado',    weather: 'clear',  skyDay: '#4da6ff', skySunset: '#ff8a54', skyNight: '#0c183b', lvMin: 3,  lvMax: 8,  fastTravel: { x: 14, y: 76 } },
  { id: 'floresta', name: 'Vila Verdejante & Floresta', nameEn: 'Verdant Village & Whisper Woods', x1: 0,  y1: 30, x2: 38, y2: 57, biome: 'floresta', weather: 'rain',   skyDay: '#3d9970', skySunset: '#d97a4a', skyNight: '#0a1f28', lvMin: 7,  lvMax: 14, fastTravel: { x: 18, y: 46 } },
  { id: 'costa',    name: 'Porto Maré & Costa Azul',    nameEn: 'Tide Port & Azure Coast',         x1: 39, y1: 58, x2: 78, y2: 89, biome: 'costa',    weather: 'clear',  skyDay: '#2e9dff', skySunset: '#ff7d6b', skyNight: '#091b3e', lvMin: 11, lvMax: 18, fastTravel: { x: 54, y: 74 } },
  { id: 'faisca',   name: 'Cidade Faísca',              nameEn: 'Spark City',                      x1: 39, y1: 30, x2: 78, y2: 57, biome: 'faisca',   weather: 'storm',  skyDay: '#4c5f8a', skySunset: '#7c537a', skyNight: '#0d102b', lvMin: 16, lvMax: 24, fastTravel: { x: 56, y: 44 } },
  { id: 'caverna',  name: 'Serra Rocha & Caverna',      nameEn: 'Rock Ridge & Crystal Cavern',     x1: 79, y1: 58, x2: 119,y2: 89, biome: 'caverna',  weather: 'cave',   skyDay: '#594e46', skySunset: '#4a3832', skyNight: '#12101a', lvMin: 21, lvMax: 29, fastTravel: { x: 96, y: 74 } },
  { id: 'deserto',  name: 'Deserto Âmbar & Forte Chama',nameEn: 'Amber Desert & Flame Fort',       x1: 79, y1: 30, x2: 119,y2: 57, biome: 'deserto',  weather: 'embers', skyDay: '#e89b3c', skySunset: '#d9532f', skyNight: '#21132b', lvMin: 26, lvMax: 34, fastTravel: { x: 98, y: 44 } },
  { id: 'pantano',  name: 'Vila Sombra & Pântano',      nameEn: 'Shadow Village & Misty Swamp',    x1: 0,  y1: 0,  x2: 38, y2: 29, biome: 'pantano',  weather: 'fog',    skyDay: '#483b66', skySunset: '#5c335e', skyNight: '#110b24', lvMin: 31, lvMax: 39, fastTravel: { x: 18, y: 18 } },
  { id: 'glacial',  name: 'Pico Glacial',               nameEn: 'Glacial Peak',                    x1: 79, y1: 0,  x2: 119,y2: 29, biome: 'glacial',  weather: 'snow',   skyDay: '#7cc7eb', skySunset: '#9b8ce0', skyNight: '#0c203d', lvMin: 36, lvMax: 44, fastTravel: { x: 98, y: 18 } },
  { id: 'mistico',  name: 'Vale Místico & Liga M',      nameEn: 'Mystic Valley & Liga M',          x1: 39, y1: 0,  x2: 78, y2: 29, biome: 'mistico',  weather: 'aurora', skyDay: '#4b47a8', skySunset: '#8a46a8', skyNight: '#0f0c2e', lvMin: 41, lvMax: 52, fastTravel: { x: 58, y: 20 } },
  { id: 'ilha',     name: 'Ilha dos Desafiadores',      nameEn: 'Challenger Island',               x1: 56, y1: 78, x2: 76, y2: 88, biome: 'ilha',     weather: 'aurora', skyDay: '#2c7ad6', skySunset: '#7c4ab8', skyNight: '#0b1033', lvMin: 45, lvMax: 58, fastTravel: null }
];

// Lampiões urbanos (projetam luz quente ao entardecer e à noite!)
export const STREETLAMPS = [
  { x: 11, y: 74 }, { x: 17, y: 74 }, { x: 14, y: 76 },
  { x: 15, y: 46 }, { x: 21, y: 46 },
  { x: 51, y: 74 }, { x: 57, y: 74 },
  { x: 53, y: 44 }, { x: 59, y: 44 },
  { x: 93, y: 74 }, { x: 99, y: 74 },
  { x: 95, y: 44 }, { x: 101, y: 44 },
  { x: 15, y: 18 }, { x: 21, y: 18 },
  { x: 95, y: 18 }, { x: 101, y: 18 },
  { x: 54, y: 18 }, { x: 62, y: 18 }, { x: 54, y: 11 }, { x: 62, y: 11 }
];

// Os 8 Líderes de Ginásio — cada um de um tipo diferente, com diálogos caracterizados e progressivos!
export const GYM_LEADERS = [
  {
    id: 'gym_1', badgeId: 'insignia_broto', badgeName: 'Insígnia Broto', badgeNameEn: 'Sprout Badge', city: 'Vila Verdejante',
    name: 'Líder Flora', nameEn: 'Leader Flora', type: 'planta', x: 18, y: 44, sprite: 'leader_flora', rewardMoney: 800,
    intro: 'Bem-vindo à Vila Verdejante! A chuva suave desta floresta nutre cada semente. Seu amigo Kai passou por aqui com pressa, confiando só na força bruta. Mostre a mim se você escuta o ritmo dos seus Magnumons!',
    introEn: 'Welcome to Verdant Village! The gentle forest rain nourishes every seed. Your friend Kai rushed through relying purely on force. Show me whether you truly listen to your Magnumons!',
    win: 'Que sintonia maravilhosa! Você e sua equipe floresceram em batalha. Leve a Insígnia Broto — e siga ao sudeste até Porto Maré!',
    winEn: 'What wonderful harmony! You and your team blossomed in battle. Take the Sprout Badge — and head east toward Tide Port!',
    team: [{ id: 10, lv: 10 }, { id: 11, lv: 12 }, { id: 80, lv: 13 }]
  },
  {
    id: 'gym_2', badgeId: 'insignia_onda', badgeName: 'Insígnia Onda', badgeNameEn: 'Wave Badge', city: 'Porto Maré',
    name: 'Líder Marinho', nameEn: 'Leader Marinho', type: 'agua', x: 54, y: 72, sprite: 'leader_marinho', rewardMoney: 1200, giftItem: 'prancha_mare',
    intro: 'Ahoy, viajante! Em Porto Maré a maré muda num piscar de olhos. Kai já levou minha insígnia e disse que ninguém alcança a velocidade dele — vamos ver se você navega firme nas minhas ondas!',
    introEn: 'Ahoy, traveler! In Tide Port the tide turns in a blink. Kai already claimed my badge and boasted no one can match his pace — let’s see if you can ride my waves!',
    win: 'Você surfou a batalha com maestria! Fique com a Insígnia Onda e a Prancha Maré: com ela você poderá cruzar o mar até a lendária Ilha dos Desafiadores!',
    winEn: 'You rode the battle like a true captain! Take the Wave Badge and Tide Board — with it you can cross the sea to Challenger Island!',
    team: [{ id: 21, lv: 16 }, { id: 35, lv: 18 }, { id: 2, lv: 20 }]
  },
  {
    id: 'gym_3', badgeId: 'insignia_raio', badgeName: 'Insígnia Raio', badgeNameEn: 'Bolt Badge', city: 'Cidade Faísca',
    name: 'Líder Volt', nameEn: 'Leader Volt', type: 'eletrico', x: 56, y: 42, sprite: 'leader_volt', rewardMoney: 1600,
    intro: 'BZZZT! Sente a tempestade elétrica carregando o ar de Cidade Faísca? A Convergência está acelerando tudo por aqui! Kai disparou como um relâmpago — mostre se seus reflexos acompanham alta voltagem!',
    introEn: 'BZZZT! Feel the thunderstorm charging the air over Spark City? The Convergence is supercharging everything! Kai blazed through like lightning — let’s test your reflexes!',
    win: 'Eletrizante! Que ritmo impecável! A Insígnia Raio é sua — agora desça rumo à Serra Rocha para enfrentar as espécies Desafiadoras!',
    winEn: 'Electrifying! Flawless tempo! The Bolt Badge is yours — now head southeast to Rock Ridge where Challenger species roam!',
    team: [{ id: 14, lv: 22 }, { id: 41, lv: 24 }, { id: 43, lv: 25 }]
  },
  {
    id: 'gym_4', badgeId: 'insignia_rocha', badgeName: 'Insígnia Rocha', badgeNameEn: 'Rock Badge', city: 'Serra Rocha',
    name: 'Líder Brava', nameEn: 'Leader Brava', type: 'terra', x: 96, y: 72, sprite: 'leader_brava', rewardMoney: 2100, giftItem: 'lanterna_cristal',
    intro: 'Aqui na Serra Rocha os cristais guardam a memória antiga de Magnia. Kai veio decidido a capturar só Desafiadores, mas esqueceu que paciência constrói montanhas. Consegue rachar minha defesa?',
    introEn: 'Here in Rock Ridge the crystals hold Magnia’s ancient memory. Kai came eager to catch only Challengers, forgetting that patience builds mountains. Can you crack my defense?',
    win: 'Firme como granito! Receba a Insígnia Rocha e a Lanterna Cristalina — sua luz iluminará cavernas e as noites das regiões ao norte!',
    winEn: 'Solid as granite! Accept the Rock Badge and Crystal Lantern — its light will pierce dark caverns and northern nights!',
    team: [{ id: 45, lv: 27 }, { id: 49, lv: 29 }, { id: 91, lv: 30 }]
  },
  {
    id: 'gym_5', badgeId: 'insignia_chama', badgeName: 'Insígnia Chama', badgeNameEn: 'Flame Badge', city: 'Forte Chama',
    name: 'Líder Brasa', nameEn: 'Leader Brasa', type: 'fogo', x: 98, y: 42, sprite: 'leader_brasa', rewardMoney: 2600,
    intro: 'O vulcão do Deserto Âmbar não para de brilhar desde que a Convergência começou! Kai saiu daqui com a quinta insígnia e o olhar mais sério do que nunca. Vamos ver se o seu espírito aguenta o calor de Forte Chama!',
    introEn: 'Amber Desert’s volcano has glowed nonstop since the Convergence began! Kai left here with his fifth badge and a far more serious look. Let’s see if your spirit withstands Flame Fort!',
    win: 'Chama pura! Seu vínculo arde mais forte do que qualquer brasa! Leve a Insígnia Chama — as brumas de Vila Sombra esperam ao noroeste!',
    winEn: 'Pure flame! Your bond burns brighter than magma! Take the Flame Badge — the mists of Shadow Village await to the northwest!',
    team: [{ id: 19, lv: 32 }, { id: 53, lv: 34 }, { id: 83, lv: 35 }, { id: 105, lv: 36 }]
  },
  {
    id: 'gym_6', badgeId: 'insignia_nevoa', badgeName: 'Insígnia Névoa', badgeNameEn: 'Mist Badge', city: 'Vila Sombra',
    name: 'Líder Vesper', nameEn: 'Leader Vesper', type: 'veneno', x: 18, y: 16, sprite: 'leader_vesper', rewardMoney: 3200,
    intro: 'Na neblina roxa de Vila Sombra, ataques impulsivos falham. Golpes Restauratórios e calma vencem o veneno. Até Kai precisou mudar sua estratégia para sair daqui — vamos testar a sua serenidade!',
    introEn: 'In Shadow Village’s violet mist, reckless attacks falter. Restorative moves and composure overcome poison. Even Kai had to rethink his strategy here — let’s test yours!',
    win: 'Que controle brilhante! Você enxergou além da névoa. Receba a Insígnia Névoa e prepare-se para o frio do Pico Glacial!',
    winEn: 'Brilliant composure! You saw right through the mist. Claim the Mist Badge and brace for the chill of Glacial Peak!',
    team: [{ id: 29, lv: 37 }, { id: 57, lv: 38 }, { id: 93, lv: 39 }, { id: 103, lv: 41 }]
  },
  {
    id: 'gym_7', badgeId: 'insignia_cristal', badgeName: 'Insígnia Cristal', badgeNameEn: 'Crystal Badge', city: 'Pico Glacial',
    name: 'Líder Neve', nameEn: 'Leader Neve', type: 'gelo', x: 98, y: 16, sprite: 'leader_neve', rewardMoney: 3800,
    intro: 'Sob a neve do Pico Glacial, só corações aquecidos pela confiança resistem. Kai conquistou minha insígnia ontem à noite — e pela primeira vez, elogiou seus próprios Magnumons ao sair. Mostre sua força!',
    introEn: 'Beneath Glacial Peak’s snowfall, only hearts warmed by trust endure. Kai won my badge last night — and for the first time, he thanked his Magnumons as he left. Show me your strength!',
    win: 'Sua determinação derreteu minha muralha de gelo! A Insígnia Cristal é sua — falta apenas o Vale Místico antes da Liga M!',
    winEn: 'Your resolve melted my wall of ice! The Crystal Badge is yours — only Mystic Valley remains before Liga M!',
    team: [{ id: 61, lv: 42 }, { id: 65, lv: 43 }, { id: 99, lv: 44 }, { id: 115, lv: 46 }]
  },
  {
    id: 'gym_8', badgeId: 'insignia_mente', badgeName: 'Insígnia Mente', badgeNameEn: 'Mind Badge', city: 'Vale Místico',
    name: 'Líder Oráculo', nameEn: 'Leader Oracle', type: 'psiquico', x: 50, y: 18, sprite: 'leader_oraculo', rewardMoney: 4500, giftItem: 'passe_liga_m', giftBall: 'magnum_bola',
    intro: 'As estrelas sobre o Vale Místico anunciaram sua chegada. Você percorreu toda Magnia e despertou o respeito de Leves e Desafiadores. Mostre-me se sua mente está pronta para o Quarteto dos Magnum!',
    introEn: 'The stars above Mystic Valley foretold your arrival. You crossed all of Magnia earning the respect of Light and Challengers alike. Show me if your mind is ready for the Magnum Quartet!',
    win: 'Excepcional! Você conquistou a Insígnia Mente! Receba o Passe da Liga M e a lendária Magnum-Bola — o Palácio ao norte espera por você e por Kai!',
    winEn: 'Exceptional! You earned the Mind Badge! Accept the Liga M Pass and the legendary Magnum-Ball — the northern Palace awaits you and Kai!',
    team: [{ id: 67, lv: 46 }, { id: 101, lv: 48 }, { id: 125, lv: 49 }, { id: 102, lv: 51 }]
  }
];

// O Quarteto dos Magnum (4 batalhas em sequência antes do Rival na Liga M)
export const QUARTETO_MAGNUM = [
  {
    id: 'quarteto_1', name: 'Magnum Kael', title: '1º do Quarteto dos Magnum', titleEn: '1st of the Magnum Quartet', type: 'inseto', sprite: 'quarteto_kael', rewardMoney: 5000,
    intro: 'Eu sou Kael, guardião da Velocidade no Quarteto dos Magnum! Seu rival Kai cruzou este salão há pouco em ritmo alucinante. Consegue acompanhar o voo dos meus Insetos?',
    introEn: 'I am Kael, Guardian of Speed in the Magnum Quartet! Your rival Kai tore through this hall moments ago. Can you keep pace with my Bug team?',
    win: 'Velocidade e clareza admiráveis! Avance — Tora espera no salão da Força.',
    winEn: 'Admirable speed and clarity! Advance — Tora awaits in the Hall of Resolve.',
    team: [{ id: 9, lv: 52 }, { id: 96, lv: 53 }, { id: 122, lv: 54 }, { id: 157, lv: 55 }]
  },
  {
    id: 'quarteto_2', name: 'Magnum Tora', title: '2ª do Quarteto dos Magnum', titleEn: '2nd of the Magnum Quartet', type: 'lutador', sprite: 'quarteto_tora', rewardMoney: 5500,
    intro: 'Sou Tora, guardiã da Determinação! Na Liga M não basta ter Magnumons fortes — é preciso coragem quando o turno aperta. Erga sua guarda e venha!',
    introEn: 'I am Tora, Guardian of Resolve! In Liga M, strong Magnumons aren’t enough — you need courage when the turn tightens. Raise your guard and come at me!',
    win: 'Cada golpe seu carrega o peso da jornada! Siga para o salão das Sombras de Nyx.',
    winEn: 'Every strike carries the heart of your journey! Step forward into Nyx’s Hall of Shadow.',
    team: [{ id: 6, lv: 54 }, { id: 110, lv: 55 }, { id: 126, lv: 56 }, { id: 155, lv: 57 }]
  },
  {
    id: 'quarteto_3', name: 'Magnum Nyx', title: '3ª do Quarteto dos Magnum', titleEn: '3rd of the Magnum Quartet', type: 'sombra', sprite: 'quarteto_nyx', rewardMoney: 6000,
    intro: 'Bem-vindo à penumbra da Liga M. Sou Nyx. Aqui, dúvidas ganham forma. Kai enfrentou o próprio orgulho neste salão — agora é a sua vez de provar sua luz!',
    introEn: 'Welcome to the twilight of Liga M. I am Nyx. Here, doubts take shape. Kai confronted his own pride in this chamber — now prove your light!',
    win: 'Sua luz não vacilou nas sombras! Apenas Valkor e seus Dragões separam você da Sala do Campeão.',
    winEn: 'Your light never wavered in the dark! Only Valkor and his Dragons stand between you and the Champion’s Chamber.',
    team: [{ id: 98, lv: 56 }, { id: 112, lv: 57 }, { id: 124, lv: 58 }, { id: 159, lv: 59 }]
  },
  {
    id: 'quarteto_4', name: 'Magnum Valkor', title: '4º do Quarteto dos Magnum', titleEn: '4th of the Magnum Quartet', type: 'dragao', sprite: 'quarteto_valkor', rewardMoney: 6800,
    intro: 'Sou Valkor, último guardião do Quarteto dos Magnum! A Convergência de Magnia escolhe quem entende tanto os Leves quanto os Desafiadores. Mostre-me a grandeza do seu time diante dos meus Dragões!',
    introEn: 'I am Valkor, final Guardian of the Magnum Quartet! The Convergence honors trainers who unite Light and Challenger spirits alike. Show my Dragons your team’s greatness!',
    win: 'Formidável! Os portões da Sala do Campeão se abrem... e um rosto familiar de Vila Aurora já conquistou o trono antes de você!',
    winEn: 'Formidable! The Champion’s Chamber opens... and a familiar face from Aurora Village has already claimed the throne ahead of you!',
    team: [{ id: 86, lv: 58 }, { id: 114, lv: 59 }, { id: 128, lv: 60 }, { id: 158, lv: 61 }]
  }
];

export function getRivalTeam(stage, playerStarterId) {
  const rivalStarter = playerStarterId === 1 ? 7 : playerStarterId === 4 ? 1 : 4;
  const rMid = rivalStarter + 1;
  const rFinal = rivalStarter + 2;
  if (stage === 1) return [{ id: rivalStarter, lv: 6 }];
  if (stage === 2) return [{ id: 14, lv: 15 }, { id: rMid, lv: 18 }];
  if (stage === 3) return [{ id: 45, lv: 28 }, { id: 19, lv: 30 }, { id: rMid, lv: 32 }];
  return [
    { id: 88, lv: 60 },
    { id: 106, lv: 61 },
    { id: 100, lv: 61 },
    { id: 102, lv: 62 },
    { id: rFinal, lv: 63 },
    { id: 132, lv: 64 }
  ];
}

// Treinadores encontrados pelo caminho no mundo aberto (com falas naturais PT-BR/EN)
export const ROUTE_TRAINERS = [
  { id: 'tr_1', name: 'Treinador Lucas',  nameEn: 'Trainer Lucas',  x: 18, y: 63, sprite: 'trainer_boy',  rewardMoney: 260,
    intro: 'Ei! Você também saiu do Lab do Prof. Magnus hoje? Nossos olhares se cruzaram — hora da nossa primeira batalha na estrada!',
    introEn: 'Hey! Did you also leave Prof. Magnus’s lab today? Our eyes met — time for our first road battle!',
    win: 'Uau, seu inicial já confia muito em você! Dica: use golpes Assistenciais para virar lutas difíceis.',
    winEn: 'Whoa, your starter already trusts you so much! Tip: Assist moves can turn tough fights around.',
    team: [{ id: 10, lv: 5 }, { id: 13, lv: 6 }] },
  { id: 'tr_2', name: 'Treinadora Bia',   nameEn: 'Trainer Bia',    x: 24, y: 51, sprite: 'trainer_girl', rewardMoney: 340,
    intro: 'Adoro a chuva leve da Floresta Sussurrante! Meus Magnumons Leves adoram treinar entre as árvores.',
    introEn: 'I love the gentle rain in Whisper Woods! My Light Magnumons love training among the trees.',
    win: 'Você luta super bem! A Líder Flora vai adorar te enfrentar na Vila Verdejante.',
    winEn: 'You battle so well! Leader Flora is going to love facing you in Verdant Village.',
    team: [{ id: 25, lv: 10 }, { id: 15, lv: 11 }] },
  { id: 'tr_3', name: 'Pescador Duda',    nameEn: 'Angler Duda',    x: 45, y: 74, sprite: 'trainer_boy',  rewardMoney: 480,
    intro: 'Olha o que capturei na Costa Azul! Quando o mar reflete o pôr do sol, os Magnumons de Água ficam imparáveis!',
    introEn: 'Look what I caught on Azure Coast! When the sunset reflects on the waves, Water Magnumons are unstoppable!',
    win: 'Essa onda virou contra mim! Ouvi dizer que o Líder Marinho dá uma Prancha Maré a quem vence o ginásio.',
    winEn: 'That wave turned right back on me! Word is Leader Marinho gives a Tide Board to gym winners.',
    team: [{ id: 34, lv: 14 }, { id: 36, lv: 15 }] },
  { id: 'tr_4', name: 'Técnica Sofia',    nameEn: 'Tech Sofia',     x: 56, y: 52, sprite: 'trainer_girl', rewardMoney: 620,
    intro: 'As tempestades de Cidade Faísca carregam nossos geradores e deixam meus Magnumons Elétricos no máximo!',
    introEn: 'Spark City’s thunderstorms power our grid and supercharge my Electric Magnumons!',
    win: 'Bateria descarregada... Cuidado com a Paralisia contra o Líder Volt!',
    winEn: 'Battery drained... Watch out for Paralysis against Leader Volt!',
    team: [{ id: 40, lv: 19 }, { id: 42, lv: 21 }] },
  { id: 'tr_5', name: 'Explorador Igor',  nameEn: 'Explorer Igor',  x: 86, y: 74, sprite: 'trainer_boy',  rewardMoney: 820,
    intro: 'Os cristais da Serra Rocha atraem as primeiras Espécies Desafiadoras! Vamos ver se sua equipe aguenta a pressão!',
    introEn: 'Rock Ridge’s crystals draw the first Challenger species! Let’s see if your party can take the pressure!',
    win: 'Que equipe preparada! Com a Lanterna Cristalina da Líder Brava, explorar aqui fica bem mais claro.',
    winEn: 'What a prepared team! With Leader Brava’s Crystal Lantern, exploring here becomes much brighter.',
    team: [{ id: 48, lv: 24 }, { id: 75, lv: 25 }] },
  { id: 'tr_6', name: 'Viajante Clara',   nameEn: 'Traveler Clara', x: 92, y: 50, sprite: 'trainer_girl', rewardMoney: 1050,
    intro: 'As brasas do vulcão iluminam todo o Deserto Âmbar à noite. Só treinadores corajosos chegam até Forte Chama!',
    introEn: 'Volcanic embers light up Amber Desert at night. Only bold trainers make it to Flame Fort!',
    win: 'Você aguenta o calor mesmo! A Líder Brasa vai te dar um ótimo desafio.',
    winEn: 'You really can stand the heat! Leader Brasa will give you a great challenge.',
    team: [{ id: 52, lv: 29 }, { id: 55, lv: 30 }, { id: 83, lv: 31 }] },
  { id: 'tr_7', name: 'Caçador Neto',     nameEn: 'Hunter Neto',    x: 25, y: 24, sprite: 'trainer_boy',  rewardMoney: 1350,
    intro: 'Cuidado na neblina do Pântano Nebuloso! Veneno e sombras espreitam quem anda sem golpes Restauratórios.',
    introEn: 'Careful in Misty Swamp’s fog! Poison and shadows ambush anyone without Restorative moves.',
    win: 'Você se preparou direito! Vila Sombra fica logo adiante no meio das brumas.',
    winEn: 'You prepared well! Shadow Village lies just ahead through the mist.',
    team: [{ id: 59, lv: 34 }, { id: 97, lv: 36 }] },
  { id: 'tr_8', name: 'Alpinista Lia',    nameEn: 'Climber Lia',    x: 88, y: 22, sprite: 'trainer_girl', rewardMoney: 1650,
    intro: 'Nevasca forte hoje no Pico Glacial! Só uma boa batalha mantém o sangue quente nesta altitude!',
    introEn: 'Heavy snow on Glacial Peak today! Only a good battle keeps your blood warm at this altitude!',
    win: 'Aquecedor ligado com sucesso! A Líder Neve está logo acima.',
    winEn: 'Warm-up complete! Leader Neve is right up ahead.',
    team: [{ id: 63, lv: 39 }, { id: 65, lv: 41 }, { id: 99, lv: 42 }] },
  { id: 'tr_9', name: 'Sábio Renan',      nameEn: 'Sage Renan',     x: 58, y: 25, sprite: 'trainer_boy',  rewardMoney: 2100,
    intro: 'Sob a aurora do Vale Místico, os mais fortes treinadores testam sua equipe antes do Palácio da Liga M. Aceita o duelo?',
    introEn: 'Beneath Mystic Valley’s aurora, the strongest trainers test their squad before Liga M Palace. Care to duel?',
    win: 'Você tem o coração de um verdadeiro Mestre dos Magnumons! Siga em frente!',
    winEn: 'You have the heart of a true Magnumon Master! Press onward!',
    team: [{ id: 101, lv: 45 }, { id: 125, lv: 46 }, { id: 113, lv: 47 }] }
];

// Pontos de serviço (Centros Magnumon, M-Marts, Laboratório, Liga M, Rival no mapa)
export const INTERACTABLES = [
  { id: 'prof_magnus', type: 'lab',    name: 'Prof. Magnus', x: 14, y: 72, sprite: 'prof' },
  // Centros Magnumon (Curar equipe + Box PC dos 164 Magnumons)
  { id: 'center_1', type: 'center', name: 'Centro Vila Aurora',    nameEn: 'Aurora Village Center', x: 8,  y: 74, sprite: 'nurse' },
  { id: 'center_2', type: 'center', name: 'Centro Vila Verdejante',nameEn: 'Verdant Village Center',x: 12, y: 46, sprite: 'nurse' },
  { id: 'center_3', type: 'center', name: 'Centro Porto Maré',     nameEn: 'Tide Port Center',      x: 48, y: 74, sprite: 'nurse' },
  { id: 'center_4', type: 'center', name: 'Centro Cidade Faísca',  nameEn: 'Spark City Center',     x: 50, y: 44, sprite: 'nurse' },
  { id: 'center_5', type: 'center', name: 'Centro Serra Rocha',    nameEn: 'Rock Ridge Center',     x: 90, y: 74, sprite: 'nurse' },
  { id: 'center_6', type: 'center', name: 'Centro Forte Chama',    nameEn: 'Flame Fort Center',     x: 92, y: 44, sprite: 'nurse' },
  { id: 'center_7', type: 'center', name: 'Centro Vila Sombra',    nameEn: 'Shadow Village Center', x: 12, y: 18, sprite: 'nurse' },
  { id: 'center_8', type: 'center', name: 'Centro Pico Glacial',   nameEn: 'Glacial Peak Center',   x: 92, y: 18, sprite: 'nurse' },
  { id: 'center_9', type: 'center', name: 'Centro Liga M',         nameEn: 'Liga M Center',         x: 64, y: 16, sprite: 'nurse' },
  // M-Marts (Comprar Itens Comuns e M-Bolas)
  { id: 'mart_1',   type: 'mart',   name: 'M-Mart Aurora',         nameEn: 'Aurora M-Mart',         x: 20, y: 74, sprite: 'clerk' },
  { id: 'mart_2',   type: 'mart',   name: 'M-Mart Porto Maré',     nameEn: 'Tide Port M-Mart',      x: 60, y: 74, sprite: 'clerk' },
  { id: 'mart_3',   type: 'mart',   name: 'M-Mart Forte Chama',    nameEn: 'Flame Fort M-Mart',     x: 104,y: 44, sprite: 'clerk' },
  { id: 'mart_4',   type: 'mart',   name: 'M-Mart Liga M',         nameEn: 'Liga M M-Mart',         x: 68, y: 16, sprite: 'clerk' },
  // Encontros progressivos com o Rival Kai no mundo aberto
  { id: 'rival_2',  type: 'rival',  stage: 2, name: 'Rival Kai',   x: 42, y: 74, sprite: 'rival',
    intro: 'Olha quem finalmente chegou a Porto Maré! Eu já passei pela Flora e evoluí meu inicial. Quero ver se sua "estratégia de vínculo" segura a minha velocidade agora!',
    introEn: 'Look who finally made it to Tide Port! I already beat Flora and evolved my starter. Let’s see if your "bond strategy" can handle my speed now!',
    win: 'Humpf... Você melhorou muito! Tudo bem, estou indo para a Serra Rocha atrás de Espécies Desafiadoras. Não fique para trás!',
    winEn: 'Hmph... You’ve gotten sharp! Fine, I’m heading to Rock Ridge to hunt Challenger species. Don’t fall behind!' },
  { id: 'rival_3',  type: 'rival',  stage: 3, name: 'Rival Kai',   x: 82, y: 74, sprite: 'rival',
    intro: 'Nos encontramos de novo na Serra Rocha! Sabe... a Líder Brava disse algo que me deixou pensando sobre confiar nos meus parceiros. Mesmo assim, não vou perder para você aqui!',
    introEn: 'We meet again at Rock Ridge! You know... Leader Brava said something that got me thinking about trusting my partners. Still, I’m not losing to you here!',
    win: 'Impressionante... Você realmente me obriga a dar 100%. Vou cruzar o Deserto, o Pântano e o Pico Glacial — nos vemos na Liga M!',
    winEn: 'Impressive... You always push me to give 100%. I’m crossing the Desert, Swamp and Glacial Peak — see you at Liga M!' },
  // Entrada do Palácio da Liga M
  { id: 'liga_m',   type: 'liga',   name: 'Guardião da Liga M', nameEn: 'Liga M Guardian', x: 58, y: 10, sprite: 'guard' },
  // Encontro especial do Lendário #164 Magnumius na Ilha dos Desafiadores
  { id: 'boss_magnumius', type: 'legendary', speciesId: 164, level: 55, name: 'Magnumius (#164)', x: 66, y: 83, sprite: 'legendary' }
];

export const SIGNS = [
  { x: 14, y: 77, text: 'VILA AURORA — Laboratório do Prof. Magnus ao norte. Sua jornada pela Convergência começa aqui!', textEn: 'AURORA VILLAGE — Prof. Magnus’s Lab to the north. Your Convergence journey starts here!' },
  { x: 18, y: 47, text: 'VILA VERDEJANTE — Ginásio 1: Líder Flora (Tipo Planta).', textEn: 'VERDANT VILLAGE — Gym 1: Leader Flora (Grass Type).' },
  { x: 54, y: 75, text: 'PORTO MARÉ — Ginásio 2: Líder Marinho (Tipo Água). Ao sul no oceano fica a Ilha dos Desafiadores!', textEn: 'TIDE PORT — Gym 2: Leader Marinho (Water Type). South across the sea lies Challenger Island!' },
  { x: 56, y: 45, text: 'CIDADE FAÍSCA — Ginásio 3: Líder Volt (Tipo Elétrico). Cuidado com tempestades!', textEn: 'SPARK CITY — Gym 3: Leader Volt (Electric Type). Watch out for storms!' },
  { x: 96, y: 75, text: 'SERRA ROCHA — Ginásio 4: Líder Brava (Tipo Terra). Espécies Desafiadoras surgem aqui!', textEn: 'ROCK RIDGE — Gym 4: Leader Brava (Ground Type). Challenger species roam here!' },
  { x: 98, y: 45, text: 'FORTE CHAMA — Ginásio 5: Líder Brasa (Tipo Fogo). Vulcão ativo a sudeste!', textEn: 'FLAME FORT — Gym 5: Leader Brasa (Fire Type). Active volcano to the southeast!' },
  { x: 18, y: 19, text: 'VILA SOMBRA — Ginásio 6: Líder Vesper (Tipo Veneno). Prepare golpes Restauratórios!', textEn: 'SHADOW VILLAGE — Gym 6: Leader Vesper (Poison Type). Bring Restorative moves!' },
  { x: 98, y: 19, text: 'PICO GLACIAL — Ginásio 7: Líder Neve (Tipo Gelo). Nevascas constantes!', textEn: 'GLACIAL PEAK — Gym 7: Leader Neve (Ice Type). Constant snowfall!' },
  { x: 50, y: 20, text: 'VALE MÍSTICO — Ginásio 8: Líder Oráculo (Tipo Psíquico). Ao norte: Palácio da Liga M!', textEn: 'MYSTIC VALLEY — Gym 8: Leader Oracle (Psychic Type). North: Liga M Palace!' },
  { x: 58, y: 12, text: 'PALÁCIO DA LIGA M — Exige 8 Insígnias. Vença o Quarteto dos Magnum e o Campeão para virar Mestre!', textEn: 'LIGA M PALACE — Requires 8 Badges. Defeat the Magnum Quartet and Champion to become Master!' }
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
    [4, 60, 12, 68, T.TALL_GRASS], [24, 60, 34, 70, T.TALL_GRASS], [26, 78, 36, 86, T.TALL_GRASS],
    [4, 34, 13, 42, T.TALL_GRASS], [24, 33, 35, 43, T.TALL_GRASS], [5, 50, 15, 56, T.TALL_GRASS],
    [41, 61, 50, 69, T.TALL_GRASS], [64, 61, 75, 71, T.TALL_GRASS],
    [41, 33, 49, 41, T.TALL_GRASS], [63, 33, 75, 43, T.TALL_GRASS], [62, 48, 75, 55, T.TALL_GRASS],
    [82, 60, 91, 68, T.ROCK_WILD], [103, 60, 115, 70, T.ROCK_WILD], [102, 78, 115, 86, T.ROCK_WILD],
    [82, 33, 91, 41, T.SAND_WILD], [106, 33, 116, 42, T.SAND_WILD], [83, 49, 95, 55, T.SAND_WILD],
    [4, 5, 13, 13, T.SWAMP_WILD], [24, 5, 35, 14, T.SWAMP_WILD], [4, 21, 14, 28, T.SWAMP_WILD],
    [82, 5, 91, 13, T.SNOW_WILD], [104, 5, 115, 14, T.SNOW_WILD], [103, 21, 115, 28, T.SNOW_WILD],
    [41, 5, 47, 14, T.MYSTIC_WILD], [69, 5, 76, 14, T.MYSTIC_WILD], [41, 22, 48, 28, T.MYSTIC_WILD], [67, 22, 76, 28, T.MYSTIC_WILD]
  ];
  for (const [x1, y1, x2, y2, t] of patches) fill(x1, y1, x2, y2, t);

  // Detalhes decorativos de vulcão (montanhas + lava brilhante) e lagos
  fill(111, 47, 117, 53, T.MOUNTAIN);
  fill(112, 48, 116, 52, T.LAVA);
  fill(28, 74, 34, 77, T.WATER);

  // 3. Rede de estradas principais interligando todo o Mundo Aberto
  fill(8, 74, 102, 76, T.PATH);
  fill(12, 44, 106, 46, T.PATH);
  fill(12, 17, 102, 19, T.PATH);
  fill(17, 16, 19, 76, T.PATH);
  fill(56, 8, 59, 76, T.PATH);
  fill(96, 16, 99, 76, T.PATH);

  // Ponte sobre o lago de Vila Aurora
  fill(28, 74, 34, 76, T.BRIDGE);

  // 4. Prédios icônicos
  const buildHouse = (cx, cy, roof, w = 5, h = 3) => {
    const x1 = cx - Math.floor(w / 2);
    const y1 = cy - h;
    fill(x1, y1, x1 + w - 1, y1 + 1, roof);
    fill(x1, y1 + 2, x1 + w - 1, y1 + h - 1, T.WALL);
    set(cx, y1 + h - 1, T.DOOR);
  };

  buildHouse(14, 72, T.ROOF_BLUE, 7, 4);
  buildHouse(8,  74, T.ROOF_RED,  5, 3);
  buildHouse(20, 74, T.ROOF_BLUE, 5, 3);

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

  for (const gym of GYM_LEADERS) buildHouse(gym.x, gym.y, T.ROOF_GOLD, 5, 3);

  buildHouse(58, 10, T.ROOF_GOLD, 11, 5);
  fill(54, 10, 62, 13, T.PATH);

  // 5. Árvores/rochas/flores decorativas com variação rica por bioma
  for (let i = 0; i < 220; i++) {
    const rx = 3 + ((i * 37 + 11) % (MAP_W - 6));
    const ry = 3 + ((i * 53 + 17) % (MAP_H - 6));
    const cur = map[ry * MAP_W + rx];
    if (cur === T.GRASS && (i % 3 === 0)) set(rx, ry, T.FLOWER);
    else if ((cur === T.GRASS || cur === T.SWAMP || cur === T.SAND) && rx % 5 === 0 && ry % 6 === 0) {
      // Palmeiras na Costa Azul, árvores no Prado/Floresta/Pântano (evitando Deserto seco demais)
      if (cur !== T.SAND || ry >= 58) set(rx, ry, T.TREE);
    }
    else if ((cur === T.ROCK_FLOOR || cur === T.SNOW) && rx % 7 === 0 && ry % 7 === 0) set(rx, ry, T.MOUNTAIN);
  }

  // 6. Placas
  for (const s of SIGNS) set(s.x, s.y, T.SIGN);

  // Garante que todos os NPCs, ginásios, spawns, lampiões e fast-travel ficam em tiles caminháveis
  for (const reg of REGIONS) if (reg.fastTravel) set(reg.fastTravel.x, reg.fastTravel.y, T.PATH);
  for (const item of [...INTERACTABLES, ...ROUTE_TRAINERS, ...GYM_LEADERS]) {
    const cur = map[item.y * MAP_W + item.x];
    if (SOLID_TILES.has(cur)) set(item.x, item.y, T.PATH);
    if (item.y + 1 < MAP_H && SOLID_TILES.has(map[(item.y + 1) * MAP_W + item.x])) set(item.x, item.y + 1, T.PATH);
  }

  return map;
}

export function getRegionAt(x, y) {
  const island = REGIONS[REGIONS.length - 1];
  if (x >= island.x1 && x <= island.x2 && y >= island.y1 && y <= island.y2) return island;
  for (const r of REGIONS) {
    if (r.id === 'ilha') continue;
    if (x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2) return r;
  }
  return REGIONS[0];
}
