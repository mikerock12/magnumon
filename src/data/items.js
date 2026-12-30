// Sistema de Itens dividido nas 3 categorias oficiais de Magnumon:
// 1. 'comum' (Itens Comuns)
// 2. 'mbola' (M-Bolas para capturar e guardar Magnumons)
// 3. 'chave' (Itens Chave essenciais para a jornada)

export const ITEM_CATEGORIES = {
  comum: { id: 'comum', name: 'Itens Comuns', nameEn: 'Common Items' },
  mbola: { id: 'mbola', name: 'M-Bolas',      nameEn: 'M-Balls' },
  chave: { id: 'chave', name: 'Itens Chave',  nameEn: 'Key Items' }
};

export const ITEMS = {
  // === ITENS COMUNS ===
  pocao:          { id: 'pocao',          name: 'Poção',           nameEn: 'Potion',          category: 'comum', price: 120,  heal: 30,   desc: 'Restaura 30 de HP de um Magnumon.', descEn: 'Restores 30 HP to a Magnumon.' },
  super_pocao:    { id: 'super_pocao',    name: 'Super Poção',     nameEn: 'Super Potion',    category: 'comum', price: 320,  heal: 75,   desc: 'Restaura 75 de HP de um Magnumon.', descEn: 'Restores 75 HP to a Magnumon.' },
  hiper_pocao:    { id: 'hiper_pocao',    name: 'Hiper Poção',     nameEn: 'Hyper Potion',    category: 'comum', price: 650,  heal: 180,  desc: 'Restaura 180 de HP de um Magnumon.', descEn: 'Restores 180 HP to a Magnumon.' },
  pocao_maxima:   { id: 'pocao_maxima',   name: 'Poção Máxima',    nameEn: 'Max Potion',      category: 'comum', price: 1100, heal: 9999, desc: 'Restaura todo o HP de um Magnumon.', descEn: 'Fully restores a Magnumon’s HP.' },
  antidoto:       { id: 'antidoto',       name: 'Antídoto',        nameEn: 'Antidote',        category: 'comum', price: 100,  cures: 'envenenado', desc: 'Cura o efeito Envenenado.', descEn: 'Cures Poisoned status.' },
  anti_queima:    { id: 'anti_queima',    name: 'Anti-Queima',     nameEn: 'Burn Heal',       category: 'comum', price: 100,  cures: 'queimando',  desc: 'Cura o efeito Queimando.', descEn: 'Cures Burned status.' },
  desparalisante: { id: 'desparalisante', name: 'Desparalisante',  nameEn: 'Paralyze Heal',   category: 'comum', price: 100,  cures: 'paralisado', desc: 'Cura o efeito Paralisado.', descEn: 'Cures Paralyzed status.' },
  descongelante:  { id: 'descongelante',  name: 'Descongelante',   nameEn: 'Ice Heal',        category: 'comum', price: 100,  cures: 'congelado',  desc: 'Cura o efeito Congelado.', descEn: 'Cures Frozen status.' },
  cura_total:     { id: 'cura_total',     name: 'Cura Total',      nameEn: 'Full Heal',       category: 'comum', price: 350,  cures: 'all',        desc: 'Remove qualquer status negativo.', descEn: 'Removes any negative status condition.' },
  reviver:        { id: 'reviver',        name: 'Reviver',         nameEn: 'Revive',          category: 'comum', price: 600,  revive: 0.5,         desc: 'Reanima um Magnumon caído com 50% HP.', descEn: 'Revives a fainted Magnumon with 50% HP.' },
  eter_m:         { id: 'eter_m',         name: 'Éter M',          nameEn: 'M-Ether',         category: 'comum', price: 450,  restorePP: 10,       desc: 'Restaura 10 PP de todos os golpes.', descEn: 'Restores 10 PP to all moves.' },

  // === M-BOLAS (capturar e guardar Magnumons) ===
  m_bola:         { id: 'm_bola',         name: 'M-Bola',          nameEn: 'M-Ball',          category: 'mbola', price: 150,  catchMult: 1.0,  ballStyle: 'classic', desc: 'Esfera azul e branca padrão para capturar Magnumons.', descEn: 'Standard blue-and-white sphere for catching Magnumons.' },
  super_m_bola:   { id: 'super_m_bola',   name: 'Super M-Bola',    nameEn: 'Super M-Ball',    category: 'mbola', price: 400,  catchMult: 1.65, ballStyle: 'super',   desc: 'M-Bola reforçada com taxa de captura ampliada.', descEn: 'Reinforced M-Ball with boosted capture rate.' },
  ultra_m_bola:   { id: 'ultra_m_bola',   name: 'Ultra M-Bola',    nameEn: 'Ultra M-Ball',    category: 'mbola', price: 850,  catchMult: 2.4,  ballStyle: 'ultra',   desc: 'Alta eficiência contra espécies Desafiadoras.', descEn: 'High efficiency against Challenger species.' },
  magnum_bola:    { id: 'magnum_bola',    name: 'Magnum-Bola',     nameEn: 'Magnum-Ball',     category: 'mbola', price: 0,    catchMult: 255,  ballStyle: 'magnum',  desc: 'M-Bola lendária: captura garantida sem falhar!', descEn: 'Legendary M-Ball: guaranteed capture without fail!' },

  // === ITENS CHAVE (essenciais para a jornada) ===
  magnudex:       { id: 'magnudex',       name: 'Magnudex',           nameEn: 'Magnudex',        category: 'chave', price: 0, desc: 'Registra os 164 Magnumons (Leves e Desafiadores).', descEn: 'Logs all 164 Magnumons (Light and Challengers).' },
  mapa_magnia:    { id: 'mapa_magnia',    name: 'Mapa de Magnia',     nameEn: 'Magnia Map',      category: 'chave', price: 0, desc: 'Mostra o mundo aberto e permite viagem rápida.', descEn: 'Displays the open world and enables fast travel.' },
  botas_turbo:    { id: 'botas_turbo',    name: 'Botas Turbo',        nameEn: 'Turbo Boots',     category: 'chave', price: 0, desc: 'Segure Shift ou B para correr pelo mundo aberto.', descEn: 'Hold Shift or B to sprint across the open world.' },
  porta_insignias:{ id: 'porta_insignias',name: 'Porta-Insígnias',    nameEn: 'Badge Case',      category: 'chave', price: 0, desc: 'Guarda as 8 Insígnias dos Líderes de Ginásio.', descEn: 'Holds the 8 Gym Leader Badges.' },
  prancha_mare:   { id: 'prancha_mare',   name: 'Prancha Maré',       nameEn: 'Tide Board',      category: 'chave', price: 0, desc: 'Permite cruzar águas rasas até ilhas secretas.', descEn: 'Lets you surf shallow waters to reach secret islands.' },
  lanterna_cristal:{ id: 'lanterna_cristal', name: 'Lanterna Cristalina', nameEn: 'Crystal Lantern', category: 'chave', price: 0, desc: 'Ilumina trilhas da Caverna Cristalina e noites em Magnia.', descEn: 'Illuminates dark trails in Crystal Cavern and nights across Magnia.' },
  passe_liga_m:   { id: 'passe_liga_m',   name: 'Passe da Liga M',    nameEn: 'Liga M Pass',     category: 'chave', price: 0, desc: 'Libera a entrada no Palácio da Liga M após as 8 Insígnias.', descEn: 'Unlocks the Liga M Palace gates after earning 8 Badges.' }
};

export const SHOP_CATALOG = [
  { id: 'm_bola',         minBadges: 0 },
  { id: 'pocao',          minBadges: 0 },
  { id: 'antidoto',       minBadges: 0 },
  { id: 'anti_queima',    minBadges: 0 },
  { id: 'desparalisante', minBadges: 0 },
  { id: 'descongelante',  minBadges: 0 },
  { id: 'super_m_bola',   minBadges: 2 },
  { id: 'super_pocao',    minBadges: 2 },
  { id: 'cura_total',     minBadges: 3 },
  { id: 'reviver',        minBadges: 4 },
  { id: 'ultra_m_bola',   minBadges: 5 },
  { id: 'hiper_pocao',    minBadges: 5 },
  { id: 'eter_m',         minBadges: 6 },
  { id: 'pocao_maxima',   minBadges: 7 }
];
