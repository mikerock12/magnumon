// Renderizador Pixel Art 2D 16:9 (640x360 interno — escala inteira 2x + UI/texto nítido)
// Magnumon 2.0: Sombras dinâmicas, ciclo dia/noite, clima por região, iluminação de lampiões/centros/vulcão,
// efeitos visuais de batalha dedicados, HUD de objetivo ativo e suporte bilíngue PT-BR / EN.

import { MAP_W, MAP_H, getRegionAt, GYM_LEADERS, REGIONS, STREETLAMPS } from '../data/world-data.js';
import { getSpecies, STARTER_IDS } from '../data/species.js';
import { TYPES, STATUS_EFFECTS } from '../data/types.js';
import { t, pickLang, getRegionName } from '../data/i18n.js';
import { getActiveMainQuest } from '../data/story.js';
import {
  drawTile, drawStreetlamp, getOverworldChar, getMagnumonSprite, getProtagonistSprite, drawMBall
} from './sprites.js';
import { getVisibleNpcs } from './overworld.js';
import { getActiveEnemy, getActivePlayer } from './battle.js';
import { getEffectiveQuality } from './settings.js';
import {
  computeTimeInfo, getSkyPalette, drawDynamicShadow, renderWeather, renderLightingOverlay
} from './environment.js';
import { renderStatusAura, renderBattleVfx } from './vfx.js';

export const SCREEN_W = 640;
export const SCREEN_H = 360;
const TILE = 16;

