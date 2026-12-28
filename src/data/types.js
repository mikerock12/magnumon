export const TYPES = {
  fogo:      { id: 'fogo',      name: 'Fogo',      color: '#ef5b2d', light: '#ff9a62', dark: '#9c2c11', badge: 'FOG' },
  agua:      { id: 'agua',      name: 'Água',      color: '#2e88f5', light: '#7ec4ff', dark: '#144c99', badge: 'ÁGU' },
  planta:    { id: 'planta',    name: 'Planta',    color: '#3bb54a', light: '#89e07c', dark: '#1d6b28', badge: 'PLA' },
  eletrico:  { id: 'eletrico',  name: 'Elétrico',  color: '#f2c11d', light: '#ffe875', dark: '#9c7408', badge: 'ELÉ' },
  terra:     { id: 'terra',     name: 'Terra',     color: '#b8763c', light: '#e2ad74', dark: '#6d411c', badge: 'TER' },
  inseto:    { id: 'inseto',    name: 'Inseto',    color: '#7ab828', light: '#b7e65a', dark: '#466f10', badge: 'INS' },
  lutador:   { id: 'lutador',   name: 'Lutador',   color: '#c9452a', light: '#f2896b', dark: '#7a2212', badge: 'LUT' },
  veneno:    { id: 'veneno',    name: 'Veneno',    color: '#9c40c4', light: '#d187f0', dark: '#5a1e78', badge: 'VEN' },
  gelo:      { id: 'gelo',      name: 'Gelo',      color: '#46c6d9', light: '#a2eff8', dark: '#1c788a', badge: 'GEL' },
  psiquico:  { id: 'psiquico',  name: 'Psíquico',  color: '#e84d8a', light: '#ff9bc2', dark: '#8f2250', badge: 'PSI' },
  sombra:    { id: 'sombra',    name: 'Sombra',    color: '#5a4a78', light: '#9a89ba', dark: '#2c2240', badge: 'SOM' },
  dragao:    { id: 'dragao',    name: 'Dragão',    color: '#4f5ae8', light: '#99a3ff', dark: '#262d91', badge: 'DRA' }
};

export const TYPE_LIST = Object.keys(TYPES);

// Categorias de ataque especificadas para Magnumon
export const MOVE_CATEGORIES = {
  ofensivo:      { id: 'ofensivo',      name: 'Ofensivo',      short: 'OFE', color: '#e65532', desc: 'Ataque físico/direto que causa dano.' },
  especial:      { id: 'especial',      name: 'Especial',      short: 'ESP', color: '#845ef7', desc: 'Poder psíquico, mágico ou elemental.' },
  restauratorio: { id: 'restauratorio', name: 'Restauratório', short: 'RES', color: '#2eb872', desc: 'Recupera HP ou cura efeitos negativos.' },
  assistencial:  { id: 'assistencial',  name: 'Assistencial',  short: 'ASS', color: '#2b95e8', desc: 'Aumenta os atributos em batalha.' }
};

// Os 4 efeitos de status que causam dano ou atrapalham em batalha
export const STATUS_EFFECTS = {
  envenenado: { id: 'envenenado', name: 'Envenenado', short: 'ENV', color: '#a84fd4', desc: 'Perde HP a cada turno por veneno.' },
  queimando:  { id: 'queimando',  name: 'Queimando',  short: 'QUE', color: '#f05a28', desc: 'Perde HP a cada turno e reduz ataque ofensivo.' },
  paralisado: { id: 'paralisado', name: 'Paralisado', short: 'PAR', color: '#e8b917', desc: 'Reduz velocidade e pode impedir de atacar.' },
  congelado:  { id: 'congelado',  name: 'Congelado',  short: 'CON', color: '#45c7df', desc: 'Impede de agir até descongelar ou ser curado.' }
};

// Grupos dos 164 Magnumons: metade Leves (82), metade Desafiadores (82)
export const GROUPS = {
  leve:       { id: 'leve',       name: 'Leve',       color: '#34c77b', desc: 'Espécie ágil e mais amigável para iniciar a jornada.' },
  desafiador: { id: 'desafiador', name: 'Desafiador', color: '#f0713a', desc: 'Espécie rara e mais forte, encontrada em áreas avançadas.' }
};

const CHART = {
  fogo:     { super: ['planta', 'inseto', 'gelo'],         resist: ['fogo', 'agua', 'terra', 'dragao'] },
  agua:     { super: ['fogo', 'terra'],                    resist: ['agua', 'planta', 'dragao'] },
  planta:   { super: ['agua', 'terra'],                    resist: ['fogo', 'planta', 'inseto', 'veneno', 'dragao'] },
  eletrico: { super: ['agua', 'inseto'],                   resist: ['eletrico', 'planta', 'terra', 'dragao'] },
  terra:    { super: ['fogo', 'eletrico', 'veneno'],       resist: ['planta', 'inseto'] },
  inseto:   { super: ['planta', 'psiquico', 'sombra'],     resist: ['fogo', 'lutador', 'veneno'] },
  lutador:  { super: ['gelo', 'sombra', 'terra'],          resist: ['psiquico', 'inseto', 'veneno'] },
  veneno:   { super: ['planta', 'lutador'],                resist: ['veneno', 'terra', 'sombra'] },
  gelo:     { super: ['planta', 'terra', 'dragao'],        resist: ['fogo', 'agua', 'gelo'] },
  psiquico: { super: ['lutador', 'veneno'],                resist: ['psiquico', 'sombra'] },
  sombra:   { super: ['psiquico', 'sombra'],               resist: ['lutador', 'inseto'] },
  dragao:   { super: ['dragao', 'fogo', 'eletrico'],       resist: ['gelo'] }
};

export function typeEffectiveness(moveType, defenderTypes) {
  const rule = CHART[moveType];
  if (!rule) return 1;
  let mult = 1;
  for (const dt of defenderTypes) {
    if (rule.super.includes(dt)) mult *= 2;
    else if (rule.resist.includes(dt)) mult *= 0.5;
  }
  return mult;
}
