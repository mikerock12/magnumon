// Os 164 Magnumons oficiais:
// #001 a #082 (82 espécies) = Grupo "leve" (Espécies Leves)
// #083 a #164 (82 espécies) = Grupo "desafiador" (Espécies Desafiadoras)
// Os 3 iniciais (#001 Polvix, #004 Tauruno, #007 Besorvo) reproduzem fielmente os 3 Magnumons do desenho de referência.

import { TYPES } from './types.js';

const TYPE_DEFAULT_MOVES = {
  agua:     { off: ['tentaculo_golpe', 'cauda_mare', 'mordida_abismo'],          esp: ['jato_agua', 'pulso_mare', 'hidro_canhao'],             res: ['purificacao', 'brisa_curativa'],   ass: ['escudo_mistico', 'foco_mental'] },
  lutador:  { off: ['investida', 'soco_bruto', 'voadora_aerea', 'chifre_duplo', 'impacto_magno'], esp: ['onda_espiritual', 'aura_combate'], res: ['descanso_firme'],                  ass: ['rugido_forca', 'postura_campeao'] },
  inseto:   { off: ['picada_veloz', 'corte_besouro', 'enxame_feroz'],            esp: ['zumbido_sonico', 'raio_quitina'],                      res: ['mel_revitalizar', 'luz_vital'],    ass: ['danca_agil', 'sobrecarga_volt'] },
  planta:   { off: ['chicote_folha', 'lamina_verde', 'espinho_raiz'],            esp: ['esporo_solar', 'danca_petalas', 'raio_botanico'],      res: ['regenerar', 'brisa_curativa'],     ass: ['escudo_mistico', 'guarda_ferrea'] },
  fogo:     { off: ['mordida_brasa', 'garra_cinza', 'investida_solar'],          esp: ['fagulha', 'bola_fogo', 'explosao_magma'],              res: ['chama_renovacao'],                 ass: ['rugido_forca', 'postura_campeao'] },
  eletrico: { off: ['presa_eletrica', 'chicotada_volt', 'carga_trovao'],         esp: ['choque_estatico', 'relampago', 'tempestade_volt'],     res: ['luz_vital'],                       ass: ['sobrecarga_volt', 'danca_agil'] },
  terra:    { off: ['pedrada', 'punho_sismico', 'terremoto'],                    esp: ['onda_areia', 'pulso_telurico'],                        res: ['descanso_firme', 'regenerar'],     ass: ['guarda_ferrea', 'postura_campeao'] },
  veneno:   { off: ['ferrao_toxico', 'golpe_acido', 'presa_peconha'],            esp: ['nevoa_acida', 'onda_toxica'],                          res: ['purificacao', 'orvalho_lunar'],    ass: ['manto_sombrio', 'guarda_ferrea'] },
  gelo:     { off: ['presa_gelo', 'lanca_cristal', 'avalanche'],                 esp: ['vento_gelado', 'raio_glacial', 'aurora_polar'],        res: ['neve_serena', 'purificacao'],      ass: ['escudo_mistico', 'foco_mental'] },
  psiquico: { off: ['arranhao', 'corte_psi', 'soco_bruto'],                      esp: ['onda_psiquica', 'raio_magico', 'nova_astral'],         res: ['brisa_curativa'],                  ass: ['foco_mental', 'escudo_mistico'] },
  sombra:   { off: ['garra_sombria', 'bote_noturno'],                            esp: ['pulso_sombrio', 'eclipse_arcano'],                     res: ['orvalho_lunar', 'brisa_curativa'], ass: ['manto_sombrio', 'foco_mental'] },
  dragao:   { off: ['garra_draconica', 'meteoro_cauda'],                         esp: ['sopro_dragao', 'estrela_magna'],                       res: ['brisa_curativa', 'chama_renovacao'], ass: ['aura_magna', 'postura_campeao'] }
};

// Conjuntos exclusivos para iniciais, evoluções, guardiões e chefes marcantes!
const SIGNATURE_MOVESETS = {
  1:   ['tentaculo_golpe', 'jato_agua',       'purificacao',     'escudo_mistico'],
  2:   ['cauda_mare',      'pulso_mare',      'purificacao',     'foco_mental'],
  3:   ['mordida_abismo',  'hidro_canhao',    'brisa_curativa',  'escudo_mistico'],
  4:   ['soco_bruto',      'onda_espiritual', 'descanso_firme',  'rugido_forca'],
  5:   ['chifre_duplo',    'aura_combate',    'descanso_firme',  'postura_campeao'],
  6:   ['impacto_magno',   'aura_combate',    'descanso_firme',  'postura_campeao'],
  7:   ['picada_veloz',    'zumbido_sonico',  'mel_revitalizar', 'danca_agil'],
  8:   ['corte_besouro',   'relampago',       'luz_vital',       'sobrecarga_volt'],
  9:   ['enxame_feroz',    'raio_quitina',    'luz_vital',       'danca_agil'],
  160: ['investida_solar', 'explosao_magma',  'chama_renovacao', 'aura_magna'],
  161: ['mordida_abismo',  'hidro_canhao',    'purificacao',     'aura_magna'],
  162: ['lanca_cristal',   'aurora_polar',    'neve_serena',     'aura_magna'],
  163: ['carga_trovao',    'tempestade_volt', 'luz_vital',       'sobrecarga_volt'],
  164: ['meteoro_cauda',   'estrela_magna',   'brisa_curativa',  'aura_magna']
};

