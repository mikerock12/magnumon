// Renderizador Pixel Art 2D em 16:9 (640x360 interno — tiles/sprites em escala inteira 2x + texto nítido!)
// Desenha: Tela Título (com o protagonista + 3 iniciais do desenho de referência!),
// Mundo Aberto (120x90 contínuo), Tela de Batalha por Turnos, Mapa-Múndi e Hall da Fama.

import { MAP_W, MAP_H, getRegionAt, GYM_LEADERS, REGIONS } from '../data/world-data.js';
import { getSpecies, STARTER_IDS } from '../data/species.js';
import { TYPES, STATUS_EFFECTS, GROUPS } from '../data/types.js';
import {
  drawTile, getOverworldChar, getMagnumonSprite, getProtagonistSprite, drawMBall
} from './sprites.js';
import { getVisibleNpcs } from './overworld.js';
import { getActiveEnemy, getActivePlayer } from './battle.js';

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

// === 1. TELA TÍTULO (homenagem fiel ao desenho de referência!) ===
export function renderTitle(ctx, tick, hasSave) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  sky.addColorStop(0, '#0c1a47');
  sky.addColorStop(0.58, '#1a53c2');
  sky.addColorStop(1, '#2fa366');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  for (let i = 0; i < 32; i++) {
    const sx = (i * 67 + 19) % SCREEN_W;
    const sy = (i * 37 + 11) % 165;
    if ((tick + i * 7) % 44 < 30) {
      ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : '#ffffff';
      ctx.fillRect(sx, sy, 3, 3);
    }
  }

  // Gramado no rodapé
  ctx.fillStyle = '#2c8a45';
  ctx.fillRect(0, 276, SCREEN_W, 84);
  ctx.fillStyle = '#4ec464';
  ctx.fillRect(0, 276, SCREEN_W, 7);

  // Logo MAGNUMON
  drawPanel(ctx, 108, 16, 424, 68, '#0b142ee8', '#ffd847');
  drawText(ctx, 'MAGNUMON', SCREEN_W / 2, 23, '#ffd847', 36, 'center', '#1b2b7a');
  drawText(ctx, '164 MONSTRINHOS · 8 GINÁSIOS · QUARTETO DOS MAGNUM · LIGA M', SCREEN_W / 2, 64, '#8ee8ff', 10, 'center', '#080e24');

  // Protagonista à esquerda + os 3 Magnumons desenhados à direita!
  const bob = Math.round(Math.sin(tick * 0.08) * 3);
  const hero = getProtagonistSprite(false);
  ctx.fillStyle = '#00000038';
  ctx.fillRect(72, 276, 118, 10);
  ctx.drawImage(hero, 54, 126 + bob, 152, 152);

  const starters = STARTER_IDS.map(id => getSpecies(id));
  starters.forEach((sp, i) => {
    const monSprite = getMagnumonSprite(sp);
    const bounce = Math.round(Math.sin(tick * 0.1 + i * 1.4) * 4);
    const mx = 238 + i * 124;
    const my = 160 + bounce;
    ctx.fillStyle = '#00000038';
    ctx.fillRect(mx + 14, 274, 84, 8);
    ctx.drawImage(monSprite, mx, my, 112, 112);
    drawText(ctx, sp.name, mx + 56, 268, '#ffffff', 12, 'center');
  });

  // Faixa de chamada inferior
  const blink = Math.floor(tick / 24) % 2 === 0;
  drawPanel(ctx, 96, 294, 448, 52, '#0c142be8', blink ? '#ffd847' : '#4fa3ff');
  drawText(
    ctx,
    hasSave ? 'ENTER / CLIQUE: CONTINUAR JORNADA' : 'ENTER / CLIQUE: COMEÇAR AVENTURA',
    SCREEN_W / 2, 304, '#ffffff', 14, 'center'
  );
  drawText(ctx, 'MUNDO ABERTO PIXEL ART · 82 LEVES & 82 DESAFIADORES', SCREEN_W / 2, 325, '#9ad9ff', 11, 'center');
}

