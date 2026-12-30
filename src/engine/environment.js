// Motor de Ambiente, Clima, Ciclo Dia/Noite, Sombras Dinâmicas e Iluminação
// Mantém alta performance em HTML5 Canvas puro, respeitando presets de qualidade (Baixa/Média/Alta).

import { MAP_W, MAP_H, T, STREETLAMPS, GYM_LEADERS, INTERACTABLES } from '../data/world-data.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t))
  ];
}

// Calcula estado suave do ciclo Dia/Noite a partir de timeOfDay (0..1) e configuração do jogador
// 0.00-0.20 Noite, 0.20-0.30 Alvorada, 0.30-0.68 Dia, 0.68-0.80 Entardecer, 0.80-1.00 Noite
export function computeTimeInfo(timeOfDay, cycleMode = 'auto') {
  let tod = ((timeOfDay || 0.35) % 1 + 1) % 1;
  if (cycleMode === 'day') tod = 0.45;
  else if (cycleMode === 'sunset') tod = 0.74;
  else if (cycleMode === 'night') tod = 0.92;

  let phase = 'day';
  let darkness = 0; // 0 = dia pleno, 1 = noite plena
  let tint = [0, 0, 0];
  let tintAlpha = 0;
  let shadowAngleX = 0; // deslocamento dinâmico da sombra conforme posição do sol

  if (tod < 0.20 || tod >= 0.84) {
    phase = 'night';
    darkness = 1;
    tint = [10, 18, 52];
    tintAlpha = 0.46;
    shadowAngleX = 0.4;
  } else if (tod < 0.30) {
    phase = 'dawn';
    const k = (tod - 0.20) / 0.10; // 0 -> 1 (noite -> manhã)
    darkness = 1 - k;
    tint = lerpRgb([14, 22, 56], [255, 160, 110], k);
    tintAlpha = lerp(0.44, 0.14, k);
    shadowAngleX = lerp(-2.4, -1.6, k);
  } else if (tod < 0.68) {
    phase = 'day';
    const k = (tod - 0.30) / 0.38;
    darkness = 0;
    tint = [255, 245, 220];
    tintAlpha = 0.02;
    shadowAngleX = lerp(-1.6, 1.8, k);
  } else {
    phase = 'sunset';
    const k = (tod - 0.68) / 0.16; // 0 -> 1 (tarde -> anoitecer)
    darkness = k;
    if (k < 0.55) {
      const s = k / 0.55;
      tint = lerpRgb([255, 196, 110], [235, 92, 58], s);
      tintAlpha = lerp(0.06, 0.28, s);
    } else {
      const s = (k - 0.55) / 0.45;
      tint = lerpRgb([235, 92, 58], [10, 18, 52], s);
      tintAlpha = lerp(0.28, 0.46, s);
    }
    shadowAngleX = lerp(1.8, 2.6, k);
  }

  return {
    tod,
    phase, // 'dawn' | 'day' | 'sunset' | 'night'
    darkness,
    isNight: darkness > 0.45,
    tint,
    tintAlpha,
    shadowAngleX
  };
}

// Cor do céu para batalhas / horizonte conforme região e horário
export function getSkyPalette(region, timeInfo) {
  const r = region || { skyDay: '#3588e8', skySunset: '#e8784a', skyNight: '#0d1738' };
  if (timeInfo.phase === 'night') return { top: r.skyNight || '#0c1638', bot: '#1e2c59' };
  if (timeInfo.phase === 'sunset' || timeInfo.phase === 'dawn') {
    return { top: r.skySunset || '#e8784a', bot: '#3e3066' };
  }
  return { top: r.skyDay || '#2d82d6', bot: '#56a86a' };
}

