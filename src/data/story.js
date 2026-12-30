// Roteiro Principal, Diálogos Progressivos e Sistema de Missões de Magnumon 2.0
// "As Crônicas da Convergência de Magnia" — bilíngue (PT-BR / EN)

import { SPECIES } from './species.js';
import { addItem } from '../engine/state.js';

const HARD_IDS = new Set(SPECIES.filter(s => s.group === 'desafiador').map(s => s.id));

// === DIÁLOGOS DE HISTÓRIA (PROGRESSIVOS POR CAPÍTULO) ===
export const STORY_DIALOGUES = {
  introLab: {
    'pt-BR': [
      'Prof. Magnus: Bem-vindo ao meu laboratório em Vila Aurora! Hoje marca o início da Convergência de Magnia — um fenômeno raro que desperta os 164 Magnumons das 10 regiões.',
      'Prof. Magnus: Aqui convivem 82 Espécies Leves e 82 Espécies Desafiadoras. Há boatos de que o lendário Magnumius (#164) voltou a ressoar na Ilha dos Desafiadores ao sul.',
      'Prof. Magnus: Quero confiar a você e ao seu amigo de infância, Kai, uma missão: percorrer os 8 Ginásios, registrar a Magnudex e descobrir o verdadeiro vínculo entre treinador e Magnumon.',
      'Prof. Magnus: Escolha agora seu primeiro parceiro: Polvix (Água), Tauruno (Lutador) ou Besorvo (Inseto)!'
    ],
    en: [
      'Prof. Magnus: Welcome to my lab in Aurora Village! Today marks the beginning of the Convergence of Magnia — a rare phenomenon awakening all 164 Magnumons across 10 regions.',
      'Prof. Magnus: 82 Light Species and 82 Challenger Species share this land. Rumor says the legendary Magnumius (#164) is resonating again on Challenger Island to the south.',
      'Prof. Magnus: I want to entrust you and your childhood friend Kai with a mission: challenge all 8 Gyms, fill the Magnudex, and uncover the true bond between trainer and Magnumon.',
      'Prof. Magnus: Choose your very first partner: Polvix (Water), Tauruno (Fighting), or Besorvo (Bug)!'
    ]
  },

  afterStarter: {
    'pt-BR': (starterName) => [
      `Você escolheu ${starterName}! Os olhos dele brilham de confiança ao entrar na sua equipe.`,
      'Prof. Magnus: Leve também sua Magnudex, o Mapa de Magnia, as Botas Turbo, o Porta-Insígnias e 10 M-Bolas. Siga primeiro ao norte até a Vila Verdejante para desafiar a Líder Flora!',
      'Rival Kai: Ei, espere aí! Eu já escolhi o meu parceiro enquanto você pensava. O Professor fala muito de "vínculo", mas eu vou provar que vencer os 8 Ginásios com força pura é o único caminho até a Liga M!',
      'Rival Kai: Antes de botar o pé na estrada, vamos testar quem escolheu melhor!'
    ],
    en: (starterName) => [
      `You chose ${starterName}! Its eyes sparkle with trust as it joins your team.`,
      'Prof. Magnus: Take your Magnudex, Magnia Map, Turbo Boots, Badge Case, and 10 M-Balls. Head north first to Verdant Village to challenge Leader Flora!',
      'Rival Kai: Hey, hold on! I already picked my partner while you were thinking. The Professor talks a lot about "bonds", but I’ll prove raw strength is the fastest road to Liga M!',
      'Rival Kai: Before hitting the road, let’s test who made the smarter choice!'
    ]
  },

  rival1Win: {
    'pt-BR': 'Rival Kai: Grr... Boa luta! Não ache que isso acabou — vou treinar sem parar, conquistar as 8 Insígnias primeiro e capturar espécies Desafiadoras antes de você! Te encontro em Porto Maré!',
    en: 'Rival Kai: Grr... Good fight! Don’t get cocky — I’ll train nonstop, claim all 8 Badges first, and catch Challenger species ahead of you! See you in Tide Port!'
  },

  labProgress: {
    'pt-BR': (dex, badges, champion) => {
      if (champion) {
        return [
          `Prof. Magnus: Mestre dos Magnumons! Sua vitória sobre o Quarteto e sobre o Kai ecoou por toda Vila Aurora. Sua Magnudex marca ${dex.caught}/164 espécies!`,
          'Prof. Magnus: Com a Prancha Maré, navegue até a Ilha dos Desafiadores ao sul de Porto Maré — dizem que Magnumius (#164) aguarda um treinador digno.'
        ];
      }
      if (badges >= 8) {
        return [
          `Prof. Magnus: Todas as 8 Insígnias! Você reuniu ${dex.caught}/164 Magnumons (${dex.levesCaught}/82 Leves e ${dex.desafiadoresCaught}/82 Desafiadores).`,
          'Prof. Magnus: O Palácio da Liga M ao norte do Vale Místico já está aberto para você. Kai entrou lá há pouco — vá e mostre o que construiu com sua equipe!'
        ];
      }
      if (badges >= 4) {
        return [
          `Prof. Magnus: Já são ${badges}/8 Insígnias e ${dex.caught}/164 capturas! As regiões avançadas guardam Espécies Desafiadoras poderosas.`,
          'Prof. Magnus: Combine ataques Ofensivos, Especiais, Restauratórios e Assistenciais — o Quarteto dos Magnum vai testar cada detalhe da sua estratégia.'
        ];
      }
      return [
        `Prof. Magnus: Excelente começo! Sua Magnudex registra ${dex.caught}/164 Magnumons (${dex.levesCaught}/82 Leves, ${dex.desafiadoresCaught}/82 Desafiadores) e ${badges}/8 Insígnias.`,
        'Prof. Magnus: Siga pelas estradas de Vila Verdejante, Porto Maré e Cidade Faísca. Sempre cure sua equipe nos Centros Magnumon!'
      ];
    },
    en: (dex, badges, champion) => {
      if (champion) {
        return [
          `Prof. Magnus: Magnumon Master! Your victory over the Quartet and Kai echoed across Aurora Village. Your Magnudex holds ${dex.caught}/164 species!`,
          'Prof. Magnus: With your Tide Board, sail south from Tide Port to Challenger Island — they say Magnumius (#164) awaits a worthy trainer.'
        ];
      }
      if (badges >= 8) {
        return [
          `Prof. Magnus: All 8 Badges! You’ve logged ${dex.caught}/164 Magnumons (${dex.levesCaught}/82 Light, ${dex.desafiadoresCaught}/82 Challengers).`,
          'Prof. Magnus: The Liga M Palace north of Mystic Valley is open to you. Kai went ahead just moments ago — go show what your team stands for!'
        ];
      }
      if (badges >= 4) {
        return [
          `Prof. Magnus: Already ${badges}/8 Badges and ${dex.caught}/164 caught! The outer biomes hold fierce Challenger species.`,
          'Prof. Magnus: Balance Offensive, Special, Restorative and Assist moves — the Magnum Quartet will test every layer of your tactics.'
        ];
      }
      return [
        `Prof. Magnus: Great progress! Your Magnudex records ${dex.caught}/164 Magnumons (${dex.levesCaught}/82 Light, ${dex.desafiadoresCaught}/82 Challengers) and ${badges}/8 Badges.`,
        'Prof. Magnus: Follow the roads through Verdant Village, Tide Port and Spark City. Rest at Magnumon Centers whenever needed!'
      ];
    }
  },

  ligaLocked: {
    'pt-BR': (badges) => `Guardião da Liga M: Somente treinadores com as 8 Insígnias dos Ginásios de Magnia podem atravessar este portão. Você possui ${badges}/8 Insígnias. Volte quando completar sua jornada pelos ginásios!`,
    en: (badges) => `Liga M Guardian: Only trainers bearing all 8 Gym Badges of Magnia may pass this gate. You hold ${badges}/8 Badges. Return once your gym journey is complete!`
  },

  ligaIntro: {
    'pt-BR': [
      'Guardião da Liga M: Suas 8 Insígnias ressoam diante do Passe da Liga M! As portas do Palácio estão abertas.',
      'Guardião da Liga M: Saiba que seu rival Kai entrou antes de você e superou todos os quatro guardiões em sequência.',
      'Guardião da Liga M: Respire fundo — você enfrentará o Quarteto dos Magnum sem descanso e, se vencer, o próprio Campeão o aguardará no topo!'
    ],
    en: [
      'Liga M Guardian: Your 8 Badges resonate with the Liga M Pass! The Palace gates stand open.',
      'Liga M Guardian: Know that your rival Kai entered before you and overcame all four guardians in succession.',
      'Liga M Guardian: Take a deep breath — you will face the Magnum Quartet back-to-back, and if you prevail, the Champion awaits at the summit!'
    ]
  },

  championIntro: {
    'pt-BR': [
      '— SALA DO CAMPEÃO DA LIGA M —',
      'Rival Kai: Eu sabia que você não ficaria para trás... Olhe só para nós dois, saindo de Vila Aurora até o topo de Magnia.',
      'Rival Kai: Quando enfrentei o Quarteto dos Magnum, percebi o que o Prof. Magnus queria dizer. Não venci só com força — meus Magnumons lutaram por mim porque confiei neles.',
      'Rival Kai: Mesmo assim, eu cheguei primeiro e tomei o trono! Se quiser o título de Mestre dos Magnumons, venha tirar de mim com tudo o que você tem!'
    ],
    en: [
      '— LIGA M CHAMPION CHAMBER —',
      'Rival Kai: I knew you wouldn’t stay behind... Look at us, all the way from Aurora Village to the summit of Magnia.',
      'Rival Kai: Facing the Magnum Quartet finally showed me what Prof. Magnus meant. Raw power wasn’t enough — my Magnumons stood tall because I trusted them.',
      'Rival Kai: Still, I reached the throne first! If you want the title of Magnumon Master, come take it with everything you’ve got!'
    ]
  },

  championWin: {
    'pt-BR': 'Rival Kai: ...Uau. Você conseguiu mesmo! Cada escolha, cada batalha nas 10 regiões trouxe você até aqui. Parabéns, Mestre dos Magnumons — hoje eu tiro o chapéu para você e sua equipe!',
    en: 'Rival Kai: ...Whoa. You really pulled it off! Every choice, every battle across the 10 regions led here. Congrats, Magnumon Master — today I tip my hat to you and your team!'
  },

  legendaryIntro: {
    'pt-BR': [
      'As águas ao redor da Ilha dos Desafiadores se acalmam e um halo dourado corta o céu...',
      'Magnumius (#164), o guardião da Convergência entre Espécies Leves e Desafiadoras, observa seu coração e convoca você para um duelo lendário!'
    ],
    en: [
      'The waters around Challenger Island fall still as a golden halo pierces the sky...',
      'Magnumius (#164), guardian of the Convergence between Light and Challenger species, gazes into your heart and summons you to a legendary duel!'
    ]
  },

  legendaryWin: {
    'pt-BR': 'Magnumius (#164) inclinou a cabeça em respeito — a harmonia da Convergência de Magnia agora brilha em sua jornada!',
    en: 'Magnumius (#164) bowed its head in respect — the harmony of Magnia’s Convergence now shines upon your journey!'
  }
};