// Formato compacto: [id, name, types, arch, stage(1-3), evoTo, evoLv, biome, desc, customSprite?, customPalette?]
const RAW_LEVES = [
  // === 3 INICIAIS BASEADOS NO DESENHO DE REFERÊNCIA (#001-#009) ===
  [1,  'Polvix',       ['agua'],              'octo',       1, 2,  16, 'costa',    'Magnumon inicial de corpo roxo elástico e olhos ciano brilhantes. Desliza com leveza na água.', 'polvix', ['#6b144f', '#9c2c77', '#22f0f0']],
  [2,  'Polvonda',     ['agua', 'psiquico'],  'octo',       2, 3,  32, 'costa',    'Evolução de Polvix. Seus olhos ciano emitem pulsos mentais capazes de acalmar tempestades.', null, ['#5b1668', '#8e32a8', '#2df5f0']],
  [3,  'Krakenor',     ['agua', 'psiquico'],  'octo',       3, 0,  0,  'ilha',     'Forma final de Polvix. Governa marés inteiras com tentáculos luminosos e poder psíquico.', null, ['#3d0d52', '#7a259e', '#3efcff']],
  [4,  'Tauruno',      ['lutador'],           'bipede',     1, 5,  16, 'prado',    'Magnumon inicial bípede de chifres dourados e punhos enfaixados. Adora um bom desafio justo.', 'tauruno', ['#7a4424', '#c88a1e', '#f5deb3']],
  [5,  'Minobravo',    ['lutador', 'terra'],  'bipede',     2, 6,  32, 'caverna',  'Evolução de Tauruno. Seus socos abalam o solo e seus chifres reluzem em combate.', null, ['#6b371b', '#d99926', '#f2d3a2']],
  [6,  'Tauramagno',   ['lutador', 'terra'],  'bipede',     3, 0,  0,  'deserto',  'Forma final de Tauruno. Campeão incansável de força titânica e coração leal.', null, ['#572711', '#f0b429', '#ffe8be']],
  [7,  'Besorvo',      ['inseto'],            'inseto',     1, 8,  16, 'floresta', 'Magnumon inicial negro com grande chifre curvado, barriga listrada e asas verde-claras vibrantes.', 'besorvo', ['#16181f', '#f4c486', '#7cf5a6']],
  [8,  'Zumbichifre',  ['inseto', 'eletrico'],'inseto',     2, 9,  32, 'faisca',   'Evolução de Besorvo. Bate as asas tão rápido que gera faíscas elétricas no ar.', null, ['#1a202c', '#f5cc78', '#68f7b8']],
  [9,  'Escaraveluz',  ['inseto', 'eletrico'],'inseto',     3, 0,  0,  'mistico',  'Forma final de Besorvo. Corta os céus como um relâmpago verde-dourado.', null, ['#121826', '#ffd966', '#5effb0']],

  // === PRADO & FLORESTA (Leves #010-#032) ===
  [10, 'Brotino',      ['planta'],            'planta',     1, 11, 14, 'prado',    'Pequeno broto saltitante que toma sol todas as manhãs.'],
  [11, 'Folhante',     ['planta'],            'planta',     2, 12, 28, 'floresta', 'Suas folhas afiadas giram como hélices para se defender.'],
  [12, 'Arvoriel',     ['planta', 'terra'],   'planta',     3, 0,  0,  'floresta', 'Guardião sereno das clareiras antigas de Magnia.'],
  [13, 'Faisquito',    ['eletrico'],          'quadrupede', 1, 14, 15, 'prado',    'Roedor veloz que armazena estática nas bochechas douradas.'],
  [14, 'Voltrato',     ['eletrico'],          'quadrupede', 2, 0,  0,  'faisca',   'Corre deixando rastros cintilantes pelas planícies.'],
  [15, 'Piarim',       ['planta'],            'ave',        1, 16, 15, 'prado',    'Passarinho de penas verdes que anuncia bom tempo.'],
  [16, 'Ventopluma',   ['planta'],            'ave',        2, 17, 30, 'floresta', 'Plana silenciosamente entre as copas mais altas.'],
  [17, 'Falcoflora',   ['planta', 'eletrico'],'ave',        3, 0,  0,  'faisca',   'Mergulha dos céus com penas carregadas de vento e raio.'],
  [18, 'Brasinha',     ['fogo'],              'quadrupede', 1, 19, 16, 'prado',    'Raposinha calorosa cuja cauda brilha quando está feliz.'],
  [19, 'Fogoraposa',   ['fogo'],              'quadrupede', 2, 20, 32, 'deserto',  'Deixa pegadas quentes que nunca queimam seus amigos.'],
  [20, 'Solcanis',     ['fogo', 'psiquico'],  'quadrupede', 3, 0,  0,  'deserto',  'Emite uma aura solar que aquece viajantes perdidos.'],
  [21, 'Gotinha',      ['agua'],              'aquatico',   1, 22, 14, 'costa',    'Pequena criatura de água doce que adora saltar poças.'],
  [22, 'Correntix',    ['agua'],              'aquatico',   2, 0,  0,  'costa',    'Nada contra cachoeiras sem demonstrar cansaço.'],
  [23, 'Larvina',      ['inseto'],            'inseto',     1, 24, 10, 'prado',    'Lagarta curiosa que se enrola como bola quando assustada.'],
  [24, 'Casulim',      ['inseto'],            'inseto',     2, 25, 18, 'floresta', 'Casulo leve que guarda energia para abrir suas asas.'],
  [25, 'BorboletaM',   ['inseto', 'psiquico'],'inseto',     3, 0,  0,  'floresta', 'Suas asas espelhadas espalham pólen tranquilizador.'],
  [26, 'Terrinha',     ['terra'],             'quadrupede', 1, 27, 17, 'prado',    'Toupeira alegre que escava túneis limpinhos no jardim.'],
  [27, 'Cavador',      ['terra'],             'golem',      2, 0,  0,  'caverna',  'Suas pás naturais abrem passagens em segundos.'],
  [28, 'Cogumim',      ['veneno', 'planta'],  'planta',     1, 29, 16, 'floresta', 'Cogumelo simpático que solta nuvens de esporos roxos.'],
  [29, 'Esporox',      ['veneno', 'planta'],  'planta',     2, 0,  0,  'pantano',  'Brilha no escuro da floresta com um chapéu vibrante.'],
  [30, 'Punhito',      ['lutador'],           'bipede',     1, 31, 18, 'prado',    'Treina socos no ar desde cedo para ficar forte.'],
  [31, 'Boxelino',     ['lutador'],           'bipede',     2, 0,  0,  'caverna',  'Seus reflexos permitem desviar de pedras em queda.'],
  [32, 'Brilholuz',    ['psiquico'],          'espectro',   1, 33, 18, 'floresta', 'Pequena esfera flutuante cheia de curiosidade.'],
  [33, 'Menteluz',     ['psiquico'],          'espectro',   2, 0,  0,  'mistico',  'Lê as emoções das pessoas para ajudar quem precisa.'],

  // === COSTA, CIDADE FAÍSCA & CAVERNA (Leves #034-#058) ===
  [34, 'Conchito',     ['agua'],              'aquatico',   1, 35, 16, 'costa',    'Carrega uma concha azulada que usa como escudo.'],
  [35, 'Marulhão',     ['agua', 'terra'],     'aquatico',   2, 0,  0,  'costa',    'Sua carapaça resiste às ondas mais fortes do litoral.'],
  [36, 'Sirizap',      ['agua', 'eletrico'],  'inseto',     1, 37, 19, 'costa',    'Caranguejo animado que estala as pinças com faíscas.'],
  [37, 'Pinçavolt',    ['agua', 'eletrico'],  'inseto',     2, 0,  0,  'costa',    'Ilumina praias noturnas durante a maré baixa.'],
  [38, 'Bolhinho',     ['agua'],              'octo',       1, 39, 15, 'costa',    'Flutua soltando bolhas que estouram em arco-íris.'],
  [39, 'Medusina',     ['agua', 'veneno'],    'octo',       2, 0,  0,  'costa',    'Dança sob a água com tentáculos cintilantes.'],
  [40, 'Zumbizinho',   ['eletrico', 'inseto'],'inseto',     1, 41, 16, 'faisca',   'Vagalume elétrico que adora postes de energia.'],
  [41, 'Lampivolt',    ['eletrico', 'inseto'],'inseto',     2, 0,  0,  'faisca',   'Seu abdômen funciona como uma lanterna natural.'],
  [42, 'Pilhotron',    ['eletrico'],          'golem',      1, 43, 20, 'faisca',   'Pequeno núcleo magnético que gira sem parar.'],
  [43, 'Magnetar',     ['eletrico', 'terra'], 'golem',      2, 0,  0,  'faisca',   'Atrai moedas perdidas e minerais raros pelo caminho.'],
  [44, 'Pedreguinho',  ['terra'],             'golem',      1, 45, 18, 'caverna',  'Se camufla perfeitamente entre pedregulhos da trilha.'],
  [45, 'Rochamão',     ['terra', 'lutador'],  'golem',      2, 0,  0,  'caverna',  'Ergue rochas pesadas com facilidade impressionante.'],
  [46, 'Morceguim',    ['sombra'],            'ave',        1, 47, 18, 'caverna',  'Usa ecos suaves para voar sem esbarrar nas paredes.'],
  [47, 'Noturnasa',    ['sombra', 'veneno'],  'ave',        2, 0,  0,  'pantano',  'Voa em silêncio absoluto sob o luar.'],
  [48, 'Cristalito',   ['terra', 'psiquico'], 'golem',      1, 49, 20, 'caverna',  'Pequeno cristal que ressoa melodias ao vento.'],
  [49, 'Quartzel',     ['terra', 'psiquico'], 'golem',      2, 0,  0,  'caverna',  'Reflete luz colorida por todo o salão subterrâneo.'],
  [50, 'Fumacim',      ['fogo'],              'espectro',   1, 51, 17, 'deserto',  'Nuvem quentinha de cinzas amigáveis.'],
  [51, 'Brasarim',     ['fogo', 'sombra'],    'espectro',   2, 0,  0,  'deserto',  'Brilha como carvão aceso nas noites do deserto.'],
  [52, 'Lagartixo',    ['fogo'],              'quadrupede', 1, 53, 18, 'deserto',  'Corre sobre a areia quente equilibrando a cauda.'],
  [53, 'Salamag',      ['fogo', 'terra'],     'quadrupede', 2, 0,  0,  'deserto',  'Escamas resistentes ao calor das dunas de Âmbar.'],
  [54, 'Cactino',      ['planta', 'terra'],   'planta',     1, 55, 18, 'deserto',  'Guarda água fresca dentro do corpo espinhoso.'],
  [55, 'MandacaruM',   ['planta', 'terra'],   'planta',     2, 0,  0,  'deserto',  'Floresce em dourado quando sente chuva chegando.'],
  [56, 'Sapotim',      ['agua', 'veneno'],    'quadrupede', 1, 57, 17, 'pantano',  'Coaxa em ritmo musical nas lagoas do pântano.'],
  [57, 'Rãtox',        ['agua', 'veneno'],    'quadrupede', 2, 0,  0,  'pantano',  'Salta metros de altura deixando gotas ácidas.'],
  [58, 'Nebulim',      ['sombra'],            'espectro',   1, 59, 19, 'pantano',  'Pequeno vulto brincalhão que adora esconde-esconde.'],

  // === PÂNTANO, GLACIAL & MÍSTICO (Leves #059-#082) ===
  [59, 'Espectrix',    ['sombra', 'psiquico'],'espectro',   2, 0,  0,  'pantano',  'Flutua através de névoas criando ilusões divertidas.'],
  [60, 'Floquinho',    ['gelo'],              'espectro',   1, 61, 17, 'glacial',  'Cristal de neve vivo que tilinta ao girar.'],
  [61, 'Nevascão',     ['gelo'],              'espectro',   2, 0,  0,  'glacial',  'Cria pequenas nevascas para se refrescar no calor.'],
  [62, 'PinguimM',     ['gelo', 'agua'],      'ave',        1, 63, 18, 'glacial',  'Desliza de barriga pelas rampas de gelo rindo.'],
  [63, 'Gelopato',     ['gelo', 'agua'],      'ave',        2, 0,  0,  'glacial',  'Mergulha em lagos congelados com total agilidade.'],
  [64, 'Ursineve',     ['gelo', 'lutador'],   'bipede',     1, 65, 22, 'glacial',  'Filhote peludo que adora abraços gelados.'],
  [65, 'Glaciurso',    ['gelo', 'lutador'],   'bipede',     2, 0,  0,  'glacial',  'Quebra blocos de gelo com um único golpe de pata.'],
  [66, 'Corujim',      ['psiquico'],          'ave',        1, 67, 18, 'mistico',  'Observa o céu estrelado com olhos sábios.'],
  [67, 'Astrocoruja',  ['psiquico', 'sombra'],'ave',        2, 0,  0,  'mistico',  'Prevê mudanças de clima observando as constelações.'],
  [68, 'Draguito',     ['dragao'],            'dragao',     1, 69, 24, 'mistico',  'Pequeno dragão amigável que ainda aprende a voar.'],
  [69, 'Dracovento',   ['dragao'],            'dragao',     2, 0,  0,  'mistico',  'Plana sobre o Vale Místico soltando faíscas azuis.'],
  [70, 'Melim',        ['inseto', 'planta'],  'inseto',     1, 71, 16, 'floresta', 'Coleta néctar doce que restaura energia.'],
  [71, 'Abelhona',     ['inseto', 'planta'],  'inseto',     2, 0,  0,  'floresta', 'Protege sua colmeia com danças coordenadas.'],
  [72, 'Fofunuvem',    ['eletrico'],          'ave',        1, 73, 18, 'faisca',   'Pequena ave de penas macias como nuvem.'],
  [73, 'Nuvemraio',    ['eletrico', 'gelo'],  'ave',        2, 0,  0,  'glacial',  'Traz brisa fresca e pequenos raios inofensivos.'],
  [74, 'Formigol',     ['inseto', 'terra'],   'inseto',     1, 75, 18, 'deserto',  'Carrega dez vezes o próprio peso sem reclamar.'],
  [75, 'Tatuferro',    ['terra'],             'quadrupede', 2, 0,  0,  'caverna',  'Rola como uma roda blindada pelas colinas.'],
  [76, 'GatinhoM',     ['psiquico'],          'quadrupede', 1, 77, 17, 'prado',    'Gato curioso que levita novelos com a mente.'],
  [77, 'Felipsi',      ['psiquico'],          'quadrupede', 2, 0,  0,  'mistico',  'Seus bigodes captam sinais telepáticos de longe.'],
  [78, 'Peixoluz',     ['agua', 'eletrico'],  'aquatico',   1, 79, 18, 'costa',    'Brilha suavemente no fundo dos recifes.'],
  [79, 'Lanternamar',  ['agua', 'eletrico'],  'aquatico',   2, 0,  0,  'ilha',     'Guia barcos perdidos nas noites de neblina.'],
  [80, 'Sementix',     ['planta'],            'planta',     1, 81, 16, 'prado',    'Planta-se na terra para tirar sonecas.'],
  [81, 'GirassolM',    ['planta', 'fogo'],    'planta',     2, 0,  0,  'deserto',  'Absorve luz do sol e irradia calor suave.'],
  [82, 'Tartarim',     ['agua', 'planta'],    'quadrupede', 2, 0,  0,  'costa',    'Carrega um pequeno jardim florido nas costas.']
];

