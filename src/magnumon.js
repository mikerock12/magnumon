// Magnumon — Ponto de entrada modular (HTML5 Canvas + ES Modules, 100% compatível com CSP estrita)
// Pode rodar tanto na página standalone (index.html) quanto embutido direto no portal (/games/magnumon/).

import { TYPES, MOVE_CATEGORIES, STATUS_EFFECTS } from './data/types.js';
import { MOVES } from './data/moves.js';
import { SPECIES, STARTER_IDS, getSpecies } from './data/species.js';
import { ITEMS, ITEM_CATEGORIES, SHOP_CATALOG } from './data/items.js';
import {
  generateWorldMap, REGIONS, GYM_LEADERS, QUARTETO_MAGNUM, getRivalTeam, getRegionAt
} from './data/world-data.js';
import { sound } from './engine/audio.js';
import { getMagnumonSprite } from './engine/sprites.js';
import {
  createNewState, createMagnumon, healParty, markSeen, markCaught, addItem, useItemQty,
  getDexSummary, saveGame, loadGame, clearSave
} from './engine/state.js';
import {
  createBattle, getActivePlayer, getActiveEnemy, firstAliveIndex, effectiveStats,
  executeMove, applyEndOfTurnStatus, chooseEnemyMove, attemptCapture, applyCommonItem, awardVictoryXp
} from './engine/battle.js';
import {
  canWalk, rollWildEncounter, findInteractionTarget, visitCurrentRegion
} from './engine/overworld.js';
import {
  SCREEN_W, SCREEN_H, renderTitle, renderStarterChoice, renderOverworld,
  renderBattle, renderWorldMapOverlay, renderHallOfFame
} from './engine/renderer.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderSpriteToCanvas(species, size = 44) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  c.className = 'mg-sprite-thumb';
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(getMagnumonSprite(species), 0, 0, size, size);
  return c;
}

