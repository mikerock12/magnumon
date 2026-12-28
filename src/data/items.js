// Sistema de Itens dividido nas 3 categorias oficiais de Magnumon:
// 1. 'comum' (Itens Comuns)
// 2. 'mbola' (M-Bolas para capturar e guardar Magnumons)
// 3. 'chave' (Itens Chave essenciais para a jornada)

export const ITEM_CATEGORIES = {
  comum: { id: 'comum', name: 'Itens Comuns' },
  mbola: { id: 'mbola', name: 'M-Bolas' },
  chave: { id: 'chave', name: 'Itens Chave' }
};

export const ITEMS = {
  // === ITENS COMUNS ===
  pocao:          { id: 'pocao',          name: 'Poção',           category: 'comum', price: 120,  heal: 30,   desc: 'Restaura 30 de HP de um Magnumon.' },
  super_pocao:    { id: 'super_pocao',    name: 'Super Poção',     category: 'comum', price: 320,  heal: 75,   desc: 'Restaura 75 de HP de um Magnumon.' },
  hiper_pocao:    { id: 'hiper_pocao',    name: 'Hiper Poção',     category: 'comum', price: 650,  heal: 180,  desc: 'Restaura 180 de HP de um Magnumon.' },
  pocao_maxima:   { id: 'pocao_maxima',   name: 'Poção Máxima',    category: 'comum', price: 1100, heal: 9999, desc: 'Restaura todo o HP de um Magnumon.' },
  antidoto:       { id: 'antidoto',       name: 'Antídoto',        category: 'comum', price: 100,  cures: 'envenenado', desc: 'Cura o efeito Envenenado.' },
  anti_queima:    { id: 'anti_queima',    name: 'Anti-Queima',     category: 'comum', price: 100,  cures: 'queimando',  desc: 'Cura o efeito Queimando.' },
  desparalisante: { id: 'desparalisante', name: 'Desparalisante',  category: 'comum', price: 100,  cures: 'paralisado', desc: 'Cura o efeito Paralisado.' },
  descongelante:  { id: 'descongelante',  name: 'Descongelante',   category: 'comum', price: 100,  cures: 'congelado',  desc: 'Cura o efeito Congelado.' },
  cura_total:     { id: 'cura_total',     name: 'Cura Total',      category: 'comum', price: 350,  cures: 'all',        desc: 'Remove qualquer status negativo.' },
  reviver:        { id: 'reviver',        name: 'Reviver',         category: 'comum', price: 600,  revive: 0.5,         desc: 'Reanima um Magnumon caído com 50% HP.' },
  eter_m:         { id: 'eter_m',         name: 'Éter M',          category: 'comum', price: 450,  restorePP: 10,       desc: 'Restaura 10 PP de todos os golpes.' },

  // === M-BOLAS (capturar e guardar Magnumons) ===
  m_bola:         { id: 'm_bola',         name: 'M-Bola',          category: 'mbola', price: 150,  catchMult: 1.0,  ballStyle: 'classic', desc: 'Esfera azul e branca padrão para capturar Magnumons.' },
  super_m_bola:   { id: 'super_m_bola',   name: 'Super M-Bola',    category: 'mbola', price: 400,  catchMult: 1.65, ballStyle: 'super',   desc: 'M-Bola reforçada com taxa de captura ampliada.' },
  ultra_m_bola:   { id: 'ultra_m_bola',   name: 'Ultra M-Bola',    category: 'mbola', price: 850,  catchMult: 2.4,  ballStyle: 'ultra',   desc: 'Alta eficiência contra espécies Desafiadoras.' },
  magnum_bola:    { id: 'magnum_bola',    name: 'Magnum-Bola',     category: 'mbola', price: 0,    catchMult: 255,  ballStyle: 'magnum',  desc: 'M-Bola lendária: captura garantida sem falhar!' },

  // === ITENS CHAVE (essenciais para a jornada) ===
  magnudex:       { id: 'magnudex',       name: 'Magnudex',           category: 'chave', price: 0, desc: 'Registra os 164 Magnumons (Leves e Desafiadores).' },
  mapa_magnia:    { id: 'mapa_magnia',    name: 'Mapa de Magnia',     category: 'chave', price: 0, desc: 'Mostra o mundo aberto e permite viagem rápida.' },
  botas_turbo:    { id: 'botas_turbo',    name: 'Botas Turbo',        category: 'chave', price: 0, desc: 'Segure Shift ou B para correr pelo mundo aberto.' },
  porta_insignias:{ id: 'porta_insignias',name: 'Porta-Insígnias',    category: 'chave', price: 0, desc: 'Guarda as 8 Insígnias dos Líderes de Ginásio.' },
  prancha_mare:   { id: 'prancha_mare',   name: 'Prancha Maré',       category: 'chave', price: 0, desc: 'Permite cruzar águas rasas até ilhas secretas.' },
  lanterna_cristal:{ id: 'lanterna_cristal', name: 'Lanterna Cristalina', category: 'chave', price: 0, desc: 'Ilumina trilhas da Caverna Cristalina e áreas raras.' },
  passe_liga_m:   { id: 'passe_liga_m',   name: 'Passe da Liga M',    category: 'chave', price: 0, desc: 'Libera a entrada no Palácio da Liga M após as 8 Insígnias.' }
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