const RAW_DESAFIADORES = [
  // === GRUPO 2: ESPÉCIES DESAFIADORAS (#083-#164 = 82 espécies) ===
  [83,  'Vulcanox',     ['fogo', 'terra'],     'golem',      2, 84, 34, 'deserto',  'Colosso de magma que desperta nas fendas quentes.'],
  [84,  'Magmatitã',    ['fogo', 'terra'],     'golem',      3, 0,  0,  'deserto',  'Seu núcleo arde como um pequeno vulcão ambulante.'],
  [85,  'Abissalux',    ['agua', 'sombra'],    'aquatico',   2, 86, 34, 'ilha',     'Habita fossas marinhas e caça com luz ilusória.'],
  [86,  'Leviamare',    ['agua', 'dragao'],    'dragao',     3, 0,  0,  'ilha',     'Serpente marinha colossal capaz de erguer ondas gigantes.'],
  [87,  'Trovãolobo',   ['eletrico'],          'quadrupede', 2, 88, 34, 'faisca',   'Corre mais rápido que o som dos trovões.'],
  [88,  'Tempestaur',   ['eletrico', 'lutador'],'bipede',    3, 0,  0,  'faisca',   'Guerreiro elétrico que canaliza raios nos punhos.'],
  [89,  'Espinharoz',   ['planta', 'veneno'],  'planta',     2, 90, 32, 'pantano',  'Cipós espinhosos repletos de toxina paralisante.'],
  [90,  'Selvamagna',   ['planta', 'dragao'],  'dragao',     3, 0,  0,  'floresta', 'Antigo dragão coberto de musgo e flores raras.'],
  [91,  'Golemferro',   ['terra', 'lutador'],  'golem',      2, 92, 36, 'caverna',  'Forjado por séculos de pressão nas profundezas.'],
  [92,  'Colossiterra', ['terra'],             'golem',      3, 0,  0,  'caverna',  'Seus passos fazem tremer montanhas inteiras.'],
  [93,  'Escorpitox',   ['inseto', 'veneno'],  'inseto',     2, 94, 32, 'deserto',  'Cauda afiada pronta para picar invasores das dunas.'],
  [94,  'Aracnisombra', ['inseto', 'sombra'],  'inseto',     3, 0,  0,  'pantano',  'Tece teias invisíveis que brilham sob a lua cheia.'],
  [95,  'Mantisferro',  ['inseto', 'lutador'], 'inseto',     2, 96, 34, 'floresta', 'Lâminas afiadas capazes de cortar bambu de aço.'],
  [96,  'Kaisermantis', ['inseto', 'lutador'], 'inseto',     3, 0,  0,  'mistico',  'Mestre das artes marciais entre todos os insetos.'],
  [97,  'Sombralobo',   ['sombra'],            'quadrupede', 2, 98, 34, 'pantano',  'Seus olhos vermelhos perfuram qualquer neblina.'],
  [98,  'Fenrirsombra', ['sombra', 'gelo'],    'quadrupede', 3, 0,  0,  'glacial',  'Lobo ancestral que uiva trazendo noites geladas.'],
  [99,  'Criofalcão',   ['gelo'],              'ave',        2, 100, 34, 'glacial', 'Asas cristalinas que cortam ventos congelantes.'],
  [100, 'Águiaglacial', ['gelo', 'eletrico'],  'ave',        3, 0,  0,  'glacial',  'Soberana dos picos mais altos de Magnia.'],
  [101, 'Psicocristal', ['psiquico'],          'golem',      2, 102, 34, 'caverna',  'Flutua girando prismas de energia mental pura.'],
  [102, 'Oraculix',     ['psiquico', 'dragao'],'espectro',   3, 0,  0,  'mistico',  'Dizem que enxerga vários turnos à frente na batalha.'],
  [103, 'Venomserpe',   ['veneno'],            'aquatico',   2, 104, 34, 'pantano',  'Víbora ágil que domina os rios escuros do pântano.'],
  [104, 'Hidraveneno',  ['veneno', 'dragao'],  'dragao',     3, 0,  0,  'pantano',  'Três cabeças que exalam névoas ácidas concentradas.'],
  [105, 'Fênixbrasa',   ['fogo'],              'ave',        2, 106, 36, 'deserto',  'Renasce com chamas ainda mais brilhantes após o cansaço.'],
  [106, 'Solarave',     ['fogo', 'eletrico'],  'ave',        3, 0,  0,  'ilha',     'Seu voo rasante parece um cometa cruzando o céu.'],
  [107, 'TubarãoM',     ['agua', 'lutador'],   'aquatico',   2, 108, 34, 'ilha',     'Nadador implacável dos mares profundos.'],
  [108, 'Megalomare',   ['agua', 'sombra'],    'aquatico',   3, 0,  0,  'ilha',     'Temido até pelos navegadores mais experientes.'],
  [109, 'Titãpunho',    ['lutador'],           'bipede',     2, 110, 34, 'caverna',  'Seus braços parecem feitos de pedra polida.'],
  [110, 'CampeãoM',     ['lutador', 'fogo'],   'bipede',     3, 0,  0,  'deserto',  'Treina em vulcões para aperfeiçoar o Impacto Magno.'],
  [111, 'Fantasmanto',  ['sombra'],            'espectro',   2, 112, 33, 'pantano',  'Manto flutuante que absorve o calor ao redor.'],
  [112, 'ReiEspectro',  ['sombra', 'psiquico'],'espectro',   3, 0,  0,  'mistico',  'Comanda ilusões que testam a coragem de treinadores.'],
  [113, 'Draconito',    ['dragao', 'terra'],   'dragao',     2, 114, 38, 'caverna',  'Jovem dragão blindado de escamas metálicas.'],
  [114, 'Terradraco',   ['dragao', 'terra'],   'dragao',     3, 0,  0,  'deserto',  'Abre desfiladeiros com o bater de sua cauda.'],
  [115, 'Criomamute',   ['gelo', 'terra'],     'quadrupede', 2, 116, 36, 'glacial',  'Presas de gelo eterno resistentes como diamante.'],
  [116, 'Titãglacial',  ['gelo', 'terra'],     'golem',      3, 0,  0,  'glacial',  'Guardou as geleiras por milênios sem derreter.'],
  [117, 'Voltagema',    ['eletrico', 'psiquico'],'espectro', 2, 118, 34, 'faisca',   'Pulsa em frequências que confundem máquinas.'],
  [118, 'Plasmaion',    ['eletrico', 'psiquico'],'espectro', 3, 0,  0,  'mistico',  'Feito de puro plasma estelar e inteligência aguçada.'],
  [119, 'Floraveneno',  ['planta', 'veneno'],  'planta',     2, 120, 34, 'pantano',  'Pétalas exuberantes escondem pólen sonífero.'],
  [120, 'CarnívoraM',   ['planta', 'sombra'],  'planta',     3, 0,  0,  'pantano',  'Predadora astuta das matas fechadas.'],
  [121, 'Besouraço',    ['inseto', 'terra'],   'inseto',     2, 122, 34, 'caverna',  'Carapaça tão dura quanto rocha vulcânica.'],
  [122, 'Rinobug',      ['inseto', 'terra'],   'inseto',     3, 0,  0,  'caverna',  'Seu chifre perfura cristais sólidos sem arranhar.'],
  [123, 'Polvoabismo',  ['agua', 'veneno'],    'octo',       2, 124, 34, 'ilha',     'Esguicha tinta roxa venenosa quando encurralado.'],
  [124, 'Cthulhumare',  ['agua', 'sombra'],    'octo',       3, 0,  0,  'ilha',     'Entidade das profundezas com dez tentáculos brilhantes.'],
  [125, 'Samurailuz',   ['lutador', 'psiquico'],'bipede',    2, 126, 36, 'mistico',  'Concentra energia mental em golpes de precisão cirúrgica.'],
  [126, 'PaladinM',     ['lutador', 'psiquico'],'bipede',    3, 0,  0,  'mistico',  'Cavaleiro nobre que protege treinadores justos.'],
  [127, 'Pirodraco',    ['fogo', 'dragao'],    'dragao',     2, 128, 38, 'deserto',  'Solta anéis de fogo azulado ao rugir.'],
  [128, 'Infernidraco', ['fogo', 'dragao'],    'dragao',     3, 0,  0,  'deserto',  'Dragão das fornalhas que domina a Explosão Magma.'],
  [129, 'Glaciodraco',  ['gelo', 'dragao'],    'dragao',     2, 130, 38, 'glacial',  'Escamas translúcidas como gelo polido.'],
  [130, 'Boreadraco',   ['gelo', 'dragao'],    'dragao',     3, 0,  0,  'glacial',  'Evoca auroras boreais ao cruzar o céu noturno.'],
  [131, 'Raiodraco',    ['eletrico', 'dragao'],'dragao',     2, 132, 38, 'faisca',   'Dança dentro de nuvens de tempestade.'],
  [132, 'Zeusdraco',    ['eletrico', 'dragao'],'dragao',     3, 0,  0,  'ilha',     'Senhor dos relâmpagos que rasga o horizonte.'],
  [133, 'Baleiamare',   ['agua', 'gelo'],      'aquatico',   3, 0,  0,  'ilha',     'Gigante gentil que quebra icebergs para abrir caminho.'],
  [134, 'Grifovento',   ['lutador', 'eletrico'],'ave',       3, 0,  0,  'mistico',  'Fera alada de coragem lendária e velocidade extrema.'],
  [135, 'EsfingeM',     ['terra', 'psiquico'], 'quadrupede', 3, 0,  0,  'deserto',  'Guardiã de enigmas antigos escondidos no deserto.'],
  [136, 'Quimeratox',   ['veneno', 'fogo'],    'quadrupede', 3, 0,  0,  'pantano',  'Combina chamas intensas com vapor venenoso.'],
  [137, 'GárgulaM',     ['terra', 'sombra'],   'golem',      3, 0,  0,  'caverna',  'Fica imóvel como estátua até sentir um oponente forte.'],
  [138, 'Vampiroasa',   ['sombra', 'veneno'],  'ave',        3, 0,  0,  'pantano',  'Caçador noturno silencioso com drenagem de vigor.'],
  [139, 'YetiMagno',    ['gelo', 'lutador'],   'bipede',     3, 0,  0,  'glacial',  'Lenda viva das montanhas cobertas de neblina branca.'],
  [140, 'Centauroluz',  ['planta', 'lutador'], 'quadrupede', 3, 0,  0,  'floresta', 'Galopa pelas florestas defendendo a natureza.'],
  [141, 'Escorpiouro',  ['terra', 'veneno'],   'inseto',     3, 0,  0,  'deserto',  'Carapaça dourada reluzente sob o sol escaldante.'],
  [142, 'Corvonevoa',   ['sombra', 'psiquico'],'ave',        3, 0,  0,  'mistico',  'Mensageiro misterioso que aparece antes de grandes batalhas.'],
  [143, 'Sereialuz',    ['agua', 'psiquico'],  'octo',       3, 0,  0,  'ilha',     'Seu canto restaura o ânimo de toda a equipe.'],
  [144, 'Goliasferro',  ['terra', 'eletrico'], 'golem',      3, 0,  0,  'caverna',  'Núcleo eletromagnético que movimenta braços colossais.'],
  [145, 'Vesparainha',  ['inseto', 'veneno'],  'inseto',     3, 0,  0,  'floresta', 'Comanda enxames perfeitamente sincronizados.'],
  [146, 'Tigrebrasa',   ['fogo', 'lutador'],   'quadrupede', 3, 0,  0,  'deserto',  'Listras flamejantes que acendem no salto de ataque.'],
  [147, 'Panteravolt',  ['eletrico', 'sombra'],'quadrupede', 3, 0,  0,  'faisca',   'Sombra relâmpago quase impossível de acompanhar.'],
  [148, 'Ursoflora',    ['planta', 'terra'],   'bipede',     3, 0,  0,  'floresta', 'Hiberna por estações e acorda com força renovada.'],
  [149, 'Ciclopecristal',['psiquico', 'terra'],'bipede',     3, 0,  0,  'caverna',  'Seu olho único focaliza feixes prismáticos.'],
  [150, 'ManticoraM',   ['sombra', 'fogo'],    'quadrupede', 3, 0,  0,  'deserto',  'Rugido flamejante que ecoa por todo o desfiladeiro.'],
  [151, 'CavaloMaré',   ['agua', 'dragao'],    'aquatico',   3, 0,  0,  'ilha',     'Nobre corcel oceânico de barbatanas luminosas.'],
  [152, 'Libeluluz',    ['inseto', 'dragao'],  'inseto',     3, 0,  0,  'mistico',  'Voa em ângulos impossíveis com brilho prismático.'],
  [153, 'Lichgelo',     ['gelo', 'sombra'],    'espectro',   3, 0,  0,  'glacial',  'Mestre arcaico do frio absoluto e feitiços sombrios.'],
  [154, 'ÁrvoreAstral', ['planta', 'psiquico'],'planta',     3, 0,  0,  'mistico',  'Raízes conectadas às linhas de energia do continente.'],
  [155, 'MinotauroRei', ['lutador', 'terra'],  'bipede',     3, 0,  0,  'caverna',  'Líder ancestral de chifres coroados e força imensurável.'],
  [156, 'Polvocósmico', ['agua', 'psiquico'],  'octo',       3, 0,  0,  'ilha',     'Tentáculos estrelados que parecem conter galáxias.'],
  [157, 'BesouroRei',   ['inseto', 'eletrico'],'inseto',     3, 0,  0,  'mistico',  'Monarca dos insetos de armadura reluzente e asas velozes.'],
  [158, 'Draconova',    ['dragao', 'psiquico'],'dragao',     3, 0,  0,  'mistico',  'Nascido da luz das estrelas cadentes de Magnia.'],
  [159, 'Eclipsedraco', ['dragao', 'sombra'],  'dragao',     3, 0,  0,  'mistico',  'Asas de eclipse que escurecem o campo de batalha.'],

  // === OS 4 GUARDIÕES ELEMENTAIS + O LENDÁRIO SUPREMO (#160-#164) ===
  [160, 'IgnisMagnum',  ['fogo', 'dragao'],    'dragao',     3, 0,  0,  'deserto',  'Guardião Lendário das Chamas Eternas do Forte Chama.', null, ['#c92412', '#ff7b1c', '#ffe96b']],
  [161, 'AquaMagnum',   ['agua', 'dragao'],    'aquatico',   3, 0,  0,  'ilha',     'Guardião Lendário dos Oceanos Profundos da Ilha dos Desafiadores.', null, ['#10429e', '#2ea8ff', '#a8f8ff']],
  [162, 'GlacioMagnum', ['gelo', 'psiquico'],  'ave',        3, 0,  0,  'glacial',  'Guardião Lendário do Pico Glacial e das auroras cristalinas.', null, ['#1c6c8c', '#6be6ff', '#f0ffff']],
  [163, 'VoltMagnum',   ['eletrico', 'dragao'],'ave',        3, 0,  0,  'faisca',   'Guardião Lendário das Tempestades que energiza toda Magnia.', null, ['#8f6200', '#ffd024', '#fff9a8']],
  [164, 'Magnumius',    ['dragao', 'psiquico'],'dragao',     3, 0,  0,  'ilha',     'O lendário Magnumon #164, criador da harmonia entre espécies Leves e Desafiadoras.', null, ['#2d1b69', '#38b6ff', '#ffd747']]
];

