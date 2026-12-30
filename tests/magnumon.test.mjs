import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { TYPES, MOVE_CATEGORIES, STATUS_EFFECTS, GROUPS, typeEffectiveness } from '../src/data/types.js';
import { MOVES } from '../src/data/moves.js';
import { SPECIES, SPECIES_BY_ID, STARTER_IDS, getSpecies } from '../src/data/species.js';
import { ITEMS, ITEM_CATEGORIES } from '../src/data/items.js';
import {
  MAP_W, MAP_H, REGIONS, GYM_LEADERS, QUARTETO_MAGNUM, ROUTE_TRAINERS,
  INTERACTABLES, STREETLAMPS, getRivalTeam, generateWorldMap, getRegionAt
} from '../src/data/world-data.js';
import { t, getSupportedLanguages, getMoveName, getRegionName } from '../src/data/i18n.js';
import {
  MAIN_QUESTS, SIDE_QUESTS, getActiveMainQuest, getQuestSummary, claimSideQuest
} from '../src/data/story.js';
import {
  createNewState, createMagnumon, healParty, addMagnumonToPlayer, getDexSummary
} from '../src/engine/state.js';
import {
  createBattle, executeMove, applyEndOfTurnStatus, attemptCapture,
  applyCommonItem, awardVictoryXp, chooseEnemyMove
} from '../src/engine/battle.js';
import { canWalk, rollWildEncounter } from '../src/engine/overworld.js';
import {
  createDefaultSettings, sanitizeSettings, applyQualityPreset, getEffectiveQuality, matchesAction
} from '../src/engine/settings.js';
import { computeTimeInfo, getSkyPalette } from '../src/engine/environment.js';

const root = path.resolve(import.meta.dirname, '..');

test('exatamente 164 Magnumons únicos divididos igualmente em 82 Leves e 82 Desafiadores', () => {
  assert.equal(SPECIES.length, 164);
  const ids = new Set(SPECIES.map(s => s.id));
  const names = new Set(SPECIES.map(s => s.name));
  assert.equal(ids.size, 164, 'IDs de 1 a 164 devem ser únicos');
  assert.equal(names.size, 164, 'Nomes dos 164 Magnumons devem ser únicos');
  for (let i = 1; i <= 164; i++) assert.ok(SPECIES_BY_ID.has(i), `Faltando espécie #${i}`);

  const leves = SPECIES.filter(s => s.group === 'leve');
  const desafiadores = SPECIES.filter(s => s.group === 'desafiador');
  assert.equal(leves.length, 82);
  assert.equal(desafiadores.length, 82);

  assert.deepEqual(STARTER_IDS, [1, 4, 7]);
  assert.equal(getSpecies(1).customSprite, 'polvix');
  assert.equal(getSpecies(4).customSprite, 'tauruno');
  assert.equal(getSpecies(7).customSprite, 'besorvo');

  const distinctMovesets = new Set();
  for (const sp of SPECIES) {
    assert.ok(sp.types.length >= 1 && sp.types.length <= 2);
    for (const tp of sp.types) assert.ok(TYPES[tp], `Tipo inválido ${tp} em ${sp.name}`);
    assert.equal(sp.moves.length, 4, `${sp.name} deve ter 4 golpes`);
    distinctMovesets.add(sp.moves.join('|'));
    const cats = new Set(sp.moves.map(id => {
      assert.ok(MOVES[id], `Golpe inexistente ${id} em ${sp.name}`);
      assert.ok(MOVES[id].vfx, `Golpe ${id} deve possuir estilo VFX`);
      return MOVES[id].category;
    }));
    assert.deepEqual([...cats].sort(), ['assistencial', 'especial', 'ofensivo', 'restauratorio']);
    if (sp.evo) {
      assert.ok(SPECIES_BY_ID.has(sp.evo.to), `Evolução inválida em ${sp.name}`);
    }
  }
  assert.ok(Object.keys(MOVES).length >= 75, 'Catálogo deve ter pelo menos 75 golpes distintos');
  assert.ok(distinctMovesets.size >= 85, `Alta variedade de movesets entre os 164 Magnumons (atual: ${distinctMovesets.size})`);
});

test('4 categorias de ataque, 4 efeitos de status e 3 categorias de itens estão completos', () => {
  assert.deepEqual(Object.keys(MOVE_CATEGORIES).sort(), ['assistencial', 'especial', 'ofensivo', 'restauratorio']);
  assert.deepEqual(Object.keys(STATUS_EFFECTS).sort(), ['congelado', 'envenenado', 'paralisado', 'queimando']);
  assert.deepEqual(Object.keys(ITEM_CATEGORIES).sort(), ['chave', 'comum', 'mbola']);
  assert.deepEqual(Object.keys(GROUPS).sort(), ['desafiador', 'leve']);

  assert.equal(typeEffectiveness('agua', ['fogo']), 2);
  assert.equal(typeEffectiveness('planta', ['agua']), 2);
  assert.equal(typeEffectiveness('fogo', ['agua']), 0.5);

  const byCat = { comum: 0, mbola: 0, chave: 0 };
  for (const item of Object.values(ITEMS)) byCat[item.category]++;
  assert.ok(byCat.comum >= 10);
  assert.ok(byCat.mbola >= 4);
  assert.ok(byCat.chave >= 7);
  assert.ok(ITEMS.m_bola && ITEMS.magnum_bola && ITEMS.passe_liga_m && ITEMS.magnudex);
});

