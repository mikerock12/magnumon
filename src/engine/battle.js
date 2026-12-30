// Motor de Batalha por Turnos de Magnumon 2.0
// Painel com 4 opções: Batalha, Item, Magnumon e Fugir
// 4 Categorias de golpe: Ofensivo, Especial, Restauratório e Assistencial
// 4 Status: Envenenado, Queimando, Paralisado, Congelado
// Emite eventos enriquecidos com VFX temáticos, popups de dano/cura/boosts e suporte PT-BR/EN.

import { getSpecies } from '../data/species.js';
import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { typeEffectiveness } from '../data/types.js';
import { t, getMoveName, getItemName } from '../data/i18n.js';
import { calcStats, recalcMagnumon, addMagnumonToPlayer, markSeen, useItemQty } from './state.js';

export function stageMult(stage) {
  const s = Math.max(-6, Math.min(6, stage || 0));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

export function createBattle({ kind, enemyTeam, trainer = null, onComplete = null, regionBiome = 'prado' }) {
  return {
    kind,
    trainer,
    onComplete,
    regionBiome,
    enemyTeam,
    enemyIndex: 0,
    playerIndex: 0,
    playerStages: { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 },
    enemyStages:  { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 },
    turn: 1,
    finished: false,
    outcome: null, // 'win' | 'lose' | 'caught' | 'fled'
    anim: null,    // efeito ativo do motor de VFX
    popups: [],    // textos flutuantes (-34, +28 HP, ATK ▲, CRÍTICO!)
    flash: null    // { color, alpha }
  };
}

export function getActivePlayer(state, battle) {
  return state.party[battle.playerIndex] || state.party.find(m => m.hp > 0);
}

export function getActiveEnemy(battle) {
  return battle.enemyTeam[battle.enemyIndex];
}

export function firstAliveIndex(team) {
  return team.findIndex(m => m.hp > 0);
}

export function effectiveStats(mon, stages) {
  const sp = getSpecies(mon.speciesId);
  const base = calcStats(sp, mon.level);
  const burnAtk = mon.status === 'queimando' ? 0.72 : 1;
  const parSpd = mon.status === 'paralisado' ? 0.55 : 1;
  return {
    atk:   Math.max(1, Math.floor(base.atk   * stageMult(stages.atk)   * burnAtk)),
    spAtk: Math.max(1, Math.floor(base.spAtk * stageMult(stages.spAtk))),
    def:   Math.max(1, Math.floor(base.def   * stageMult(stages.def))),
    spDef: Math.max(1, Math.floor(base.spDef * stageMult(stages.spDef))),
    spd:   Math.max(1, Math.floor(base.spd   * stageMult(stages.spd)   * parSpd))
  };
}

export function executeMove(attacker, defender, moveSlot, atkStages, defStages, rng = Math.random, lang = 'pt-BR') {
  const events = [];
  const move = MOVES[moveSlot.id];
  if (!move) return events;

  // Checagem de Congelado ou Paralisado antes de agir
  if (attacker.status === 'congelado') {
    if (move.category === 'restauratorio' && move.cureStatus) {
      attacker.status = null;
      events.push({ text: t(lang, 'batUnfrozeHeal', { name: attacker.name }), sfx: 'heal', vfx: 'cleanse', selfTarget: true });
    } else if (rng() < 0.28) {
      attacker.status = null;
      events.push({ text: t(lang, 'batUnfroze', { name: attacker.name }), sfx: 'boost', vfx: 'cleanse', selfTarget: true });
    } else {
      events.push({ text: t(lang, 'batFrozen', { name: attacker.name }), sfx: 'cancel', statusEffect: 'congelado', selfTarget: true });
      return events;
    }
  }
  if (attacker.status === 'paralisado' && rng() < 0.25) {
    events.push({ text: t(lang, 'batParalyzed', { name: attacker.name }), sfx: 'cancel', statusEffect: 'paralisado', selfTarget: true });
    return events;
  }

  if (moveSlot.pp > 0) moveSlot.pp--;

  const catLabel = t(lang, `cat_${move.category}`);
  const moveLabel = getMoveName(move, lang);

  events.push({
    text: t(lang, 'batUsedMove', { name: attacker.name, move: moveLabel, cat: catLabel }),
    anim: move.category,
    vfx: move.vfx || (move.category === 'especial' ? 'orb' : move.category === 'restauratorio' ? 'heal' : move.category === 'assistencial' ? 'aura' : 'impact'),
    moveId: move.id,
    moveType: move.type,
    isSpecial: move.category === 'especial'
  });

  // 1. RESTAURATÓRIO (cura HP e/ou status negativos)
  if (move.category === 'restauratorio') {
    let did = false;
    if (move.cureStatus && attacker.status) {
      const old = t(lang, `st_${attacker.status}`);
      attacker.status = null;
      events.push({ text: t(lang, 'batCuredStatus', { name: attacker.name, status: old }), sfx: 'heal', vfx: 'cleanse', popup: lang === 'en' ? 'CURED!' : 'CURADO!' });
      did = true;
    }
    if (move.healPct) {
      const amt = Math.max(8, Math.round(attacker.maxHp * move.healPct));
      const before = attacker.hp;
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + amt);
      const gained = attacker.hp - before;
      if (gained > 0) {
        events.push({ text: t(lang, 'batHealedHp', { name: attacker.name, amt: gained }), sfx: 'heal', healed: gained, popup: `+${gained} HP`, popupColor: '#4df593' });
        did = true;
      }
    }
    if (!did) events.push({ text: t(lang, 'batAlreadyFull', { name: attacker.name }), sfx: 'select' });
    return events;
  }

  // 2. ASSISTENCIAL (aumenta atributos em batalha)
  if (move.category === 'assistencial') {
    const raised = [];
    const shortLabels = [];
    const shortMap = { atk: 'ATK', spAtk: 'ESP', def: 'DEF', spDef: 'D.E', spd: 'VEL' };
    for (const [stat, delta] of Object.entries(move.boost || {})) {
      const prev = atkStages[stat] || 0;
      atkStages[stat] = Math.min(6, prev + delta);
      if (atkStages[stat] > prev) {
        raised.push(t(lang, `stat_${stat}`));
        shortLabels.push(`${shortMap[stat] || stat}${delta >= 2 ? '▲▲' : '▲'}`);
      }
    }
    if (raised.length) {
      events.push({
        text: t(lang, 'batBoosted', { name: attacker.name, stats: raised.join(', ') }),
        sfx: 'boost',
        vfx: move.vfx || 'aura',
        popup: shortLabels.join(' '),
        popupColor: '#5cb8ff'
      });
    } else {
      events.push({ text: t(lang, 'batMaxStats', { name: attacker.name }), sfx: 'select' });
    }
    return events;
  }

  // 3. OFENSIVO ou ESPECIAL (causam dano + possível efeito de status)
  if (rng() * 100 > move.acc) {
    events.push({ text: t(lang, 'batMissed', { name: attacker.name }), sfx: 'cancel', popup: lang === 'en' ? 'MISS' : 'ERROU', popupColor: '#b0bed6' });
    return events;
  }

  const atkSp = getSpecies(attacker.speciesId);
  const defSp = getSpecies(defender.speciesId);
  const aSt = effectiveStats(attacker, atkStages);
  const dSt = effectiveStats(defender, defStages);

  const isSpecial = move.category === 'especial';
  const offStat = isSpecial ? aSt.spAtk : aSt.atk;
  const defStat = isSpecial ? dSt.spDef : dSt.def;
  const stab = atkSp.types.includes(move.type) ? 1.25 : 1.0;
  const eff = typeEffectiveness(move.type, defSp.types);
  const crit = rng() < 0.08 ? 1.45 : 1.0;
  const variance = 0.88 + rng() * 0.24;

  const baseDmg = (((2 * attacker.level) / 5 + 2) * move.power * (offStat / Math.max(1, defStat))) / 42 + 2;
  const dmg = Math.max(1, Math.round(baseDmg * stab * eff * crit * variance));
  defender.hp = Math.max(0, defender.hp - dmg);

  const dmgText = eff > 1
    ? t(lang, 'batSuperEff', { dmg, target: defender.name })
    : eff < 1
      ? t(lang, 'batNotVeryEff', { dmg, target: defender.name })
      : t(lang, 'batDealtDmg', { dmg, target: defender.name });

  events.push({
    text: dmgText,
    sfx: crit > 1 ? 'crit' : eff > 1 ? 'super' : isSpecial ? 'special' : 'hit',
    damage: dmg,
    eff,
    crit: crit > 1,
    hitShake: eff > 1 || crit > 1 ? 10 : 6,
    popup: `-${dmg}${eff > 1 ? '!' : ''}`,
    popupColor: crit > 1 ? '#ffd847' : eff > 1 ? '#ff7b47' : eff < 1 ? '#9eb4d9' : '#ffffff'
  });
  if (crit > 1) {
    events.push({ text: t(lang, 'batCrit'), popup: lang === 'en' ? 'CRIT!' : 'CRÍTICO!', popupColor: '#ffd847' });
  }

  // Efeito de status secundário
  if (defender.hp > 0 && move.status && !defender.status && rng() < (move.statusChance || 0.2)) {
    defender.status = move.status;
    const stName = t(lang, `st_${move.status}`);
    events.push({
      text: t(lang, 'batInflicted', { target: defender.name, status: stName }),
      sfx: 'status',
      statusInflicted: move.status,
      popup: stName.toUpperCase(),
      popupColor: move.status === 'queimando' ? '#ff7043' : move.status === 'envenenado' ? '#c86bf5' : move.status === 'paralisado' ? '#ffd847' : '#6be6ff'
    });
  }

  return events;
}