function buildMoves(id, types, archetype, stage, isChallenging) {
  if (SIGNATURE_MOVESETS[id]) return [...SIGNATURE_MOVESETS[id]];

  const t1 = TYPE_DEFAULT_MOVES[types[0]];
  const t2 = types[1] ? TYPE_DEFAULT_MOVES[types[1]] : t1;
  const seed = (id * 2654435761) >>> 0;

  // Alterna pools entre tipo primário e secundário + arquétipo para máxima identidade temática
  const offPool = (types[1] && (seed & 1) === 1 && t2.off.length) ? t2.off : t1.off;
  const espPool = (types[1] && ((seed >>> 1) & 1) === 0 && t2.esp.length) ? t2.esp : t1.esp;
  const resPool = ((seed >>> 2) & 1) && t2.res.length ? t2.res : t1.res;
  const assPool = ((seed >>> 3) & 1) && t1.ass.length ? t1.ass : t2.ass;

  const tier = stage - 1 + (isChallenging ? 1 : 0);
  const offIdx = Math.min(offPool.length - 1, Math.max(0, tier - ((seed >>> 4) % 2 === 1 && tier > 0 ? 1 : 0)));
  const espIdx = Math.min(espPool.length - 1, Math.max(0, tier - ((seed >>> 5) % 2 === 1 && tier > 0 ? 1 : 0)));
  const resMove = resPool[(seed >>> 6) % resPool.length];
  let assMove = assPool[(seed >>> 7) % assPool.length];

  // Arquétipo influencia o estilo assistencial (ex: aves/insetos ágeis, golems defensivos)
  if (archetype === 'golem' && stage >= 2 && (seed & 3) === 0) assMove = 'guarda_ferrea';
  else if (archetype === 'ave' && stage >= 2 && (seed & 3) === 0) assMove = 'danca_agil';
  else if (archetype === 'dragao' && isChallenging && stage === 3) assMove = 'aura_magna';

  return [
    offPool[offIdx],
    espPool[espIdx],
    resMove,
    assMove
  ];
}

