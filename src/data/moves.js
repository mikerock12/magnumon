// Catálogo de golpes divididos nas 4 categorias oficiais de Magnumon:
// 'ofensivo', 'especial', 'restauratorio' e 'assistencial'

export const MOVES = {
  // === OFENSIVOS (ataques diretos/físicos que causam dano) ===
  investida:       { id: 'investida',       name: 'Investida',       type: 'lutador',  category: 'ofensivo', power: 40, acc: 100, pp: 30, desc: 'Avança com força contra o alvo.' },
  arranhao:        { id: 'arranhao',        name: 'Arranhão',        type: 'lutador',  category: 'ofensivo', power: 42, acc: 100, pp: 30, desc: 'Golpe rápido com garras afiadas.' },
  soco_bruto:      { id: 'soco_bruto',      name: 'Soco Bruto',      type: 'lutador',  category: 'ofensivo', power: 65, acc: 95,  pp: 20, desc: 'Punho poderoso com impacto firme.' },
  chifre_duplo:    { id: 'chifre_duplo',    name: 'Chifre Duplo',    type: 'lutador',  category: 'ofensivo', power: 78, acc: 92,  pp: 15, desc: 'Investida feroz com chifres dourados.' },
  impacto_magno:   { id: 'impacto_magno',   name: 'Impacto Magno',   type: 'lutador',  category: 'ofensivo', power: 98, acc: 88,  pp: 10, desc: 'Golpe demolidor de força máxima.' },
  chicote_folha:   { id: 'chicote_folha',   name: 'Chicote Folha',   type: 'planta',   category: 'ofensivo', power: 50, acc: 100, pp: 25, desc: 'Açoita o oponente com vinhas.' },
  lamina_verde:    { id: 'lamina_verde',    name: 'Lâmina Verde',    type: 'planta',   category: 'ofensivo', power: 78, acc: 95,  pp: 15, desc: 'Folhas cortantes em alta velocidade.' },
  mordida_brasa:   { id: 'mordida_brasa',   name: 'Mordida Brasa',   type: 'fogo',     category: 'ofensivo', power: 62, acc: 95,  pp: 20, status: 'queimando', statusChance: 0.2, desc: 'Mordida quente que pode queimar.' },
  investida_solar: { id: 'investida_solar', name: 'Investida Solar', type: 'fogo',     category: 'ofensivo', power: 88, acc: 90,  pp: 12, status: 'queimando', statusChance: 0.25, desc: 'Carga envolta em chamas intensas.' },
  cauda_mare:      { id: 'cauda_mare',      name: 'Cauda Maré',      type: 'agua',     category: 'ofensivo', power: 68, acc: 95,  pp: 18, desc: 'Golpe pesado com força das ondas.' },
  tentaculo_golpe: { id: 'tentaculo_golpe', name: 'Golpe Tentáculo', type: 'agua',     category: 'ofensivo', power: 52, acc: 100, pp: 25, desc: 'Bate com tentáculos flexíveis.' },
  picada_veloz:    { id: 'picada_veloz',    name: 'Picada Veloz',    type: 'inseto',   category: 'ofensivo', power: 52, acc: 100, pp: 25, desc: 'Ataque ágil de ferrão ou chifre.' },
  corte_besouro:   { id: 'corte_besouro',   name: 'Corte Besouro',   type: 'inseto',   category: 'ofensivo', power: 76, acc: 95,  pp: 15, desc: 'Investida aérea com chifre cortante.' },
  enxame_feroz:    { id: 'enxame_feroz',    name: 'Enxame Feroz',    type: 'inseto',   category: 'ofensivo', power: 92, acc: 90,  pp: 10, desc: 'Rajada frenética de golpes insetoides.' },
  presa_eletrica:  { id: 'presa_eletrica',  name: 'Presa Elétrica',  type: 'eletrico', category: 'ofensivo', power: 64, acc: 95,  pp: 20, status: 'paralisado', statusChance: 0.2, desc: 'Mordida carregada que pode paralisar.' },
  carga_trovao:    { id: 'carga_trovao',    name: 'Carga Trovão',    type: 'eletrico', category: 'ofensivo', power: 88, acc: 90,  pp: 12, status: 'paralisado', statusChance: 0.25, desc: 'Arrancada elétrica veloz.' },
  pedrada:         { id: 'pedrada',         name: 'Pedrada',         type: 'terra',    category: 'ofensivo', power: 55, acc: 95,  pp: 25, desc: 'Arremessa blocos de rocha.' },
  terremoto:       { id: 'terremoto',       name: 'Terremoto',       type: 'terra',    category: 'ofensivo', power: 94, acc: 95,  pp: 10, desc: 'Abala o solo com força avassaladora.' },
  ferrao_toxico:   { id: 'ferrao_toxico',   name: 'Ferrão Tóxico',   type: 'veneno',   category: 'ofensivo', power: 58, acc: 100, pp: 22, status: 'envenenado', statusChance: 0.3, desc: 'Picada que pode envenenar o alvo.' },
  presa_peconha:   { id: 'presa_peconha',   name: 'Presa Peçonha',   type: 'veneno',   category: 'ofensivo', power: 82, acc: 95,  pp: 15, status: 'envenenado', statusChance: 0.3, desc: 'Mordida carregada de toxina.' },
  presa_gelo:      { id: 'presa_gelo',      name: 'Presa Gélida',    type: 'gelo',     category: 'ofensivo', power: 65, acc: 95,  pp: 18, status: 'congelado', statusChance: 0.18, desc: 'Mordida gelada que pode congelar.' },
  avalanche:       { id: 'avalanche',       name: 'Avalanche',       type: 'gelo',     category: 'ofensivo', power: 90, acc: 90,  pp: 12, status: 'congelado', statusChance: 0.15, desc: 'Desaba uma massa de gelo sólido.' },
  garra_sombria:   { id: 'garra_sombria',   name: 'Garra Sombria',   type: 'sombra',   category: 'ofensivo', power: 72, acc: 98,  pp: 18, desc: 'Rasga o alvo usando sombras.' },
  bote_noturno:    { id: 'bote_noturno',    name: 'Bote Noturno',    type: 'sombra',   category: 'ofensivo', power: 90, acc: 92,  pp: 12, desc: 'Ataque furtivo de alta precisão.' },
  garra_draconica: { id: 'garra_draconica', name: 'Garra Dracônica', type: 'dragao',   category: 'ofensivo', power: 84, acc: 95,  pp: 15, desc: 'Corte selvagem com energia dracônica.' },
  meteoro_cauda:   { id: 'meteoro_cauda',   name: 'Cauda Meteoro',   type: 'dragao',   category: 'ofensivo', power: 102, acc: 88, pp: 8,  desc: 'Golpe lendário com força de meteoro.' },

  // === ESPECIAIS (poderes psíquicos, mágicos e elementais) ===
  jato_agua:       { id: 'jato_agua',       name: 'Jato D\'Água',     type: 'agua',     category: 'especial', power: 50, acc: 100, pp: 25, desc: 'Dispara um jato pressurizado.' },
  pulso_mare:      { id: 'pulso_mare',      name: 'Pulso Maré',      type: 'agua',     category: 'especial', power: 75, acc: 96,  pp: 15, desc: 'Onda mágica aquática de alto impacto.' },
  hidro_canhao:    { id: 'hidro_canhao',    name: 'Hidro Canhão',    type: 'agua',     category: 'especial', power: 100, acc: 86, pp: 8,  desc: 'Torrente colossal de energia hídrica.' },
  fagulha:         { id: 'fagulha',         name: 'Fagulha',         type: 'fogo',     category: 'especial', power: 48, acc: 100, pp: 25, status: 'queimando', statusChance: 0.15, desc: 'Pequenas chamas lançadas ao alvo.' },
  bola_fogo:       { id: 'bola_fogo',       name: 'Bola de Fogo',    type: 'fogo',     category: 'especial', power: 82, acc: 95,  pp: 15, status: 'queimando', statusChance: 0.2, desc: 'Esfera flamejante que pode queimar.' },
  explosao_magma:  { id: 'explosao_magma',  name: 'Explosão Magma',  type: 'fogo',     category: 'especial', power: 104, acc: 85, pp: 8,  status: 'queimando', statusChance: 0.28, desc: 'Erupção mágica abrasadora.' },
  esporo_solar:    { id: 'esporo_solar',    name: 'Esporo Solar',    type: 'planta',   category: 'especial', power: 54, acc: 100, pp: 24, desc: 'Feixe mágico de pólen luminoso.' },
  raio_botanico:   { id: 'raio_botanico',   name: 'Raio Botânico',   type: 'planta',   category: 'especial', power: 88, acc: 92,  pp: 12, desc: 'Energia pura da floresta.' },
  choque_estatico: { id: 'choque_estatico', name: 'Choque Estático', type: 'eletrico', category: 'especial', power: 50, acc: 100, pp: 25, status: 'paralisado', statusChance: 0.18, desc: 'Descarga elétrica que pode paralisar.' },
  relampago:       { id: 'relampago',       name: 'Relâmpago',       type: 'eletrico', category: 'especial', power: 84, acc: 95,  pp: 15, status: 'paralisado', statusChance: 0.22, desc: 'Raio concentrado de alta voltagem.' },
  tempestade_volt: { id: 'tempestade_volt', name: 'Tempestade Volt', type: 'eletrico', category: 'especial', power: 104, acc: 84, pp: 8,  status: 'paralisado', statusChance: 0.3, desc: 'Trovoada mágica avassaladora.' },
  onda_areia:      { id: 'onda_areia',      name: 'Onda de Areia',   type: 'terra',    category: 'especial', power: 68, acc: 96,  pp: 18, desc: 'Vórtice mineral que envolve o rival.' },
  zumbido_sonico:  { id: 'zumbido_sonico',  name: 'Zumbido Sônico',  type: 'inseto',   category: 'especial', power: 72, acc: 100, pp: 16, desc: 'Onda sonora vibrante gerada pelas asas.' },
  aura_combate:    { id: 'aura_combate',    name: 'Esfera de Aura',  type: 'lutador',  category: 'especial', power: 80, acc: 100, pp: 15, desc: 'Energia espiritual concentrada que nunca erra.' },
  nevoa_acida:     { id: 'nevoa_acida',     name: 'Névoa Ácida',     type: 'veneno',   category: 'especial', power: 66, acc: 96,  pp: 18, status: 'envenenado', statusChance: 0.28, desc: 'Nuvem corrosiva que pode envenenar.' },
  onda_toxica:     { id: 'onda_toxica',     name: 'Onda Tóxica',     type: 'veneno',   category: 'especial', power: 92, acc: 92,  pp: 10, status: 'envenenado', statusChance: 0.32, desc: 'Maré venenosa concentrada.' },
  vento_gelado:    { id: 'vento_gelado',    name: 'Vento Gelado',    type: 'gelo',     category: 'especial', power: 58, acc: 98,  pp: 22, status: 'congelado', statusChance: 0.15, desc: 'Sopro ártico que pode congelar.' },
  raio_glacial:    { id: 'raio_glacial',    name: 'Raio Glacial',    type: 'gelo',     category: 'especial', power: 86, acc: 95,  pp: 12, status: 'congelado', statusChance: 0.2, desc: 'Feixe cristalino abaixo de zero.' },
  onda_psiquica:   { id: 'onda_psiquica',   name: 'Onda Psíquica',   type: 'psiquico', category: 'especial', power: 62, acc: 100, pp: 20, desc: 'Pulso mental que abala a mente do alvo.' },
  raio_magico:     { id: 'raio_magico',     name: 'Raio Mágico',     type: 'psiquico', category: 'especial', power: 86, acc: 96,  pp: 14, desc: 'Poder psíquico e arcano intenso.' },
  nova_astral:     { id: 'nova_astral',     name: 'Nova Astral',     type: 'psiquico', category: 'especial', power: 104, acc: 90, pp: 8,  desc: 'Explosão psíquica das estrelas.' },
  pulso_sombrio:   { id: 'pulso_sombrio',   name: 'Pulso Sombrio',   type: 'sombra',   category: 'especial', power: 78, acc: 98,  pp: 15, desc: 'Aura mágica sombria de longo alcance.' },
  eclipse_arcano:  { id: 'eclipse_arcano',  name: 'Eclipse Arcano',  type: 'sombra',   category: 'especial', power: 98, acc: 90,  pp: 10, desc: 'Invoca escuridão mística poderosa.' },
  sopro_dragao:    { id: 'sopro_dragao',    name: 'Sopro Dracônico', type: 'dragao',   category: 'especial', power: 76, acc: 98,  pp: 16, status: 'paralisado', statusChance: 0.2, desc: 'Chama mística de dragão.' },
  estrela_magna:   { id: 'estrela_magna',   name: 'Estrela Magna',   type: 'dragao',   category: 'especial', power: 110, acc: 90, pp: 6,  desc: 'Poder supremo de energia cósmica.' },

  // === RESTAURATÓRIOS (aumentam HP ou curam Envenenado/Queimando/Paralisado/Congelado) ===
  regenerar:       { id: 'regenerar',       name: 'Regenerar',       type: 'planta',   category: 'restauratorio', power: 0, acc: 100, pp: 12, healPct: 0.45, cureStatus: false, desc: 'Recupera 45% do HP máximo.' },
  purificacao:     { id: 'purificacao',     name: 'Purificação',     type: 'agua',     category: 'restauratorio', power: 0, acc: 100, pp: 15, healPct: 0.25, cureStatus: true,  desc: 'Cura veneno, queimadura, paralisia ou gelo e recupera 25% HP.' },
  brisa_curativa:  { id: 'brisa_curativa',  name: 'Brisa Curativa',  type: 'psiquico', category: 'restauratorio', power: 0, acc: 100, pp: 10, healPct: 0.55, cureStatus: true,  desc: 'Restaura 55% do HP e remove efeitos negativos.' },
  luz_vital:       { id: 'luz_vital',       name: 'Luz Vital',       type: 'eletrico', category: 'restauratorio', power: 0, acc: 100, pp: 12, healPct: 0.40, cureStatus: true,  desc: 'Pulso de energia que cura status e recupera 40% HP.' },
  mel_revitalizar: { id: 'mel_revitalizar', name: 'Mel Revitalizar', type: 'inseto',   category: 'restauratorio', power: 0, acc: 100, pp: 12, healPct: 0.50, cureStatus: false, desc: 'Recupera metade do HP com néctar.' },
  chama_renovacao: { id: 'chama_renovacao', name: 'Chama Renovação', type: 'fogo',     category: 'restauratorio', power: 0, acc: 100, pp: 12, healPct: 0.35, cureStatus: true,  desc: 'Derrete gelo, limpa status e cura 35% HP.' },
  descanso_firme:  { id: 'descanso_firme',  name: 'Fôlego Firme',    type: 'lutador',  category: 'restauratorio', power: 0, acc: 100, pp: 12, healPct: 0.40, cureStatus: true,  desc: 'Retoma o fôlego, cura status e recupera 40% HP.' },

  // === ASSISTENCIAIS (aumentam atributos/status do Magnumon em batalha) ===
  rugido_forca:    { id: 'rugido_forca',    name: 'Rugido de Força', type: 'lutador',  category: 'assistencial', power: 0, acc: 100, pp: 20, boost: { atk: 2 },          desc: 'Aumenta muito o Ataque Ofensivo.' },
  guarda_ferrea:   { id: 'guarda_ferrea',   name: 'Guarda Férrea',   type: 'terra',    category: 'assistencial', power: 0, acc: 100, pp: 20, boost: { def: 2 },          desc: 'Endurece a defesa física.' },
  foco_mental:     { id: 'foco_mental',     name: 'Foco Mental',     type: 'psiquico', category: 'assistencial', power: 0, acc: 100, pp: 18, boost: { spAtk: 2 },        desc: 'Amplia o poder dos ataques Especiais.' },
  danca_agil:      { id: 'danca_agil',      name: 'Dança Ágil',      type: 'inseto',   category: 'assistencial', power: 0, acc: 100, pp: 20, boost: { spd: 2, atk: 1 },  desc: 'Aumenta muito a Velocidade e o Ataque.' },
  escudo_mistico:  { id: 'escudo_mistico',  name: 'Escudo Místico',  type: 'agua',     category: 'assistencial', power: 0, acc: 100, pp: 18, boost: { def: 1, spDef: 2 }, desc: 'Eleva a defesa física e especial.' },
  postura_campeao: { id: 'postura_campeao', name: 'Postura Campeão', type: 'lutador',  category: 'assistencial', power: 0, acc: 100, pp: 15, boost: { atk: 1, def: 1, spd: 1 }, desc: 'Aumenta Ataque, Defesa e Velocidade.' },
  aura_magna:      { id: 'aura_magna',      name: 'Aura Magna',      type: 'dragao',   category: 'assistencial', power: 0, acc: 100, pp: 10, boost: { atk: 1, spAtk: 1, def: 1, spd: 1 }, desc: 'Eleva todos os atributos principais.' }
};

export const MOVE_LIST = Object.values(MOVES);
