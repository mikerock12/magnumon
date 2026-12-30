// Motor de Efeitos Visuais (VFX) de Batalha para Magnumon 2.0
// Renderiza animações distintas por golpe/categoria, glow especial, auras de status,
// arremesso de M-Bola e números/rótulos flutuantes legíveis em pixel art.

import { TYPES } from '../data/types.js';

const ENEMY_CX = 474, ENEMY_CY = 122;
const PLAYER_CX = 174, PLAYER_CY = 248;

export function spawnBattlePopup(battle, target, text, color = '#ffffff') {
  if (!battle || !text) return;
  if (!Array.isArray(battle.popups)) battle.popups = [];
  const x = target === 'enemy' ? ENEMY_CX : PLAYER_CX;
  const y = target === 'enemy' ? 68 : 196;
  battle.popups.push({
    x: x + (battle.popups.length % 2 === 0 ? -6 : 10),
    y: y - (battle.popups.length % 3) * 14,
    text,
    color,
    life: 44,
    maxLife: 44
  });
}

export function triggerBattleVfx(battle, ev, quality) {
  if (!battle) return;
  const target = ev.target || 'enemy';
  const attacker = target === 'enemy' ? 'player' : 'enemy';

  if (ev.popup) {
    spawnBattlePopup(battle, target, ev.popup, ev.popupColor || '#ffffff');
  }

  if (ev.ballStyle) {
    battle.anim = {
      type: 'ball',
      vfx: 'ball',
      ballStyle: ev.ballStyle,
      target: 'enemy',
      caught: Boolean(ev.caught),
      timer: 36,
      maxTimer: 36
    };
    return;
  }

  if (ev.hitShake && quality.screenShake) {
    battle.shake = ev.hitShake;
  }

  if (ev.anim || ev.vfx) {
    const typeCol = ev.moveType ? TYPES[ev.moveType] : null;
    const primary = ev.anim === 'restauratorio' ? '#4df593'
      : ev.anim === 'assistencial' ? '#5cb8ff'
      : typeCol?.color || '#ffe86b';
    const secondary = ev.anim === 'restauratorio' ? '#c8ffe4'
      : ev.anim === 'assistencial' ? '#d4eeff'
      : typeCol?.light || '#ffffff';

    battle.anim = {
      type: ev.anim === 'ofensivo' ? (target === 'player' ? 'hit_player' : 'hit_enemy') : (ev.anim || 'vfx'),
      vfx: ev.vfx || 'impact',
      target,
      attacker,
      color: primary,
      light: secondary,
      isSpecial: Boolean(ev.isSpecial || ev.anim === 'especial'),
      timer: 30,
      maxTimer: 30
    };

    if ((ev.isSpecial || ev.crit || ev.eff > 1) && quality.battleParticles > 0) {
      battle.flash = { color: secondary, alpha: ev.crit ? 0.32 : 0.18 };
    }
  } else if (ev.damage && !battle.anim) {
    battle.anim = {
      type: target === 'player' ? 'hit_player' : 'hit_enemy',
      vfx: 'impact',
      target,
      attacker,
      color: '#ff7043',
      light: '#ffe86b',
      timer: 18,
      maxTimer: 18
    };
  }
}

export function stepBattleVfx(battle) {
  if (!battle) return;
  if (battle.anim && battle.anim.timer > 0) {
    battle.anim.timer--;
    if (battle.anim.timer <= 0) battle.anim = null;
  }
  if (battle.shake && battle.shake > 0) {
    battle.shake = Math.max(0, battle.shake - 0.8);
  }
  if (battle.flash && battle.flash.alpha > 0) {
    battle.flash.alpha = Math.max(0, battle.flash.alpha - 0.025);
    if (battle.flash.alpha <= 0) battle.flash = null;
  }
  if (Array.isArray(battle.popups) && battle.popups.length) {
    for (const p of battle.popups) {
      p.y -= 0.7;
      p.life--;
    }
    battle.popups = battle.popups.filter(p => p.life > 0);
  }
}

