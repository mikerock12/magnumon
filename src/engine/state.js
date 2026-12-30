// Estado persistente de Magnumon: Equipe (até 6), Box PC (todos os 164),
// Magnudex (vistos/capturados), Inventário (Comuns, M-Bolas, Chave),
// 8 Insígnias, progresso dos treinadores, Rival, Quarteto dos Magnum, Missões e Hall da Fama.

import { getSpecies, SPECIES } from '../data/species.js';
import { MOVES } from '../data/moves.js';

export const SAVE_KEY = 'slt_magnumon_save_v1';

export function calcStats(species, level) {
  const s = species.stats;
  return {
    maxHp: Math.floor((s.hp * 2 * level) / 55) + level + 14,
    atk:   Math.floor((s.atk * 2 * level) / 60) + 6,
    spAtk: Math.floor((s.spAtk * 2 * level) / 60) + 6,
    def:   Math.floor((s.def * 2 * level) / 60) + 6,
    spDef: Math.floor((s.spDef * 2 * level) / 60) + 6,
    spd:   Math.floor((s.spd * 2 * level) / 60) + 6
  };
}

export function xpForLevel(lv) {
  return Math.floor(lv * lv * 10);
}

export function createMagnumon(speciesId, level = 5) {
  const sp = getSpecies(speciesId);
  const st = calcStats(sp, level);
  return {
    uid: `${speciesId}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    speciesId: sp.id,
    name: sp.name,
    level,
    xp: 0,
    nextXp: xpForLevel(level + 1) - xpForLevel(level),
    hp: st.maxHp,
    maxHp: st.maxHp,
    status: null, // null | 'envenenado' | 'queimando' | 'paralisado' | 'congelado'
    moves: sp.moves.map(id => ({ id, pp: MOVES[id]?.pp || 15, maxPp: MOVES[id]?.pp || 15 }))
  };
}

export function recalcMagnumon(mon, fullHeal = false) {
  const sp = getSpecies(mon.speciesId);
  const st = calcStats(sp, mon.level);
  const diff = Math.max(0, st.maxHp - mon.maxHp);
  mon.maxHp = st.maxHp;
  mon.hp = fullHeal ? st.maxHp : Math.min(mon.maxHp, mon.hp + diff);
  mon.name = sp.name;
  mon.nextXp = Math.max(15, xpForLevel(mon.level + 1) - xpForLevel(mon.level));
  // Atualiza golpes se evoluiu ou se um golpe antigo foi substituído
  const wanted = sp.moves;
  for (let i = 0; i < wanted.length; i++) {
    if (!mon.moves[i] || mon.moves[i].id !== wanted[i]) {
      const m = MOVES[wanted[i]];
      if (m) mon.moves[i] = { id: m.id, pp: m.pp, maxPp: m.pp };
    }
  }
  return mon;
}

export function healParty(party) {
  for (const mon of party) {
    mon.hp = mon.maxHp;
    mon.status = null;
    for (const mv of mon.moves) mv.pp = mv.maxPp;
  }
}

export function createNewState() {
  return {
    version: 1,
    started: false,
    playerName: 'Treinador',
    starterId: null,
    x: 14,
    y: 75,
    dir: 'up',
    lastCenter: { x: 14, y: 75 },
    money: 900,
    party: [],
    box: [],
    dexSeen: [],
    dexCaught: [],
    badges: [],
    defeated: [], // IDs de treinadores, rivais e encontros vencidos
    claimedQuests: [], // IDs de missões secundárias já resgatadas
    visitedRegions: ['prado'],
    champion: false, // true ao vencer o Quarteto dos Magnum + Rival Kai na Liga M!
    hallOfFameTeam: [],
    playTimeSec: 0,
    timeOfDay: 0.34, // 0..1 (começa de manhã ensolarada!)
    bag: {
      // Itens comuns
      pocao: 5,
      antidoto: 2,
      anti_queima: 2,
      desparalisante: 2,
      descongelante: 2,
      // M-Bolas
      m_bola: 10,
      super_m_bola: 2,
      // Itens chave iniciais
      magnudex: 1,
      mapa_magnia: 1,
      botas_turbo: 1,
      porta_insignias: 1
    }
  };
}

export function markSeen(state, speciesId) {
  if (!state.dexSeen.includes(speciesId)) state.dexSeen.push(speciesId);
}

export function markCaught(state, speciesId) {
  markSeen(state, speciesId);
  if (!state.dexCaught.includes(speciesId)) state.dexCaught.push(speciesId);
}

export function addItem(state, itemId, qty = 1) {
  state.bag[itemId] = (state.bag[itemId] || 0) + qty;
}

export function useItemQty(state, itemId, qty = 1) {
  const cur = state.bag[itemId] || 0;
  if (cur < qty) return false;
  state.bag[itemId] = cur - qty;
  if (state.bag[itemId] <= 0) delete state.bag[itemId];
  return true;
}

export function addMagnumonToPlayer(state, mon) {
  markCaught(state, mon.speciesId);
  if (state.party.length < 6) {
    state.party.push(mon);
    return 'party';
  }
  state.box.push(mon);
  return 'box';
}

export function getDexSummary(state) {
  let levesCaught = 0, desafiadoresCaught = 0;
  const caughtSet = new Set(state.dexCaught);
  for (const sp of SPECIES) {
    if (caughtSet.has(sp.id)) {
      if (sp.group === 'leve') levesCaught++;
      else desafiadoresCaught++;
    }
  }
  return {
    total: SPECIES.length,
    seen: state.dexSeen.length,
    caught: state.dexCaught.length,
    levesCaught,
    desafiadoresCaught
  };
}

export function saveGame(state) {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.party)) return null;
    // Migração transparente de saves 1.0 -> 2.0 mantendo 100% do progresso
    if (!Array.isArray(parsed.claimedQuests)) parsed.claimedQuests = [];
    if (typeof parsed.timeOfDay !== 'number' || !Number.isFinite(parsed.timeOfDay)) parsed.timeOfDay = 0.34;
    if (!Array.isArray(parsed.visitedRegions)) parsed.visitedRegions = ['prado'];
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}