// === MISSÕES PRINCIPAIS (PROGRESSÃO NARRATIVA SEQUENCIAL) ===
export const MAIN_QUESTS = [
  {
    id: 'mq_starter',
    chapter: 1,
    title: 'O Chamado da Convergência',
    titleEn: 'Call of the Convergence',
    desc: 'Converse com o Prof. Magnus em Vila Aurora e escolha seu primeiro Magnumon.',
    descEn: 'Speak with Prof. Magnus in Aurora Village and choose your first Magnumon.',
    hint: 'Vila Aurora (Norte)',
    hintEn: 'Aurora Village (North)',
    check: (s) => ({ done: Boolean(s.started && s.party.length > 0), cur: s.started ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym1',
    chapter: 2,
    title: 'Broto da Floresta',
    titleEn: 'Sprout of the Forest',
    desc: 'Siga ao norte para a Vila Verdejante e conquiste a Insígnia Broto da Líder Flora.',
    descEn: 'Head north to Verdant Village and earn the Sprout Badge from Leader Flora.',
    hint: 'Vila Verdejante · Ginásio 1 (Planta)',
    hintEn: 'Verdant Village · Gym 1 (Grass)',
    check: (s) => ({ done: s.badges.includes('insignia_broto'), cur: s.badges.includes('insignia_broto') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym2',
    chapter: 3,
    title: 'Marés de Porto Maré',
    titleEn: 'Tides of Tide Port',
    desc: 'Viaje para leste até Porto Maré, reencontre Kai e vença o Líder Marinho pela Prancha Maré.',
    descEn: 'Travel east to Tide Port, rematch Kai and beat Leader Marinho for the Tide Board.',
    hint: 'Porto Maré · Ginásio 2 (Água)',
    hintEn: 'Tide Port · Gym 2 (Water)',
    check: (s) => ({ done: s.badges.includes('insignia_onda'), cur: s.badges.includes('insignia_onda') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym3',
    chapter: 4,
    title: 'Sob a Tempestade de Faísca',
    titleEn: 'Under the Spark Storm',
    desc: 'Suba para Cidade Faísca e desafie o veloz Líder Volt no Ginásio Elétrico.',
    descEn: 'Head up to Spark City and challenge the swift Leader Volt at the Electric Gym.',
    hint: 'Cidade Faísca · Ginásio 3 (Elétrico)',
    hintEn: 'Spark City · Gym 3 (Electric)',
    check: (s) => ({ done: s.badges.includes('insignia_raio'), cur: s.badges.includes('insignia_raio') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym4',
    chapter: 5,
    title: 'Coração da Serra Rocha',
    titleEn: 'Heart of Rock Ridge',
    desc: 'Explore a Serra Rocha ao sudeste e conquiste a Insígnia Rocha e a Lanterna Cristalina.',
    descEn: 'Explore Rock Ridge to the southeast and earn the Rock Badge and Crystal Lantern.',
    hint: 'Serra Rocha · Ginásio 4 (Terra)',
    hintEn: 'Rock Ridge · Gym 4 (Ground)',
    check: (s) => ({ done: s.badges.includes('insignia_rocha'), cur: s.badges.includes('insignia_rocha') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym5',
    chapter: 6,
    title: 'Forja do Deserto Âmbar',
    titleEn: 'Forge of Amber Desert',
    desc: 'Atravesse o Deserto Âmbar até Forte Chama e enfrente o calor da Líder Brasa.',
    descEn: 'Cross Amber Desert to Flame Fort and face Leader Brasa’s blazing squad.',
    hint: 'Forte Chama · Ginásio 5 (Fogo)',
    hintEn: 'Flame Fort · Gym 5 (Fire)',
    check: (s) => ({ done: s.badges.includes('insignia_chama'), cur: s.badges.includes('insignia_chama') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym6',
    chapter: 7,
    title: 'Brumas de Vila Sombra',
    titleEn: 'Mists of Shadow Village',
    desc: 'Entre no Pântano Nebuloso ao noroeste e supere as toxinas da Líder Vesper.',
    descEn: 'Enter Misty Swamp to the northwest and overcome Leader Vesper’s toxins.',
    hint: 'Vila Sombra · Ginásio 6 (Veneno)',
    hintEn: 'Shadow Village · Gym 6 (Poison)',
    check: (s) => ({ done: s.badges.includes('insignia_nevoa'), cur: s.badges.includes('insignia_nevoa') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym7',
    chapter: 8,
    title: 'Aurora do Pico Glacial',
    titleEn: 'Aurora of Glacial Peak',
    desc: 'Escale o Pico Glacial ao nordeste e vença a Líder Neve pela 7ª Insígnia.',
    descEn: 'Climb Glacial Peak in the northeast and defeat Leader Neve for the 7th Badge.',
    hint: 'Pico Glacial · Ginásio 7 (Gelo)',
    hintEn: 'Glacial Peak · Gym 7 (Ice)',
    check: (s) => ({ done: s.badges.includes('insignia_cristal'), cur: s.badges.includes('insignia_cristal') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_gym8',
    chapter: 9,
    title: 'Sabedoria do Vale Místico',
    titleEn: 'Wisdom of Mystic Valley',
    desc: 'Conquiste a 8ª Insígnia com o Líder Oráculo para receber o Passe da Liga M e a Magnum-Bola.',
    descEn: 'Earn the 8th Badge from Leader Oracle to obtain the Liga M Pass and Magnum-Ball.',
    hint: 'Vale Místico · Ginásio 8 (Psíquico)',
    hintEn: 'Mystic Valley · Gym 8 (Psychic)',
    check: (s) => ({ done: s.badges.includes('insignia_mente'), cur: s.badges.includes('insignia_mente') ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_liga',
    chapter: 10,
    title: 'O Topo da Liga M',
    titleEn: 'Summit of Liga M',
    desc: 'Entre no Palácio da Liga M ao norte do Vale Místico, vença o Quarteto dos Magnum e o Campeão Kai!',
    descEn: 'Enter Liga M Palace north of Mystic Valley, beat the Magnum Quartet and Champion Kai!',
    hint: 'Palácio da Liga M (Norte)',
    hintEn: 'Liga M Palace (North)',
    check: (s) => ({ done: Boolean(s.champion), cur: s.champion ? 1 : 0, max: 1 })
  },
  {
    id: 'mq_epilogue',
    chapter: 11,
    title: 'Epílogo: O Guardião #164',
    titleEn: 'Epilogue: Guardian #164',
    desc: 'Use a Prancha Maré ao sul de Porto Maré, alcance a Ilha dos Desafiadores e enfrente Magnumius (#164).',
    descEn: 'Use the Tide Board south of Tide Port, reach Challenger Island and face Magnumius (#164).',
    hint: 'Ilha dos Desafiadores (Sul)',
    hintEn: 'Challenger Island (South)',
    check: (s) => ({
      done: s.defeated.includes('boss_magnumius') || s.dexCaught.includes(164),
      cur: (s.defeated.includes('boss_magnumius') || s.dexCaught.includes(164)) ? 1 : 0,
      max: 1
    })
  }
];

// === MISSÕES SECUNDÁRIAS COM PROGRESSO E RECOMPENSAS RESGATÁVEIS ===
export const SIDE_QUESTS = [
  {
    id: 'sq_first_five',
    title: 'Pesquisa Inicial da Magnudex',
    titleEn: 'Initial Magnudex Survey',
    desc: 'Capture 5 espécies diferentes de Magnumons para apoiar os estudos do Prof. Magnus.',
    descEn: 'Catch 5 different Magnumon species to assist Prof. Magnus’s research.',
    rewardText: '5× Super M-Bola + M$600',
    rewardTextEn: '5× Super M-Ball + M$600',
    progress: (s) => ({ cur: Math.min(5, s.dexCaught.length), max: 5 }),
    grant: (s) => { addItem(s, 'super_m_bola', 5); s.money += 600; }
  },
  {
    id: 'sq_route_duels',
    title: 'Espírito de Estrada',
    titleEn: 'Roadside Challenger',
    desc: 'Vença 4 treinadores de rota espalhados pelas estradas de Magnia.',
    descEn: 'Defeat 4 route trainers along the roads of Magnia.',
    rewardText: '3× Super Poção + M$900',
    rewardTextEn: '3× Super Potion + M$900',
    progress: (s) => {
      const n = s.defeated.filter(id => id.startsWith('tr_')).length;
      return { cur: Math.min(4, n), max: 4 };
    },
    grant: (s) => { addItem(s, 'super_pocao', 3); s.money += 900; }
  },
  {
    id: 'sq_explorer',
    title: 'Cartógrafo de Magnia',
    titleEn: 'Cartographer of Magnia',
    desc: 'Visite 6 regiões distintas do mundo aberto para mapear o clima de Magnia.',
    descEn: 'Visit 6 distinct regions across the open world to chart Magnia’s climates.',
    rewardText: '3× Cura Total + 2× Reviver',
    rewardTextEn: '3× Full Heal + 2× Revive',
    progress: (s) => ({ cur: Math.min(6, s.visitedRegions.length), max: 6 }),
    grant: (s) => { addItem(s, 'cura_total', 3); addItem(s, 'reviver', 2); }
  },
  {
    id: 'sq_challenger_catch',
    title: 'O Primeiro Desafiador',
    titleEn: 'First Challenger',
    desc: 'Capture pelo menos 1 Magnumon do grupo Desafiador (#083–#164).',
    descEn: 'Catch at least 1 Magnumon from the Challenger group (#083–#164).',
    rewardText: '3× Ultra M-Bola + M$1500',
    rewardTextEn: '3× Ultra M-Ball + M$1500',
    progress: (s) => {
      const n = s.dexCaught.filter(id => HARD_IDS.has(id)).length;
      return { cur: Math.min(1, n), max: 1 };
    },
    grant: (s) => { addItem(s, 'ultra_m_bola', 3); s.money += 1500; }
  },
  {
    id: 'sq_dex_20',
    title: 'Mestre Colecionador',
    titleEn: 'Master Collector',
    desc: 'Capture 20 espécies distintas na sua Magnudex.',
    descEn: 'Register 20 distinct captured species in your Magnudex.',
    rewardText: '2× Poção Máxima + 2× Éter M + M$2500',
    rewardTextEn: '2× Max Potion + 2× M-Ether + M$2500',
    progress: (s) => ({ cur: Math.min(20, s.dexCaught.length), max: 20 }),
    grant: (s) => { addItem(s, 'pocao_maxima', 2); addItem(s, 'eter_m', 2); s.money += 2500; }
  },
  {
    id: 'sq_island_legend',
    title: 'Segredo da Ilha dos Desafiadores',
    titleEn: 'Secret of Challenger Island',
    desc: 'Navegue com a Prancha Maré até a Ilha dos Desafiadores e enfrente Magnumius (#164).',
    descEn: 'Sail with the Tide Board to Challenger Island and confront Magnumius (#164).',
    rewardText: '1× Magnum-Bola + M$5000',
    rewardTextEn: '1× Magnum-Ball + M$5000',
    progress: (s) => {
      const done = s.defeated.includes('boss_magnumius') || s.dexCaught.includes(164);
      return { cur: done ? 1 : 0, max: 1 };
    },
    grant: (s) => { addItem(s, 'magnum_bola', 1); s.money += 5000; }
  }
];

export function getActiveMainQuest(state) {
  for (const q of MAIN_QUESTS) {
    const res = q.check(state);
    if (!res.done) return { ...q, ...res };
  }
  const last = MAIN_QUESTS[MAIN_QUESTS.length - 1];
  return { ...last, done: true, cur: 1, max: 1 };
}

export function getQuestSummary(state) {
  let mainDone = 0;
  for (const q of MAIN_QUESTS) if (q.check(state).done) mainDone++;
  const claimed = new Set(state.claimedQuests || []);
  let sideDone = 0;
  let claimable = 0;
  for (const sq of SIDE_QUESTS) {
    const p = sq.progress(state);
    if (p.cur >= p.max) {
      sideDone++;
      if (!claimed.has(sq.id)) claimable++;
    }
  }
  return {
    mainDone,
    mainTotal: MAIN_QUESTS.length,
    sideDone,
    sideTotal: SIDE_QUESTS.length,
    done: mainDone + sideDone,
    total: MAIN_QUESTS.length + SIDE_QUESTS.length,
    claimable
  };
}

export function claimSideQuest(state, questId) {
  if (!Array.isArray(state.claimedQuests)) state.claimedQuests = [];
  if (state.claimedQuests.includes(questId)) return null;
  const sq = SIDE_QUESTS.find(q => q.id === questId);
  if (!sq) return null;
  const p = sq.progress(state);
  if (p.cur < p.max) return null;
  sq.grant(state);
  state.claimedQuests.push(questId);
  return sq;
}