// Auras sutis nos Magnumons afetados por status (Envenenado, Queimando, Paralisado, Congelado)
export function renderStatusAura(ctx, mon, cx, cy, tick, quality) {
  if (!mon || !mon.status || mon.hp <= 0 || quality.battleParticles <= 0) return;
  const count = quality.battleParticles >= 16 ? 5 : 3;

  ctx.save();
  if (mon.status === 'queimando') {
    for (let i = 0; i < count; i++) {
      const phase = ((tick * 0.07 + i * 0.21) % 1);
      const x = cx - 28 + ((i * 19 + tick) % 56);
      const y = cy + 28 - phase * 58;
      ctx.fillStyle = phase < 0.5 ? '#ff7024' : '#ffe35c';
      ctx.fillRect(Math.round(x), Math.round(y), 4, 4);
    }
  } else if (mon.status === 'envenenado') {
    for (let i = 0; i < count; i++) {
      const phase = ((tick * 0.05 + i * 0.24) % 1);
      const x = cx - 26 + Math.sin(tick * 0.08 + i * 2) * 26;
      const y = cy + 24 - phase * 54;
      ctx.fillStyle = i % 2 === 0 ? '#a84fd4' : '#e09eff';
      ctx.fillRect(Math.round(x), Math.round(y), 5, 5);
    }
  } else if (mon.status === 'paralisado') {
    if (tick % 14 < 6) {
      ctx.strokeStyle = '#ffe847';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy - 18);
      ctx.lineTo(cx - 18, cy - 4);
      ctx.lineTo(cx - 26, cy + 10);
      ctx.moveTo(cx + 30, cy - 14);
      ctx.lineTo(cx + 18, cy + 2);
      ctx.lineTo(cx + 28, cy + 16);
      ctx.stroke();
    }
  } else if (mon.status === 'congelado') {
    ctx.fillStyle = '#8ef0ff38';
    ctx.fillRect(cx - 38, cy - 34, 76, 72);
    ctx.strokeStyle = '#a8f8ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 38, cy - 34, 76, 72);
    ctx.fillStyle = '#ffffff99';
    ctx.fillRect(cx - 32, cy - 28, 12, 4);
    ctx.fillRect(cx + 16, cy + 18, 14, 4);
  }
  ctx.restore();
}