test('8 Líderes de Ginásio de tipos distintos, Quarteto dos Magnum (4), Treinadores e Rival Final na Liga M', () => {
  assert.equal(GYM_LEADERS.length, 8);
  const gymTypes = new Set(GYM_LEADERS.map(g => g.type));
  const badgeIds = new Set(GYM_LEADERS.map(g => g.badgeId));
  assert.equal(gymTypes.size, 8);
  assert.equal(badgeIds.size, 8);

  assert.equal(QUARTETO_MAGNUM.length, 4);
  const qTypes = new Set(QUARTETO_MAGNUM.map(q => q.type));
  assert.equal(qTypes.size, 4);
  for (const tp of qTypes) assert.ok(!gymTypes.has(tp), `Tipo ${tp} repetido entre Ginásio e Quarteto`);

  assert.ok(ROUTE_TRAINERS.length >= 9);
  for (const starterId of STARTER_IDS) {
    const finalRival = getRivalTeam(4, starterId);
    assert.equal(finalRival.length, 6);
  }
});

test('mapa aberto 120x90 tem 10 regiões com clima/céu, lampiões, spawns caminháveis e encontros selvagens', () => {
  const map = generateWorldMap();
  assert.equal(map.length, MAP_W * MAP_H);
  assert.equal(REGIONS.length, 10);
  assert.ok(STREETLAMPS.length >= 15);
  for (const r of REGIONS) {
    assert.ok(r.weather && r.skyDay && r.skySunset && r.skyNight, `Região ${r.id} precisa de clima e paleta de céu`);
  }

  const state = createNewState();
  assert.equal(canWalk(map, state, state.x, state.y), true);
  assert.equal(getRegionAt(state.x, state.y).id, 'prado');

  for (const r of REGIONS) {
    if (r.fastTravel) {
      assert.equal(canWalk(map, state, r.fastTravel.x, r.fastTravel.y), true, `Fast travel bloqueado em ${r.id}`);
    }
  }

  const wild = rollWildEncounter(map, state, 6, 62, () => 0.05);
  assert.ok(wild && wild.mon && wild.mon.speciesId >= 1 && wild.mon.speciesId <= 164);
  assert.ok(INTERACTABLES.some(i => i.type === 'liga'));
  assert.ok(INTERACTABLES.some(i => i.type === 'legendary' && i.speciesId === 164));
});

test('ciclo dia/noite, presets de qualidade, configurações persistentes e suporte bilíngue PT-BR/EN', () => {
  assert.deepEqual(getSupportedLanguages().sort(), ['en', 'pt-BR']);
  assert.equal(t('pt-BR', 'landingPlay'), 'Jogar');
  assert.equal(t('en', 'landingPlay'), 'Play');
  assert.equal(getMoveName(MOVES.estrela_magna, 'en'), 'Magnum Star');
  assert.equal(getRegionName(REGIONS[0], 'en'), 'Aurora Village & Breeze Meadow');

  const day = computeTimeInfo(0.45, 'auto');
  const sunset = computeTimeInfo(0.74, 'auto');
  const night = computeTimeInfo(0.92, 'auto');
  assert.equal(day.phase, 'day');
  assert.equal(sunset.phase, 'sunset');
  assert.equal(night.phase, 'night');
  assert.equal(night.isNight, true);
  assert.ok(getSkyPalette(REGIONS[0], night).top);

  const cfg = createDefaultSettings();
  applyQualityPreset(cfg, 'low');
  const qLow = getEffectiveQuality(cfg);
  assert.equal(qLow.shadows, false);
  assert.equal(qLow.weatherParticles, 0);
  applyQualityPreset(cfg, 'high');
  const qHigh = getEffectiveQuality(cfg);
  assert.equal(qHigh.shadows, true);
  assert.ok(qHigh.weatherParticles >= 40);

  cfg.keybinds.up = 'KeyI';
  const clean = sanitizeSettings(cfg);
  assert.equal(clean.keybinds.up, 'KeyI');
  assert.equal(matchesAction(clean, 'up', 'KeyI'), true);
});

