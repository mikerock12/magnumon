// Motor de Batalha por Turnos de Magnumon
// Painel com 4 opções: Batalha, Item, Magnumon e Fugir
// 4 Categorias de golpe: Ofensivo, Especial, Restauratório e Assistencial
// 4 Status: Envenenado, Queimando, Paralisado, Congelado

import { getSpecies } from '../data/species.js';
import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { typeEffectiveness, STATUS_EFFECTS } from '../data/types.js';
import { calcStats, recalcMagnumon, addMagnumonToPlayer, markSeen, useItemQty } from './state.js';

export function stageMult(stage) {
  const s = Math.max(-6, Math.min(6, stage || 0));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

export function createBattle({ kind, enemyTeam, trainer = null, onComplete = null }) {
  // kind: 'wild' | 'trainer' | 'gym' | 'rival' | 'quarteto' | 'champion' | 'legendary'
  return {
    kind,
    trainer,
    onComplete,
    enemyTeam,
    enemyIndex: 0,
    playerIndex: 0,
    playerStages: { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 },
    enemyStages:  { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 },
    turn: 1,
    finished: false,
    outcome: null, // 'win' | 'lose' | 'caught' | 'fled'
    anim: null     // { type, target, color, timer, ballStyle, shakes }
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

export function executeMove(attacker, defender, moveSlot, atkStages, defStages, rng = Math.random) {
  const events = [];
  const move = MOVES[moveSlot.id];
  if (!move) return events;

  // Checagem de Congelado ou Paralisado antes de agir
  if (attacker.status === 'congelado') {
    if (move.category === 'restauratorio' && move.cureStatus) {
      // Golpe restauratório consegue quebrar o próprio congelamento!
      attacker.status = null;
      events.push({ text: `${attacker.name} usou energia restauratória e descongelou!`, sfx: 'heal' });
    } else if (rng() < 0.28) {
      attacker.status = null;
      events.push({ text: `${attacker.name} conseguiu descongelar!`, sfx: 'boost' });
    } else {
      events.push({ text: `${attacker.name} está Congelado e não pôde agir!`, sfx: 'cancel' });
      return events;
    }
  }
  if (attacker.status === 'paralisado' && rng() < 0.25) {
    events.push({ text: `${attacker.name} está Paralisado e perdeu o turno!`, sfx: 'cancel' });
    return events;
  }

  if (moveSlot.pp > 0) moveSlot.pp--;

  const catLabel = move.category === 'ofensivo' ? 'Ofensivo'
    : move.category === 'especial' ? 'Especial'
    : move.category === 'restauratorio' ? 'Restauratório' : 'Assistencial';

  events.push({ text: `${attacker.name} usou ${move.name} (${catLabel})!`, anim: move.category, moveType: move.type });

  // 1. RESTAURATÓRIO (cura HP e/ou status negativos)
  if (move.category === 'restauratorio') {
    let did = false;
    if (move.cureStatus && attacker.status) {
      const old = STATUS_EFFECTS[attacker.status]?.name || attacker.status;
      attacker.status = null;
      events.push({ text: `${attacker.name} curou o efeito ${old}!`, sfx: 'heal' });
      did = true;
    }
    if (move.healPct) {
      const amt = Math.max(8, Math.round(attacker.maxHp * move.healPct));
      const before = attacker.hp;
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + amt);
      const gained = attacker.hp - before;
      if (gained > 0) {
        events.push({ text: `${attacker.name} recuperou ${gained} de HP!`, sfx: 'heal' });
        did = true;
      }
    }
    if (!did) events.push({ text: `${attacker.name} já estava com energia máxima!`, sfx: 'select' });
    return events;
  }

  // 2. ASSISTENCIAL (aumenta atributos em batalha)
  if (move.category === 'assistencial') {
    const names = { atk: 'Ataque', spAtk: 'Especial', def: 'Defesa', spDef: 'Def. Especial', spd: 'Velocidade' };
    const raised = [];
    for (const [stat, delta] of Object.entries(move.boost || {})) {
      const prev = atkStages[stat] || 0;
      atkStages[stat] = Math.min(6, prev + delta);
      if (atkStages[stat] > prev) raised.push(names[stat] || stat);
    }
    if (raised.length) {
      events.push({ text: `${attacker.name} aumentou ${raised.join(', ')}!`, sfx: 'boost' });
    } else {
      events.push({ text: `Os atributos de ${attacker.name} já estão no máximo!`, sfx: 'select' });
    }
    return events;
  }

  // 3. OFENSIVO ou ESPECIAL (causam dano + possível efeito de status)
  if (rng() * 100 > move.acc) {
    events.push({ text: `${attacker.name} errou o golpe!`, sfx: 'cancel' });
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

  events.push({
    text: eff > 1 ? `Super efetivo! ${dmg} de dano em ${defender.name}!`
        : eff < 1 ? `Pouco efetivo... ${dmg} de dano em ${defender.name}.`
        : `${defender.name} sofreu ${dmg} de dano!`,
    sfx: eff > 1 ? 'super' : isSpecial ? 'special' : 'hit',
    damage: dmg,
    crit: crit > 1
  });
  if (crit > 1) events.push({ text: 'Golpe crítico!' });

  // Efeito de status secundário
  if (defender.hp > 0 && move.status && !defender.status && rng() < (move.statusChance || 0.2)) {
    defender.status = move.status;
    const stName = STATUS_EFFECTS[move.status]?.name || move.status;
    events.push({ text: `${defender.name} ficou ${stName}!`, sfx: 'boost' });
  }

  return events;
}

export function applyEndOfTurnStatus(mon) {
  if (mon.hp <= 0 || !mon.status) return null;
  if (mon.status === 'envenenado' || mon.status === 'queimando') {
    const dot = Math.max(2, Math.floor(mon.maxHp / 10));
    mon.hp = Math.max(0, mon.hp - dot);
    const label = mon.status === 'envenenado' ? 'pelo veneno' : 'pela queimadura';
    return { text: `${mon.name} perdeu ${dot} HP ${label}!`, sfx: 'hit' };
  }
  return null;
}

export function chooseEnemyMove(enemy, player, rng = Math.random) {
  const usable = enemy.moves.filter(m => m.pp > 0);
  if (!usable.length) return enemy.moves[0];
  const playerSp = getSpecies(player.speciesId);

  // IA inteligente: cura se HP < 35% ou tiver status ruim
  const healMove = usable.find(m => MOVES[m.id]?.category === 'restauratorio');
  if (healMove && (enemy.hp / enemy.maxHp < 0.36 || (enemy.status && MOVES[healMove.id].cureStatus)) && rng() < 0.6) {
    return healMove;
  }
  // IA usa assistencial no início às vezes
  const boostMove = usable.find(m => MOVES[m.id]?.category === 'assistencial');
  if (boostMove && enemy.hp / enemy.maxHp > 0.72 && rng() < 0.22) {
    return boostMove;
  }
  // Escolhe melhor ataque considerando efetividade de tipo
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

export function attemptCapture(state, battle, ballId, rng = Math.random) {
  const item = ITEMS[ballId];
  const events = [];
  if (!item || item.category !== 'mbola') return { ok: false, events };
  if (battle.kind !== 'wild' && battle.kind !== 'legendary') {
    events.push({ text: 'Não é possível capturar o Magnumon de outro treinador!', sfx: 'cancel' });
    return { ok: false, events, consumed: false };
  }
  if (!useItemQty(state, ballId, 1)) {
    events.push({ text: `Você não tem ${item.name}!`, sfx: 'cancel' });
    return { ok: false, events, consumed: false };
  }

  const enemy = getActiveEnemy(battle);
  const sp = getSpecies(enemy.speciesId);
  events.push({ text: `Você lançou uma ${item.name}!`, sfx: 'ball', ballStyle: item.ballStyle });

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
      text: `Conseguiu! ${enemy.name} (#${String(sp.id).padStart(3, '0')}) foi capturado!`,
      sfx: 'catch',
      caught: true,
      shakes: 3
    });
    events.push({
      text: dest === 'party'
        ? `${enemy.name} entrou para a sua equipe!`
        : `${enemy.name} foi enviado para o Box PC no Centro Magnumon!`
    });
    return { ok: true, caught: true, events, consumed: true };
  }

  const shakes = prob > 0.55 ? 2 : 1;
  events.push({ text: `Quase! ${enemy.name} escapou da ${item.name}!`, sfx: 'cancel', shakes });
  return { ok: true, caught: false, events, consumed: true };
}

export function applyCommonItem(state, itemId, targetMon) {
  const item = ITEMS[itemId];
  if (!item || item.category !== 'comum') return { ok: false, text: 'Item inválido.' };

  if (item.revive) {
    if (targetMon.hp > 0) return { ok: false, text: `${targetMon.name} ainda está em pé!` };
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: 'Sem estoque deste item.' };
    targetMon.hp = Math.max(1, Math.floor(targetMon.maxHp * item.revive));
    targetMon.status = null;
    return { ok: true, text: `${targetMon.name} foi reanimado com ${targetMon.hp} HP!`, sfx: 'heal' };
  }

  if (targetMon.hp <= 0) return { ok: false, text: `${targetMon.name} está caído. Use um Reviver!` };

  if (item.heal) {
    if (targetMon.hp >= targetMon.maxHp) return { ok: false, text: `${targetMon.name} já está com HP cheio!` };
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: 'Sem estoque deste item.' };
    const before = targetMon.hp;
    targetMon.hp = Math.min(targetMon.maxHp, targetMon.hp + item.heal);
    return { ok: true, text: `${targetMon.name} recuperou ${targetMon.hp - before} de HP!`, sfx: 'heal' };
  }

  if (item.cures) {
    if (!targetMon.status || (item.cures !== 'all' && targetMon.status !== item.cures)) {
      return { ok: false, text: `${targetMon.name} não precisa deste antídoto agora.` };
    }
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: 'Sem estoque deste item.' };
    const old = STATUS_EFFECTS[targetMon.status]?.name || targetMon.status;
    targetMon.status = null;
    return { ok: true, text: `${targetMon.name} foi curado de ${old}!`, sfx: 'heal' };
  }

  if (item.restorePP) {
    if (!useItemQty(state, itemId, 1)) return { ok: false, text: 'Sem estoque deste item.' };
    for (const mv of targetMon.moves) mv.pp = Math.min(mv.maxPp, mv.pp + item.restorePP);
    return { ok: true, text: `O PP dos golpes de ${targetMon.name} foi restaurado!`, sfx: 'heal' };
  }

  return { ok: false, text: 'Não teve efeito.' };
}