// === 2. ESCOLHA DO INICIAL NO LABORATÓRIO ===
export function renderStarterChoice(ctx, tick, selectedIdx) {
  ctx.fillStyle = '#111a33';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawPanel(ctx, 20, 14, 600, 62, '#0f2042', '#ffd847');
  drawText(ctx, 'LABORATÓRIO DO PROF. MAGNUS', SCREEN_W / 2, 22, '#ffd847', 17, 'center');
  drawText(ctx, 'Escolha seu primeiro Magnumon parceiro!', SCREEN_W / 2, 46, '#e6f2ff', 13, 'center');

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
  drawText(ctx, '◀ ▶ Escolher   |   Z / ENTER / Clique no botão: Confirmar', SCREEN_W / 2, 322, '#ffd847', 11, 'center');
}

// === 3. MUNDO ABERTO CONTÍNUO (escala 2x nítida -> 20 x 11.25 tiles visíveis) ===
export function renderOverworld(ctx, map, state, animPos, tick) {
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

  for (let ty = startRow; ty <= endRow; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      drawTile(ctx, map[ty * MAP_W + tx], tx * TILE - camX, ty * TILE - camY, tick);
    }
  }

  // NPCs visíveis no mundo
  const npcs = getVisibleNpcs(state);
  for (const n of npcs) {
    const sx = n.x * TILE - camX;
    const sy = n.y * TILE - camY;
    if (sx < -24 || sy < -24 || sx > vw + 24 || sy > vh + 24) continue;
    const sp = getOverworldChar(n.sprite || 'trainer_boy', 'down', Math.floor(tick / 30) % 2);
    ctx.fillStyle = '#00000044';
    ctx.fillRect(sx + 3, sy + 13, 10, 3);
    ctx.drawImage(sp, sx, sy);
  }

  // Protagonista
  const px = Math.round(animPos.x * TILE - camX);
  const py = Math.round(animPos.y * TILE - camY);
  const heroSprite = getOverworldChar('hero', state.dir, animPos.stepFrame);
  ctx.fillStyle = '#0000004c';
  ctx.fillRect(px + 3, py + 13, 10, 3);
  ctx.drawImage(heroSprite, px, py);

  ctx.restore();

  // Rótulos nítidos (em resolução nativa 640x360!) acima dos NPCs/Prédios
  for (const n of npcs) {
    const sx = (n.x * TILE - camX) * 2 + 16;
    const sy = (n.y * TILE - camY) * 2 - 15;
    if (sx < -40 || sy < 24 || sx > SCREEN_W + 40 || sy > SCREEN_H + 20) continue;
    if (n.kind === 'gym') {
      const won = state.badges.includes(n.badgeId);
      drawText(ctx, won ? '★ GIN' : 'GINÁSIO', sx, sy, won ? '#7ef5a8' : '#ffd847', 11, 'center');
    } else if (n.kind === 'center') {
      drawText(ctx, 'CENTRO M+', sx, sy, '#ff7aa2', 11, 'center');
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

  // Barra HUD superior super nítida
  const region = getRegionAt(state.x, state.y);
  ctx.fillStyle = '#091022e0';
  ctx.fillRect(0, 0, SCREEN_W, 28);
  ctx.fillStyle = '#3362c4';
  ctx.fillRect(0, 27, SCREEN_W, 2);
  drawText(ctx, region.name.toUpperCase(), 12, 8, '#ffd847', 12);
  const badgeText = `${state.badges.length}/8 INSÍGNIAS · ${state.dexCaught.length}/164 DEX · M$${state.money}`;
  drawText(ctx, badgeText, SCREEN_W - 12, 8, '#e0f0ff', 12, 'right');

  if (state.champion) {
    drawText(ctx, '★ MESTRE DOS MAGNUMONS', SCREEN_W - 12, 34, '#ffd847', 11, 'right');
  }
}

// === 4. TELA DE BATALHA POR TURNOS ===
export function renderBattle(ctx, state, battle, tick) {
  const player = getActivePlayer(state, battle);
  const enemy = getActiveEnemy(battle);
  if (!player || !enemy) return;

  const eSp = getSpecies(enemy.speciesId);
  const pSp = getSpecies(player.speciesId);

  const topCol = battle.kind === 'champion' || battle.kind === 'quarteto' ? '#1c1238'
    : battle.kind === 'gym' ? '#142a4d' : '#19466e';
  const botCol = battle.kind === 'champion' || battle.kind === 'quarteto' ? '#3a2266'
    : '#3a8c4e';
  const g = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Plataformas dos Magnumons
  ctx.fillStyle = '#00000038';
  ctx.beginPath(); ctx.ellipse(474, 184, 88, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7cd98466';
  ctx.beginPath(); ctx.ellipse(474, 180, 82, 16, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#00000038';
  ctx.beginPath(); ctx.ellipse(174, 314, 102, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7cd98466';
  ctx.beginPath(); ctx.ellipse(174, 310, 94, 18, 0, 0, Math.PI * 2); ctx.fill();

  // Animações
  let eOffX = 0, eOffY = Math.round(Math.sin(tick * 0.1) * 3);
  let pOffX = 0, pOffY = Math.round(Math.sin(tick * 0.1 + 1.5) * 3);
  let hideEnemy = false;

  if (battle.anim && battle.anim.timer > 0) {
    const a = battle.anim;
    if (a.type === 'hit_enemy') eOffX = Math.sin(a.timer * 1.6) * 8;
    if (a.type === 'hit_player') pOffX = Math.sin(a.timer * 1.6) * 8;
    if (a.type === 'ball') hideEnemy = a.timer < 24;
  }

  // Inimigo ou M-Bola
  if (hideEnemy && battle.anim?.type === 'ball') {
    const wobble = Math.round(Math.sin(tick * 0.5) * 6);
    drawMBall(ctx, 474 + wobble, 152, 16, battle.anim.ballStyle || 'classic');
  } else if (enemy.hp > 0) {
    ctx.drawImage(getMagnumonSprite(eSp), 410 + eOffX, 58 + eOffY, 128, 128);
  }

  // Jogador + Protagonista de costas
  if (player.hp > 0) {
    ctx.drawImage(getMagnumonSprite(pSp), 110 + pOffX, 184 + pOffY, 128, 128);
  }
  ctx.drawImage(getProtagonistSprite(true), 22, 240, 84, 84);

  // Partículas
  if (battle.anim && battle.anim.timer > 0 && battle.anim.particles) {
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + tick * 0.2;
      const rad = 52 - battle.anim.timer * 1.3;
      const cx = battle.anim.target === 'enemy' ? 474 : 174;
      const cy = battle.anim.target === 'enemy' ? 122 : 246;
      ctx.fillStyle = battle.anim.color || '#ffe86b';
      ctx.fillRect(Math.round(cx + Math.cos(ang) * rad), Math.round(cy + Math.sin(ang) * rad), 6, 6);
    }
  }

  // === HUD DO INIMIGO ===
  drawPanel(ctx, 18, 16, 304, 88, '#0c142be8', eSp.group === 'desafiador' ? '#f0713a' : '#4fa3ff');
  drawText(ctx, enemy.name, 30, 26, '#ffffff', 16);
  drawText(ctx, `Nv.${enemy.level}`, 310, 28, '#ffd847', 14, 'right');

  const grp = GROUPS[eSp.group];
  ctx.fillStyle = grp.color;
  ctx.fillRect(30, 48, 84, 15);
  drawText(ctx, eSp.group === 'desafiador' ? 'DESAFIADOR' : 'LEVE', 72, 50, '#091018', 10, 'center', null);
  let bx = 120;
  for (const t of eSp.types) {
    ctx.fillStyle = TYPES[t].color;
    ctx.fillRect(bx, 48, 42, 15);
    drawText(ctx, TYPES[t].badge, bx + 21, 50, '#ffffff', 10, 'center', null);
    bx += 48;
  }
  if (enemy.status) {
    const st = STATUS_EFFECTS[enemy.status];
    ctx.fillStyle = st.color;
    ctx.fillRect(264, 48, 44, 15);
    drawText(ctx, st.short, 286, 50, '#ffffff', 10, 'center', null);
  }
  drawHpBar(ctx, 30, 72, 278, enemy.hp, enemy.maxHp);

  if (battle.enemyTeam.length > 1) {
    for (let i = 0; i < battle.enemyTeam.length; i++) {
      const alive = battle.enemyTeam[i].hp > 0;
      ctx.fillStyle = alive ? '#38b6ff' : '#475068';
      ctx.fillRect(30 + i * 16, 90, 10, 6);
    }
  }

  // === HUD DO JOGADOR ===
  drawPanel(ctx, 316, 224, 306, 106, '#0c142be8', '#ffd847');
  drawText(ctx, player.name, 328, 234, '#ffffff', 16);
  drawText(ctx, `Nv.${player.level}`, 610, 236, '#ffd847', 14, 'right');

  let pbx = 328;
  for (const t of pSp.types) {
    ctx.fillStyle = TYPES[t].color;
    ctx.fillRect(pbx, 256, 42, 15);
    drawText(ctx, TYPES[t].badge, pbx + 21, 258, '#ffffff', 10, 'center', null);
    pbx += 48;
  }
  if (player.status) {
    const st = STATUS_EFFECTS[player.status];
    ctx.fillStyle = st.color;
    ctx.fillRect(564, 256, 44, 15);
    drawText(ctx, st.short, 586, 258, '#ffffff', 10, 'center', null);
  }
  drawHpBar(ctx, 328, 279, 280, player.hp, player.maxHp);
  drawText(ctx, `HP ${player.hp}/${player.maxHp}`, 328, 298, '#cce6ff', 12);

  // Barra de XP
  const xpPct = Math.max(0, Math.min(1, player.xp / Math.max(1, player.nextXp)));
  drawText(ctx, 'XP', 458, 299, '#7ed8ff', 10);
  ctx.fillStyle = '#1b2640';
  ctx.fillRect(480, 301, 128, 8);
  ctx.fillStyle = '#38d6ff';
  ctx.fillRect(480, 301, Math.round(128 * xpPct), 8);
}

function drawHpBar(ctx, x, y, w, hp, maxHp) {
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = '#1b2438';
  ctx.fillRect(x, y, w, 12);
  ctx.fillStyle = pct > 0.5 ? '#35d673' : pct > 0.22 ? '#f5c227' : '#f04848';
  ctx.fillRect(x + 2, y + 2, Math.round((w - 4) * pct), 8);
}

// === 5. MAPA-MÚNDI INTERATIVO ===
export function renderWorldMapOverlay(ctx, state, selectedIdx, tick) {
  ctx.fillStyle = '#091020f2';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawPanel(ctx, 18, 12, 604, 336, '#0f1930', '#ffd847');
  drawText(ctx, 'MAPA DE MAGNIA — VIAGEM RÁPIDA', SCREEN_W / 2, 22, '#ffd847', 15, 'center');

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

  drawText(ctx, `${cur.name} (Nv.${cur.lvMin}–${cur.lvMax})`, SCREEN_W / 2, 274, '#ffffff', 13, 'center');
  drawText(
    ctx,
    visited ? 'ENTER: Viajar para esta região   |   ESC: Voltar' : 'Explore a pé primeiro para liberar viagem rápida',
    SCREEN_W / 2, 296, visited ? '#7ef5a8' : '#ffb86b', 11, 'center'
  );
  drawText(ctx, '◀ ▶ Mudar destino   |   Quadrados dourados/verdes = 8 Ginásios', SCREEN_W / 2, 318, '#9ec5ff', 11, 'center');
}

// === 6. HALL DA FAMA: MESTRE DOS MAGNUMONS! ===
export function renderHallOfFame(ctx, state, tick) {
  ctx.fillStyle = '#120d2e';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  for (let i = 0; i < 44; i++) {
    const cx = (i * 59 + tick * 2) % SCREEN_W;
    const cy = (i * 37 + tick) % SCREEN_H;
    ctx.fillStyle = ['#ffd847', '#38d6ff', '#ff6b9d', '#7ef5a8'][i % 4];
    ctx.fillRect(cx, cy, 4, 4);
  }
  drawPanel(ctx, 32, 18, 576, 68, '#1b1447ee', '#ffd847');
  drawText(ctx, '★ MESTRE DOS MAGNUMONS ★', SCREEN_W / 2, 28, '#ffd847', 22, 'center');
  drawText(ctx, 'Você venceu o Quarteto dos Magnum e o Rival Kai na Liga M!', SCREEN_W / 2, 58, '#e0f2ff', 12, 'center');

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
  drawText(ctx, 'ENTER / CLIQUE: Continuar explorando e completar 164/164!', SCREEN_W / 2, 319, '#7ef5a8', 12, 'center');
}