test('sistema de missões principais e secundárias progride e concede recompensas', () => {
  const state = createNewState();
  assert.equal(getActiveMainQuest(state).id, 'mq_starter');
  state.started = true;
  state.party.push(createMagnumon(1, 6));
  assert.equal(getActiveMainQuest(state).id, 'mq_gym1');

  // Captura 5 espécies para liberar a primeira missão secundária
  for (const id of [1, 10, 13, 18, 21]) state.dexCaught.push(id);
  const sum = getQuestSummary(state);
  assert.ok(MAIN_QUESTS.length >= 10);
  assert.ok(SIDE_QUESTS.length >= 6);
  assert.ok(sum.claimable >= 1);

  const moneyBefore = state.money;
  const claimed = claimSideQuest(state, 'sq_first_five');
  assert.ok(claimed);
  assert.ok(state.money > moneyBefore);
  assert.equal(claimSideQuest(state, 'sq_first_five'), null, 'Não pode resgatar a mesma missão duas vezes');
});

test('batalha por turnos executa ataques Ofensivos, Especiais, Restauratórios, Assistenciais, VFX, status, captura e evolução', () => {
  const state = createNewState();
  const polvix = createMagnumon(1, 15);
  const enemy = createMagnumon(18, 12);
  state.party.push(polvix);

  const battle = createBattle({ kind: 'wild', enemyTeam: [enemy] });

  const spSlot = polvix.moves.find(m => MOVES[m.id].category === 'especial');
  const spEvents = executeMove(polvix, enemy, spSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.ok(spEvents.some(e => /Super efetivo/.test(e.text)));
  assert.ok(spEvents.some(e => e.vfx), 'Evento de golpe deve conter identificador de VFX');

  const assSlot = polvix.moves.find(m => MOVES[m.id].category === 'assistencial');
  executeMove(polvix, enemy, assSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.ok(battle.playerStages.def > 0 || battle.playerStages.spDef > 0);

  polvix.hp = Math.max(5, polvix.maxHp - 15);
  polvix.status = 'envenenado';
  const dot = applyEndOfTurnStatus(polvix);
  assert.ok(dot && /veneno/.test(dot.text));
  const hpBeforeHeal = polvix.hp;
  const resSlot = polvix.moves.find(m => MOVES[m.id].category === 'restauratorio');
  executeMove(polvix, enemy, resSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.equal(polvix.status, null);
  assert.ok(polvix.hp > hpBeforeHeal);

  polvix.hp = 10;
  const potionRes = applyCommonItem(state, 'pocao', polvix);
  assert.equal(potionRes.ok, true);
  assert.ok(polvix.hp > 10);

  const capRes = attemptCapture(state, battle, 'm_bola', () => 0.01);
  assert.equal(capRes.caught, true);
  assert.equal(battle.outcome, 'caught');
  assert.equal(state.party.length, 2);
  assert.ok(getDexSummary(state).caught >= 1);

  const strongFoe = createMagnumon(84, 30);
  const xpEvs = awardVictoryXp(state, polvix, strongFoe, true);
  assert.ok(polvix.level >= 16);
  assert.equal(polvix.speciesId, 2);
  assert.ok(xpEvs.some(e => /evoluiu para Polvonda/.test(e.text)));

  const aiMove = chooseEnemyMove(strongFoe, polvix, () => 0.5);
  assert.ok(aiMove && MOVES[aiMove.id]);
  healParty(state.party);
  assert.equal(polvix.hp, polvix.maxHp);
  assert.equal(addMagnumonToPlayer(state, createMagnumon(7, 5)), 'party');
});

test('páginas landing e play cumprem CSP estrita (sem script/style inline, sem innerHTML e sem .style.)', async () => {
  for (const page of ['index.html', 'play.html']) {
    const html = await fs.readFile(path.join(root, page), 'utf8');
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, `Não pode haver <script> inline em ${page}`);
    assert.doesNotMatch(html, /<style\b/i, `Não pode haver <style> inline em ${page}`);
    assert.doesNotMatch(html, /\bonclick=|\bstyle=/i, `Não pode haver handlers ou estilos inline em ${page}`);
  }

  const landingHtml = await fs.readFile(path.join(root, 'index.html'), 'utf8');
  assert.match(landingHtml, /href="\.\/play\.html"/, 'Landing deve apontar o botão Jogar para play.html');

  for (const rel of ['src/magnumon.js', 'src/landing.js', 'src/engine/ui-settings.js']) {
    const src = await fs.readFile(path.join(root, rel), 'utf8');
    assert.doesNotMatch(src, /innerHTML\s*=/, `UI usa DOM seguro sem innerHTML em ${rel}`);
    assert.doesNotMatch(src, /\.style\./, `Sem mutações inline de style em ${rel}`);
  }

  const gi = await fs.readFile(path.join(root, '.gitignore'), 'utf8');
  assert.match(gi, /Mensagens do Kassio\.zip/);
});