export function applyEndOfTurnStatus(mon, lang = 'pt-BR') {
  if (mon.hp <= 0 || !mon.status) return null;
  if (mon.status === 'envenenado' || mon.status === 'queimando') {
    const dot = Math.max(2, Math.floor(mon.maxHp / 10));
    mon.hp = Math.max(0, mon.hp - dot);
    const key = mon.status === 'envenenado' ? 'batDotPoison' : 'batDotBurn';
    return {
      text: t(lang, key, { name: mon.name, dmg: dot }),
      sfx: 'status',
      damage: dot,
      statusEffect: mon.status,
      popup: `-${dot}`,
      popupColor: mon.status === 'envenenado' ? '#c86bf5' : '#ff7043'
    };
  }
  return null;
}

export function chooseEnemyMove(enemy, player, rng = Math.random) {
  const usable = enemy.moves.filter(m => m.pp > 0);
  if (!usable.length) return enemy.moves[0];
  const playerSp = getSpecies(player.speciesId);

  const healMove = usable.find(m => MOVES[m.id]?.category === 'restauratorio');
  if (healMove && (enemy.hp / enemy.maxHp < 0.36 || (enemy.status && MOVES[healMove.id].cureStatus)) && rng() < 0.6) {
    return healMove;
  }
  const boostMove = usable.find(m => MOVES[m.id]?.category === 'assistencial');
  if (boostMove && enemy.hp / enemy.maxHp > 0.72 && rng() < 0.22) {
    return boostMove;
  }
  const attacks = usable.filter(m => {
    const cat = MOVES[m.id]?.category;
    return cat === 'ofensivo' || cat === 'especial';
  });
  if (!attacks.length) return usable[0];
  let best = attacks[0], bestScore = -1;
  for (const slot of attacks) {
    const mv = MOVES[slot.id];
    const score = mv.power * typeEffectiveness(mv.type, playerSp.types) * (0.85 + rng() * 0.3);
    if (score > bestScore) { bestScore = score; best = slot; }
  }
  return best;
}