function buildStats(id, stage, isChallenging, types) {
  const seed = (id * 2654435761) >>> 0;
  const v = (shift) => ((seed >>> shift) & 15) - 7;
  const legendaryBoost = id >= 160 ? (id === 164 ? 36 : 24) : 0;
  const base = (isChallenging ? 56 : 40) + (stage - 1) * 16 + legendaryBoost;
  const t0 = types[0];
  return {
    hp:    Math.max(35, base + 8 + v(0) + (t0 === 'terra' || t0 === 'agua' ? 8 : 0)),
    atk:   Math.max(30, base + v(4) + (t0 === 'lutador' || t0 === 'inseto' || t0 === 'dragao' ? 10 : 0)),
    spAtk: Math.max(30, base + v(8) + (t0 === 'psiquico' || t0 === 'fogo' || t0 === 'eletrico' ? 10 : 0)),
    def:   Math.max(30, base + v(12) + (t0 === 'terra' || t0 === 'gelo' ? 9 : 0)),
    spDef: Math.max(30, base + v(16) + (t0 === 'psiquico' || t0 === 'agua' || t0 === 'sombra' ? 8 : 0)),
    spd:   Math.max(30, base + v(20) + (t0 === 'eletrico' || t0 === 'inseto' || t0 === 'sombra' ? 10 : 0))
  };
}