export function awardVictoryXp(state, activeMon, defeatedMon, isTrainer) {
  const events = [];
  const sp = getSpecies(defeatedMon.speciesId);
  const groupBonus = sp.group === 'desafiador' ? 1.35 : 1.0;
  const trainerBonus = isTrainer ? 1.45 : 1.0;
  const xpGain = Math.max(12, Math.round((defeatedMon.level * 14 + sp.stage * 10) * groupBonus * trainerBonus));

  activeMon.xp += xpGain;
  events.push({ text: `${activeMon.name} ganhou ${xpGain} pontos de XP!` });

  // Sobe de nível e verifica evolução!
  while (activeMon.xp >= activeMon.nextXp && activeMon.level < 100) {
    activeMon.xp -= activeMon.nextXp;
    activeMon.level++;
    recalcMagnumon(activeMon, false);
    events.push({ text: `${activeMon.name} subiu para o nível ${activeMon.level}!`, sfx: 'victory' });

    const curSp = getSpecies(activeMon.speciesId);
    if (curSp.evo && activeMon.level >= curSp.evo.level) {
      const nextSp = getSpecies(curSp.evo.to);
      const oldName = activeMon.name;
      activeMon.speciesId = nextSp.id;
      recalcMagnumon(activeMon, false);
      markSeen(state, nextSp.id);
      if (!state.dexCaught.includes(nextSp.id)) state.dexCaught.push(nextSp.id);
      events.push({ text: `Incrível! ${oldName} evoluiu para ${nextSp.name}!`, sfx: 'evolve' });
    }
  }
  return events;
}
