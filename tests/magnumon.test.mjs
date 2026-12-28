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
  INTERACTABLES, getRivalTeam, generateWorldMap, getRegionAt
} from '../src/data/world-data.js';
import {
  createNewState, createMagnumon, healParty, addMagnumonToPlayer, getDexSummary
} from '../src/engine/state.js';
import {
  createBattle, executeMove, applyEndOfTurnStatus, attemptCapture,
  applyCommonItem, awardVictoryXp, chooseEnemyMove
} from '../src/engine/battle.js';
import { canWalk, rollWildEncounter } from '../src/engine/overworld.js';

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

  // Os 3 iniciais baseados no desenho de referência
  assert.deepEqual(STARTER_IDS, [1, 4, 7]);
  assert.equal(getSpecies(1).customSprite, 'polvix');
  assert.equal(getSpecies(4).customSprite, 'tauruno');
  assert.equal(getSpecies(7).customSprite, 'besorvo');

  // Todas as espécies têm 4 golpes válidos cobrindo as 4 categorias e tipos válidos
  for (const sp of SPECIES) {
    assert.ok(sp.types.length >= 1 && sp.types.length <= 2);
    for (const t of sp.types) assert.ok(TYPES[t], `Tipo inválido ${t} em ${sp.name}`);
    assert.equal(sp.moves.length, 4, `${sp.name} deve ter 4 golpes`);
    const cats = new Set(sp.moves.map(id => {
      assert.ok(MOVES[id], `Golpe inexistente ${id} em ${sp.name}`);
      return MOVES[id].category;
    }));
    assert.deepEqual([...cats].sort(), ['assistencial', 'especial', 'ofensivo', 'restauratorio']);
    if (sp.evo) {
      assert.ok(SPECIES_BY_ID.has(sp.evo.to), `Evolução inválida em ${sp.name}`);
    }
  }
});

test('4 categorias de ataque, 4 efeitos de status e 3 categorias de itens estão completos', () => {
  assert.deepEqual(Object.keys(MOVE_CATEGORIES).sort(), ['assistencial', 'especial', 'ofensivo', 'restauratorio']);
  assert.deepEqual(Object.keys(STATUS_EFFECTS).sort(), ['congelado', 'envenenado', 'paralisado', 'queimando']);
  assert.deepEqual(Object.keys(ITEM_CATEGORIES).sort(), ['chave', 'comum', 'mbola']);
  assert.deepEqual(Object.keys(GROUPS).sort(), ['desafiador', 'leve']);

  // Confirma efetividade elemental básica
  assert.equal(typeEffectiveness('agua', ['fogo']), 2);
  assert.equal(typeEffectiveness('planta', ['agua']), 2);
  assert.equal(typeEffectiveness('fogo', ['agua']), 0.5);

  // Confirma que existem M-Bolas, Itens Comuns e Itens Chave essenciais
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
  assert.equal(gymTypes.size, 8, 'Cada líder de ginásio deve ter um tipo diferente');
  assert.equal(badgeIds.size, 8, '8 insígnias únicas');

  assert.equal(QUARTETO_MAGNUM.length, 4);
  const qTypes = new Set(QUARTETO_MAGNUM.map(q => q.type));
  assert.equal(qTypes.size, 4);
  // Os 4 tipos do Quarteto não repetem nenhum dos 8 tipos de Ginásio (cobrem todos os 12 tipos!)
  for (const t of qTypes) assert.ok(!gymTypes.has(t), `Tipo ${t} repetido entre Ginásio e Quarteto`);

  assert.ok(ROUTE_TRAINERS.length >= 9);
  for (const starterId of STARTER_IDS) {
    const finalRival = getRivalTeam(4, starterId);
    assert.equal(finalRival.length, 6, 'Rival final na Liga M tem equipe completa de 6 Magnumons');
  }
});

test('mapa aberto contínuo 120x90 tem todas as regiões, spawns caminháveis e encontros selvagens', () => {
  const map = generateWorldMap();
  assert.equal(map.length, MAP_W * MAP_H);
  const state = createNewState();
  assert.equal(canWalk(map, state, state.x, state.y), true, 'Posição inicial do jogador deve ser caminhável');
  assert.equal(getRegionAt(state.x, state.y).id, 'prado');

  // Todas as cidades com fastTravel estão caminháveis
  for (const r of REGIONS) {
    if (r.fastTravel) {
      assert.equal(canWalk(map, state, r.fastTravel.x, r.fastTravel.y), true, `Fast travel bloqueado em ${r.id}`);
    }
  }

  // Encontro selvagem funciona em grama alta
  const wild = rollWildEncounter(map, state, 6, 62, () => 0.05);
  assert.ok(wild && wild.mon && wild.mon.speciesId >= 1 && wild.mon.speciesId <= 164);
  assert.ok(INTERACTABLES.some(i => i.type === 'liga'));
  assert.ok(INTERACTABLES.some(i => i.type === 'legendary' && i.speciesId === 164));
});