export function attemptCapture(state, battle, ballId, rng = Math.random, lang = 'pt-BR') {
  const item = ITEMS[ballId];
  const events = [];
  if (!item || item.category !== 'mbola') return { ok: false, events };
  const ballName = getItemName(item, lang);
  if (battle.kind !== 'wild' && battle.kind !== 'legendary') {
    events.push({ text: t(lang, 'batNoCatchTrainer'), sfx: 'cancel' });
    return { ok: false, events, consumed: false };
  }
  if (!useItemQty(state, ballId, 1)) {
    events.push({ text: t(lang, 'batNoBall', { ball: ballName }), sfx: 'cancel' });
    return { ok: false, events, consumed: false };
  }

  const enemy = getActiveEnemy(battle);
  const sp = getSpecies(enemy.speciesId);
  events.push({ text: t(lang, 'batThrowBall', { ball: ballName }), sfx: 'ball', ballStyle: item.ballStyle });

  const hpFactor = (3 * enemy.maxHp - 2 * enemy.hp) / (3 * enemy.maxHp);
  const statusBonus = enemy.status ? 1.45 : 1.0;
  const prob = item.catchMult >= 255
    ? 1
    : Math.min(0.95, Math.max(0.08, (sp.catchRate / 255) * hpFactor * item.catchMult * statusBonus));

  if (rng() <= prob) {
    const dest = addMagnumonToPlayer(state, enemy);
    battle.finished = true;
    battle.outcome = 'caught';
    events.push({
      text: t(lang, 'batCaught', { name: enemy.name, num: String(sp.id).padStart(3, '0') }),
      sfx: 'catch',
      caught: true,
      ballStyle: item.ballStyle,
      shakes: 3,
      popup: '★ GOTCHA!',
      popupColor: '#ffd847'
    });
    events.push({
      text: dest === 'party'
        ? t(lang, 'batJoinedParty', { name: enemy.name })
        : t(lang, 'batSentBox', { name: enemy.name })
    });
    return { ok: true, caught: true, events, consumed: true };
  }

  const shakes = prob > 0.55 ? 2 : 1;
  events.push({ text: t(lang, 'batBrokeFree', { name: enemy.name, ball: ballName }), sfx: 'cancel', shakes });
  return { ok: true, caught: false, events, consumed: true };
}