function buildPalette(types, id, customPalette) {
  if (customPalette) return customPalette;
  const t1 = TYPES[types[0]];
  const t2 = types[1] ? TYPES[types[1]] : null;
  const shift = (id % 3);
  if (t2) return [t1.dark, t1.color, t2.light];
  if (shift === 0) return [t1.dark, t1.color, t1.light];
  if (shift === 1) return [t1.dark, t1.light, '#fff2b2'];
  return [t1.color, t1.light, '#ffffff'];
}

function hydrate(row, group) {
  const [id, name, types, archetype, stage, evoTo, evoLv, biome, desc, customSprite, customPalette] = row;
  const isChallenging = group === 'desafiador';
  const catchRate = id >= 160 ? 22 : isChallenging ? (stage === 3 ? 52 : 78) : (stage === 1 ? 195 : stage === 2 ? 130 : 88);
  return {
    id,
    name,
    types,
    group,
    archetype,
    stage,
    evo: evoTo ? { to: evoTo, level: evoLv } : null,
    biome,
    desc,
    customSprite: customSprite || null,
    palette: buildPalette(types, id, customPalette),
    stats: buildStats(id, stage, isChallenging, types),
    catchRate,
    moves: buildMoves(id, types, archetype, stage, isChallenging)
  };
}

export const SPECIES = [
  ...RAW_LEVES.map(r => hydrate(r, 'leve')),
  ...RAW_DESAFIADORES.map(r => hydrate(r, 'desafiador'))
];

export const SPECIES_BY_ID = new Map(SPECIES.map(s => [s.id, s]));

export const STARTER_IDS = [1, 4, 7]; // Polvix, Tauruno, Besorvo (os 3 do desenho de referência!)

export function getSpecies(id) {
  return SPECIES_BY_ID.get(id) || SPECIES[0];
}