// Desenha sombra dinâmica projetada no chão por herói / NPCs (escala 1x lógica)
export function drawDynamicShadow(ctx, x, y, w, h, timeInfo, quality) {
  if (!quality.shadows) {
    // Sombra mínima ultra-leve na qualidade baixa
    ctx.fillStyle = '#00000030';
    ctx.fillRect(x + 3, y + 13, 10, 2);
    return;
  }
  const skew = timeInfo.shadowAngleX * 1.1;
  const alpha = timeInfo.isNight ? 0.22 : 0.34;
  ctx.save();
  ctx.fillStyle = `rgba(6, 10, 24, ${alpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(
    x + w * 0.5 + skew,
    y + h - 1.5,
    w * 0.38 + Math.abs(skew) * 0.25,
    2.6,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();
}

// Renderiza clima específico da região em tela nativa (640x360)
export function renderWeather(ctx, region, timeInfo, tick, quality, camX, camY) {
  const count = quality.weatherParticles;
  if (count <= 0) return;

  const weather = region?.weather || 'clear';
  ctx.save();

  if (weather === 'rain' || weather === 'storm') {
    const isStorm = weather === 'storm';
    const drops = isStorm ? count : Math.floor(count * 0.65);
    ctx.strokeStyle = isStorm ? 'rgba(170, 220, 255, 0.55)' : 'rgba(175, 225, 255, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < drops; i++) {
      const rx = ((i * 73 + tick * (isStorm ? 5 : 3) - camX * 1.5) % 680 + 680) % 680 - 20;
      const ry = ((i * 47 + tick * (isStorm ? 12 : 8) - camY * 1.5) % 380 + 380) % 380 - 10;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - (isStorm ? 5 : 3), ry + (isStorm ? 13 : 9));
    }
    ctx.stroke();

    // Relâmpago suave periódico em Cidade Faísca
    if (isStorm && quality.lighting) {
      const flashCycle = tick % 260;
      if (flashCycle === 4 || flashCycle === 5 || flashCycle === 9) {
        ctx.fillStyle = flashCycle === 9 ? 'rgba(220, 240, 255, 0.18)' : 'rgba(230, 245, 255, 0.28)';
        ctx.fillRect(0, 0, 640, 360);
      }
    }
  } else if (weather === 'snow') {
    for (let i = 0; i < count; i++) {
      const sx = ((i * 59 + Math.sin(tick * 0.03 + i) * 18 + tick * 0.6 - camX) % 650 + 650) % 650 - 5;
      const sy = ((i * 41 + tick * (1.2 + (i % 3) * 0.45) - camY) % 370 + 370) % 370 - 5;
      const sz = (i % 3 === 0) ? 3 : 2;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(195, 238, 255, 0.72)';
      ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
    }
  } else if (weather === 'fog') {
    // Camadas suaves de neblina no Pântano Nebuloso
    const bands = quality.weatherParticles >= 40 ? 4 : 2;
    for (let i = 0; i < bands; i++) {
      const fx = ((tick * (0.4 + i * 0.15) + i * 190) % 840) - 200;
      const fy = 45 + i * 78;
      const grad = ctx.createRadialGradient(fx + 140, fy + 28, 12, fx + 140, fy + 28, 150);
      grad.addColorStop(0, 'rgba(182, 160, 224, 0.22)');
      grad.addColorStop(1, 'rgba(182, 160, 224, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 20, fy - 110, 320, 240);
    }
    // Esporos luminosos do pântano à noite
    for (let i = 0; i < Math.floor(count * 0.35); i++) {
      const sx = ((i * 89 + Math.sin(tick * 0.04 + i) * 24) % 640 + 640) % 640;
      const sy = ((i * 53 - tick * 0.4) % 360 + 360) % 360;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 130, 255, 0.65)' : 'rgba(124, 245, 166, 0.55)';
      ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
    }
  } else if (weather === 'embers') {
    // Brasas subindo no Deserto Âmbar / Vulcão
    for (let i = 0; i < Math.floor(count * 0.55); i++) {
      const ex = ((i * 83 + Math.sin(tick * 0.05 + i) * 22 - camX) % 640 + 640) % 640;
      const ey = ((i * 61 - tick * (0.9 + (i % 3) * 0.3) - camY) % 360 + 360) % 360;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 158, 56, 0.8)' : 'rgba(255, 232, 107, 0.75)';
      ctx.fillRect(Math.round(ex), Math.round(ey), 2 + (i % 2), 2 + (i % 2));
    }
  } else if (weather === 'aurora') {
    // Faixa suave de aurora + partículas estelares no Vale Místico & Ilha
    if (quality.lighting) {
      const grad = ctx.createLinearGradient(0, 28, 640, 120);
      const shift = Math.sin(tick * 0.015) * 0.12;
      grad.addColorStop(0, `rgba(62, 230, 255, ${(0.09 + shift * 0.25).toFixed(3)})`);
      grad.addColorStop(0.5, 'rgba(168, 102, 255, 0.14)');
      grad.addColorStop(1, 'rgba(98, 255, 176, 0.09)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 28, 640, 110);
    }
    for (let i = 0; i < Math.floor(count * 0.45); i++) {
      const ax = ((i * 97 + Math.sin(tick * 0.03 + i) * 14) % 640 + 640) % 640;
      const ay = ((i * 43 - tick * 0.35) % 360 + 360) % 360;
      if ((tick + i * 9) % 36 < 26) {
        ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : i % 2 === 0 ? '#7ef5ff' : '#d699ff';
        ctx.fillRect(Math.round(ax), Math.round(ay), 2, 2);
      }
    }
  } else if (weather === 'cave') {
    // Cintilação sutil de cristais na Caverna
    for (let i = 0; i < Math.floor(count * 0.3); i++) {
      if ((tick + i * 13) % 48 < 18) {
        const cx = (i * 101 + 29) % 640;
        const cy = (i * 67 + 41) % 360;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(126, 245, 255, 0.7)' : 'rgba(200, 150, 255, 0.65)';
        ctx.fillRect(cx, cy, 2, 2);
      }
    }
  } else if (quality.ambientMotes) {
    // Clima limpo: pétalas/pólen de dia, vaga-lumes dourados à noite!
    const motes = Math.floor(count * 0.3);
    for (let i = 0; i < motes; i++) {
      const mx = ((i * 91 + tick * 0.35 + Math.sin(tick * 0.03 + i) * 16) % 640 + 640) % 640;
      const my = ((i * 57 + Math.cos(tick * 0.04 + i) * 12) % 340 + 340) % 340 + 20;
      if (timeInfo.isNight) {
        if ((tick + i * 11) % 40 < 28) {
          ctx.fillStyle = 'rgba(255, 240, 118, 0.85)';
          ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
        }
      } else {
        ctx.fillStyle = 'rgba(255, 255, 230, 0.45)';
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      }
    }
  }

  ctx.restore();
}

function drawGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(0,0,0,0)') {
  if (x < -radius || y < -radius || x > 640 + radius || y > 360 + radius) return;
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

// Aplica tonalização de dia/noite, escuridão de caverna e fontes de luz dinâmicas (640x360)
export function renderLightingOverlay(ctx, map, state, animPos, region, timeInfo, tick, quality, camX, camY) {
  const isCave = region?.biome === 'caverna';
  const baseAlpha = isCave
    ? Math.max(0.28, timeInfo.tintAlpha * 0.9)
    : timeInfo.tintAlpha;

  // 1. Tonalização suave de dia/entardecer/noite (mesmo em qualidade Baixa, super leve!)
  if (baseAlpha > 0.01) {
    const [r, g, b] = isCave && !timeInfo.isNight ? [20, 16, 36] : timeInfo.tint;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${baseAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, 640, 360);
  }

  if (!quality.lighting) return;

  const TILE = 16;
  const pulse = 1 + Math.sin(tick * 0.08) * 0.08;
  const lightStrength = isCave ? 0.9 : Math.max(0.18, timeInfo.darkness);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 2. Luzes dos Centros Magnumon (calor rosado/dourado), M-Marts (ciano) e Liga M (ouro)
  for (const it of INTERACTABLES) {
    const sx = (it.x * TILE - camX) * 2 + 16;
    const sy = (it.y * TILE - camY) * 2 - 4;
    if (sx < -120 || sy < -120 || sx > 760 || sy > 480) continue;
    if (it.type === 'center') {
      drawGlow(ctx, sx, sy, 62 * pulse, `rgba(255, 130, 165, ${(0.34 * lightStrength).toFixed(2)})`);
    } else if (it.type === 'mart' || it.type === 'lab') {
      drawGlow(ctx, sx, sy, 56 * pulse, `rgba(90, 200, 255, ${(0.30 * lightStrength).toFixed(2)})`);
    } else if (it.type === 'liga' || it.type === 'legendary') {
      drawGlow(ctx, sx, sy, 84 * pulse, `rgba(255, 218, 86, ${(0.38 * Math.max(0.4, lightStrength)).toFixed(2)})`);
    }
  }

  // 3. Brilho dourado nos 8 Ginásios
  for (const g of GYM_LEADERS) {
    const sx = (g.x * TILE - camX) * 2 + 16;
    const sy = (g.y * TILE - camY) * 2 - 6;
    if (sx < -100 || sy < -100 || sx > 740 || sy > 460) continue;
    drawGlow(ctx, sx, sy, 66 * pulse, `rgba(255, 214, 92, ${(0.32 * lightStrength).toFixed(2)})`);
  }

  // 4. Lampiões urbanos (acendem ao entardecer e à noite!)
  if (timeInfo.darkness > 0.25 || isCave) {
    for (const lamp of STREETLAMPS) {
      const sx = (lamp.x * TILE - camX) * 2 + 16;
      const sy = (lamp.y * TILE - camY) * 2 + 6;
      if (sx < -80 || sy < -80 || sx > 720 || sy > 440) continue;
      drawGlow(ctx, sx, sy, 54 * pulse, `rgba(255, 214, 120, ${(0.42 * lightStrength).toFixed(2)})`);
    }
  }

  // 5. Brilho incandescente de tiles de Lava visíveis na tela!
  const startCol = Math.max(0, Math.floor(camX / TILE));
  const endCol = Math.min(MAP_W - 1, Math.ceil((camX + 320) / TILE));
  const startRow = Math.max(0, Math.floor(camY / TILE));
  const endRow = Math.min(MAP_H - 1, Math.ceil((camY + 180) / TILE));
  for (let ty = startRow; ty <= endRow; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      const tile = map[ty * MAP_W + tx];
      if (tile === T.LAVA) {
        const sx = (tx * TILE - camX) * 2 + 16;
        const sy = (ty * TILE - camY) * 2 + 16;
        drawGlow(ctx, sx, sy, 44 * pulse, 'rgba(255, 110, 32, 0.34)');
      } else if (tile === T.MYSTIC_WILD && (tx + ty) % 4 === 0) {
        const sx = (tx * TILE - camX) * 2 + 16;
        const sy = (ty * TILE - camY) * 2 + 16;
        drawGlow(ctx, sx, sy, 32 * pulse, `rgba(120, 224, 255, ${(0.22 * Math.max(0.35, lightStrength)).toFixed(2)})`);
      }
    }
  }

  // 6. Lanterna Cristalina do jogador (ilumina ao redor à noite ou em cavernas!)
  if ((timeInfo.darkness > 0.35 || isCave) && (state.bag?.lanterna_cristal || timeInfo.isNight)) {
    const px = (animPos.x * TILE - camX) * 2 + 16;
    const py = (animPos.y * TILE - camY) * 2 + 16;
    const hasLantern = Boolean(state.bag?.lanterna_cristal);
    drawGlow(
      ctx,
      px,
      py,
      (hasLantern ? 92 : 52) * pulse,
      hasLantern ? 'rgba(145, 240, 255, 0.36)' : 'rgba(255, 225, 165, 0.22)'
    );
  }

  ctx.restore();
}