test('batalha por turnos executa ataques Ofensivos, Especiais, Restauratórios, Assistenciais, status, captura e evolução', () => {
  const state = createNewState();
  const polvix = createMagnumon(1, 15);
  const enemy = createMagnumon(18, 12); // Brasinha (Fogo)
  state.party.push(polvix);

  const battle = createBattle({ kind: 'wild', enemyTeam: [enemy] });

  // 1. Ataque Especial (Jato D'Água super efetivo em Fogo)
  const spSlot = polvix.moves.find(m => MOVES[m.id].category === 'especial');
  const spEvents = executeMove(polvix, enemy, spSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.ok(spEvents.some(e => /Super efetivo/.test(e.text)));

  // 2. Ataque Assistencial aumenta status em batalha
  const assSlot = polvix.moves.find(m => MOVES[m.id].category === 'assistencial');
  executeMove(polvix, enemy, assSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.ok(battle.playerStages.def > 0 || battle.playerStages.spDef > 0);

  // 3. Status Envenenado causa dano no fim do turno e golpe Restauratório cura HP e status!
  polvix.hp = Math.max(5, polvix.maxHp - 15);
  polvix.status = 'envenenado';
  const dot = applyEndOfTurnStatus(polvix);
  assert.ok(dot && /veneno/.test(dot.text));
  const hpBeforeHeal = polvix.hp;
  const resSlot = polvix.moves.find(m => MOVES[m.id].category === 'restauratorio');
  executeMove(polvix, enemy, resSlot, battle.playerStages, battle.enemyStages, () => 0.5);
  assert.equal(polvix.status, null, 'Golpe Restauratório deve curar status negativo');
  assert.ok(polvix.hp > hpBeforeHeal, 'Golpe Restauratório deve aumentar HP');

  // 4. Item comum (Poção) funciona
  polvix.hp = 10;
  const potionRes = applyCommonItem(state, 'pocao', polvix);
  assert.equal(potionRes.ok, true);
  assert.ok(polvix.hp > 10);

  // 5. Captura com M-Bola registra na Magnudex e entra na equipe/box
  const capRes = attemptCapture(state, battle, 'm_bola', () => 0.01);
  assert.equal(capRes.caught, true);
  assert.equal(battle.outcome, 'caught');
  assert.equal(state.party.length, 2);
  assert.ok(getDexSummary(state).caught >= 1);

  // 6. Ganho de XP e evolução automática no nível 16 (Polvix -> Polvonda!)
  const strongFoe = createMagnumon(84, 30);
  const xpEvs = awardVictoryXp(state, polvix, strongFoe, true);
  assert.ok(polvix.level >= 16);
  assert.equal(polvix.speciesId, 2, 'Polvix deve evoluir para Polvonda (#002) no nível 16');
  assert.ok(xpEvs.some(e => /evoluiu para Polvonda/.test(e.text)));

  // 7. IA inimiga escolhe um golpe válido e cura total funciona
  const aiMove = chooseEnemyMove(strongFoe, polvix, () => 0.5);
  assert.ok(aiMove && MOVES[aiMove.id]);
  healParty(state.party);
  assert.equal(polvix.hp, polvix.maxHp);
  assert.equal(addMagnumonToPlayer(state, createMagnumon(7, 5)), 'party');
});

test('arquivos web cumprem CSP estrita (sem script/style inline) e sem vazar arquivos privados', async () => {
  const html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, 'Não pode haver <script> inline');
  assert.doesNotMatch(html, /<style\b/i, 'Não pode haver <style> inline');
  assert.doesNotMatch(html, /\bonclick=|\bstyle=/i, 'Não pode haver handlers ou estilos inline');

  const mainJs = await fs.readFile(path.join(root, 'src', 'magnumon.js'), 'utf8');
  assert.doesNotMatch(mainJs, /innerHTML\s*=/, 'UI usa DOM seguro sem innerHTML');
  assert.doesNotMatch(mainJs, /\.style\./, 'Sem mutações inline de style em magnumon.js');

  const gi = await fs.readFile(path.join(root, '.gitignore'), 'utf8');
  assert.match(gi, /Mensagens do Kassio\.zip/);
});