function drawText(ctx, text, x, y, color = '#ffffff', size = 14, align = 'left', shadow = '#090e1c') {
  ctx.font = `700 ${size}px "Geist Mono", "Cascadia Mono", "Courier New", monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(text, Math.round(x) + 1.5, Math.round(y) + 1.5);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
}

function drawPanel(ctx, x, y, w, h, bg = '#0f1830', border = '#5c9eff') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}

// === 1. TELA TÍTULO (homenagem fiel ao desenho de referência com atmosfera viva!) ===
export function renderTitle(ctx, tick, hasSave, settings = null) {
  const lang = settings?.lang || 'pt-BR';
  const sky = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  sky.addColorStop(0, '#0a163d');
  sky.addColorStop(0.55, '#194fc0');
  sky.addColorStop(1, '#2da162');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Estrelas e luzes suaves da Convergência
  for (let i = 0; i < 36; i++) {
    const sx = (i * 67 + 19) % SCREEN_W;
    const sy = (i * 37 + 11) % 175;
    if ((tick + i * 7) % 44 < 30) {
      ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : '#ffffff';
      ctx.fillRect(sx, sy, 3, 3);
    }
  }

  // Silhueta suave de montanhas ao fundo
  ctx.fillStyle = '#143b7a66';
  ctx.beginPath();
  ctx.moveTo(0, 276);
  ctx.lineTo(90, 200);
  ctx.lineTo(185, 250);
  ctx.lineTo(310, 178);
  ctx.lineTo(445, 244);
  ctx.lineTo(560, 192);
  ctx.lineTo(640, 246);
  ctx.lineTo(640, 276);
  ctx.closePath();
  ctx.fill();

  // Gramado no rodapé
  ctx.fillStyle = '#288240';
  ctx.fillRect(0, 276, SCREEN_W, 84);
  ctx.fillStyle = '#4ec464';
  ctx.fillRect(0, 276, SCREEN_W, 7);

  // Logo MAGNUMON
  drawPanel(ctx, 96, 14, 448, 68, '#0b142ee8', '#ffd847');
  drawText(ctx, 'MAGNUMON', SCREEN_W / 2, 20, '#ffd847', 36, 'center', '#1b2b7a');
  drawText(ctx, t(lang, 'titlePill'), SCREEN_W / 2, 62, '#8ee8ff', 10, 'center', '#080e24');

  // Protagonista à esquerda + os 3 Magnumons desenhados à direita!
  const bob = Math.round(Math.sin(tick * 0.08) * 3);
  const hero = getProtagonistSprite(false);
  ctx.fillStyle = '#00000044';
  ctx.beginPath(); ctx.ellipse(130, 278, 56, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(hero, 54, 126 + bob, 152, 152);

  const starters = STARTER_IDS.map(id => getSpecies(id));
  starters.forEach((sp, i) => {
    const monSprite = getMagnumonSprite(sp);
    const bounce = Math.round(Math.sin(tick * 0.1 + i * 1.4) * 4);
    const mx = 238 + i * 124;
    const my = 160 + bounce;
    ctx.fillStyle = '#00000044';
    ctx.beginPath(); ctx.ellipse(mx + 56, 276, 40, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(monSprite, mx, my, 112, 112);
    drawText(ctx, sp.name, mx + 56, 268, '#ffffff', 12, 'center');
  });

  // Faixa de chamada inferior
  const blink = Math.floor(tick / 24) % 2 === 0;
  drawPanel(ctx, 84, 294, 472, 52, '#0c142be8', blink ? '#ffd847' : '#4fa3ff');
  drawText(
    ctx,
    hasSave ? t(lang, 'titleContinue') : t(lang, 'titleStart'),
    SCREEN_W / 2, 304, '#ffffff', 14, 'center'
  );
  drawText(ctx, t(lang, 'titleFooter'), SCREEN_W / 2, 325, '#9ad9ff', 10, 'center');
}

// === 2. ESCOLHA DO INICIAL NO LABORATÓRIO ===
export function renderStarterChoice(ctx, tick, selectedIdx, settings = null) {
  const lang = settings?.lang || 'pt-BR';
  ctx.fillStyle = '#111a33';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawPanel(ctx, 20, 14, 600, 62, '#0f2042', '#ffd847');
  drawText(ctx, t(lang, 'labTitle'), SCREEN_W / 2, 22, '#ffd847', 17, 'center');
  drawText(ctx, t(lang, 'labSubtitle'), SCREEN_W / 2, 46, '#e6f2ff', 12, 'center');

  STARTER_IDS.forEach((id, i) => {
    const sp = getSpecies(id);
    const active = i === selectedIdx;
    const x = 24 + i * 200;
    const y = 90;
    drawPanel(ctx, x, y, 192, 188, active ? '#1c3366' : '#10182b', active ? '#ffd847' : '#3a4f7a');
    drawMBall(ctx, x + 96, y + 20, 10, 'classic');
    const sprite = getMagnumonSprite(sp);
    const bob = active ? Math.round(Math.sin(tick * 0.14) * 4) : 0;
    ctx.drawImage(sprite, x + 44, y + 34 + bob, 104, 104);
    drawText(ctx, sp.name, x + 96, y + 140, active ? '#ffd847' : '#ffffff', 15, 'center');
    const tInfo = TYPES[sp.types[0]];
    ctx.fillStyle = tInfo.color;
    ctx.fillRect(x + 48, y + 162, 96, 18);
    drawText(ctx, tInfo.name.toUpperCase(), x + 96, y + 165, '#ffffff', 11, 'center', null);
  });

  const cur = getSpecies(STARTER_IDS[selectedIdx]);
  drawPanel(ctx, 20, 290, 600, 56, '#0b1224', '#5ca8ff');
  drawText(ctx, cur.desc.slice(0, 74), SCREEN_W / 2, 300, '#e8f4ff', 11, 'center');
  drawText(ctx, t(lang, 'labControls'), SCREEN_W / 2, 322, '#ffd847', 11, 'center');
}

// === 3. MUNDO ABERTO CONTÍNUO COM SOMBRAS, CLIMA, DIA/NOITE E ILUMINAÇÃO ===
export function renderOverworld(ctx, map, state, animPos, tick, settings = null, fps = 60) {
  const lang = settings?.lang || 'pt-BR';
  const quality = settings ? getEffectiveQuality(settings) : getEffectiveQuality({ quality: 'high', shadows: true, weatherEffects: true, dynamicLighting: true, battleAnims: true, screenShake: true });
  const region = getRegionAt(state.x, state.y);
  const timeInfo = computeTimeInfo(state.timeOfDay ?? 0.35, settings?.dayNightCycle || 'auto');

  const vw = SCREEN_W / 2; // 320 lógica
  const vh = SCREEN_H / 2; // 180 lógica
  const camX = Math.max(0, Math.min(MAP_W * TILE - vw, Math.round(animPos.x * TILE - vw / 2 + 8)));
  const camY = Math.max(0, Math.min(MAP_H * TILE - vh, Math.round(animPos.y * TILE - vh / 2 + 8)));

  const startCol = Math.floor(camX / TILE);
  const endCol = Math.min(MAP_W - 1, Math.ceil((camX + vw) / TILE));
  const startRow = Math.floor(camY / TILE);
  const endRow = Math.min(MAP_H - 1, Math.ceil((camY + vh) / TILE));

  ctx.save();
  ctx.scale(2, 2);

  // 1. Tiles enriquecidos com variação por bioma
  for (let ty = startRow; ty <= endRow; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      drawTile(ctx, map[ty * MAP_W + tx], tx * TILE - camX, ty * TILE - camY, tick, tx, ty, quality, timeInfo);
    }
  }

  // 2. Lampiões urbanos
  for (const lamp of STREETLAMPS) {
    const sx = lamp.x * TILE - camX;
    const sy = lamp.y * TILE - camY;
    if (sx < -20 || sy < -20 || sx > vw + 20 || sy > vh + 20) continue;
    drawStreetlamp(ctx, sx, sy, timeInfo.darkness > 0.25 || region.biome === 'caverna', quality.shadows);
  }

  // 3. NPCs com sombras dinâmicas
  const npcs = getVisibleNpcs(state);
  for (const n of npcs) {
    const sx = n.x * TILE - camX;
    const sy = n.y * TILE - camY;
    if (sx < -24 || sy < -24 || sx > vw + 24 || sy > vh + 24) continue;
    const sp = getOverworldChar(n.sprite || 'trainer_boy', 'down', Math.floor(tick / 30) % 2);
    drawDynamicShadow(ctx, sx, sy, 16, 16, timeInfo, quality);
    ctx.drawImage(sp, sx, sy);
  }

  // 4. Protagonista com sombra dinâmica
  const px = Math.round(animPos.x * TILE - camX);
  const py = Math.round(animPos.y * TILE - camY);
  const heroSprite = getOverworldChar('hero', state.dir, animPos.stepFrame);
  drawDynamicShadow(ctx, px, py, 16, 16, timeInfo, quality);
  ctx.drawImage(heroSprite, px, py);

  ctx.restore();

  // 5. Clima regional (chuva, tempestade, neve, neblina, brasas, aurora, vaga-lumes)
  renderWeather(ctx, region, timeInfo, tick, quality, camX, camY);

  // 6. Iluminação dinâmica (ciclo dia/noite + lampiões + centros + lava + lanterna)
  renderLightingOverlay(ctx, map, state, animPos, region, timeInfo, tick, quality, camX, camY);

  // 7. Rótulos nítidos (640x360) acima dos NPCs/Prédios
  for (const n of npcs) {
    const sx = (n.x * TILE - camX) * 2 + 16;
    const sy = (n.y * TILE - camY) * 2 - 15;
    if (sx < -40 || sy < 28 || sx > SCREEN_W + 40 || sy > SCREEN_H + 20) continue;
    if (n.kind === 'gym') {
      const won = state.badges.includes(n.badgeId);
      drawText(ctx, won ? (lang === 'en' ? '★ GYM' : '★ GIN') : (lang === 'en' ? 'GYM' : 'GINÁSIO'), sx, sy, won ? '#7ef5a8' : '#ffd847', 11, 'center');
    } else if (n.kind === 'center') {
      drawText(ctx, lang === 'en' ? 'M+ CENTER' : 'CENTRO M+', sx, sy, '#ff7aa2', 11, 'center');
    } else if (n.kind === 'mart') {
      drawText(ctx, 'M-MART', sx, sy, '#75d0ff', 11, 'center');
    } else if (n.kind === 'lab') {
      drawText(ctx, 'LAB MAGNUS', sx, sy, '#8ee8ff', 11, 'center');
    } else if (n.kind === 'liga') {
      drawText(ctx, '★ LIGA M ★', sx, sy, '#ffd847', 12, 'center');
    } else if ((n.kind === 'trainer' || n.kind === 'rival') && !state.defeated.includes(n.id)) {
      drawText(ctx, n.kind === 'rival' ? 'RIVAL!' : '!', sx, sy, n.kind === 'rival' ? '#ff5470' : '#ffe36b', 12, 'center');
    } else if (n.kind === 'legendary') {
      drawText(ctx, '★ #164', sx, sy, '#ffd847', 12, 'center');
    }
  }

  // 8. Barra HUD superior
  ctx.fillStyle = '#091022e4';
  ctx.fillRect(0, 0, SCREEN_W, 28);
  ctx.fillStyle = '#3362c4';
  ctx.fillRect(0, 27, SCREEN_W, 2);

  const timeKey = timeInfo.phase === 'dawn' ? 'timeDawn' : timeInfo.phase === 'sunset' ? 'timeSunset' : timeInfo.phase === 'night' ? 'timeNight' : 'timeDay';
  const weatherKey = 'weather' + (region.weather ? region.weather[0].toUpperCase() + region.weather.slice(1) : 'Clear');
  const regLabel = getRegionName(region, lang).toUpperCase();
  drawText(ctx, regLabel, 10, 8, '#ffd847', 11);

  const badgeText = t(lang, 'hudBadges', { badges: state.badges.length, caught: state.dexCaught.length, money: state.money });
  drawText(ctx, badgeText, SCREEN_W - 10, 8, '#e0f0ff', 11, 'right');

  // Chip de objetivo ativo (Missão Principal) no canto inferior esquerdo do canvas
  if (!settings || settings.showObjectiveHud) {
    const activeQ = getActiveMainQuest(state);
    const qTitle = pickLang(lang, activeQ.title, activeQ.titleEn);
    const qHint = pickLang(lang, activeQ.hint, activeQ.hintEn);
    const objStr = `${t(lang, 'hudObjectivePrefix')} ${qTitle} · ${qHint}`;
    ctx.font = '700 10px "Geist Mono", "Cascadia Mono", "Courier New", monospace';
    const measured = Math.ceil(ctx.measureText(objStr).width);
    const boxW = Math.min(SCREEN_W - 16, measured + 18);
    ctx.fillStyle = '#091022d4';
    ctx.fillRect(8, SCREEN_H - 26, boxW, 20);
    ctx.fillStyle = '#ffd847';
    ctx.fillRect(8, SCREEN_H - 26, 3, 20);
    drawText(ctx, objStr, 16, SCREEN_H - 21, '#eef5ff', 10);
  }

  // Badge de horário/clima (+ FPS opcional) no canto superior direito sob a barra
  const envBadge = `${t(lang, timeKey)} · ${t(lang, weatherKey)}${settings?.showFps ? ` · ${Math.round(fps)} FPS` : ''}`;
  ctx.font = '700 10px "Geist Mono", "Cascadia Mono", "Courier New", monospace';
  const envW = Math.ceil(ctx.measureText(envBadge).width) + 14;
  ctx.fillStyle = '#091022cc';
  ctx.fillRect(SCREEN_W - envW - 8, 33, envW, 18);
  drawText(ctx, envBadge, SCREEN_W - 14, 37, '#9ad9ff', 10, 'right');

  if (state.champion) {
    drawText(ctx, t(lang, 'hudChampion'), 10, 35, '#ffd847', 10);
  }
}

function drawStagePills(ctx, stages, x, y) {
  const labels = { atk: 'ATK', spAtk: 'ESP', def: 'DEF', spDef: 'D.E', spd: 'VEL' };
  let ox = x;
  for (const [k, val] of Object.entries(stages || {})) {
    if (!val) continue;
    const txt = `${labels[k] || k}${val > 0 ? `+${val}` : val}`;
    ctx.fillStyle = val > 0 ? '#1b4f9c' : '#7a222b';
    ctx.fillRect(ox, y, 42, 13);
    drawText(ctx, txt, ox + 21, y + 2, val > 0 ? '#a8e4ff' : '#ffb8be', 9, 'center', null);
    ox += 45;
    if (ox > x + 220) break;
  }
}

// === 4. TELA DE BATALHA POR TURNOS COM CÉU DINÂMICO, VFX E STATUS LEGÍVEIS ===
export function renderBattle(ctx, state, battle, tick, settings = null) {
  const lang = settings?.lang || 'pt-BR';
  const quality = settings ? getEffectiveQuality(settings) : getEffectiveQuality({ quality: 'high', shadows: true, weatherEffects: true, dynamicLighting: true, battleAnims: true, screenShake: true });
  const player = getActivePlayer(state, battle);
  const enemy = getActiveEnemy(battle);
  if (!player || !enemy) return;

  const eSp = getSpecies(enemy.speciesId);
  const pSp = getSpecies(player.speciesId);
  const region = getRegionAt(state.x, state.y);
  const timeInfo = computeTimeInfo(state.timeOfDay ?? 0.35, settings?.dayNightCycle || 'auto');

  ctx.save();
  // Screen shake controlado
  if (battle.shake && battle.shake > 0 && quality.screenShake) {
    const sx = Math.round(Math.sin(tick * 2.3) * battle.shake);
    const sy = Math.round(Math.cos(tick * 1.9) * battle.shake * 0.6);
    ctx.translate(sx, sy);
  }

  // Fundo temático adaptado à região, tipo de batalha e horário!
  const skyPal = getSkyPalette(region, timeInfo);
  const topCol = battle.kind === 'champion' || battle.kind === 'quarteto' ? '#1c103b'
    : battle.kind === 'gym' ? '#13274a'
    : battle.kind === 'legendary' ? '#121847'
    : skyPal.top;
  const botCol = battle.kind === 'champion' || battle.kind === 'quarteto' ? '#3f2270'
    : region.biome === 'deserto' ? '#9e5d2a'
    : region.biome === 'glacial' ? '#5e9ec2'
    : region.biome === 'pantano' ? '#3c2a54'
    : region.biome === 'caverna' ? '#4f433b'
    : region.biome === 'mistico' ? '#3b2e75'
    : skyPal.bot;

  const g = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  g.addColorStop(0, topCol);
  g.addColorStop(0.58, botCol);
  g.addColorStop(1, '#121c33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Estrelas à noite ou na Liga M
  if (timeInfo.isNight || battle.kind === 'champion' || battle.kind === 'quarteto' || battle.kind === 'legendary') {
    for (let i = 0; i < 24; i++) {
      if ((tick + i * 9) % 40 < 28) {
        ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : '#ffffff';
        ctx.fillRect((i * 71 + 13) % SCREEN_W, (i * 29 + 7) % 130, 2, 2);
      }
    }
  }

  // Plataformas dos Magnumons com sombras projetadas
  const platColor = region.biome === 'glacial' ? '#a8e8ff66'
    : region.biome === 'deserto' ? '#f2c16b66'
    : region.biome === 'pantano' ? '#8c62b866'
    : region.biome === 'mistico' || battle.kind === 'champion' ? '#7a6bff66'
    : '#7cd98466';

  ctx.fillStyle = '#00000048';
  ctx.beginPath(); ctx.ellipse(474, 186, 92, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = platColor;
  ctx.beginPath(); ctx.ellipse(474, 180, 84, 16, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#00000048';
  ctx.beginPath(); ctx.ellipse(174, 316, 106, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = platColor;
  ctx.beginPath(); ctx.ellipse(174, 310, 96, 18, 0, 0, Math.PI * 2); ctx.fill();

  // Animações de investida / impacto
  let eOffX = 0, eOffY = Math.round(Math.sin(tick * 0.1) * 3);
  let pOffX = 0, pOffY = Math.round(Math.sin(tick * 0.1 + 1.5) * 3);
  let hideEnemy = false;

  if (battle.anim && battle.anim.timer > 0) {
    const a = battle.anim;
    const prog = 1 - a.timer / (a.maxTimer || 30);
    if (a.type === 'hit_enemy') {
      eOffX = Math.round(Math.sin(a.timer * 1.7) * 9);
      pOffX = Math.round(Math.sin(prog * Math.PI) * 18); // lunge do atacante
    } else if (a.type === 'hit_player') {
      pOffX = Math.round(Math.sin(a.timer * 1.7) * 9);
      eOffX = -Math.round(Math.sin(prog * Math.PI) * 18);
    } else if (a.vfx === 'ball') {
      hideEnemy = a.timer < 28;
    }
  }

  // Inimigo ou M-Bola animada
  if (hideEnemy && battle.anim?.vfx === 'ball') {
    const a = battle.anim;
    const prog = 1 - a.timer / (a.maxTimer || 36);
    const arcX = prog < 0.28 ? 140 + (474 - 140) * (prog / 0.28) : 474;
    const arcY = prog < 0.28 ? 240 - Math.sin((prog / 0.28) * Math.PI) * 140 : 156;
    const wobble = prog >= 0.28 ? Math.round(Math.sin(tick * 0.55) * 7) : 0;
    drawMBall(ctx, arcX + wobble, arcY, 16, a.ballStyle || 'classic');
    if (a.caught && prog > 0.72) {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tick * 0.15;
        ctx.fillStyle = '#ffd847';
        ctx.fillRect(Math.round(474 + Math.cos(ang) * 26), Math.round(152 + Math.sin(ang) * 22), 5, 5);
      }
    }
  } else if (enemy.hp > 0) {
    ctx.drawImage(getMagnumonSprite(eSp), 410 + eOffX, 58 + eOffY, 128, 128);
    renderStatusAura(ctx, enemy, 474 + eOffX, 122 + eOffY, tick, quality);
  }

  // Jogador + Protagonista de costas
  if (player.hp > 0) {
    ctx.drawImage(getMagnumonSprite(pSp), 110 + pOffX, 184 + pOffY, 128, 128);
    renderStatusAura(ctx, player, 174 + pOffX, 248 + pOffY, tick, quality);
  }
  ctx.drawImage(getProtagonistSprite(true), 22, 240, 84, 84);

  // VFX exclusivos de golpes, flashes e popups flutuantes!
  renderBattleVfx(ctx, battle, tick, quality);

  // === HUD DO INIMIGO ===
  drawPanel(ctx, 18, 14, 304, 96, '#0c142be8', eSp.group === 'desafiador' ? '#f0713a' : '#4fa3ff');
  drawText(ctx, enemy.name, 30, 22, '#ffffff', 16);
  drawText(ctx, `${lang === 'en' ? 'Lv.' : 'Nv.'}${enemy.level}`, 310, 24, '#ffd847', 14, 'right');

  ctx.fillStyle = eSp.group === 'desafiador' ? '#f0713a' : '#34c77b';
  ctx.fillRect(30, 44, 88, 15);
  drawText(ctx, t(lang, `group_${eSp.group}`), 74, 46, '#091018', 10, 'center', null);
  let bx = 124;
  for (const tp of eSp.types) {
    ctx.fillStyle = TYPES[tp].color;
    ctx.fillRect(bx, 44, 42, 15);
    drawText(ctx, TYPES[tp].badge, bx + 21, 46, '#ffffff', 10, 'center', null);
    bx += 46;
  }
  if (enemy.status) {
    const st = STATUS_EFFECTS[enemy.status];
    ctx.fillStyle = st.color;
    ctx.fillRect(264, 44, 44, 15);
    drawText(ctx, st.short, 286, 46, '#ffffff', 10, 'center', null);
  }
  drawHpBar(ctx, 30, 66, 278, enemy.hp, enemy.maxHp);
  drawStagePills(ctx, battle.enemyStages, 30, 83);

  if (battle.enemyTeam.length > 1) {
    for (let i = 0; i < battle.enemyTeam.length; i++) {
      const alive = battle.enemyTeam[i].hp > 0;
      ctx.fillStyle = alive ? '#38b6ff' : '#475068';
      ctx.fillRect(310 - (battle.enemyTeam.length - i) * 14, 99, 9, 5);
    }
  }

  // === HUD DO JOGADOR ===
  drawPanel(ctx, 316, 214, 306, 118, '#0c142be8', '#ffd847');
  drawText(ctx, player.name, 328, 223, '#ffffff', 16);
  drawText(ctx, `${lang === 'en' ? 'Lv.' : 'Nv.'}${player.level}`, 610, 225, '#ffd847', 14, 'right');

  let pbx = 328;
  for (const tp of pSp.types) {
    ctx.fillStyle = TYPES[tp].color;
    ctx.fillRect(pbx, 245, 42, 15);
    drawText(ctx, TYPES[tp].badge, pbx + 21, 247, '#ffffff', 10, 'center', null);
    pbx += 46;
  }
  if (player.status) {
    const st = STATUS_EFFECTS[player.status];
    ctx.fillStyle = st.color;
    ctx.fillRect(564, 245, 44, 15);
    drawText(ctx, st.short, 586, 247, '#ffffff', 10, 'center', null);
  }
  drawHpBar(ctx, 328, 267, 280, player.hp, player.maxHp);
  drawText(ctx, `HP ${player.hp}/${player.maxHp}`, 328, 285, '#cce6ff', 12);

  // Barra de XP
  const xpPct = Math.max(0, Math.min(1, player.xp / Math.max(1, player.nextXp)));
  drawText(ctx, 'XP', 458, 286, '#7ed8ff', 10);
  ctx.fillStyle = '#1b2640';
  ctx.fillRect(480, 288, 128, 8);
  ctx.fillStyle = '#38d6ff';
  ctx.fillRect(480, 288, Math.round(128 * xpPct), 8);
  drawStagePills(ctx, battle.playerStages, 328, 304);

  ctx.restore();
}

function drawHpBar(ctx, x, y, w, hp, maxHp) {
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = '#1b2438';
  ctx.fillRect(x, y, w, 12);
  ctx.fillStyle = pct > 0.5 ? '#35d673' : pct > 0.22 ? '#f5c227' : '#f04848';
  ctx.fillRect(x + 2, y + 2, Math.round((w - 4) * pct), 8);
}

// === 5. MAPA-MÚNDI INTERATIVO ===
export function renderWorldMapOverlay(ctx, state, selectedIdx, tick, settings = null) {
  const lang = settings?.lang || 'pt-BR';
  ctx.fillStyle = '#091020f2';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawPanel(ctx, 18, 12, 604, 336, '#0f1930', '#ffd847');
  drawText(ctx, t(lang, 'worldMapTitle'), SCREEN_W / 2, 22, '#ffd847', 15, 'center');

  const ox = 42, oy = 50, mw = 556, mh = 212;
  const cols = {
    prado: '#4fb856', floresta: '#2c803b', costa: '#2d8ef0', faisca: '#d9b526',
    caverna: '#827163', deserto: '#e0a94c', pantano: '#5d427d', glacial: '#bce6fa',
    mistico: '#5e49ab', ilha: '#38b6ff'
  };
  for (const r of REGIONS) {
    const rx = ox + Math.round((r.x1 / MAP_W) * mw);
    const ry = oy + Math.round((r.y1 / MAP_H) * mh);
    const rw = Math.round(((r.x2 - r.x1 + 1) / MAP_W) * mw);
    const rh = Math.round(((r.y2 - r.y1 + 1) / MAP_H) * mh);
    ctx.fillStyle = cols[r.biome] || '#4fb856';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#0b1224';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, ry, rw, rh);
  }

  for (const g of GYM_LEADERS) {
    const gx = ox + Math.round((g.x / MAP_W) * mw);
    const gy = oy + Math.round((g.y / MAP_H) * mh);
    const won = state.badges.includes(g.badgeId);
    ctx.fillStyle = won ? '#4df593' : '#ffd847';
    ctx.fillRect(gx - 5, gy - 5, 10, 10);
  }

  const px = ox + Math.round((state.x / MAP_W) * mw);
  const py = oy + Math.round((state.y / MAP_H) * mh);
  if (Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#ff385c';
    ctx.fillRect(px - 5, py - 5, 10, 10);
  }

  const destinations = REGIONS.filter(r => r.fastTravel);
  const cur = destinations[selectedIdx % destinations.length];
  const visited = state.visitedRegions.includes(cur.id);
  const dx = ox + Math.round((cur.fastTravel.x / MAP_W) * mw);
  const dy = oy + Math.round((cur.fastTravel.y / MAP_H) * mh);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(dx - 10, dy - 10, 20, 20);

  drawText(ctx, `${getRegionName(cur, lang)} (${lang === 'en' ? 'Lv.' : 'Nv.'}${cur.lvMin}–${cur.lvMax})`, SCREEN_W / 2, 274, '#ffffff', 13, 'center');
  drawText(
    ctx,
    visited ? t(lang, 'worldMapGo') : t(lang, 'worldMapLocked'),
    SCREEN_W / 2, 296, visited ? '#7ef5a8' : '#ffb86b', 11, 'center'
  );
  drawText(ctx, t(lang, 'worldMapLegend'), SCREEN_W / 2, 318, '#9ec5ff', 11, 'center');
}

// === 6. HALL DA FAMA: MESTRE DOS MAGNUMONS! ===
export function renderHallOfFame(ctx, state, tick, settings = null) {
  const lang = settings?.lang || 'pt-BR';
  ctx.fillStyle = '#120d2e';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  for (let i = 0; i < 44; i++) {
    const cx = (i * 59 + tick * 2) % SCREEN_W;
    const cy = (i * 37 + tick) % SCREEN_H;
    ctx.fillStyle = ['#ffd847', '#38d6ff', '#ff6b9d', '#7ef5a8'][i % 4];
    ctx.fillRect(cx, cy, 4, 4);
  }
  drawPanel(ctx, 32, 18, 576, 68, '#1b1447ee', '#ffd847');
  drawText(ctx, t(lang, 'hallTitle'), SCREEN_W / 2, 28, '#ffd847', 22, 'center');
  drawText(ctx, t(lang, 'hallSubtitle'), SCREEN_W / 2, 58, '#e0f2ff', 12, 'center');

  ctx.drawImage(getProtagonistSprite(false), 264, 96, 112, 112);

  const team = (state.hallOfFameTeam?.length ? state.hallOfFameTeam : state.party).slice(0, 6);
  team.forEach((mon, i) => {
    const sp = getSpecies(mon.speciesId);
    const x = 36 + i * 96;
    const y = 216;
    ctx.drawImage(getMagnumonSprite(sp), x + 8, y, 72, 72);
    drawText(ctx, sp.name.slice(0, 10), x + 44, y + 74, '#ffffff', 10, 'center');
  });

  drawPanel(ctx, 64, 306, 512, 38, '#0d152be8', '#7ef5a8');
  drawText(ctx, t(lang, 'hallContinue'), SCREEN_W / 2, 319, '#7ef5a8', 12, 'center');
}