export function renderBattleVfx(ctx, battle, tick, quality) {
  if (!battle) return;

  // Flash de tela para golpes especiais e críticos
  if (battle.flash && battle.flash.alpha > 0) {
    ctx.save();
    ctx.globalAlpha = battle.flash.alpha;
    ctx.fillStyle = battle.flash.color;
    ctx.fillRect(0, 0, 640, 360);
    ctx.restore();
  }

  const a = battle.anim;
  if (a && a.timer > 0 && a.vfx !== 'ball' && quality.battleParticles > 0) {
    const p = 1 - a.timer / (a.maxTimer || 30); // 0 -> 1
    const tx = a.target === 'enemy' ? ENEMY_CX : PLAYER_CX;
    const ty = a.target === 'enemy' ? ENEMY_CY : PLAYER_CY;
    const ax = a.attacker === 'enemy' ? ENEMY_CX : PLAYER_CX;
    const ay = a.attacker === 'enemy' ? ENEMY_CY : PLAYER_CY;
    const col = a.color || '#ffe86b';
    const light = a.light || '#ffffff';
    const density = quality.battleParticles;

    ctx.save();

    // Glow radial para golpes especiais, cura ou aura!
    if (a.isSpecial || a.vfx === 'heal' || a.vfx === 'cleanse' || a.vfx === 'aura' || a.vfx === 'meteor' || a.vfx === 'bolt') {
      const gx = (a.vfx === 'heal' || a.vfx === 'cleanse' || a.vfx === 'aura') ? tx : tx;
      const gy = ty;
      const rad = 34 + Math.sin(p * Math.PI) * 58;
      const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
      grad.addColorStop(0, `${light}aa`);
      grad.addColorStop(0.55, `${col}55`);
      grad.addColorStop(1, '#00000000');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    switch (a.vfx) {
      case 'slash':
      case 'claw': {
        const count = a.vfx === 'claw' ? 3 : 2;
        ctx.strokeStyle = light;
        ctx.lineWidth = 4;
        for (let i = 0; i < count; i++) {
          const off = (i - 1) * 16;
          const prog = Math.min(1, p * 1.6);
          ctx.beginPath();
          ctx.moveTo(tx - 38 + off, ty - 34);
          ctx.lineTo(tx - 38 + off + 76 * prog, ty - 34 + 68 * prog);
          ctx.stroke();
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let i = 0; i < count; i++) {
          const off = (i - 1) * 16;
          const prog = Math.min(1, p * 1.6);
          ctx.beginPath();
          ctx.moveTo(tx - 34 + off, ty - 30);
          ctx.lineTo(tx - 34 + off + 72 * prog, ty - 30 + 64 * prog);
          ctx.stroke();
        }
        break;
      }

      case 'bite': {
        const gap = Math.max(0, (1 - Math.sin(p * Math.PI)) * 34);
        ctx.fillStyle = '#ffffff';
        for (let i = -2; i <= 2; i++) {
          ctx.fillRect(tx + i * 14 - 4, ty - 34 + (34 - gap) * 0.5, 8, 12);
          ctx.fillRect(tx + i * 14 - 4, ty + 22 - (34 - gap) * 0.5, 8, 12);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tx, ty, 16 + p * 36, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'punch':
      case 'impact': {
        const rad = 12 + p * 54;
        ctx.strokeStyle = light;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(tx, ty, rad, 0, Math.PI * 2);
        ctx.stroke();
        const sparks = Math.min(12, density);
        for (let i = 0; i < sparks; i++) {
          const ang = (i / sparks) * Math.PI * 2;
          const r = 10 + p * 64;
          ctx.fillStyle = i % 2 === 0 ? light : col;
          ctx.fillRect(Math.round(tx + Math.cos(ang) * r) - 3, Math.round(ty + Math.sin(ang) * r) - 3, 6, 6);
        }
        break;
      }

      case 'quake': {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        for (let i = -2; i <= 2; i++) {
          const rx = tx + i * 24;
          const ry = ty + 38 - Math.sin(p * Math.PI) * (24 + Math.abs(i) * 6);
          ctx.fillStyle = i % 2 === 0 ? col : light;
          ctx.fillRect(rx - 6, ry, 12, 12);
        }
        ctx.beginPath();
        ctx.moveTo(tx - 64, ty + 44);
        ctx.lineTo(tx - 24, ty + 36);
        ctx.lineTo(tx + 12, ty + 46);
        ctx.lineTo(tx + 64, ty + 38);
        ctx.stroke();
        break;
      }

      case 'beam': {
        const bx = ax + (tx - ax) * Math.min(1, p * 1.5);
        const by = ay + (ty - ay) * Math.min(1, p * 1.5);
        ctx.strokeStyle = col;
        ctx.lineWidth = 18 * Math.sin(p * Math.PI) + 4;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.strokeStyle = light;
        ctx.lineWidth = 6 * Math.sin(p * Math.PI) + 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        break;
      }

      case 'orb': {
        const ox = ax + (tx - ax) * p;
        const oy = ay + (ty - ay) * p - Math.sin(p * Math.PI) * 32;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = light;
        ctx.beginPath(); ctx.arc(ox - 3, oy - 3, 9, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 6; i++) {
          const ang = tick * 0.3 + i;
          ctx.fillStyle = light;
          ctx.fillRect(Math.round(ox + Math.cos(ang) * 24), Math.round(oy + Math.sin(ang) * 24), 4, 4);
        }
        break;
      }

      case 'bolt': {
        ctx.strokeStyle = light;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(tx - 12, 0);
        ctx.lineTo(tx + 14, ty * 0.35);
        ctx.lineTo(tx - 18, ty * 0.65);
        ctx.lineTo(tx + 10, ty * 0.85);
        ctx.lineTo(tx, ty + 20);
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.stroke();
        for (let i = 0; i < Math.min(12, density); i++) {
          const ang = (i / 12) * Math.PI * 2 + tick * 0.4;
          const r = 14 + p * 50;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffe847';
          ctx.fillRect(Math.round(tx + Math.cos(ang) * r), Math.round(ty + Math.sin(ang) * r), 5, 5);
        }
        break;
      }

      case 'flame': {
        const count = Math.min(18, density);
        for (let i = 0; i < count; i++) {
          const frac = Math.min(1, p * 1.4 - (i * 0.025));
          if (frac < 0) continue;
          const fx = ax + (tx - ax) * frac + Math.sin(tick * 0.4 + i) * 18;
          const fy = ay + (ty - ay) * frac + Math.cos(tick * 0.3 + i) * 14 - frac * 14;
          ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : i % 2 === 0 ? '#ff7b24' : '#ef3b1d';
          ctx.fillRect(Math.round(fx) - 5, Math.round(fy) - 5, 10, 10);
        }
        break;
      }

      case 'wave': {
        const count = Math.min(18, density);
        for (let i = 0; i < count; i++) {
          const frac = Math.min(1, p * 1.3 - i * 0.02);
          if (frac < 0) continue;
          const wx = ax + (tx - ax) * frac + Math.cos(i * 1.1) * 18;
          const wy = ay + (ty - ay) * frac - Math.sin(frac * Math.PI) * 34 + (i % 4) * 6;
          ctx.fillStyle = i % 2 === 0 ? '#38b6ff' : '#bdf4ff';
          ctx.fillRect(Math.round(wx) - 4, Math.round(wy) - 4, 8, 8);
        }
        ctx.strokeStyle = '#7ef5ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(tx, ty + 24, 24 + p * 46, 10 + p * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'blizzard': {
        const count = Math.min(20, density);
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + p * 4.5;
          const rad = 58 * (1 - p * 0.5) + (i % 3) * 10;
          const sx = tx + Math.cos(ang) * rad;
          const sy = ty + Math.sin(ang) * rad * 0.7;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#6be6ff';
          ctx.fillRect(Math.round(sx) - 3, Math.round(sy) - 3, 7, 7);
        }
        break;
      }

      case 'spore':
      case 'toxic': {
        const count = Math.min(16, density);
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + p * 2;
          const r = 10 + p * 54;
          const sx = tx + Math.cos(ang) * r;
          const sy = ty + Math.sin(ang) * r * 0.8 - p * 14;
          ctx.fillStyle = i % 2 === 0 ? col : light;
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + (i % 3) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'psychic': {
        for (let r = 0; r < 3; r++) {
          const radius = ((p * 74 + r * 24) % 74) + 8;
          ctx.strokeStyle = r % 2 === 0 ? col : light;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(tx, ty, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }

      case 'shadow': {
        const count = Math.min(16, density);
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 - p * 5;
          const r = 56 * (1 - p * 0.65);
          ctx.fillStyle = i % 2 === 0 ? '#2b1b47' : '#a86bf5';
          ctx.fillRect(Math.round(tx + Math.cos(ang) * r) - 5, Math.round(ty + Math.sin(ang) * r) - 5, 10, 10);
        }
        break;
      }

      case 'meteor': {
        for (let i = 0; i < 4; i++) {
          const prog = Math.min(1, p * 1.4 - i * 0.12);
          if (prog < 0) continue;
          const mx = tx - 70 + i * 32 + prog * 54;
          const my = -20 + prog * (ty + 30);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = light;
          ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
        }
        if (p > 0.55) {
          ctx.strokeStyle = light;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(tx, ty, (p - 0.55) * 150, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }

      case 'heal':
      case 'cleanse': {
        const count = Math.min(14, density);
        for (let i = 0; i < count; i++) {
          const hx = tx - 40 + ((i * 23) % 80);
          const hy = ty + 38 - ((p * 86 + i * 11) % 86);
          ctx.fillStyle = i % 2 === 0 ? '#4df593' : '#d8ffea';
          // Pequena cruz brilhante de cura
          ctx.fillRect(Math.round(hx), Math.round(hy) - 3, 2, 8);
          ctx.fillRect(Math.round(hx) - 3, Math.round(hy), 8, 2);
        }
        break;
      }

      case 'shield': {
        ctx.strokeStyle = '#6be6ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(tx, ty, 44 + Math.sin(p * Math.PI) * 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#6be6ff28';
        ctx.fill();
        break;
      }

      case 'speed': {
        ctx.strokeStyle = '#ffe86b';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const y = ty - 34 + i * 14;
          const x = tx - 60 + p * 80 + (i % 2) * 14;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 42, y);
          ctx.stroke();
        }
        break;
      }

      default: { // aura / boost
        for (let i = 0; i < 5; i++) {
          const x = tx - 36 + i * 18;
          const h = 24 + Math.sin(p * Math.PI) * 52;
          ctx.fillStyle = i % 2 === 0 ? col : light;
          ctx.fillRect(x, Math.round(ty + 36 - h), 6, Math.round(h));
        }
        break;
      }
    }

    ctx.restore();
  }

  // Popups flutuantes (dano, cura, boosts, crítico)
  if (Array.isArray(battle.popups) && battle.popups.length) {
    ctx.save();
    ctx.font = '800 15px "Geist Mono", "Cascadia Mono", "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of battle.popups) {
      ctx.globalAlpha = Math.min(1, pop.life / 14);
      ctx.fillStyle = '#070b18';
      ctx.fillText(pop.text, Math.round(pop.x) + 2, Math.round(pop.y) + 2);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.restore();
  }
}