export function applyCommonItem(state, itemId, targetMon, lang = 'pt-BR') {
  const item = ITEMS[itemId];
  if (!item || item.category !== 'comum') return { ok: false, text: lang === 'en' ? 'Invalid item.' : 'Item inválido.' };

  if (item.revive) {
    if (targetMon.hp > 0) return { ok: false, text: lang === 'en' ? `${targetMon.name} is still standing!` : `${targetMon.name} ainda está em pé!` };
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: lang === 'en' ? 'Out of stock.' : 'Sem estoque deste item.' };
    targetMon.hp = Math.max(1, Math.floor(targetMon.maxHp * item.revive));
    targetMon.status = null;
    return { ok: true, text: lang === 'en' ? `${targetMon.name} was revived with ${targetMon.hp} HP!` : `${targetMon.name} foi reanimado com ${targetMon.hp} HP!`, sfx: 'heal', healed: targetMon.hp };
  }

  if (targetMon.hp <= 0) return { ok: false, text: lang === 'en' ? `${targetMon.name} fainted. Use a Revive!` : `${targetMon.name} está caído. Use um Reviver!` };

  if (item.heal) {
    if (targetMon.hp >= targetMon.maxHp) return { ok: false, text: lang === 'en' ? `${targetMon.name} already has full HP!` : `${targetMon.name} já está com HP cheio!` };
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: lang === 'en' ? 'Out of stock.' : 'Sem estoque deste item.' };
    const before = targetMon.hp;
    targetMon.hp = Math.min(targetMon.maxHp, targetMon.hp + item.heal);
    const diff = targetMon.hp - before;
    return { ok: true, text: t(lang, 'batHealedHp', { name: targetMon.name, amt: diff }), sfx: 'heal', healed: diff };
  }

  if (item.cures) {
    if (!targetMon.status || (item.cures !== 'all' && targetMon.status !== item.cures)) {
      return { ok: false, text: lang === 'en' ? `${targetMon.name} doesn’t need this cure right now.` : `${targetMon.name} não precisa deste antídoto agora.` };
    }
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: lang === 'en' ? 'Out of stock.' : 'Sem estoque deste item.' };
    const old = t(lang, `st_${targetMon.status}`);
    targetMon.status = null;
    return { ok: true, text: t(lang, 'batCuredStatus', { name: targetMon.name, status: old }), sfx: 'heal' };
  }

  if (item.restorePP) {
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: lang === 'en' ? 'Out of stock.' : 'Sem estoque deste item.' };
    for (const mv of targetMon.moves) mv.pp = Math.min(mv.maxPp, mv.pp + item.restorePP);
    return { ok: true, text: lang === 'en' ? `Restored PP for all of ${targetMon.name}’s moves!` : `O PP dos golpes de ${targetMon.name} foi restaurado!`, sfx: 'heal' };
  }

  return { ok: false, text: lang === 'en' ? 'Had no effect.' : 'Não teve efeito.' };
}

export function awardVictoryXp(state, activeMon, defeatedMon, isTrainer, lang = 'pt-BR') {
  const events = [];
  const sp = getSpecies(defeatedMon.speciesId);
  const groupBonus = sp.group === 'desafiador' ? 1.35 : 1.0;
  const trainerBonus = isTrainer ? 1.45 : 1.0;
  const xpGain = Math.max(12, Math.round((defeatedMon.level * 14 + sp.stage * 10) * groupBonus * trainerBonus));

  activeMon.xp += xpGain;
  events.push({ text: t(lang, 'batXpGain', { name: activeMon.name, xp: xpGain }) });

  while (activeMon.xp >= activeMon.nextXp && activeMon.level < 100) {
    activeMon.xp -= activeMon.nextXp;
    activeMon.level++;
    recalcMagnumon(activeMon, false);
    events.push({
      text: t(lang, 'batLevelUp', { name: activeMon.name, lv: activeMon.level }),
      sfx: 'levelup',
      vfx: 'aura',
      popup: `LV ${activeMon.level}!`,
      popupColor: '#ffd847'
    });

    const curSp = getSpecies(activeMon.speciesId);
    if (curSp.evo && activeMon.level >= curSp.evo.level) {
      const nextSp = getSpecies(curSp.evo.to);
      const oldName = activeMon.name;
      activeMon.speciesId = nextSp.id;
      recalcMagnumon(activeMon, false);
      markSeen(state, nextSp.id);
      if (!state.dexCaught.includes(nextSp.id)) state.dexCaught.push(nextSp.id);
      events.push({
        text: t(lang, 'batEvolved', { old: oldName, next: nextSp.name }),
        sfx: 'evolve',
        vfx: 'cleanse',
        popup: 'EVOLUÇÃO!',
        popupColor: '#7ef5ff'
      });
    }
  }
  return events;
}