export function mountMagnumon(container) {
  if (!container) return null;
  container.textContent = '';

  const map = generateWorldMap();
  const saved = loadGame();
  let state = saved || createNewState();
  let mode = 'title'; // 'title' | 'starter' | 'overworld' | 'battle' | 'worldmap' | 'hall'
  let starterIdx = 0;
  let mapIdx = 0;
  let tick = 0;

  // Movimento suave em tiles
  const animPos = { x: state.x, y: state.y, moving: false, fromX: state.x, fromY: state.y, toX: state.x, toY: state.y, progress: 0, stepFrame: 0 };
  const heldKeys = new Set();

  // Fila de diálogos e callbacks
  let dialogueQueue = [];
  let dialogueAfter = null;

  // Batalha ativa & estado da UI de batalha
  let battle = null;
  let battleSubmenu = 'root'; // 'root' | 'moves' | 'items' | 'party' | 'busy'
  let battleItemTab = 'comum';
  let battleQueue = [];
  let battleWaitResolve = null;

  // Sequência da Liga M (Quarteto dos Magnum -> Rival Kai)
  let ligaStep = -1;

  // === CONSTRUÇÃO DA INTERFACE (ZERO INLINE STYLE / ZERO INLINE SCRIPT) ===
  const shell = el('div', 'mg-shell');
  const topbar = el('div', 'mg-topbar');
  const titleBadge = el('div', 'mg-title-badge');
  titleBadge.append(el('span', '', 'MAGNUMON'), el('span', 'mg-title-pill', '164 MONSTRINHOS · PIXEL ART'));

  const toolbar = el('div', 'mg-toolbar');
  const btnSound = el('button', 'mg-btn', 'Som: Ligado');
  btnSound.type = 'button';
  const btnSpeed = el('button', 'mg-btn', 'Vel: 1×');
  btnSpeed.type = 'button';
  const btnSave = el('button', 'mg-btn mg-btn--gold', 'Salvar');
  btnSave.type = 'button';
  const btnFull = el('button', 'mg-btn', 'Tela Cheia');
  btnFull.type = 'button';
  toolbar.append(btnSound, btnSpeed, btnSave, btnFull);
  topbar.append(titleBadge, toolbar);

  const stage = el('div', 'mg-stage');
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  canvas.className = 'mg-canvas';
  canvas.setAttribute('aria-label', 'Tela do jogo Magnumon em pixel art');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const toast = el('div', 'mg-toast');
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  const modal = el('div', 'mg-modal');
  const modalHead = el('div', 'mg-modal-head');
  const modalTitle = el('h3', '', '');
  const modalClose = el('button', 'mg-btn', 'Fechar [ESC]');
  modalClose.type = 'button';
  modalHead.append(modalTitle, modalClose);
  const modalBody = el('div', 'mg-modal-body');
  modal.append(modalHead, modalBody);

  stage.append(canvas, toast, modal);

  const deck = el('div', 'mg-deck');
  const consoleBox = el('div', 'mg-console');
  const logEl = el('p', 'mg-log');
  const controlsSlot = el('div');
  consoleBox.append(logEl, controlsSlot);

  // Controles virtuais (D-Pad + A/B) para celular, tablet e mouse
  const padWrap = el('div', 'mg-pad-wrap');
  const dpad = el('div', 'mg-dpad');
  const dUp    = el('button', 'mg-dpad-btn mg-dpad-up', '▲');
  const dLeft  = el('button', 'mg-dpad-btn mg-dpad-left', '◀');
  const dMid   = el('div', 'mg-dpad-btn mg-dpad-mid');
  const dRight = el('button', 'mg-dpad-btn mg-dpad-right', '▶');
  const dDown  = el('button', 'mg-dpad-btn mg-dpad-down', '▼');
  [dUp, dLeft, dRight, dDown].forEach(b => { b.type = 'button'; });
  dUp.setAttribute('aria-label', 'Cima');
  dLeft.setAttribute('aria-label', 'Esquerda');
  dRight.setAttribute('aria-label', 'Direita');
  dDown.setAttribute('aria-label', 'Baixo');
  dpad.append(dUp, dLeft, dMid, dRight, dDown);

  const abWrap = el('div', 'mg-ab');
  const btnA = el('button', 'mg-ab-btn', 'A');
  btnA.type = 'button';
  btnA.title = 'Confirmar / Interagir (Z ou Enter)';
  const btnB = el('button', 'mg-ab-btn mg-ab-btn--b', 'B');
  btnB.type = 'button';
  btnB.title = 'Voltar / Correr (X, Esc ou Shift)';
  abWrap.append(btnA, btnB);
  padWrap.append(dpad, abWrap);
  deck.append(consoleBox, padWrap);

  const hints = el('div', 'mg-hints');
  hints.append(
    el('span', '', 'Teclado: Setas/WASD mover · Z/Enter interagir · Shift correr · M mapa · Esc voltar'),
    el('span', '', 'Save automático no navegador · 100% local')
  );

  shell.append(topbar, stage, deck, hints);
  container.append(shell);

  let fastBattle = false;
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 2200);
  }

  function openModal(title, renderFn) {
    modalTitle.textContent = title;
    modalBody.textContent = '';
    renderFn(modalBody);
    modal.classList.add('is-open');
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modalBody.textContent = '';
    renderDeck();
  }

  const isModalOpen = () => modal.classList.contains('is-open');

  // === DIÁLOGOS ===
  function say(lines, after = null) {
    dialogueQueue = Array.isArray(lines) ? [...lines] : [lines];
    dialogueAfter = after;
    renderDeck();
  }

  function advanceDialogue() {
    if (!dialogueQueue.length) return false;
    sound.sfx('select');
    dialogueQueue.shift();
    if (!dialogueQueue.length && dialogueAfter) {
      const cb = dialogueAfter;
      dialogueAfter = null;
      cb();
    }
    renderDeck();
    return true;
  }

  // === FLUXO DE INÍCIO / NOVO JOGO / CONTINUAR ===
  function startFromTitle(forceNew = false) {
    sound.ensure();
    sound.sfx('confirm');
    if (forceNew || !state.started || !state.party.length) {
      state = createNewState();
      animPos.x = state.x; animPos.y = state.y;
      mode = 'starter';
      starterIdx = 0;
      say([
        'Prof. Magnus: Bem-vindo ao mundo aberto de Magnia! Aqui vivem 164 Magnumons divididos entre Espécies Leves e Desafiadoras!',
        'Prof. Magnus: Escolha seu primeiro parceiro: Polvix (Água), Tauruno (Lutador) ou Besorvo (Inseto)!'
      ]);
    } else {
      animPos.x = state.x; animPos.y = state.y;
      mode = 'overworld';
      sound.playMusic('overworld');
      say(`Bem-vindo de volta! Você tem ${state.badges.length}/8 Insígnias e ${state.dexCaught.length}/164 Magnumons capturados.`);
    }
    renderDeck();
  }

  function confirmStarter() {
    const starterId = STARTER_IDS[starterIdx];
    const sp = getSpecies(starterId);
    const mon = createMagnumon(starterId, 6);
    state.started = true;
    state.starterId = starterId;
    state.party = [mon];
    markCaught(state, starterId);
    saveGame(state);
    sound.sfx('catch');
    mode = 'overworld';
    sound.playMusic('overworld');

    say([
      `Você escolheu ${sp.name}! Ele entrou para sua equipe com golpes Ofensivo, Especial, Restauratório e Assistencial.`,
      'Prof. Magnus: Receba também sua Magnudex, Mapa de Magnia, Botas Turbo e 10 M-Bolas!',
      'Rival Kai: Ei! Eu também peguei um Magnumon com o Professor! Vou vencer os 8 Líderes de Ginásio e a Liga M antes de você — mas antes, vamos batalhar!'
    ], () => {
      const team = getRivalTeam(1, state.starterId).map(t => createMagnumon(t.id, t.lv));
      startBattle({
        kind: 'rival',
        enemyTeam: team,
        trainer: {
          id: 'rival_1', name: 'Rival Kai', rewardMoney: 450,
          win: 'Kai: Boa luta! Mas não se empolgue — eu vou conquistar todas as 8 Insígnias primeiro! Nos vemos em Porto Maré!'
        }
      });
    });
  }

  // === SISTEMA DE BATALHA POR TURNOS ===
  function startBattle({ kind, enemyTeam, trainer = null, onComplete = null }) {
    const leadIdx = firstAliveIndex(state.party);
    if (leadIdx < 0) {
      healParty(state.party);
    }
    battle = createBattle({ kind, enemyTeam, trainer, onComplete });
    battle.playerIndex = Math.max(0, firstAliveIndex(state.party));
    for (const em of enemyTeam) markSeen(state, em.speciesId);

    mode = 'battle';
    battleSubmenu = 'root';
    sound.sfx('encounter');
    sound.playMusic(kind === 'champion' || kind === 'quarteto' ? 'liga' : kind === 'gym' ? 'gym' : 'battle');

    const firstEnemy = getActiveEnemy(battle);
    const introMsg = kind === 'wild'
      ? `Um ${firstEnemy.name} selvagem (Nv.${firstEnemy.level}) apareceu!`
      : kind === 'legendary'
        ? `O lendário ${firstEnemy.name} (#164) surgiu diante de você!`
        : `${trainer.name} desafiou você com ${firstEnemy.name} (Nv.${firstEnemy.level})!`;

    logEl.textContent = introMsg;
    renderDeck();
  }

  function playBattleEvents(events, onDone) {
    battleSubmenu = 'busy';
    battleQueue = [...events];
    renderDeck();

    const stepMs = fastBattle ? 420 : 880;
    const next = () => {
      if (!battleQueue.length) {
        battle.anim = null;
        if (onDone) onDone();
        return;
      }
      const ev = battleQueue.shift();
      logEl.textContent = ev.text || '';
      if (ev.sfx) sound.sfx(ev.sfx);
      if (ev.anim) {
        const col = ev.moveType ? TYPES[ev.moveType]?.color : '#ffe86b';
        battle.anim = {
          type: ev.anim === 'ofensivo' ? (ev.target === 'player' ? 'hit_player' : 'hit_enemy') : ev.anim,
          target: ev.target || 'enemy',
          color: ev.anim === 'restauratorio' ? '#4df593' : ev.anim === 'assistencial' ? '#5cb8ff' : col,
          particles: ev.anim !== 'ofensivo',
          timer: 26
        };
      } else if (ev.ballStyle) {
        battle.anim = { type: 'ball', ballStyle: ev.ballStyle, timer: 30 };
      }
      renderDeck();
      battleWaitResolve = setTimeout(next, stepMs);
    };
    next();
  }

  function runPlayerMove(moveIndex) {
    if (!battle || battleSubmenu === 'busy') return;
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);
    const slot = player.moves[moveIndex];
    if (!slot) return;
    if (slot.pp <= 0) {
      showToast('Sem PP neste golpe! Use outro ou um Éter M.');
      return;
    }

    const events = [];
    const pSpd = effectiveStats(player, battle.playerStages).spd;
    const eSpd = effectiveStats(enemy, battle.enemyStages).spd;
    const enemySlot = chooseEnemyMove(enemy, player);
    const playerFirst = pSpd >= eSpd;

    const doTurn = (isPlayer) => {
      if (player.hp <= 0 || enemy.hp <= 0) return;
      if (isPlayer) {
        const evs = executeMove(player, enemy, slot, battle.playerStages, battle.enemyStages);
        evs.forEach(e => { e.target = (MOVES[slot.id].category === 'restauratorio' || MOVES[slot.id].category === 'assistencial') ? 'player' : 'enemy'; });
        events.push(...evs);
      } else {
        const evs = executeMove(enemy, player, enemySlot, battle.enemyStages, battle.playerStages);
        evs.forEach(e => { e.target = (MOVES[enemySlot.id].category === 'restauratorio' || MOVES[enemySlot.id].category === 'assistencial') ? 'enemy' : 'player'; });
        events.push(...evs);
      }
    };

    if (playerFirst) { doTurn(true); doTurn(false); }
    else { doTurn(false); doTurn(true); }

    // Dano de fim de turno (Envenenado / Queimando)
    const pDot = applyEndOfTurnStatus(player);
    if (pDot) events.push({ ...pDot, target: 'player' });
    const eDot = applyEndOfTurnStatus(enemy);
    if (eDot) events.push({ ...eDot, target: 'enemy' });

    playBattleEvents(events, () => resolvePostTurn());
  }

  function runEnemyOnlyTurn() {
    if (!battle) return;
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);
    const enemySlot = chooseEnemyMove(enemy, player);
    const events = executeMove(enemy, player, enemySlot, battle.enemyStages, battle.playerStages);
    events.forEach(e => { e.target = (MOVES[enemySlot.id].category === 'restauratorio' || MOVES[enemySlot.id].category === 'assistencial') ? 'enemy' : 'player'; });
    const pDot = applyEndOfTurnStatus(player);
    if (pDot) events.push({ ...pDot, target: 'player' });
    const eDot = applyEndOfTurnStatus(enemy);
    if (eDot) events.push({ ...eDot, target: 'enemy' });
    playBattleEvents(events, () => resolvePostTurn());
  }

  function resolvePostTurn() {
    if (!battle) return;
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);

    // 1. Inimigo caiu?
    if (enemy.hp <= 0) {
      const xpEvents = [
        { text: `${enemy.name} foi derrotado!`, sfx: 'faint' },
        ...awardVictoryXp(state, player, enemy, battle.kind !== 'wild' && battle.kind !== 'legendary')
      ];
      playBattleEvents(xpEvents, () => {
        const nextEnemyIdx = battle.enemyTeam.findIndex(m => m.hp > 0);
        if (nextEnemyIdx >= 0) {
          battle.enemyIndex = nextEnemyIdx;
          battle.enemyStages = { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 };
          const nextMon = getActiveEnemy(battle);
          playBattleEvents([{ text: `${battle.trainer.name} enviou ${nextMon.name} (Nv.${nextMon.level})!` }], () => {
            battleSubmenu = 'root';
            renderDeck();
          });
        } else {
          finishBattle('win');
        }
      });
      return;
    }

    // 2. Magnumon do jogador caiu?
    if (player.hp <= 0) {
      const nextAlive = firstAliveIndex(state.party);
      if (nextAlive < 0) {
        finishBattle('lose');
        return;
      }
      battle.playerIndex = nextAlive;
      battle.playerStages = { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 };
      const sw = getActivePlayer(state, battle);
      playBattleEvents([
        { text: `${player.name} ficou sem energia!`, sfx: 'faint' },
        { text: `Vai, ${sw.name}!` }
      ], () => {
        battleSubmenu = 'root';
        renderDeck();
      });
      return;
    }

    battle.turn++;
    battleSubmenu = 'root';
    logEl.textContent = `O que ${player.name} vai fazer?`;
    renderDeck();
  }

  function finishBattle(outcome) {
    const finishedBattle = battle;
    battle = null;
    clearTimeout(battleWaitResolve);
    mode = 'overworld';
    sound.playMusic('overworld');

    if (outcome === 'lose') {
      ligaStep = -1;
      healParty(state.party);
      state.x = state.lastCenter.x;
      state.y = state.lastCenter.y;
      animPos.x = state.x; animPos.y = state.y;
      saveGame(state);
      say('Toda a sua equipe ficou sem energia! Você correu de volta ao Centro Magnumon e sua equipe foi totalmente restaurada.');
      return;
    }

    if (outcome === 'caught') {
      if (finishedBattle.kind === 'legendary' && finishedBattle.trainer?.id) {
        state.defeated.push(finishedBattle.trainer.id);
      }
      saveGame(state);
      say('Captura registrada na Magnudex! Continue explorando Magnia.');
      return;
    }

    if (outcome === 'fled') {
      saveGame(state);
      say('Você escapou em segurança!');
      return;
    }

    // Vitória!
    sound.sfx('victory');
    const tr = finishedBattle.trainer;
    const msgs = [];
    if (tr) {
      if (tr.win) msgs.push(tr.win);
      if (tr.rewardMoney) {
        state.money += tr.rewardMoney;
        msgs.push(`Você recebeu M$${tr.rewardMoney}!`);
      }
      if (tr.id && !state.defeated.includes(tr.id)) state.defeated.push(tr.id);
      if (finishedBattle.kind === 'gym' && tr.badgeId && !state.badges.includes(tr.badgeId)) {
        state.badges.push(tr.badgeId);
        msgs.push(`Você conquistou a ${tr.badgeName}! (${state.badges.length}/8 Insígnias)`);
        if (tr.giftItem && !state.bag[tr.giftItem]) {
          addItem(state, tr.giftItem, 1);
          msgs.push(`Item Chave recebido: ${ITEMS[tr.giftItem].name}!`);
        }
        if (tr.giftBall) {
          addItem(state, tr.giftBall, 1);
          msgs.push(`Prêmio especial recebido: 1× ${ITEMS[tr.giftBall].name}!`);
        }
        if (state.badges.length === 8 && !state.bag.passe_liga_m) {
          addItem(state, 'passe_liga_m', 1);
          msgs.push('Todas as 8 Insígnias conquistadas! O Passe da Liga M abriu as portas do Palácio ao norte!');
        }
      }
    }
    saveGame(state);

    if (finishedBattle.onComplete) {
      say(msgs.length ? msgs : ['Vitória!'], finishedBattle.onComplete);
    } else {
      say(msgs.length ? msgs : ['Vitória! Sua equipe ficou mais forte!']);
    }
  }

  // === DESAFIO COMPLETO DA LIGA M (QUARTETO DOS MAGNUM -> RIVAL KAI) ===
  function launchLigaStep(stepIndex) {
    ligaStep = stepIndex;
    if (stepIndex < QUARTETO_MAGNUM.length) {
      const member = QUARTETO_MAGNUM[stepIndex];
      const team = member.team.map(t => createMagnumon(t.id, t.lv));
      say([`${member.title} — ${member.name}: "${member.intro}"`], () => {
        startBattle({
          kind: 'quarteto',
          enemyTeam: team,
          trainer: member,
          onComplete: () => launchLigaStep(stepIndex + 1)
        });
      });
      return;
    }

    // Batalha Final: Rival Kai (que já venceu os 8 ginásios e o Quarteto dos Magnum antes!)
    const rivalTeam = getRivalTeam(4, state.starterId).map(t => createMagnumon(t.id, t.lv));
    say([
      'SALA DO CAMPEÃO DA LIGA M...',
      'Rival Kai: Sabia que você chegaria! Eu derrotei todos os 8 Líderes de Ginásio e venci o Quarteto dos Magnum antes de você!',
      'Rival Kai: Esta é a batalha final pelo título de Mestre dos Magnumons! Vamos dar tudo de nós!'
    ], () => {
      startBattle({
        kind: 'champion',
        enemyTeam: rivalTeam,
        trainer: {
          id: 'liga_rival_final',
          name: 'Campeão Rival Kai',
          rewardMoney: 15000,
          win: 'Rival Kai: Incrível... Você superou até a minha equipe! Você provou ser o verdadeiro Mestre dos Magnumons!'
        },
        onComplete: () => {
          ligaStep = -1;
          state.champion = true;
          state.hallOfFameTeam = state.party.map(m => ({ speciesId: m.speciesId, name: m.name, level: m.level }));
          healParty(state.party);
          saveGame(state);
          mode = 'hall';
          sound.sfx('victory');
          renderDeck();
        }
      });
    });
  }

  // === INTERAÇÕES NO MUNDO ABERTO ===
  function interact() {
    if (isModalOpen()) return;
    if (dialogueQueue.length) { advanceDialogue(); return; }
    if (mode === 'title') { startFromTitle(false); return; }
    if (mode === 'starter') { confirmStarter(); return; }
    if (mode === 'hall') { mode = 'overworld'; renderDeck(); return; }
    if (mode === 'worldmap') { executeFastTravel(); return; }
    if (mode !== 'overworld') return;

    const target = findInteractionTarget(state);
    if (!target) return;
    sound.sfx('confirm');

    if (target.kind === 'sign') {
      say(target.text);
      return;
    }

    if (target.kind === 'lab') {
      const dex = getDexSummary(state);
      say([
        `Prof. Magnus: Excelente jornada! Sua Magnudex registra ${dex.caught}/164 Magnumons (${dex.levesCaught}/82 Leves e ${dex.desafiadoresCaught}/82 Desafiadores).`,
        'Prof. Magnus: Lembre-se de usar os 4 tipos de golpe — Ofensivo, Especial, Restauratório e Assistencial — e conquistar as 8 Insígnias para entrar na Liga M!'
      ]);
      return;
    }

    if (target.kind === 'center') {
      healParty(state.party);
      state.lastCenter = { x: state.x, y: state.y };
      saveGame(state);
      sound.sfx('heal');
      say([
        `${target.name}: Seus Magnumons foram 100% curados (HP, PP e status)!`,
        'Abrindo o Box PC para organizar sua equipe e os Magnumons capturados...'
      ], () => openTeamAndBoxModal());
      return;
    }

    if (target.kind === 'mart') {
      openShopModal(target.name);
      return;
    }

    if (target.kind === 'gym') {
      const already = state.badges.includes(target.badgeId);
      const intro = already
        ? `${target.name}: Você já conquistou a ${target.badgeName}! Quer treinar uma revanche?`
        : `${target.name} (${TYPES[target.type].name}): "${target.intro}"`;
      say([intro], () => {
        const team = target.team.map(t => createMagnumon(t.id, t.lv));
        startBattle({ kind: 'gym', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'trainer') {
      if (state.defeated.includes(target.id)) {
        say(`${target.name}: Você já me venceu antes! Continue firme rumo à Liga M!`);
        return;
      }
      say([`${target.name}: "${target.intro}"`], () => {
        const team = target.team.map(t => createMagnumon(t.id, t.lv));
        startBattle({ kind: 'trainer', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'rival') {
      say([`Rival Kai: "${target.intro}"`], () => {
        const team = getRivalTeam(target.stage, state.starterId).map(t => createMagnumon(t.id, t.lv));
        startBattle({ kind: 'rival', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'legendary') {
      say(['Uma aura cósmica envolve a Ilha dos Desafiadores... Magnumius (#164) despertou!'], () => {
        startBattle({
          kind: 'legendary',
          enemyTeam: [createMagnumon(target.speciesId, target.level)],
          trainer: { id: target.id, name: target.name, win: 'Magnumius reconheceu sua força!' }
        });
      });
      return;
    }

    if (target.kind === 'liga') {
      if (state.badges.length < 8) {
        say(`Guardião da Liga M: Você possui ${state.badges.length}/8 Insígnias. Derrote todos os 8 Líderes de Ginásio para liberar a Liga M e enfrentar o Quarteto dos Magnum!`);
        return;
      }
      say([
        'Guardião da Liga M: Parabéns! Você reuniu todas as 8 Insígnias e o Passe da Liga M!',
        'Guardião da Liga M: Seu rival Kai já passou por aqui e derrotou o Quarteto dos Magnum antes de você. Prepare-se: serão 4 batalhas seguidas contra o Quarteto dos Magnum e depois a grande final!'
      ], () => launchLigaStep(0));
    }
  }

  function executeFastTravel() {
    const destinations = REGIONS.filter(r => r.fastTravel);
    const dest = destinations[mapIdx % destinations.length];
    if (!state.visitedRegions.includes(dest.id)) {
      showToast('Explore esta região a pé primeiro para liberar viagem rápida!');
      sound.sfx('cancel');
      return;
    }
    state.x = dest.fastTravel.x;
    state.y = dest.fastTravel.y;
    animPos.x = state.x; animPos.y = state.y;
    mode = 'overworld';
    sound.sfx('confirm');
    saveGame(state);
    say(`Viagem rápida concluída para ${dest.name}!`);
  }

  // === MODAIS RICOS: MAGNUDEX (164), EQUIPE/BOX PC, MOCHILA (3 CATEGORIAS), LOJA, INSÍGNIAS ===
  function openDexModal(filter = 'all') {
    const sum = getDexSummary(state);
    openModal(`MAGNUDEX — ${sum.caught}/164 CAPTURADOS (Leves ${sum.levesCaught}/82 · Desafiadores ${sum.desafiadoresCaught}/82)`, (body) => {
      const tabs = el('div', 'mg-tabs');
      const opts = [
        ['all', 'Todos (164)'],
        ['leve', 'Espécies Leves (82)'],
        ['desafiador', 'Desafiadores (82)'],
        ['caught', `Capturados (${sum.caught})`]
      ];
      for (const [key, label] of opts) {
        const b = el('button', `mg-btn ${filter === key ? 'mg-btn--active' : ''}`, label);
        b.type = 'button';
        b.addEventListener('click', () => openDexModal(key));
        tabs.append(b);
      }
      body.append(tabs);

      const grid = el('div', 'mg-grid');
      const seenSet = new Set(state.dexSeen);
      const caughtSet = new Set(state.dexCaught);
      const list = SPECIES.filter(sp => {
        if (filter === 'leve') return sp.group === 'leve';
        if (filter === 'desafiador') return sp.group === 'desafiador';
        if (filter === 'caught') return caughtSet.has(sp.id);
        return true;
      });

      for (const sp of list) {
        const caught = caughtSet.has(sp.id);
        const seen = seenSet.has(sp.id);
        const card = el('div', `mg-card ${caught ? 'mg-card--gold' : ''}`);
        const row = el('div', 'mg-card-row');
        if (seen || caught) {
          row.append(renderSpriteToCanvas(sp, 44));
        } else {
          row.append(el('div', 'mg-sprite-thumb', ''));
        }
        const info = el('div');
        info.append(
          el('strong', '', `#${String(sp.id).padStart(3, '0')} ${seen || caught ? sp.name : '???'}`),
          el('div', 'mg-muted', `${sp.types.map(t => TYPES[t].name).join('/')} · ${sp.biome.toUpperCase()}`)
        );
        const pills = el('div');
        pills.append(
          el('span', `mg-pill mg-pill--${sp.group}`, sp.group === 'desafiador' ? 'DESAFIADOR' : 'LEVE'),
          ' ',
          el('span', 'mg-pill', caught ? '★ CAPTURADO' : seen ? 'VISTO' : 'NÃO VISTO')
        );
        info.append(pills);
        row.append(info);
        card.append(row);
        if (seen || caught) {
          card.append(el('div', 'mg-muted', sp.desc));
        }
        grid.append(card);
      }
      body.append(grid);
    });
  }

  function openBagModal(tab = 'comum') {
    openModal('MOCHILA — ITENS COMUNS, M-BOLAS E ITENS CHAVE', (body) => {
      const tabs = el('div', 'mg-tabs');
      for (const cat of Object.values(ITEM_CATEGORIES)) {
        const b = el('button', `mg-btn ${tab === cat.id ? 'mg-btn--active' : ''}`, cat.name);
        b.type = 'button';
        b.addEventListener('click', () => openBagModal(cat.id));
        tabs.append(b);
      }
      body.append(tabs);

      const grid = el('div', 'mg-grid');
      const owned = Object.entries(state.bag)
        .filter(([id, qty]) => qty > 0 && ITEMS[id]?.category === tab);

      if (!owned.length) {
        body.append(el('p', 'mg-muted', 'Nenhum item nesta categoria. Visite um M-Mart nas cidades!'));
        return;
      }

      for (const [id, qty] of owned) {
        const item = ITEMS[id];
        const card = el('div', 'mg-card');
        card.append(
          el('strong', '', `${item.name} ×${qty}`),
          el('div', 'mg-muted', item.desc)
        );
        if (tab === 'comum' && state.party.length) {
          const useRow = el('div', 'mg-quick-bar');
          for (const mon of state.party) {
            const btn = el('button', 'mg-btn', `Usar em ${mon.name} (${mon.hp}/${mon.maxHp})`);
            btn.type = 'button';
            btn.addEventListener('click', () => {
              const res = applyCommonItem(state, id, mon);
              showToast(res.text);
              if (res.ok) { sound.sfx('heal'); saveGame(state); openBagModal(tab); }
              else sound.sfx('cancel');
            });
            useRow.append(btn);
          }
          card.append(useRow);
        } else if (id === 'magnudex') {
          const btn = el('button', 'mg-btn mg-btn--gold', 'Abrir Magnudex');
          btn.type = 'button';
          btn.addEventListener('click', () => openDexModal('all'));
          card.append(btn);
        } else if (id === 'mapa_magnia') {
          const btn = el('button', 'mg-btn mg-btn--gold', 'Abrir Mapa de Magnia');
          btn.type = 'button';
          btn.addEventListener('click', () => { closeModal(); mode = 'worldmap'; renderDeck(); });
          card.append(btn);
        } else if (id === 'porta_insignias') {
          const btn = el('button', 'mg-btn mg-btn--gold', 'Ver 8 Insígnias');
          btn.type = 'button';
          btn.addEventListener('click', () => openBadgesModal());
          card.append(btn);
        }
        grid.append(card);
      }
      body.append(grid);
    });
  }

  function openTeamAndBoxModal() {
    openModal(`EQUIPE (${state.party.length}/6) & BOX PC (${state.box.length} guardados)`, (body) => {
      body.append(el('strong', '', 'Equipe Ativa (até 6 Magnumons)'));
      const pGrid = el('div', 'mg-grid');
      state.party.forEach((mon, idx) => {
        const sp = getSpecies(mon.speciesId);
        const card = el('div', `mg-card ${idx === 0 ? 'mg-card--gold' : ''}`);
        const row = el('div', 'mg-card-row');
        row.append(renderSpriteToCanvas(sp, 44));
        const info = el('div');
        info.append(
          el('strong', '', `${mon.name} Nv.${mon.level}`),
          el('div', 'mg-muted', `HP ${mon.hp}/${mon.maxHp}${mon.status ? ' · ' + STATUS_EFFECTS[mon.status].short : ''}`),
          el('span', `mg-pill mg-pill--${sp.group}`, sp.group.toUpperCase())
        );
        row.append(info);
        card.append(row);
        card.append(el('div', 'mg-muted', 'Golpes: ' + mon.moves.map(m => MOVES[m.id]?.name).join(', ')));
        const acts = el('div', 'mg-quick-bar');
        if (idx > 0) {
          const lead = el('button', 'mg-btn mg-btn--primary', 'Colocar 1º');
          lead.type = 'button';
          lead.addEventListener('click', () => {
            const [picked] = state.party.splice(idx, 1);
            state.party.unshift(picked);
            saveGame(state);
            openTeamAndBoxModal();
          });
          acts.append(lead);
        }
        if (state.party.length > 1) {
          const toBox = el('button', 'mg-btn', 'Guardar no Box');
          toBox.type = 'button';
          toBox.addEventListener('click', () => {
            const [removed] = state.party.splice(idx, 1);
            state.box.push(removed);
            saveGame(state);
            openTeamAndBoxModal();
          });
          acts.append(toBox);
        }
        card.append(acts);
        pGrid.append(card);
      });
      body.append(pGrid);

      if (state.box.length) {
        body.append(el('p', '', ''), el('strong', '', `Box PC (${state.box.length} Magnumons armazenados)`));
        const bGrid = el('div', 'mg-grid');
        state.box.forEach((mon, idx) => {
          const sp = getSpecies(mon.speciesId);
          const card = el('div', 'mg-card');
          const row = el('div', 'mg-card-row');
          row.append(renderSpriteToCanvas(sp, 40));
          const info = el('div');
          info.append(el('strong', '', `${mon.name} Nv.${mon.level}`), el('div', 'mg-muted', `#${String(sp.id).padStart(3, '0')} · ${sp.group}`));
          row.append(info);
          card.append(row);
          if (state.party.length < 6) {
            const take = el('button', 'mg-btn mg-btn--gold', 'Trazer p/ Equipe');
            take.type = 'button';
            take.addEventListener('click', () => {
              const [picked] = state.box.splice(idx, 1);
              state.party.push(picked);
              saveGame(state);
              openTeamAndBoxModal();
            });
            card.append(take);
          }
          bGrid.append(card);
        });
        body.append(bGrid);
      }
    });
  }

  function openShopModal(shopName) {
    openModal(`${shopName} — Saldo: M$${state.money}`, (body) => {
      const grid = el('div', 'mg-grid');
      for (const entry of SHOP_CATALOG) {
        const item = ITEMS[entry.id];
        const unlocked = state.badges.length >= entry.minBadges;
        const card = el('div', 'mg-card');
        card.append(
          el('strong', '', `${item.name} — M$${item.price}`),
          el('div', 'mg-muted', `${item.desc} (Na mochila: ${state.bag[item.id] || 0})`)
        );
        if (unlocked) {
          const buy = el('button', 'mg-btn mg-btn--primary', `Comprar 1 (M$${item.price})`);
          buy.type = 'button';
          buy.addEventListener('click', () => {
            if (state.money < item.price) {
              showToast('M-Moedas insuficientes!');
              sound.sfx('cancel');
              return;
            }
            state.money -= item.price;
            addItem(state, item.id, 1);
            saveGame(state);
            sound.sfx('confirm');
            showToast(`Comprou 1× ${item.name}!`);
            openShopModal(shopName);
          });
          card.append(buy);
        } else {
          card.append(el('span', 'mg-pill', `Requer ${entry.minBadges} Insígnias`));
        }
        grid.append(card);
      }
      body.append(grid);
    });
  }

  function openBadgesModal() {
    openModal(`PORTA-INSÍGNIAS & JORNADA (${state.badges.length}/8)`, (body) => {
      const statusText = state.champion
        ? '★ TÍTULO CONQUISTADO: MESTRE DOS MAGNUMONS! (Quarteto dos Magnum + Rival Kai vencidos na Liga M)'
        : `Objetivo: Conquistar as 8 Insígnias (${state.badges.length}/8), derrotar o Quarteto dos Magnum e vencer o Rival Kai na Liga M.`;
      body.append(el('p', 'mg-log', statusText));

      const grid = el('div', 'mg-grid');
      for (const g of GYM_LEADERS) {
        const won = state.badges.includes(g.badgeId);
        const card = el('div', `mg-card ${won ? 'mg-card--gold' : ''}`);
        card.append(
          el('strong', '', `${won ? '★ ' : '○ '}${g.badgeName}`),
          el('div', 'mg-muted', `${g.name} · Tipo ${TYPES[g.type].name}`),
          el('div', 'mg-muted', `Cidade: ${g.city}`)
        );
        grid.append(card);
      }
      body.append(grid);

      const tools = el('div', 'mg-quick-bar mg-mt');
      const resetBtn = el('button', 'mg-btn mg-btn--danger', 'Reiniciar Jornada (Novo Save)');
      resetBtn.type = 'button';
      resetBtn.addEventListener('click', () => {
        clearSave();
        state = createNewState();
        closeModal();
        mode = 'title';
        showToast('Save apagado. Pronto para uma nova jornada!');
        renderDeck();
      });
      tools.append(resetBtn);
      body.append(tools);
    });
  }

  // === ATUALIZAÇÃO DO PAINEL INFERIOR (DIÁLOGO / BATALHA / EXPLORAÇÃO) ===
  function renderDeck() {
    controlsSlot.textContent = '';

    if (dialogueQueue.length) {
      logEl.textContent = dialogueQueue[0];
      const nextBtn = el('button', 'mg-btn mg-btn--gold', dialogueQueue.length > 1 ? 'Continuar ▶' : 'OK [Z/Enter]');
      nextBtn.type = 'button';
      nextBtn.addEventListener('click', () => advanceDialogue());
      controlsSlot.append(nextBtn);
      return;
    }

    if (mode === 'title') {
      logEl.textContent = 'Magnumon: capture 164 monstrinhos (82 Leves e 82 Desafiadores), vença os 8 Líderes de Ginásio, o Quarteto dos Magnum e seu Rival na Liga M!';
      const bar = el('div', 'mg-quick-bar');
      const playBtn = el('button', 'mg-btn mg-btn--gold', state.started ? 'Continuar Jornada' : 'Começar Aventura');
      playBtn.type = 'button';
      playBtn.addEventListener('click', () => startFromTitle(false));
      bar.append(playBtn);
      if (state.started) {
        const newBtn = el('button', 'mg-btn', 'Nova Jornada');
        newBtn.type = 'button';
        newBtn.addEventListener('click', () => startFromTitle(true));
        bar.append(newBtn);
      }
      controlsSlot.append(bar);
      return;
    }

    if (mode === 'starter') {
      const sp = getSpecies(STARTER_IDS[starterIdx]);
      logEl.textContent = `Inicial selecionado: ${sp.name} (${TYPES[sp.types[0]].name}) — ${sp.desc}`;
      const bar = el('div', 'mg-quick-bar');
      STARTER_IDS.forEach((id, i) => {
        const s = getSpecies(id);
        const b = el('button', `mg-btn ${i === starterIdx ? 'mg-btn--active' : ''}`, s.name);
        b.type = 'button';
        b.addEventListener('click', () => { starterIdx = i; sound.sfx('select'); renderDeck(); });
        bar.append(b);
      });
      const ok = el('button', 'mg-btn mg-btn--gold', `Escolher ${sp.name}!`);
      ok.type = 'button';
      ok.addEventListener('click', () => confirmStarter());
      bar.append(ok);
      controlsSlot.append(bar);
      return;
    }

    if (mode === 'worldmap') {
      logEl.textContent = 'Mapa de Magnia: use ◀ ▶ para escolher uma região visitada e aperte Confirmar para viajar.';
      const bar = el('div', 'mg-quick-bar');
      const prev = el('button', 'mg-btn', '◀ Anterior');
      const next = el('button', 'mg-btn', 'Próxima ▶');
      const go = el('button', 'mg-btn mg-btn--gold', 'Viajar agora');
      const back = el('button', 'mg-btn', 'Voltar');
      [prev, next, go, back].forEach(b => { b.type = 'button'; });
      const total = REGIONS.filter(r => r.fastTravel).length;
      prev.addEventListener('click', () => { mapIdx = (mapIdx + total - 1) % total; sound.sfx('select'); });
      next.addEventListener('click', () => { mapIdx = (mapIdx + 1) % total; sound.sfx('select'); });
      go.addEventListener('click', () => executeFastTravel());
      back.addEventListener('click', () => { mode = 'overworld'; renderDeck(); });
      bar.append(prev, next, go, back);
      controlsSlot.append(bar);
      return;
    }

    if (mode === 'hall') {
      logEl.textContent = 'Parabéns, Mestre dos Magnumons! Agora você pode continuar explorando Magnia para completar 164/164 na Magnudex!';
      const cont = el('button', 'mg-btn mg-btn--gold', 'Continuar Explorando');
      cont.type = 'button';
      cont.addEventListener('click', () => { mode = 'overworld'; renderDeck(); });
      controlsSlot.append(cont);
      return;
    }

    // === PAINEL DE BATALHA POR TURNOS (EXATAMENTE: BATALHA, ITEM, MAGNUMON, FUGIR) ===
    if (mode === 'battle' && battle) {
      if (battleSubmenu === 'busy') return;

      if (battleSubmenu === 'root') {
        const grid = el('div', 'mg-battle-grid');
        const bFight = el('button', 'mg-btn mg-btn--danger mg-battle-btn', '⚔ Batalha');
        const bItem  = el('button', 'mg-btn mg-btn--primary mg-battle-btn', '🎒 Item');
        const bMon   = el('button', 'mg-btn mg-btn--gold mg-battle-btn', '◈ Magnumon');
        const bRun   = el('button', 'mg-btn mg-battle-btn', '↩ Fugir');
        [bFight, bItem, bMon, bRun].forEach(b => { b.type = 'button'; });

        bFight.addEventListener('click', () => { battleSubmenu = 'moves'; sound.sfx('select'); renderDeck(); });
        bItem.addEventListener('click',  () => { battleSubmenu = 'items'; sound.sfx('select'); renderDeck(); });
        bMon.addEventListener('click',   () => { battleSubmenu = 'party'; sound.sfx('select'); renderDeck(); });
        bRun.addEventListener('click',   () => {
          if (battle.kind !== 'wild' && battle.kind !== 'legendary') {
            showToast('Não dá para fugir de uma batalha contra treinador!');
            sound.sfx('cancel');
            return;
          }
          sound.sfx('confirm');
          finishBattle('fled');
        });
        grid.append(bFight, bItem, bMon, bRun);
        controlsSlot.append(grid);
        return;
      }

      if (battleSubmenu === 'moves') {
        const player = getActivePlayer(state, battle);
        const grid = el('div', 'mg-battle-grid');
        player.moves.forEach((slot, idx) => {
          const mv = MOVES[slot.id];
          const cat = MOVE_CATEGORIES[mv.category];
          const btn = el('button', 'mg-btn mg-battle-btn mg-move-btn');
          btn.type = 'button';
          btn.append(el('strong', '', mv.name));
          const meta = el('div', 'mg-move-meta');
          meta.append(
            el('span', `mg-pill mg-pill--${mv.category}`, cat.name),
            el('span', '', `${TYPES[mv.type].badge} · PP ${slot.pp}/${slot.maxPp}`)
          );
          btn.append(meta);
          btn.addEventListener('click', () => runPlayerMove(idx));
          grid.append(btn);
        });
        const back = el('button', 'mg-btn', '← Voltar');
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        controlsSlot.append(grid, back);
        return;
      }

      if (battleSubmenu === 'items') {
        const tabs = el('div', 'mg-tabs');
        for (const [k, label] of [['mbola', 'M-Bolas'], ['comum', 'Itens Comuns']]) {
          const t = el('button', `mg-btn ${battleItemTab === k ? 'mg-btn--active' : ''}`, label);
          t.type = 'button';
          t.addEventListener('click', () => { battleItemTab = k; renderDeck(); });
          tabs.append(t);
        }
        const back = el('button', 'mg-btn', '← Voltar');
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        tabs.append(back);
        controlsSlot.append(tabs);

        const bar = el('div', 'mg-quick-bar');
        const list = Object.entries(state.bag).filter(([id, qty]) => qty > 0 && ITEMS[id]?.category === battleItemTab);
        if (!list.length) {
          bar.append(el('span', 'mg-muted', 'Nenhum item disponível nesta aba.'));
        }
        for (const [id, qty] of list) {
          const item = ITEMS[id];
          const b = el('button', 'mg-btn', `${item.name} ×${qty}`);
          b.type = 'button';
          b.addEventListener('click', () => {
            if (item.category === 'mbola') {
              const res = attemptCapture(state, battle, id);
              if (!res.ok) { showToast(res.events[0]?.text || 'Indisponível'); return; }
              playBattleEvents(res.events, () => {
                if (res.caught) finishBattle('caught');
                else runEnemyOnlyTurn();
              });
            } else {
              const player = getActivePlayer(state, battle);
              const res = applyCommonItem(state, id, player);
              if (!res.ok) { showToast(res.text); sound.sfx('cancel'); return; }
              playBattleEvents([{ text: res.text, sfx: res.sfx, anim: 'restauratorio', target: 'player' }], () => runEnemyOnlyTurn());
            }
          });
          bar.append(b);
        }
        controlsSlot.append(bar);
        return;
      }

      if (battleSubmenu === 'party') {
        const bar = el('div', 'mg-quick-bar');
        state.party.forEach((mon, idx) => {
          const active = idx === battle.playerIndex;
          const b = el('button', `mg-btn ${active ? 'mg-btn--active' : ''}`, `${mon.name} Nv.${mon.level} (${mon.hp}/${mon.maxHp})`);
          b.type = 'button';
          b.disabled = active || mon.hp <= 0;
          b.addEventListener('click', () => {
            battle.playerIndex = idx;
            battle.playerStages = { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 };
            playBattleEvents([{ text: `Vai, ${mon.name}!`, sfx: 'confirm' }], () => runEnemyOnlyTurn());
          });
          bar.append(b);
        });
        const back = el('button', 'mg-btn', '← Voltar');
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        bar.append(back);
        controlsSlot.append(bar);
        return;
      }
      return;
    }

    // === MODO MUNDO ABERTO (AÇÕES RÁPIDAS) ===
    const reg = getRegionAt(state.x, state.y);
    logEl.textContent = `${reg.name} (Nv.${reg.lvMin}-${reg.lvMax}) — Ande na grama alta para encontrar Magnumons ou aproxime-se de NPCs/Ginásios e aperte A!`;
    const bar = el('div', 'mg-quick-bar');
    const makeQuick = (label, fn, cls = 'mg-btn') => {
      const b = el('button', cls, label);
      b.type = 'button';
      b.addEventListener('click', fn);
      bar.append(b);
    };
    makeQuick(`Magnudex (${state.dexCaught.length}/164)`, () => openDexModal('all'), 'mg-btn mg-btn--gold');
    makeQuick(`Equipe (${state.party.length}/6)`, () => openTeamAndBoxModal());
    makeQuick('Mochila (Itens)', () => openBagModal('comum'));
    makeQuick('Mapa / Viagem', () => { mode = 'worldmap'; sound.sfx('select'); renderDeck(); });
    makeQuick(`Insígnias (${state.badges.length}/8)`, () => openBadgesModal());
    controlsSlot.append(bar);
  }

  // === MOVIMENTAÇÃO CONTÍNUA NO MUNDO ABERTO ===
  function tryStartStep(dir) {
    if (mode !== 'overworld' || animPos.moving || dialogueQueue.length || isModalOpen()) return;
    state.dir = dir;
    const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    const nx = state.x + dx;
    const ny = state.y + dy;
    if (!canWalk(map, state, nx, ny)) return;
    animPos.moving = true;
    animPos.fromX = state.x; animPos.fromY = state.y;
    animPos.toX = nx; animPos.toY = ny;
    animPos.progress = 0;
    animPos.stepFrame = (animPos.stepFrame + 1) % 2;
  }

  function stepMovement() {
    if (!animPos.moving) {
      if (heldKeys.has('ArrowUp') || heldKeys.has('KeyW')) tryStartStep('up');
      else if (heldKeys.has('ArrowDown') || heldKeys.has('KeyS')) tryStartStep('down');
      else if (heldKeys.has('ArrowLeft') || heldKeys.has('KeyA')) tryStartStep('left');
      else if (heldKeys.has('ArrowRight') || heldKeys.has('KeyD')) tryStartStep('right');
      return;
    }

    const running = heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight') || heldKeys.has('KeyB');
    animPos.progress += running ? 0.24 : 0.14;
    if (animPos.progress >= 1) {
      state.x = animPos.toX;
      state.y = animPos.toY;
      animPos.x = state.x;
      animPos.y = state.y;
      animPos.moving = false;
      visitCurrentRegion(state);

      // Checa encontro selvagem ao completar o passo!
      if (state.party.length) {
        const wild = rollWildEncounter(map, state, state.x, state.y);
        if (wild) {
          startBattle({ kind: 'wild', enemyTeam: [wild.mon] });
          return;
        }
      }
      renderDeck();
    } else {
      animPos.x = animPos.fromX + (animPos.toX - animPos.fromX) * animPos.progress;
      animPos.y = animPos.fromY + (animPos.toY - animPos.fromY) * animPos.progress;
    }
  }

  // === EVENTOS DE TECLADO, CLIQUE E TOUCH ===
  const onKeyDown = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    heldKeys.add(e.code);

    if (e.code === 'Escape' || e.code === 'KeyX') {
      if (isModalOpen()) { closeModal(); return; }
      if (mode === 'worldmap') { mode = 'overworld'; renderDeck(); return; }
      if (mode === 'battle' && battleSubmenu !== 'root' && battleSubmenu !== 'busy') {
        battleSubmenu = 'root'; renderDeck(); return;
      }
    }
    if (e.code === 'KeyM' && mode === 'overworld' && !isModalOpen() && !dialogueQueue.length) {
      mode = 'worldmap'; renderDeck(); return;
    }
    if (mode === 'starter') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { starterIdx = (starterIdx + 2) % 3; sound.sfx('select'); renderDeck(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { starterIdx = (starterIdx + 1) % 3; sound.sfx('select'); renderDeck(); }
    }
    if (mode === 'worldmap') {
      const total = REGIONS.filter(r => r.fastTravel).length;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { mapIdx = (mapIdx + total - 1) % total; sound.sfx('select'); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { mapIdx = (mapIdx + 1) % total; sound.sfx('select'); }
    }
    if (e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'Space') {
      interact();
    }
  };

  const onKeyUp = (e) => heldKeys.delete(e.code);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Clique direto no canvas (escolher inicial, iniciar título ou avançar)
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * SCREEN_W;
    if (mode === 'title') { startFromTitle(false); return; }
    if (mode === 'starter') {
      if (cx < SCREEN_W / 3) starterIdx = 0;
      else if (cx < (SCREEN_W * 2) / 3) starterIdx = 1;
      else starterIdx = 2;
      sound.sfx('select');
      renderDeck();
      return;
    }
    interact();
  });

  // Botões virtuais (Mouse + Touch)
  const bindHold = (btn, code) => {
    const down = (ev) => { ev.preventDefault(); heldKeys.add(code); };
    const up = () => heldKeys.delete(code);
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  };
  bindHold(dUp, 'ArrowUp');
  bindHold(dDown, 'ArrowDown');
  bindHold(dLeft, 'ArrowLeft');
  bindHold(dRight, 'ArrowRight');
  btnA.addEventListener('click', () => interact());
  btnB.addEventListener('pointerdown', () => heldKeys.add('ShiftLeft'));
  btnB.addEventListener('pointerup', () => heldKeys.delete('ShiftLeft'));
  btnB.addEventListener('click', () => {
    if (isModalOpen()) closeModal();
    else if (mode === 'worldmap') { mode = 'overworld'; renderDeck(); }
    else if (mode === 'battle' && battleSubmenu !== 'root' && battleSubmenu !== 'busy') {
      battleSubmenu = 'root'; renderDeck();
    }
  });

  modalClose.addEventListener('click', closeModal);
  btnSound.addEventListener('click', () => {
    const on = sound.toggleMute();
    btnSound.textContent = on ? 'Som: Ligado' : 'Som: Mudo';
    if (on && mode === 'overworld') sound.playMusic('overworld');
  });
  btnSpeed.addEventListener('click', () => {
    fastBattle = !fastBattle;
    btnSpeed.textContent = fastBattle ? 'Vel: 2×' : 'Vel: 1×';
  });
  btnSave.addEventListener('click', () => {
    const ok = saveGame(state);
    showToast(ok ? 'Progresso salvo com sucesso!' : 'Não foi possível salvar agora.');
    if (ok) sound.sfx('confirm');
  });
  btnFull.addEventListener('click', () => {
    if (!document.fullscreenElement) shell.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });

  // === LOOP PRINCIPAL 60 FPS LEVE ===
  let rafId = 0;
  function frame() {
    tick++;
    if (mode === 'overworld') stepMovement();
    if (battle?.anim && battle.anim.timer > 0) battle.anim.timer--;

    ctx.imageSmoothingEnabled = false;
    if (mode === 'title') renderTitle(ctx, tick, Boolean(state.started));
    else if (mode === 'starter') renderStarterChoice(ctx, tick, starterIdx);
    else if (mode === 'overworld') renderOverworld(ctx, map, state, animPos, tick);
    else if (mode === 'battle' && battle) renderBattle(ctx, state, battle, tick);
    else if (mode === 'worldmap') renderWorldMapOverlay(ctx, state, mapIdx, tick);
    else if (mode === 'hall') renderHallOfFame(ctx, state, tick);

    rafId = requestAnimationFrame(frame);
  }

  renderDeck();
  rafId = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      clearTimeout(battleWaitResolve);
      sound.stopMusic();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    }
  };
}

// Auto-mount quando aberto via index.html standalone
const standaloneRoot = typeof document !== 'undefined' ? document.querySelector('#magnumon-root') : null;
if (standaloneRoot) {
  mountMagnumon(standaloneRoot);
}
