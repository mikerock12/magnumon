// Motor de Mundo Aberto de Magnumon:
// Movimentação em tiles, encontros selvagens respeitando os 2 grupos (Leves e Desafiadores),
// interação com Laboratório, 8 Ginásios, Treinadores, Centros, M-Marts, Rival e Liga M.

import {
  MAP_W, MAP_H, T, SOLID_TILES, WILD_TILES,
  REGIONS, GYM_LEADERS, ROUTE_TRAINERS, INTERACTABLES, SIGNS, getRegionAt
} from '../data/world-data.js';
import { SPECIES } from '../data/species.js';
import { createMagnumon, markSeen } from './state.js';

// Constrói tabelas de encontro por bioma garantindo que todas as espécies Leves e Desafiadoras
// (ou suas pré-evoluções) possam ser encontradas explorando o Mundo Aberto!
const BIOME_POOLS = new Map();
for (const sp of SPECIES) {
  if (sp.id === 164) continue; // Magnumius #164 tem encontro lendário fixo na Ilha dos Desafiadores!
  const list = BIOME_POOLS.get(sp.biome) || [];
  list.push(sp);
  BIOME_POOLS.set(sp.biome, list);
}

export function canWalk(map, state, x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
  const tile = map[y * MAP_W + x];
  if (SOLID_TILES.has(tile)) return false;
  if (tile === T.WATER && !state.bag.prancha_mare) return false;
  if (tile === T.SIGN) return false;
  // Bloqueio por NPCs no tile exato
  for (const n of getVisibleNpcs(state)) {
    if (n.x === x && n.y === y) return false;
  }
  return true;
}

export function getVisibleNpcs(state) {
  const list = [];
  for (const g of GYM_LEADERS) list.push({ ...g, kind: 'gym' });
  for (const t of ROUTE_TRAINERS) list.push({ ...t, kind: 'trainer' });
  for (const it of INTERACTABLES) {
    if (it.type === 'rival' && state.defeated.includes(it.id)) continue;
    if (it.type === 'legendary' && state.defeated.includes(it.id)) continue;
    list.push({ ...it, kind: it.type });
  }
  return list;
}

export function rollWildEncounter(map, state, x, y, rng = Math.random) {
  const tile = map[y * MAP_W + x];
  const isWaterSurf = tile === T.WATER && state.bag.prancha_mare;
  if (!WILD_TILES.has(tile) && !isWaterSurf) return null;
  if (rng() > (isWaterSurf ? 0.08 : 0.14)) return null;

  const region = getRegionAt(x, y);
  let pool = BIOME_POOLS.get(isWaterSurf ? 'costa' : region.biome) || BIOME_POOLS.get('prado');
  if (!pool.length) pool = SPECIES.slice(0, 20);

  // Nas regiões iniciais, prioriza Leves; nas regiões avançadas, surgem mais Desafiadores!
  const isEarly = ['prado', 'floresta', 'costa'].includes(region.biome);
  const filtered = pool.filter(sp => {
    if (sp.id >= 160 && sp.id <= 163) return rng() < 0.08; // Guardiões lendários raros!
    if (isEarly && sp.group === 'desafiador') return rng() < 0.12;
    return true;
  });
  const finalPool = filtered.length ? filtered : pool;
  const chosen = finalPool[Math.floor(rng() * finalPool.length)];
  const lv = region.lvMin + Math.floor(rng() * (region.lvMax - region.lvMin + 1));
  const mon = createMagnumon(chosen.id, lv);
  markSeen(state, chosen.id);
  return { mon, region };
}

export function getFacingCoords(state) {
  const dx = state.dir === 'left' ? -1 : state.dir === 'right' ? 1 : 0;
  const dy = state.dir === 'up' ? -1 : state.dir === 'down' ? 1 : 0;
  return { x: state.x + dx, y: state.y + dy };
}

export function findInteractionTarget(state) {
  const { x, y } = getFacingCoords(state);
  const npcs = getVisibleNpcs(state);
  const npc = npcs.find(n => n.x === x && n.y === y);
  if (npc) return npc;
  const sign = SIGNS.find(s => s.x === x && s.y === y);
  if (sign) return { kind: 'sign', ...sign };
  return null;
}

export function visitCurrentRegion(state) {
  const reg = getRegionAt(state.x, state.y);
  if (reg && !state.visitedRegions.includes(reg.id)) {
    state.visitedRegions.push(reg.id);
  }
  return reg;
}
