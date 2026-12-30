// Magnumon 2.0 — Ponto de entrada modular (HTML5 Canvas + ES Modules, 100% compatível com CSP estrita)
// Roda na página dedicada em tela cheia (play.html) ou montado via mountMagnumon(container, options).

import { TYPES, MOVE_CATEGORIES, STATUS_EFFECTS } from './data/types.js';
import { MOVES } from './data/moves.js';
import { SPECIES, STARTER_IDS, getSpecies } from './data/species.js';
import { ITEMS, ITEM_CATEGORIES, SHOP_CATALOG } from './data/items.js';
import {
  generateWorldMap, REGIONS, GYM_LEADERS, QUARTETO_MAGNUM, getRivalTeam, getRegionAt
} from './data/world-data.js';
import {
  t, pickLang, getMoveName, getRegionName, getItemName, getItemDesc
} from './data/i18n.js';
import {
  STORY_DIALOGUES, MAIN_QUESTS, SIDE_QUESTS, getActiveMainQuest, getQuestSummary, claimSideQuest
} from './data/story.js';
import { sound } from './engine/audio.js';
import { getMagnumonSprite } from './engine/sprites.js';
import {
  createNewState, createMagnumon, healParty, markSeen, markCaught, addItem,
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
import {
  loadSettings, saveSettings, getEffectiveQuality, matchesAction
} from './engine/settings.js';
import { triggerBattleVfx, stepBattleVfx } from './engine/vfx.js';
import { renderSettingsBody } from './engine/ui-settings.js';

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

export function mountMagnumon(container, options = {}) {
  if (!container) return null;
  container.textContent = '';

  const homeUrl = options.homeUrl || container.dataset?.homeUrl || './index.html';
  const settings = loadSettings();
  sound.applySettings(settings);

  const map = generateWorldMap();
  const saved = loadGame();
  let state = saved || createNewState();
  let mode = 'title'; // 'title' | 'starter' | 'overworld' | 'battle' | 'worldmap' | 'hall'
  let starterIdx = 0;
  let mapIdx = 0;
  let tick = 0;
  let settingsTab = 'quality';

  // Movimento suave em tiles
  const animPos = { x: state.x, y: state.y, moving: false, fromX: state.x, fromY: state.y, toX: state.x, toY: state.y, progress: 0, stepFrame: 0 };
  const heldKeys = new Set();

  // Diálogo com efeito máquina de escrever suave
  let dialogueQueue = [];
  let dialogueAfter = null;
  let dialogueShown = 0;
  let dialogueTickAcc = 0;

  // Batalha ativa & estado da UI
  let battle = null;
  let battleSubmenu = 'root'; // 'root' | 'moves' | 'items' | 'party' | 'busy'
  let battleItemTab = 'comum';
  let battleQueue = [];
  let battleWaitResolve = null;

  // Sequência da Liga M (Quarteto dos Magnum -> Rival Kai)
  let ligaStep = -1;

  // Medidor leve de FPS
  let fps = 60;
  let fpsFrames = 0;
  let fpsLast = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const lang = () => settings.lang || 'pt-BR';

  // === CONSTRUÇÃO DA INTERFACE (ZERO INLINE STYLE / ZERO INNERHTML) ===
  const shell = el('div', 'mg-shell mg-shell--full');
  const topbar = el('div', 'mg-topbar');
  const titleBadge = el('div', 'mg-title-badge');
  const homeLink = el('a', 'mg-btn', `← ${t(lang(), 'btnHome')}`);
  homeLink.href = homeUrl;
  const brandSpan = el('span', '', 'MAGNUMON');
  const pillSpan = el('span', 'mg-title-pill', t(lang(), 'pillSubtitle'));
  titleBadge.append(homeLink, brandSpan, pillSpan);

  const toolbar = el('div', 'mg-toolbar');
  const btnQuests = el('button', 'mg-btn', t(lang(), 'btnQuests'));
  btnQuests.type = 'button';
  const btnSettings = el('button', 'mg-btn', `⚙ ${t(lang(), 'btnSettings')}`);
  btnSettings.type = 'button';
  const btnSave = el('button', 'mg-btn mg-btn--gold', t(lang(), 'btnSave'));
  btnSave.type = 'button';
  const btnFull = el('button', 'mg-btn mg-btn--primary', t(lang(), 'btnFullscreen'));
  btnFull.type = 'button';
  toolbar.append(btnQuests, btnSettings, btnSave, btnFull);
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
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  const modalHead = el('div', 'mg-modal-head');
  const modalTitle = el('h3', '', '');
  const modalClose = el('button', 'mg-btn', t(lang(), 'closeEsc'));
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
  dUp.setAttribute('aria-label', 'Up');
  dLeft.setAttribute('aria-label', 'Left');
  dRight.setAttribute('aria-label', 'Right');
  dDown.setAttribute('aria-label', 'Down');
  dpad.append(dUp, dLeft, dMid, dRight, dDown);

  const abWrap = el('div', 'mg-ab');
  const btnA = el('button', 'mg-ab-btn', 'A');
  btnA.type = 'button';
  const btnB = el('button', 'mg-ab-btn mg-ab-btn--b', 'B');
  btnB.type = 'button';
  abWrap.append(btnA, btnB);
  padWrap.append(dpad, abWrap);
  deck.append(consoleBox, padWrap);

  const hints = el('div', 'mg-hints');
  const hintLeft = el('span', '', t(lang(), 'hintsKeys'));
  const hintRight = el('span', '', t(lang(), 'hintsSave'));
  hints.append(hintLeft, hintRight);

  shell.append(topbar, stage, deck, hints);
  container.append(shell);

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 2400);
  }

  function autoSaveIfEnabled() {
    if (settings.autoSave) saveGame(state);
  }

  function applySettingsToUi() {
    const l = lang();
    if (typeof document !== 'undefined') document.documentElement.lang = l;
    homeLink.textContent = `← ${t(l, 'btnHome')}`;
    pillSpan.textContent = t(l, 'pillSubtitle');
    const qSum = getQuestSummary(state);
    btnQuests.textContent = qSum.claimable > 0
      ? `★ ${t(l, 'btnQuests')} (+${qSum.claimable})`
      : t(l, 'btnQuests');
    btnQuests.classList.toggle('mg-btn--gold', qSum.claimable > 0);
    btnSettings.textContent = `⚙ ${t(l, 'btnSettings')}`;
    btnSave.textContent = t(l, 'btnSave');
    const inFs = typeof document !== 'undefined' && Boolean(document.fullscreenElement);
    btnFull.textContent = inFs ? t(l, 'btnExitFullscreen') : t(l, 'btnFullscreen');
    modalClose.textContent = t(l, 'closeEsc');
    hintLeft.textContent = t(l, 'hintsKeys');
    hintRight.textContent = t(l, 'hintsSave');

    // Visibilidade do D-Pad virtual via classes CSS (zero inline style!)
    shell.classList.toggle('mg-dpad-hidden', settings.showDpad === 'hidden');
    shell.classList.toggle('mg-dpad-always', settings.showDpad === 'always');
    shell.classList.toggle('mg-reduced-motion', Boolean(settings.reducedMotion));

    sound.applySettings(settings);
    renderDeck();
  }

  function openModal(title, renderFn) {
    if (modalBody._mgKeyListener) {
      window.removeEventListener('keydown', modalBody._mgKeyListener, true);
      modalBody._mgKeyListener = null;
    }
    modalTitle.textContent = title;
    modalBody.textContent = '';
    renderFn(modalBody);
    modal.classList.add('is-open');
  }

  function closeModal() {
    if (modalBody._mgKeyListener) {
      window.removeEventListener('keydown', modalBody._mgKeyListener, true);
      modalBody._mgKeyListener = null;
    }
    modal.classList.remove('is-open');
    modalBody.textContent = '';
    applySettingsToUi();
  }

  const isModalOpen = () => modal.classList.contains('is-open');

  function toggleFullscreen() {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      (shell.requestFullscreen || document.documentElement.requestFullscreen)?.call(shell).catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // === DIÁLOGOS COM TYPEWRITER SUAVE ===
  function say(lines, after = null) {
    dialogueQueue = Array.isArray(lines) ? [...lines] : [lines];
    dialogueAfter = after;
    dialogueShown = settings.textSpeed === 'fast' ? 9999 : 0;
    dialogueTickAcc = 0;
    renderDeck();
  }

  function stepDialogueTypewriter() {
    if (!dialogueQueue.length) return;
    const full = dialogueQueue[0] || '';
    if (dialogueShown >= full.length) return;
    const charsPerFrame = settings.textSpeed === 'fast' ? 999 : settings.textSpeed === 'slow' ? 1 : 2.5;
    dialogueTickAcc += charsPerFrame;
    if (dialogueTickAcc >= 1) {
      const add = Math.floor(dialogueTickAcc);
      dialogueTickAcc -= add;
      dialogueShown = Math.min(full.length, dialogueShown + add);
      logEl.textContent = full.slice(0, dialogueShown);
    }
  }

  function advanceDialogue() {
    if (!dialogueQueue.length) return false;
    const full = dialogueQueue[0] || '';
    if (dialogueShown < full.length) {
      dialogueShown = full.length;
      logEl.textContent = full;
      return true;
    }
    sound.sfx('select');
    dialogueQueue.shift();
    dialogueShown = settings.textSpeed === 'fast' ? 9999 : 0;
    dialogueTickAcc = 0;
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
    const l = lang();
    if (forceNew || !state.started || !state.party.length) {
      state = createNewState();
      animPos.x = state.x; animPos.y = state.y;
      mode = 'starter';
      starterIdx = 0;
      say(STORY_DIALOGUES.introLab[l] || STORY_DIALOGUES.introLab['pt-BR']);
    } else {
      animPos.x = state.x; animPos.y = state.y;
      mode = 'overworld';
      sound.playMusic('overworld');
      const activeQ = getActiveMainQuest(state);
      say(t(l, 'welcomeBack', {
        badges: state.badges.length,
        caught: state.dexCaught.length,
        objective: pickLang(l, activeQ.title, activeQ.titleEn)
      }));
    }
    applySettingsToUi();
  }

  function confirmStarter() {
    const l = lang();
    const starterId = STARTER_IDS[starterIdx];
    const sp = getSpecies(starterId);
    const mon = createMagnumon(starterId, 6);
    state.started = true;
    state.starterId = starterId;
    state.party = [mon];
    markCaught(state, starterId);
    autoSaveIfEnabled();
    sound.sfx('catch');
    mode = 'overworld';
    sound.playMusic('overworld');

    const linesFn = STORY_DIALOGUES.afterStarter[l] || STORY_DIALOGUES.afterStarter['pt-BR'];
    say(linesFn(sp.name), () => {
      const team = getRivalTeam(1, state.starterId).map(it => createMagnumon(it.id, it.lv));
      startBattle({
        kind: 'rival',
        enemyTeam: team,
        trainer: {
          id: 'rival_1',
          name: 'Rival Kai',
          rewardMoney: 450,
          win: STORY_DIALOGUES.rival1Win['pt-BR'],
          winEn: STORY_DIALOGUES.rival1Win.en
        }
      });
    });
  }

  // === SISTEMA DE BATALHA POR TURNOS COM VFX ===
  function startBattle({ kind, enemyTeam, trainer = null, onComplete = null }) {
    const leadIdx = firstAliveIndex(state.party);
    if (leadIdx < 0) healParty(state.party);
    const reg = getRegionAt(state.x, state.y);
    battle = createBattle({ kind, enemyTeam, trainer, onComplete, regionBiome: reg.biome });
    battle.playerIndex = Math.max(0, firstAliveIndex(state.party));
    for (const em of enemyTeam) markSeen(state, em.speciesId);

    mode = 'battle';
    battleSubmenu = 'root';
    sound.sfx('encounter');
    sound.playMusic(kind === 'champion' || kind === 'quarteto' ? 'liga' : kind === 'gym' ? 'gym' : 'battle');

    const l = lang();
    const firstEnemy = getActiveEnemy(battle);
    const trainerName = trainer ? pickLang(l, trainer.name, trainer.nameEn) : '';
    const introMsg = kind === 'wild'
      ? t(l, 'wildAppear', { name: firstEnemy.name, lv: firstEnemy.level })
      : kind === 'legendary'
        ? t(l, 'legendAppear', { name: firstEnemy.name })
        : t(l, 'trainerChallenge', { trainer: trainerName, name: firstEnemy.name, lv: firstEnemy.level });

    logEl.textContent = introMsg;
    renderDeck();
  }

  function playBattleEvents(events, onDone) {
    battleSubmenu = 'busy';
    battleQueue = [...events];
    renderDeck();

    const stepMs = settings.battleSpeed === 2 ? 420 : 860;
    const quality = getEffectiveQuality(settings);

    const next = () => {
      if (!battleQueue.length) {
        if (onDone) onDone();
        return;
      }
      const ev = battleQueue.shift();
      logEl.textContent = ev.text || '';
      if (ev.sfx) sound.sfx(ev.sfx);
      triggerBattleVfx(battle, ev, quality);
      renderDeck();
      battleWaitResolve = setTimeout(next, stepMs);
    };
    next();
  }

  function runPlayerMove(moveIndex) {
    if (!battle || battleSubmenu === 'busy') return;
    const l = lang();
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);
    const slot = player.moves[moveIndex];
    if (!slot) return;
    if (slot.pp <= 0) {
      showToast(t(l, 'toastNoPp'));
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
        const evs = executeMove(player, enemy, slot, battle.playerStages, battle.enemyStages, Math.random, l);
        const cat = MOVES[slot.id].category;
        const selfMove = cat === 'restauratorio' || cat === 'assistencial';
        evs.forEach(e => { e.target = (e.selfTarget || selfMove) ? 'player' : 'enemy'; });
        events.push(...evs);
      } else {
        const evs = executeMove(enemy, player, enemySlot, battle.enemyStages, battle.playerStages, Math.random, l);
        const cat = MOVES[enemySlot.id].category;
        const selfMove = cat === 'restauratorio' || cat === 'assistencial';
        evs.forEach(e => { e.target = (e.selfTarget || selfMove) ? 'enemy' : 'player'; });
        events.push(...evs);
      }
    };

    if (playerFirst) { doTurn(true); doTurn(false); }
    else { doTurn(false); doTurn(true); }

    const pDot = applyEndOfTurnStatus(player, l);
    if (pDot) events.push({ ...pDot, target: 'player' });
    const eDot = applyEndOfTurnStatus(enemy, l);
    if (eDot) events.push({ ...eDot, target: 'enemy' });

    playBattleEvents(events, () => resolvePostTurn());
  }

  function runEnemyOnlyTurn() {
    if (!battle) return;
    const l = lang();
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);
    const enemySlot = chooseEnemyMove(enemy, player);
    const events = executeMove(enemy, player, enemySlot, battle.enemyStages, battle.playerStages, Math.random, l);
    const cat = MOVES[enemySlot.id].category;
    const selfMove = cat === 'restauratorio' || cat === 'assistencial';
    events.forEach(e => { e.target = (e.selfTarget || selfMove) ? 'enemy' : 'player'; });
    const pDot = applyEndOfTurnStatus(player, l);
    if (pDot) events.push({ ...pDot, target: 'player' });
    const eDot = applyEndOfTurnStatus(enemy, l);
    if (eDot) events.push({ ...eDot, target: 'enemy' });
    playBattleEvents(events, () => resolvePostTurn());
  }

  function resolvePostTurn() {
    if (!battle) return;
    const l = lang();
    const player = getActivePlayer(state, battle);
    const enemy = getActiveEnemy(battle);

    if (enemy.hp <= 0) {
      const xpEvents = [
        { text: t(l, 'batDefeated', { name: enemy.name }), sfx: 'faint' },
        ...awardVictoryXp(state, player, enemy, battle.kind !== 'wild' && battle.kind !== 'legendary', l)
          .map(e => ({ ...e, target: 'player' }))
      ];
      playBattleEvents(xpEvents, () => {
        const nextEnemyIdx = battle.enemyTeam.findIndex(m => m.hp > 0);
        if (nextEnemyIdx >= 0) {
          battle.enemyIndex = nextEnemyIdx;
          battle.enemyStages = { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 };
          const nextMon = getActiveEnemy(battle);
          const trName = pickLang(l, battle.trainer.name, battle.trainer.nameEn);
          playBattleEvents([{ text: t(l, 'batTrainerSent', { trainer: trName, name: nextMon.name, lv: nextMon.level }) }], () => {
            battleSubmenu = 'root';
            renderDeck();
          });
        } else {
          finishBattle('win');
        }
      });
      return;
    }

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
        { text: t(l, 'batFainted', { name: player.name }), sfx: 'faint' },
        { text: t(l, 'batGoMon', { name: sw.name }) }
      ], () => {
        battleSubmenu = 'root';
        renderDeck();
      });
      return;
    }

    battle.turn++;
    battleSubmenu = 'root';
    logEl.textContent = t(l, 'whatWillDo', { name: player.name });
    renderDeck();
  }

  function finishBattle(outcome) {
    const l = lang();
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
      autoSaveIfEnabled();
      applySettingsToUi();
      say(t(l, 'teamWiped'));
      return;
    }

    if (outcome === 'caught') {
      if (finishedBattle.kind === 'legendary' && finishedBattle.trainer?.id) {
        state.defeated.push(finishedBattle.trainer.id);
      }
      autoSaveIfEnabled();
      applySettingsToUi();
      say(t(l, 'capturedDone'));
      return;
    }

    if (outcome === 'fled') {
      autoSaveIfEnabled();
      say(t(l, 'fledSafe'));
      return;
    }

    // Vitória!
    sound.sfx('victory');
    const tr = finishedBattle.trainer;
    const msgs = [];
    if (tr) {
      const winLine = pickLang(l, tr.win, tr.winEn);
      if (winLine) msgs.push(winLine);
      if (tr.rewardMoney) {
        state.money += tr.rewardMoney;
        msgs.push(t(l, 'victoryMoney', { amount: tr.rewardMoney }));
      }
      if (tr.id && !state.defeated.includes(tr.id)) state.defeated.push(tr.id);
      if (finishedBattle.kind === 'gym' && tr.badgeId && !state.badges.includes(tr.badgeId)) {
        state.badges.push(tr.badgeId);
        msgs.push(t(l, 'badgeEarned', { badge: pickLang(l, tr.badgeName, tr.badgeNameEn), count: state.badges.length }));
        if (tr.giftItem && !state.bag[tr.giftItem]) {
          addItem(state, tr.giftItem, 1);
          msgs.push(t(l, 'keyItemEarned', { item: getItemName(ITEMS[tr.giftItem], l) }));
        }
        if (tr.giftBall) {
          addItem(state, tr.giftBall, 1);
          msgs.push(t(l, 'specialPrize', { item: getItemName(ITEMS[tr.giftBall], l) }));
        }
        if (state.badges.length === 8 && !state.bag.passe_liga_m) {
          addItem(state, 'passe_liga_m', 1);
          msgs.push(t(l, 'ligaUnlocked'));
        }
      }
    }
    autoSaveIfEnabled();
    applySettingsToUi();

    if (finishedBattle.onComplete) {
      say(msgs.length ? msgs : [t(l, 'victoryDefault')], finishedBattle.onComplete);
    } else {
      say(msgs.length ? msgs : [t(l, 'victoryDefault')]);
    }
  }

  // === DESAFIO DA LIGA M (QUARTETO DOS MAGNUM -> CAMPEÃO KAI) ===
  function launchLigaStep(stepIndex) {
    const l = lang();
    ligaStep = stepIndex;
    if (stepIndex < QUARTETO_MAGNUM.length) {
      const member = QUARTETO_MAGNUM[stepIndex];
      const team = member.team.map(it => createMagnumon(it.id, it.lv));
      const mTitle = pickLang(l, member.title, member.titleEn);
      const mIntro = pickLang(l, member.intro, member.introEn);
      say([`${mTitle} — ${member.name}: "${mIntro}"`], () => {
        startBattle({
          kind: 'quarteto',
          enemyTeam: team,
          trainer: member,
          onComplete: () => launchLigaStep(stepIndex + 1)
        });
      });
      return;
    }

    const rivalTeam = getRivalTeam(4, state.starterId).map(it => createMagnumon(it.id, it.lv));
    say(STORY_DIALOGUES.championIntro[l] || STORY_DIALOGUES.championIntro['pt-BR'], () => {
      startBattle({
        kind: 'champion',
        enemyTeam: rivalTeam,
        trainer: {
          id: 'liga_rival_final',
          name: 'Campeão Rival Kai',
          nameEn: 'Champion Rival Kai',
          rewardMoney: 15000,
          win: STORY_DIALOGUES.championWin['pt-BR'],
          winEn: STORY_DIALOGUES.championWin.en
        },
        onComplete: () => {
          ligaStep = -1;
          state.champion = true;
          state.hallOfFameTeam = state.party.map(m => ({ speciesId: m.speciesId, name: m.name, level: m.level }));
          healParty(state.party);
          autoSaveIfEnabled();
          mode = 'hall';
          sound.sfx('victory');
          applySettingsToUi();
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
    const l = lang();
    sound.sfx('confirm');

    if (target.kind === 'sign') {
      say(pickLang(l, target.text, target.textEn));
      return;
    }

    if (target.kind === 'lab') {
      const dex = getDexSummary(state);
      const fn = STORY_DIALOGUES.labProgress[l] || STORY_DIALOGUES.labProgress['pt-BR'];
      say(fn(dex, state.badges.length, state.champion));
      return;
    }

    if (target.kind === 'center') {
      healParty(state.party);
      state.lastCenter = { x: state.x, y: state.y };
      autoSaveIfEnabled();
      sound.sfx('heal');
      const cName = pickLang(l, target.name, target.nameEn);
      say(
        l === 'en'
          ? [`${cName}: Your Magnumons were 100% healed (HP, PP and status)!`, 'Opening Box PC to manage your Party and captured Magnumons...']
          : [`${cName}: Seus Magnumons foram 100% curados (HP, PP e status)!`, 'Abrindo o Box PC para organizar sua equipe e os Magnumons capturados...'],
        () => openTeamAndBoxModal()
      );
      return;
    }

    if (target.kind === 'mart') {
      openShopModal(pickLang(l, target.name, target.nameEn));
      return;
    }

    if (target.kind === 'gym') {
      const already = state.badges.includes(target.badgeId);
      const gName = pickLang(l, target.name, target.nameEn);
      const bName = pickLang(l, target.badgeName, target.badgeNameEn);
      const intro = already
        ? (l === 'en' ? `${gName}: You already hold the ${bName}! Ready for a friendly rematch?` : `${gName}: Você já conquistou a ${bName}! Quer treinar uma revanche?`)
        : `${gName} (${TYPES[target.type].name}): "${pickLang(l, target.intro, target.introEn)}"`;
      say([intro], () => {
        const team = target.team.map(it => createMagnumon(it.id, it.lv));
        startBattle({ kind: 'gym', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'trainer') {
      const tName = pickLang(l, target.name, target.nameEn);
      if (state.defeated.includes(target.id)) {
        say(l === 'en' ? `${tName}: You already beat me! Keep pushing toward Liga M!` : `${tName}: Você já me venceu antes! Continue firme rumo à Liga M!`);
        return;
      }
      say([`${tName}: "${pickLang(l, target.intro, target.introEn)}"`], () => {
        const team = target.team.map(it => createMagnumon(it.id, it.lv));
        startBattle({ kind: 'trainer', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'rival') {
      say([`Rival Kai: "${pickLang(l, target.intro, target.introEn)}"`], () => {
        const team = getRivalTeam(target.stage, state.starterId).map(it => createMagnumon(it.id, it.lv));
        startBattle({ kind: 'rival', enemyTeam: team, trainer: target });
      });
      return;
    }

    if (target.kind === 'legendary') {
      say(STORY_DIALOGUES.legendaryIntro[l] || STORY_DIALOGUES.legendaryIntro['pt-BR'], () => {
        startBattle({
          kind: 'legendary',
          enemyTeam: [createMagnumon(target.speciesId, target.level)],
          trainer: {
            id: target.id,
            name: target.name,
            win: STORY_DIALOGUES.legendaryWin['pt-BR'],
            winEn: STORY_DIALOGUES.legendaryWin.en
          }
        });
      });
      return;
    }

    if (target.kind === 'liga') {
      if (state.badges.length < 8) {
        const lockFn = STORY_DIALOGUES.ligaLocked[l] || STORY_DIALOGUES.ligaLocked['pt-BR'];
        say(lockFn(state.badges.length));
        return;
      }
      say(STORY_DIALOGUES.ligaIntro[l] || STORY_DIALOGUES.ligaIntro['pt-BR'], () => launchLigaStep(0));
    }
  }

  function executeFastTravel() {
    const l = lang();
    const destinations = REGIONS.filter(r => r.fastTravel);
    const dest = destinations[mapIdx % destinations.length];
    if (!state.visitedRegions.includes(dest.id)) {
      showToast(t(l, 'toastExploreFirst'));
      sound.sfx('cancel');
      return;
    }
    state.x = dest.fastTravel.x;
    state.y = dest.fastTravel.y;
    animPos.x = state.x; animPos.y = state.y;
    mode = 'overworld';
    sound.sfx('confirm');
    autoSaveIfEnabled();
    say(t(l, 'toastFastTravel', { region: getRegionName(dest, l) }));
  }

  // === MODAIS: CONFIGURAÇÕES, MISSÕES, MAGNUDEX, EQUIPE/BOX, MOCHILA, LOJA, INSÍGNIAS ===
  function openSettingsModal() {
    const l = lang();
    openModal(t(l, 'settingsTitle'), (body) => {
      renderSettingsBody(body, {
        settings,
        activeTab: settingsTab,
        onTabChange: (tab) => { settingsTab = tab; },
        onChange: () => {
          modalTitle.textContent = t(lang(), 'settingsTitle');
          applySettingsToUi();
        },
        onToggleFullscreen: () => toggleFullscreen(),
        isFullscreen: typeof document !== 'undefined' && Boolean(document.fullscreenElement),
        onResetSave: () => {
          clearSave();
          state = createNewState();
          animPos.x = state.x; animPos.y = state.y;
          closeModal();
          mode = 'title';
          showToast(t(lang(), 'toastSaveCleared'));
          applySettingsToUi();
        }
      });
    });
  }

  function openQuestsModal() {
    const l = lang();
    openModal(t(l, 'modalQuestsTitle'), (body) => {
      body.append(el('strong', '', t(l, 'questsMainHeading')));
      const mainList = el('div', 'mg-quest-list');
      let foundActive = false;
      for (const q of MAIN_QUESTS) {
        const res = q.check(state);
        const isCurrent = !res.done && !foundActive;
        if (isCurrent) foundActive = true;
        const card = el('div', `mg-card ${isCurrent ? 'mg-card--gold' : ''}`);
        const head = el('div', 'mg-setting-row');
        head.append(
          el('strong', '', `${res.done ? '★ ' : isCurrent ? '▶ ' : '○ '}${pickLang(l, q.title, q.titleEn)}`),
          el('span', `mg-pill ${res.done ? 'mg-pill--restauratorio' : isCurrent ? 'mg-pill--desafiador' : ''}`,
            res.done ? t(l, 'questDone') : isCurrent ? t(l, 'questActive') : t(l, 'questLocked'))
        );
        card.append(
          head,
          el('div', 'mg-muted', pickLang(l, q.desc, q.descEn)),
          el('div', 'mg-muted', `📍 ${pickLang(l, q.hint, q.hintEn)}`)
        );
        mainList.append(card);
      }
      body.append(mainList);

      body.append(el('strong', 'mg-mt', t(l, 'questsSideHeading')));
      const sideGrid = el('div', 'mg-grid mg-mt-sm');
      const claimed = new Set(state.claimedQuests || []);
      for (const sq of SIDE_QUESTS) {
        const p = sq.progress(state);
        const ready = p.cur >= p.max;
        const isClaimed = claimed.has(sq.id);
        const card = el('div', `mg-card ${ready && !isClaimed ? 'mg-card--gold' : ''}`);
        card.append(
          el('strong', '', pickLang(l, sq.title, sq.titleEn)),
          el('div', 'mg-muted', pickLang(l, sq.desc, sq.descEn)),
          el('div', 'mg-muted', `${p.cur}/${p.max} · 🎁 ${pickLang(l, sq.rewardText, sq.rewardTextEn)}`)
        );
        if (isClaimed) {
          card.append(el('span', 'mg-pill mg-pill--restauratorio', t(l, 'questClaimed')));
        } else if (ready) {
          const btn = el('button', 'mg-btn mg-btn--gold', t(l, 'questClaim'));
          btn.type = 'button';
          btn.addEventListener('click', () => {
            const reward = claimSideQuest(state, sq.id);
            if (reward) {
              sound.sfx('quest');
              autoSaveIfEnabled();
              showToast(t(l, 'toastQuestClaimed', { reward: pickLang(l, reward.rewardText, reward.rewardTextEn) }));
              applySettingsToUi();
              openQuestsModal();
            }
          });
          card.append(btn);
        } else {
          card.append(el('span', 'mg-pill', `${p.cur}/${p.max}`));
        }
        sideGrid.append(card);
      }
      body.append(sideGrid);
    });
  }

  function openDexModal(filter = 'all') {
    const l = lang();
    const sum = getDexSummary(state);
    openModal(t(l, 'modalDexTitle', { caught: sum.caught, leves: sum.levesCaught, hard: sum.desafiadoresCaught }), (body) => {
      const tabs = el('div', 'mg-tabs');
      const opts = [
        ['all', t(l, 'dexTabAll')],
        ['leve', t(l, 'dexTabLeve')],
        ['desafiador', t(l, 'dexTabHard')],
        ['caught', t(l, 'dexTabCaught', { count: sum.caught })]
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
        if (seen || caught) row.append(renderSpriteToCanvas(sp, 44));
        else row.append(el('div', 'mg-sprite-thumb', ''));
        const info = el('div');
        info.append(
          el('strong', '', `#${String(sp.id).padStart(3, '0')} ${seen || caught ? sp.name : '???'}`),
          el('div', 'mg-muted', `${sp.types.map(tp => TYPES[tp].name).join('/')} · ${sp.biome.toUpperCase()}`)
        );
        const pills = el('div');
        pills.append(
          el('span', `mg-pill mg-pill--${sp.group}`, t(l, `group_${sp.group}`)),
          ' ',
          el('span', 'mg-pill', caught ? t(l, 'dexCaught') : seen ? t(l, 'dexSeen') : t(l, 'dexUnseen'))
        );
        info.append(pills);
        row.append(info);
        card.append(row);
        if (seen || caught) card.append(el('div', 'mg-muted', sp.desc));
        grid.append(card);
      }
      body.append(grid);
    });
  }

  function openBagModal(tab = 'comum') {
    const l = lang();
    openModal(t(l, 'modalBagTitle'), (body) => {
      const tabs = el('div', 'mg-tabs');
      for (const cat of Object.values(ITEM_CATEGORIES)) {
        const b = el('button', `mg-btn ${tab === cat.id ? 'mg-btn--active' : ''}`, pickLang(l, cat.name, cat.nameEn));
        b.type = 'button';
        b.addEventListener('click', () => openBagModal(cat.id));
        tabs.append(b);
      }
      body.append(tabs);

      const grid = el('div', 'mg-grid');
      const owned = Object.entries(state.bag)
        .filter(([id, qty]) => qty > 0 && ITEMS[id]?.category === tab);

      if (!owned.length) {
        body.append(el('p', 'mg-muted', t(l, 'bagEmpty')));
        return;
      }

      for (const [id, qty] of owned) {
        const item = ITEMS[id];
        const card = el('div', 'mg-card');
        card.append(
          el('strong', '', `${getItemName(item, l)} ×${qty}`),
          el('div', 'mg-muted', getItemDesc(item, l))
        );
        if (tab === 'comum' && state.party.length) {
          const useRow = el('div', 'mg-quick-bar');
          for (const mon of state.party) {
            const btn = el('button', 'mg-btn', t(l, 'bagUseOn', { name: mon.name, hp: mon.hp, max: mon.maxHp }));
            btn.type = 'button';
            btn.addEventListener('click', () => {
              const res = applyCommonItem(state, id, mon, l);
              showToast(res.text);
              if (res.ok) { sound.sfx('heal'); autoSaveIfEnabled(); openBagModal(tab); }
              else sound.sfx('cancel');
            });
            useRow.append(btn);
          }
          card.append(useRow);
        } else if (id === 'magnudex') {
          const btn = el('button', 'mg-btn mg-btn--gold', 'Magnudex');
          btn.type = 'button';
          btn.addEventListener('click', () => openDexModal('all'));
          card.append(btn);
        } else if (id === 'mapa_magnia') {
          const btn = el('button', 'mg-btn mg-btn--gold', t(l, 'quickMap'));
          btn.type = 'button';
          btn.addEventListener('click', () => { closeModal(); mode = 'worldmap'; renderDeck(); });
          card.append(btn);
        } else if (id === 'porta_insignias') {
          const btn = el('button', 'mg-btn mg-btn--gold', t(l, 'quickBadges', { count: state.badges.length }));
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
    const l = lang();
    openModal(t(l, 'modalTeamTitle', { party: state.party.length, box: state.box.length }), (body) => {
      body.append(el('strong', '', t(l, 'teamActiveHeading')));
      const pGrid = el('div', 'mg-grid');
      state.party.forEach((mon, idx) => {
        const sp = getSpecies(mon.speciesId);
        const card = el('div', `mg-card ${idx === 0 ? 'mg-card--gold' : ''}`);
        const row = el('div', 'mg-card-row');
        row.append(renderSpriteToCanvas(sp, 44));
        const info = el('div');
        info.append(
          el('strong', '', `${mon.name} ${l === 'en' ? 'Lv.' : 'Nv.'}${mon.level}`),
          el('div', 'mg-muted', `HP ${mon.hp}/${mon.maxHp}${mon.status ? ' · ' + STATUS_EFFECTS[mon.status].short : ''}`),
          el('span', `mg-pill mg-pill--${sp.group}`, t(l, `group_${sp.group}`))
        );
        row.append(info);
        card.append(row);
        card.append(el('div', 'mg-muted', t(l, 'teamMovesLabel') + mon.moves.map(m => getMoveName(MOVES[m.id], l)).join(', ')));
        const acts = el('div', 'mg-quick-bar');
        if (idx > 0) {
          const lead = el('button', 'mg-btn mg-btn--primary', t(l, 'teamSetLead'));
          lead.type = 'button';
          lead.addEventListener('click', () => {
            const [picked] = state.party.splice(idx, 1);
            state.party.unshift(picked);
            autoSaveIfEnabled();
            openTeamAndBoxModal();
          });
          acts.append(lead);
        }
        if (state.party.length > 1) {
          const toBox = el('button', 'mg-btn', t(l, 'teamToBox'));
          toBox.type = 'button';
          toBox.addEventListener('click', () => {
            const [removed] = state.party.splice(idx, 1);
            state.box.push(removed);
            autoSaveIfEnabled();
            openTeamAndBoxModal();
          });
          acts.append(toBox);
        }
        card.append(acts);
        pGrid.append(card);
      });
      body.append(pGrid);

      if (state.box.length) {
        body.append(el('p', '', ''), el('strong', '', t(l, 'teamBoxHeading', { count: state.box.length })));
        const bGrid = el('div', 'mg-grid');
        state.box.forEach((mon, idx) => {
          const sp = getSpecies(mon.speciesId);
          const card = el('div', 'mg-card');
          const row = el('div', 'mg-card-row');
          row.append(renderSpriteToCanvas(sp, 40));
          const info = el('div');
          info.append(el('strong', '', `${mon.name} ${l === 'en' ? 'Lv.' : 'Nv.'}${mon.level}`), el('div', 'mg-muted', `#${String(sp.id).padStart(3, '0')} · ${t(l, `group_${sp.group}`)}`));
          row.append(info);
          card.append(row);
          if (state.party.length < 6) {
            const take = el('button', 'mg-btn mg-btn--gold', t(l, 'teamTake'));
            take.type = 'button';
            take.addEventListener('click', () => {
              const [picked] = state.box.splice(idx, 1);
              state.party.push(picked);
              autoSaveIfEnabled();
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
    const l = lang();
    openModal(t(l, 'modalShopTitle', { shop: shopName, money: state.money }), (body) => {
      const grid = el('div', 'mg-grid');
      for (const entry of SHOP_CATALOG) {
        const item = ITEMS[entry.id];
        const unlocked = state.badges.length >= entry.minBadges;
        const card = el('div', 'mg-card');
        card.append(
          el('strong', '', `${getItemName(item, l)} — M$${item.price}`),
          el('div', 'mg-muted', `${getItemDesc(item, l)} (${t(l, 'shopOwned', { n: state.bag[item.id] || 0 })})`)
        );
        if (unlocked) {
          const buy = el('button', 'mg-btn mg-btn--primary', t(l, 'shopBuy', { price: item.price }));
          buy.type = 'button';
          buy.addEventListener('click', () => {
            if (state.money < item.price) {
              showToast(t(l, 'toastNoMoney'));
              sound.sfx('cancel');
              return;
            }
            state.money -= item.price;
            addItem(state, item.id, 1);
            autoSaveIfEnabled();
            sound.sfx('confirm');
            showToast(t(l, 'toastBought', { item: getItemName(item, l) }));
            openShopModal(shopName);
          });
          card.append(buy);
        } else {
          card.append(el('span', 'mg-pill', t(l, 'shopRequires', { n: entry.minBadges })));
        }
        grid.append(card);
      }
      body.append(grid);
    });
  }

  function openBadgesModal() {
    const l = lang();
    openModal(t(l, 'modalBadgesTitle', { count: state.badges.length }), (body) => {
      const statusText = state.champion
        ? t(l, 'badgesChampion')
        : t(l, 'badgesGoal', { count: state.badges.length });
      body.append(el('p', 'mg-log', statusText));

      const grid = el('div', 'mg-grid');
      for (const g of GYM_LEADERS) {
        const won = state.badges.includes(g.badgeId);
        const card = el('div', `mg-card ${won ? 'mg-card--gold' : ''}`);
        card.append(
          el('strong', '', `${won ? '★ ' : '○ '}${pickLang(l, g.badgeName, g.badgeNameEn)}`),
          el('div', 'mg-muted', `${pickLang(l, g.name, g.nameEn)} · ${TYPES[g.type].name}`),
          el('div', 'mg-muted', g.city)
        );
        grid.append(card);
      }
      body.append(grid);
    });
  }

  // === PAINEL INFERIOR DE CONTROLE ===
  function renderDeck() {
    const l = lang();
    controlsSlot.textContent = '';

    if (dialogueQueue.length) {
      const full = dialogueQueue[0] || '';
      logEl.textContent = full.slice(0, dialogueShown);
      const nextBtn = el('button', 'mg-btn mg-btn--gold', dialogueQueue.length > 1 ? t(l, 'btnContinueDialog') : t(l, 'btnOkDialog'));
      nextBtn.type = 'button';
      nextBtn.addEventListener('click', () => advanceDialogue());
      controlsSlot.append(nextBtn);
      return;
    }

    if (mode === 'title') {
      logEl.textContent = t(l, 'landingSubtitle');
      const bar = el('div', 'mg-quick-bar');
      const playBtn = el('button', 'mg-btn mg-btn--gold', state.started ? t(l, 'btnContinueAdv') : t(l, 'btnStartAdv'));
      playBtn.type = 'button';
      playBtn.addEventListener('click', () => startFromTitle(false));
      bar.append(playBtn);
      if (state.started) {
        const newBtn = el('button', 'mg-btn', t(l, 'btnNewJourney'));
        newBtn.type = 'button';
        newBtn.addEventListener('click', () => startFromTitle(true));
        bar.append(newBtn);
      }
      const setBtn = el('button', 'mg-btn', `⚙ ${t(l, 'btnSettings')}`);
      setBtn.type = 'button';
      setBtn.addEventListener('click', () => openSettingsModal());
      bar.append(setBtn);
      controlsSlot.append(bar);
      return;
    }

    if (mode === 'starter') {
      const sp = getSpecies(STARTER_IDS[starterIdx]);
      logEl.textContent = `${sp.name} (${TYPES[sp.types[0]].name}) — ${sp.desc}`;
      const bar = el('div', 'mg-quick-bar');
      STARTER_IDS.forEach((id, i) => {
        const s = getSpecies(id);
        const b = el('button', `mg-btn ${i === starterIdx ? 'mg-btn--active' : ''}`, s.name);
        b.type = 'button';
        b.addEventListener('click', () => { starterIdx = i; sound.sfx('select'); renderDeck(); });
        bar.append(b);
      });
      const ok = el('button', 'mg-btn mg-btn--gold', t(l, 'btnPickStarter', { name: sp.name }));
      ok.type = 'button';
      ok.addEventListener('click', () => confirmStarter());
      bar.append(ok);
      controlsSlot.append(bar);
      return;
    }

    if (mode === 'worldmap') {
      logEl.textContent = t(l, 'worldMapGo');
      const bar = el('div', 'mg-quick-bar');
      const prev = el('button', 'mg-btn', t(l, 'btnPrev'));
      const next = el('button', 'mg-btn', t(l, 'btnNext'));
      const go = el('button', 'mg-btn mg-btn--gold', t(l, 'btnTravelNow'));
      const back = el('button', 'mg-btn', t(l, 'btnBack'));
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
      logEl.textContent = t(l, 'hallSubtitle');
      const cont = el('button', 'mg-btn mg-btn--gold', t(l, 'btnContinueExplore'));
      cont.type = 'button';
      cont.addEventListener('click', () => { mode = 'overworld'; renderDeck(); });
      controlsSlot.append(cont);
      return;
    }

    if (mode === 'battle' && battle) {
      if (battleSubmenu === 'busy') return;

      if (battleSubmenu === 'root') {
        const grid = el('div', 'mg-battle-grid');
        const bFight = el('button', 'mg-btn mg-btn--danger mg-battle-btn', t(l, 'battleFight'));
        const bItem  = el('button', 'mg-btn mg-btn--primary mg-battle-btn', t(l, 'battleItem'));
        const bMon   = el('button', 'mg-btn mg-btn--gold mg-battle-btn', t(l, 'battleMon'));
        const bRun   = el('button', 'mg-btn mg-battle-btn', t(l, 'battleRun'));
        [bFight, bItem, bMon, bRun].forEach(b => { b.type = 'button'; });

        bFight.addEventListener('click', () => { battleSubmenu = 'moves'; sound.sfx('select'); renderDeck(); });
        bItem.addEventListener('click',  () => { battleSubmenu = 'items'; sound.sfx('select'); renderDeck(); });
        bMon.addEventListener('click',   () => { battleSubmenu = 'party'; sound.sfx('select'); renderDeck(); });
        bRun.addEventListener('click',   () => {
          if (battle.kind !== 'wild' && battle.kind !== 'legendary') {
            showToast(t(l, 'toastNoRun'));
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
          const btn = el('button', 'mg-btn mg-battle-btn mg-move-btn');
          btn.type = 'button';
          btn.append(el('strong', '', getMoveName(mv, l)));
          const meta = el('div', 'mg-move-meta');
          meta.append(
            el('span', `mg-pill mg-pill--${mv.category}`, t(l, `cat_${mv.category}`)),
            el('span', '', `${TYPES[mv.type].badge} · PP ${slot.pp}/${slot.maxPp}`)
          );
          btn.append(meta);
          btn.addEventListener('click', () => runPlayerMove(idx));
          grid.append(btn);
        });
        const back = el('button', 'mg-btn', t(l, 'btnBack'));
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        controlsSlot.append(grid, back);
        return;
      }

      if (battleSubmenu === 'items') {
        const tabs = el('div', 'mg-tabs');
        for (const [k, label] of [['mbola', pickLang(l, 'M-Bolas', 'M-Balls')], ['comum', pickLang(l, 'Itens Comuns', 'Common Items')]]) {
          const btn = el('button', `mg-btn ${battleItemTab === k ? 'mg-btn--active' : ''}`, label);
          btn.type = 'button';
          btn.addEventListener('click', () => { battleItemTab = k; renderDeck(); });
          tabs.append(btn);
        }
        const back = el('button', 'mg-btn', t(l, 'btnBack'));
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        tabs.append(back);
        controlsSlot.append(tabs);

        const bar = el('div', 'mg-quick-bar');
        const list = Object.entries(state.bag).filter(([id, qty]) => qty > 0 && ITEMS[id]?.category === battleItemTab);
        if (!list.length) bar.append(el('span', 'mg-muted', t(l, 'bagEmpty')));
        for (const [id, qty] of list) {
          const item = ITEMS[id];
          const b = el('button', 'mg-btn', `${getItemName(item, l)} ×${qty}`);
          b.type = 'button';
          b.addEventListener('click', () => {
            if (item.category === 'mbola') {
              const res = attemptCapture(state, battle, id, Math.random, l);
              if (!res.ok) { showToast(res.events[0]?.text || 'Indisponível'); return; }
              playBattleEvents(res.events, () => {
                if (res.caught) finishBattle('caught');
                else runEnemyOnlyTurn();
              });
            } else {
              const player = getActivePlayer(state, battle);
              const res = applyCommonItem(state, id, player, l);
              if (!res.ok) { showToast(res.text); sound.sfx('cancel'); return; }
              playBattleEvents([{ text: res.text, sfx: res.sfx, anim: 'restauratorio', vfx: 'heal', popup: res.healed ? `+${res.healed} HP` : undefined, popupColor: '#4df593', target: 'player' }], () => runEnemyOnlyTurn());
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
          const b = el('button', `mg-btn ${active ? 'mg-btn--active' : ''}`, `${mon.name} ${l === 'en' ? 'Lv.' : 'Nv.'}${mon.level} (${mon.hp}/${mon.maxHp})`);
          b.type = 'button';
          b.disabled = active || mon.hp <= 0;
          b.addEventListener('click', () => {
            battle.playerIndex = idx;
            battle.playerStages = { atk: 0, spAtk: 0, def: 0, spDef: 0, spd: 0 };
            playBattleEvents([{ text: t(l, 'batGoMon', { name: mon.name }), sfx: 'confirm' }], () => runEnemyOnlyTurn());
          });
          bar.append(b);
        });
        const back = el('button', 'mg-btn', t(l, 'btnBack'));
        back.type = 'button';
        back.addEventListener('click', () => { battleSubmenu = 'root'; renderDeck(); });
        bar.append(back);
        controlsSlot.append(bar);
        return;
      }
      return;
    }

    // MODO MUNDO ABERTO
    const reg = getRegionAt(state.x, state.y);
    const activeQ = getActiveMainQuest(state);
    const qSum = getQuestSummary(state);
    logEl.textContent = t(l, 'overworldPrompt', {
      region: getRegionName(reg, l),
      min: reg.lvMin,
      max: reg.lvMax,
      objective: pickLang(l, activeQ.desc, activeQ.descEn)
    });
    const bar = el('div', 'mg-quick-bar');
    const makeQuick = (label, fn, cls = 'mg-btn') => {
      const b = el('button', cls, label);
      b.type = 'button';
      b.addEventListener('click', fn);
      bar.append(b);
    };
    makeQuick(t(l, 'quickDex', { caught: state.dexCaught.length }), () => openDexModal('all'), 'mg-btn mg-btn--gold');
    makeQuick(t(l, 'quickTeam', { count: state.party.length }), () => openTeamAndBoxModal());
    makeQuick(t(l, 'quickBag'), () => openBagModal('comum'));
    makeQuick(t(l, 'quickMap'), () => { mode = 'worldmap'; sound.sfx('select'); renderDeck(); });
    makeQuick(t(l, 'quickQuests', { done: qSum.done, total: qSum.total }), () => openQuestsModal(), qSum.claimable > 0 ? 'mg-btn mg-btn--gold' : 'mg-btn');
    makeQuick(t(l, 'quickBadges', { count: state.badges.length }), () => openBadgesModal());
    controlsSlot.append(bar);
  }

  // === MOVIMENTAÇÃO NO MUNDO ABERTO ===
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

  function isActionHeld(action) {
    for (const code of heldKeys) {
      if (matchesAction(settings, action, code)) return true;
    }
    return false;
  }

  function stepMovement() {
    if (!animPos.moving) {
      if (isActionHeld('up')) tryStartStep('up');
      else if (isActionHeld('down')) tryStartStep('down');
      else if (isActionHeld('left')) tryStartStep('left');
      else if (isActionHeld('right')) tryStartStep('right');
      return;
    }

    const running = isActionHeld('run');
    animPos.progress += running ? 0.24 : 0.14;
    if (animPos.progress >= 1) {
      state.x = animPos.toX;
      state.y = animPos.toY;
      animPos.x = state.x;
      animPos.y = state.y;
      animPos.moving = false;
      visitCurrentRegion(state);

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

  // === EVENTOS DE TECLADO, CLIQUE, TOUCH E FULLSCREEN ===
  const onKeyDown = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (modalBody._mgKeyListener) return; // remapeando tecla nas configurações
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    heldKeys.add(e.code);

    // ESC sai da tela cheia nativamente pelo navegador; quando fora de tela cheia, fecha modais/submenus
    if (matchesAction(settings, 'cancel', e.code)) {
      if (isModalOpen()) { closeModal(); return; }
      if (mode === 'worldmap') { mode = 'overworld'; renderDeck(); return; }
      if (mode === 'battle' && battleSubmenu !== 'root' && battleSubmenu !== 'busy') {
        battleSubmenu = 'root'; renderDeck(); return;
      }
    }
    if (matchesAction(settings, 'settings', e.code) && !isModalOpen()) {
      openSettingsModal(); return;
    }
    if (matchesAction(settings, 'quests', e.code) && mode === 'overworld' && !isModalOpen() && !dialogueQueue.length) {
      openQuestsModal(); return;
    }
    if (matchesAction(settings, 'map', e.code) && mode === 'overworld' && !isModalOpen() && !dialogueQueue.length) {
      mode = 'worldmap'; renderDeck(); return;
    }
    if (mode === 'starter') {
      if (matchesAction(settings, 'left', e.code)) { starterIdx = (starterIdx + 2) % 3; sound.sfx('select'); renderDeck(); }
      if (matchesAction(settings, 'right', e.code)) { starterIdx = (starterIdx + 1) % 3; sound.sfx('select'); renderDeck(); }
    }
    if (mode === 'worldmap') {
      const total = REGIONS.filter(r => r.fastTravel).length;
      if (matchesAction(settings, 'left', e.code)) { mapIdx = (mapIdx + total - 1) % total; sound.sfx('select'); }
      if (matchesAction(settings, 'right', e.code)) { mapIdx = (mapIdx + 1) % total; sound.sfx('select'); }
    }
    if (matchesAction(settings, 'confirm', e.code)) {
      interact();
    }
  };

  const onKeyUp = (e) => heldKeys.delete(e.code);
  const onFullscreenChange = () => applySettingsToUi();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  document.addEventListener('fullscreenchange', onFullscreenChange);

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

  // Botões virtuais (Mouse + Touch) — leem keybinds dinamicamente
  const bindHoldAction = (btn, action) => {
    let activeCode = null;
    const down = (ev) => {
      ev.preventDefault();
      activeCode = settings.keybinds[action] || 'ArrowUp';
      heldKeys.add(activeCode);
    };
    const up = () => {
      if (activeCode) { heldKeys.delete(activeCode); activeCode = null; }
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  };
  bindHoldAction(dUp, 'up');
  bindHoldAction(dDown, 'down');
  bindHoldAction(dLeft, 'left');
  bindHoldAction(dRight, 'right');
  btnA.addEventListener('click', () => interact());
  bindHoldAction(btnB, 'run');
  btnB.addEventListener('click', () => {
    if (isModalOpen()) closeModal();
    else if (mode === 'worldmap') { mode = 'overworld'; renderDeck(); }
    else if (mode === 'battle' && battleSubmenu !== 'root' && battleSubmenu !== 'busy') {
      battleSubmenu = 'root'; renderDeck();
    }
  });

  modalClose.addEventListener('click', closeModal);
  btnQuests.addEventListener('click', () => { sound.sfx('select'); openQuestsModal(); });
  btnSettings.addEventListener('click', () => { sound.sfx('select'); openSettingsModal(); });
  btnSave.addEventListener('click', () => {
    const ok = saveGame(state);
    saveSettings(settings);
    showToast(ok ? t(lang(), 'toastSaved') : t(lang(), 'toastSaveErr'));
    if (ok) sound.sfx('confirm');
  });
  btnFull.addEventListener('click', () => toggleFullscreen());

  // === LOOP PRINCIPAL 60 FPS LEVE ===
  let rafId = 0;
  function frame() {
    tick++;
    fpsFrames++;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - fpsLast >= 500) {
      fps = (fpsFrames * 1000) / Math.max(1, now - fpsLast);
      fpsFrames = 0;
      fpsLast = now;
    }

    // Avanço suave do ciclo Dia/Noite (~6 min por ciclo completo no modo automático)
    if (mode === 'overworld' && settings.dayNightCycle === 'auto') {
      state.timeOfDay = ((state.timeOfDay ?? 0.35) + 0.000045) % 1;
    }

    if (mode === 'overworld') stepMovement();
    stepDialogueTypewriter();
    if (battle) stepBattleVfx(battle);

    ctx.imageSmoothingEnabled = false;
    if (mode === 'title') renderTitle(ctx, tick, Boolean(state.started), settings);
    else if (mode === 'starter') renderStarterChoice(ctx, tick, starterIdx, settings);
    else if (mode === 'overworld') renderOverworld(ctx, map, state, animPos, tick, settings, fps);
    else if (mode === 'battle' && battle) renderBattle(ctx, state, battle, tick, settings);
    else if (mode === 'worldmap') renderWorldMapOverlay(ctx, state, mapIdx, tick, settings);
    else if (mode === 'hall') renderHallOfFame(ctx, state, tick, settings);

    rafId = requestAnimationFrame(frame);
  }

  applySettingsToUi();
  frame();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      clearTimeout(battleWaitResolve);
      clearTimeout(toastTimer);
      sound.stopMusic();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (modalBody._mgKeyListener) {
        window.removeEventListener('keydown', modalBody._mgKeyListener, true);
      }
    }
  };
}

// Auto-mount quando aberto na página dedicada play.html
const standaloneRoot = typeof document !== 'undefined' ? document.querySelector('#magnumon-root') : null;
if (standaloneRoot) {
  mountMagnumon(standaloneRoot, { homeUrl: standaloneRoot.dataset?.homeUrl || './index.html' });
}
