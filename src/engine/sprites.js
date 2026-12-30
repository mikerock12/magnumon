// Motor de Sprites Pixel Art de Magnumon
// - Arte artesanal fiel ao desenho de referência: Protagonista (boné azul/ciano com "M",
//   camisa laranja de gola vermelha, calça azul-marinho, tênis branco com cadarço azul, M-Bola),
//   e os 3 iniciais desenhados (#001 Polvix, #004 Tauruno, #007 Besorvo).
// - Gerador determinístico de sprites pixel art (28x28) para todos os 164 Magnumons com cache!
// - Tiles 16x16 de alta nitidez para o mundo aberto.

import { T } from '../data/world-data.js';

const spriteCache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function outlineCanvas(c, outlineColor = '#12131d') {
  const w = c.width, h = c.height;
  const ctx = c.getContext('2d');
  const src = ctx.getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);
  const d = src.data, o = out.data;
  const r = parseInt(outlineColor.slice(1, 3), 16);
  const g = parseInt(outlineColor.slice(3, 5), 16);
  const b = parseInt(outlineColor.slice(5, 7), 16);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (d[idx + 3] > 0) {
        o[idx] = d[idx]; o[idx + 1] = d[idx + 1]; o[idx + 2] = d[idx + 2]; o[idx + 3] = d[idx + 3];
      } else {
        let touch = false;
        if (x > 0 && d[idx - 4 + 3] > 0) touch = true;
        else if (x < w - 1 && d[idx + 4 + 3] > 0) touch = true;
        else if (y > 0 && d[idx - w * 4 + 3] > 0) touch = true;
        else if (y < h - 1 && d[idx + w * 4 + 3] > 0) touch = true;
        if (touch) { o[idx] = r; o[idx + 1] = g; o[idx + 2] = b; o[idx + 3] = 255; }
      }
    }
  }
  ctx.putImageData(out, 0, 0);
}

// === 1. M-BOLA (esfera azul e branca com quadrantes conforme o desenho de referência) ===
export function drawMBall(ctx, cx, cy, r = 6, style = 'classic') {
  const colors = {
    classic: { a: '#0b66f5', b: '#ffffff', rim: '#101420', hi: '#7ec8ff' },
    super:   { a: '#00c9d4', b: '#f0f6ff', rim: '#101420', hi: '#a6ffff' },
    ultra:   { a: '#f0b81d', b: '#1c2b6b', rim: '#0e1118', hi: '#fff19c' },
    magnum:  { a: '#9c2cf5', b: '#ffd847', rim: '#140c24', hi: '#ffffff' }
  }[style] || { a: '#0b66f5', b: '#ffffff', rim: '#101420', hi: '#7ec8ff' };

  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = dx * dx + dy * dy;
      if (dist > r * r) continue;
      let col = colors.b;
      if (dist >= (r - 1) * (r - 1)) col = colors.rim;
      else if ((dx < 0 && dy < 0) || (dx >= 0 && dy >= 0)) col = colors.a;
      else col = colors.b;
      if (Math.abs(dx) <= 0.6 || Math.abs(dy) <= 0.6) {
        if (dist < (r - 1) * (r - 1)) col = colors.rim;
      }
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
    }
  }
  px(ctx, cx - r * 0.45, cy - r * 0.45, 2, 2, colors.hi);
}

// === 2. PROTAGONISTA DO DESENHO DE REFERÊNCIA (32x32 retrato / batalha) ===
export function getProtagonistSprite(back = false) {
  const key = back ? 'hero_back' : 'hero_front';
  if (spriteCache.has(key)) return spriteCache.get(key);
  const c = makeCanvas(32, 32);
  const ctx = c.getContext('2d');

  // Cores fiéis ao desenho de referência
  const capBlue = '#0b64f5', capCyan = '#1ef2dc', hair = '#855329', skin = '#ffe0b2', skinShade = '#e8be86';
  const shirt = '#ff9800', shirtShade = '#d97600', collar = '#e01b1b', pants = '#0d1b6e', shoe = '#ffffff', lace = '#0b64f5';

  if (!back) {
    // Boné azul com topo ciano e círculo branco + M azul bem legível
    px(ctx, 9, 2, 14, 3, capCyan);
    px(ctx, 7, 4, 17, 6, capBlue);
    px(ctx, 5, 9, 18, 2, capBlue); // aba voltada para a esquerda
    px(ctx, 12, 4, 7, 5, '#ffffff');
    // Letra M azul nítida (5x4)
    px(ctx, 13, 5, 1, 3, '#0047cc');
    px(ctx, 14, 6, 1, 1, '#0047cc');
    px(ctx, 15, 7, 1, 1, '#0047cc');
    px(ctx, 16, 6, 1, 1, '#0047cc');
    px(ctx, 17, 5, 1, 3, '#0047cc');

    // Cabelo castanho espetado do lado direito
    px(ctx, 21, 9, 4, 7, hair);
    px(ctx, 24, 11, 2, 4, hair);
    px(ctx, 20, 10, 2, 3, hair);

    // Rosto
    px(ctx, 9, 10, 12, 8, skin);
    px(ctx, 10, 17, 10, 1, skinShade);
    // Olhos pretos grandes com brilho branco
    px(ctx, 11, 11, 2, 3, '#10121a'); px(ctx, 11, 11, 1, 1, '#ffffff');
    px(ctx, 16, 11, 2, 3, '#10121a'); px(ctx, 16, 11, 1, 1, '#ffffff');
    // Sorriso confiante
    px(ctx, 13, 15, 4, 1, '#5a3820');

    // Camisa laranja com gola vermelha
    px(ctx, 9, 18, 13, 7, shirt);
    px(ctx, 13, 18, 4, 2, collar);
    px(ctx, 9, 23, 13, 2, shirtShade);
    // Braço esquerdo estendido lançando a M-Bola
    px(ctx, 5, 19, 4, 3, shirt);
    px(ctx, 4, 20, 2, 2, skin);
    // Braço direito dobrado confiante
    px(ctx, 21, 19, 3, 5, shirt);
    px(ctx, 20, 22, 3, 2, skin);

    // Calça azul-marinho
    px(ctx, 10, 25, 5, 4, pants);
    px(ctx, 16, 25, 5, 4, pants);

    // Tênis branco com cadarço azul
    px(ctx, 9, 29, 6, 2, shoe); px(ctx, 11, 29, 2, 1, lace);
    px(ctx, 16, 29, 6, 2, shoe); px(ctx, 18, 29, 2, 1, lace);

    outlineCanvas(c);
    // M-Bola flutuando acima da mão esquerda!
    drawMBall(ctx, 5, 15, 3, 'classic');
  } else {
    // Costas do protagonista para a tela de batalha!
    px(ctx, 9, 3, 14, 5, capCyan);
    px(ctx, 8, 7, 16, 4, capBlue);
    px(ctx, 13, 5, 6, 4, '#ffffff');
    px(ctx, 14, 6, 1, 3, '#0047cc'); px(ctx, 15, 6, 2, 2, '#0047cc'); px(ctx, 17, 6, 1, 3, '#0047cc');
    px(ctx, 8, 11, 16, 6, hair);
    px(ctx, 22, 12, 3, 4, hair);
    px(ctx, 7, 17, 18, 10, shirt);
    px(ctx, 12, 17, 8, 2, collar);
    px(ctx, 5, 19, 4, 8, shirtShade);
    px(ctx, 23, 19, 4, 8, shirtShade);
    px(ctx, 9, 27, 14, 4, pants);
    outlineCanvas(c);
  }
  spriteCache.set(key, c);
  return c;
}

// === 3. OS 3 MAGNUMONS ARTESANAIS DO DESENHO DE REFERÊNCIA (28x28) ===
function drawCustomStarter(kind) {
  const c = makeCanvas(28, 28);
  const ctx = c.getContext('2d');

  if (kind === 'polvix') {
    // Criatura roxa/vinho tipo polvo com 2 olhos grandes ciano e boca oval rosa
    const dark = '#4a0936', mid = '#751355', hi = '#9c2c77', cyan = '#1cf2f2', mouth = '#eba8d6';
    // Domo arredondado
    px(ctx, 8, 7, 12, 3, mid);
    px(ctx, 6, 10, 16, 10, mid);
    px(ctx, 4, 18, 20, 4, mid);
    // Sombreamento e brilho
    px(ctx, 9, 8, 8, 2, hi);
    px(ctx, 7, 11, 4, 4, hi);
    px(ctx, 18, 14, 4, 7, dark);
    // 4 tentáculos ondulados na base
    px(ctx, 3, 21, 5, 4, mid);
    px(ctx, 9, 22, 4, 4, mid);
    px(ctx, 15, 22, 4, 4, dark);
    px(ctx, 20, 21, 5, 4, dark);
    // Olhos grandes ovais ciano com pupilas verticais pretas
    px(ctx, 8, 12, 4, 6, cyan);  px(ctx, 10, 13, 1, 4, '#0c0d14'); px(ctx, 9, 13, 1, 1, '#ffffff');
    px(ctx, 15, 12, 4, 6, cyan); px(ctx, 17, 13, 1, 4, '#0c0d14'); px(ctx, 16, 13, 1, 1, '#ffffff');
    // Boca oval rosa em "O"
    px(ctx, 12, 18, 3, 4, mouth);
    px(ctx, 13, 19, 1, 2, dark);
    outlineCanvas(c);
    return c;
  }

  if (kind === 'tauruno') {
    // Touro/minotauro marrom bípede, chifres dourados, olhos âmbar, barriga creme, punhos brancos, cauda com 3 pontas
    const brown = '#7c4524', hi = '#9c5c33', shade = '#542c15', horn = '#d6921d', hornHi = '#f7be42';
    const eye = '#f7a218', belly = '#f5deb3', glove = '#ffffff', gloveSh = '#cfd8e6';

    // Chifres curvados dourados
    px(ctx, 5, 3, 2, 4, horn); px(ctx, 6, 6, 3, 2, hornHi);
    px(ctx, 18, 3, 2, 4, horn); px(ctx, 16, 6, 3, 2, hornHi);
    // Cabeça e tronco marrom
    px(ctx, 8, 6, 9, 9, brown);
    px(ctx, 9, 7, 5, 2, hi);
    px(ctx, 7, 15, 11, 8, brown);
    px(ctx, 16, 15, 2, 7, shade);
    // Pernas robustas
    px(ctx, 6, 22, 5, 4, brown);
    px(ctx, 14, 22, 5, 4, shade);
    // Barriga creme/bege
    px(ctx, 9, 17, 7, 5, belly);
    // Olhos âmbar grandes com pupila vertical
    px(ctx, 8, 9, 3, 3, eye); px(ctx, 9, 10, 1, 2, '#111111');
    px(ctx, 13, 9, 3, 3, eye); px(ctx, 14, 10, 1, 2, '#111111');
    // Focinho dourado com 2 narinas + sorriso branco
    px(ctx, 10, 12, 4, 2, hornHi);
    px(ctx, 11, 12, 1, 1, '#18100a'); px(ctx, 13, 12, 1, 1, '#18100a');
    px(ctx, 12, 14, 3, 1, '#ffffff');
    // Punhos brancos juntos na frente do peito!
    px(ctx, 10, 15, 3, 3, glove); px(ctx, 13, 15, 3, 3, gloveSh);
    // Cauda marrom com tufo dourado de 3 pontas à direita
    px(ctx, 18, 20, 4, 1, brown);
    px(ctx, 21, 18, 2, 2, hornHi);
    px(ctx, 23, 19, 2, 2, horn);
    px(ctx, 22, 21, 2, 1, hornHi);
    outlineCanvas(c);
    return c;
  }

  // kind === 'besorvo'
  // Besouro-rinoceronte preto com grande chifre curvado, olhão menta/branco, corpo listrado bege, 4 asas verde-claras
  const blk = '#151821', blkHi = '#2c3244', tan = '#f4c384', tanSh = '#d49a57', stripe = '#2a1c10';
  const wing = '#7ef5a8', wingHi = '#c2ffd6', eye = '#dcfbe9';

  // 4 asas verde-claro vibrando nas laterais
  px(ctx, 3, 12, 6, 4, wing); px(ctx, 4, 13, 3, 2, wingHi);
  px(ctx, 2, 17, 7, 4, wing); px(ctx, 3, 18, 4, 2, wingHi);
  px(ctx, 19, 12, 6, 4, wing); px(ctx, 21, 13, 3, 2, wingHi);
  px(ctx, 19, 17, 7, 4, wing); px(ctx, 21, 18, 4, 2, wingHi);

  // Chifre curvado preto na esquerda da cabeça
  px(ctx, 4, 4, 4, 2, blk);
  px(ctx, 6, 6, 4, 3, blk);
  px(ctx, 7, 9, 4, 3, blk);
  // Cabeça preta arredondada
  px(ctx, 9, 4, 12, 9, blk);
  px(ctx, 11, 5, 7, 2, blkHi);
  // Olhão branco-menta com pupila vertical
  px(ctx, 12, 7, 6, 4, eye);
  px(ctx, 14, 8, 1, 2, '#101218');

  // Torso segmentado bege/pêssego com listras horizontais
  px(ctx, 10, 13, 9, 9, tan);
  px(ctx, 17, 13, 2, 9, tanSh);
  px(ctx, 10, 15, 9, 1, stripe);
  px(ctx, 10, 18, 9, 1, stripe);
  px(ctx, 10, 20, 9, 1, stripe);

  // Bracinhos e perninhas pretas
  px(ctx, 7, 15, 3, 2, blk);
  px(ctx, 19, 15, 3, 2, blk);
  px(ctx, 9, 22, 4, 4, blk);
  px(ctx, 16, 22, 4, 4, blk);

  outlineCanvas(c);
  return c;
}

// === 4. GERADOR PROCEDURAL PIXEL ART DETERMINÍSTICO PARA TODOS OS 164 MAGNUMONS ===
export function getMagnumonSprite(species) {
  const key = `mon_${species.id}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  if (species.customSprite) {
    const custom = drawCustomStarter(species.customSprite);
    spriteCache.set(key, custom);
    return custom;
  }

  const c = makeCanvas(28, 28);
  const ctx = c.getContext('2d');
  const [dark, main, accent] = species.palette;
  const seed = (species.id * 1103515245 + 12345) >>> 0;
  const bit = (n) => ((seed >>> n) & 1);
  const rng = (n, mod) => ((seed >>> n) % mod);
  const st = species.stage || 1;
  const isHard = species.group === 'desafiador';

  const drawSym = (x, y, w, h, col) => {
    px(ctx, x, y, w, h, col);
    px(ctx, 28 - x - w, y, w, h, col);
  };

  // Forma corporal por arquétipo
  switch (species.archetype) {
    case 'octo': {
      const top = 10 - st;
      drawSym(8 - st, top, 6 + st, 9 + st, main);
      drawSym(9, top + 1, 4, 3, accent);
      for (let t = 0; t < 4; t++) px(ctx, 5 + t * 5, 19, 3, 5 + (t % 2), t % 2 ? dark : main);
      break;
    }
    case 'bipede': {
      const hTop = 7 - st;
      drawSym(9, hTop, 5, 6, main);
      drawSym(8 - (st > 1 ? 1 : 0), hTop + 6, 6 + (st > 1 ? 1 : 0), 8, main);
      drawSym(11, hTop + 7, 3, 5, accent); // peito/barriga
      drawSym(5, hTop + 7, 3, 5, dark);    // braços
      drawSym(8, 21, 4, 5, dark);          // pernas
      if (st >= 2) drawSym(7, hTop - 2, 2, 3, accent); // chifres/orelhas
      break;
    }
    case 'inseto': {
      drawSym(3, 10, 6, 4 + st, accent);   // asas vibrantes
      drawSym(10, 6, 4, 6, dark);          // cabeça
      drawSym(9, 12, 5, 8, main);          // tórax segmentado
      px(ctx, 9, 14, 10, 1, dark);
      px(ctx, 9, 17, 10, 1, dark);
      drawSym(9, 20, 3, 4, dark);          // patas
      if (bit(3)) px(ctx, 12, 3, 4, 4, accent); // chifre central
      break;
    }
    case 'quadrupede': {
      drawSym(7, 11, 7, 7, main);
      px(ctx, 8, 12, 12, 3, accent);
      px(ctx, 5, 7, 8, 7, main);           // cabeça à esquerda
      px(ctx, 6, 4, 2, 4, accent);         // orelha/chifre
      px(ctx, 10, 4, 2, 4, accent);
      px(ctx, 7, 18, 3, 6, dark);          // patas
      px(ctx, 11, 18, 3, 5, dark);
      px(ctx, 16, 18, 3, 6, dark);
      px(ctx, 20, 10, 4, 3, accent);       // cauda
      break;
    }
    case 'ave': {
      drawSym(3, 10 - st, 7, 5 + st, accent); // asas abertas
      drawSym(10, 7, 4, 11, main);
      drawSym(11, 11, 3, 5, accent);
      px(ctx, 12, 11, 4, 2, '#f5c23b');       // bico
      drawSym(10, 18, 2, 5, '#e09a24');       // garras
      if (st >= 2) px(ctx, 12, 4, 4, 3, accent); // crista
      break;
    }
    case 'aquatico': {
      px(ctx, 6, 11, 14, 8, main);
      px(ctx, 8, 12, 10, 3, accent);
      px(ctx, 19, 9, 5, 11, dark);         // barbatana caudal
      px(ctx, 11, 7, 5, 4, accent);        // barbatana dorsal
      px(ctx, 9, 19, 4, 3, dark);          // barbatana ventral
      break;
    }
    case 'planta': {
      drawSym(9, 12, 5, 9, main);
      drawSym(5, 8, 6, 4, accent);         // folhas/pétalas
      drawSym(9, 5, 5, 5, accent);
      px(ctx, 12, 7, 4, 4, '#ffe866');     // miolo flor
      drawSym(9, 21, 3, 4, dark);
      break;
    }
    case 'golem': {
      drawSym(7 - (st > 2 ? 1 : 0), 7, 7 + (st > 2 ? 1 : 0), 12, main);
      drawSym(4, 10, 3, 8, dark);          // braços maciços
      drawSym(8, 19, 4, 6, dark);
      drawSym(10, 10, 4, 5, accent);       // núcleo/cristal
      if (isHard) drawSym(9, 4, 2, 4, accent);
      break;
    }
    case 'espectro': {
      drawSym(8, 6, 6, 11, main);
      drawSym(6, 10, 3, 7, dark);
      px(ctx, 9, 17, 3, 5, main);
      px(ctx, 13, 17, 2, 6, dark);
      px(ctx, 16, 17, 3, 5, main);
      if (bit(5)) drawSym(10, 3, 2, 4, accent);
      break;
    }
    default: { // dragao
      drawSym(3, 8, 7, 6 + st, dark);      // grandes asas de dragão
      drawSym(4, 9, 5, 3, accent);
      drawSym(9, 6, 5, 13, main);
      drawSym(11, 11, 3, 7, accent);
      drawSym(7, 3, 2, 4, accent);         // chifres
      drawSym(8, 19, 4, 5, dark);          // patas
      px(ctx, 19, 18, 6, 3, main);         // cauda
      px(ctx, 23, 16, 3, 3, accent);
      break;
    }
  }

  // Adornos extras determinísticos para diferenciar ainda mais os 164
  if (isHard) {
    // Aura / coroa dos Desafiadores
    px(ctx, 13, 2, 2, 2, '#ffe86b');
    if (species.id >= 160) {
      drawSym(2, 6, 2, 2, '#fff5a8');
      drawSym(3, 22, 2, 2, '#7ef5ff');
    }
  } else if (rng(7, 3) === 0) {
    drawSym(11, 16, 2, 2, accent);
  }

  // Olhos expressivos pixel art
  const eyeY = species.archetype === 'quadrupede' ? 9 : species.archetype === 'aquatico' ? 13 : 10;
  if (species.archetype === 'quadrupede' || species.archetype === 'aquatico') {
    px(ctx, 7, eyeY, 3, 3, '#ffffff');
    px(ctx, 8, eyeY + 1, 1, 2, '#111218');
  } else {
    px(ctx, 10, eyeY, 3, 3, '#ffffff'); px(ctx, 11, eyeY + 1, 1, 2, '#111218');
    px(ctx, 15, eyeY, 3, 3, '#ffffff'); px(ctx, 16, eyeY + 1, 1, 2, '#111218');
  }

  outlineCanvas(c);
  spriteCache.set(key, c);
  return c;
}

// === 5. SPRITES OVERWORLD 16x16 (PROTAGONISTA, RIVAL, LÍDERES, NPCs) ===
export function getOverworldChar(kind, dir = 'down', frame = 0) {
  const key = `ow_${kind}_${dir}_${frame}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const c = makeCanvas(16, 16);
  const ctx = c.getContext('2d');

  const styles = {
    hero:          { hat: '#0b64f5', hatTop: '#1ef2dc', hair: '#855329', shirt: '#ff9800', collar: '#e01b1b', pants: '#0d1b6e', shoe: '#ffffff', mLogo: true },
    rival:         { hat: '#cc1f36', hatTop: '#242230', hair: '#2c2238', shirt: '#6a28a8', collar: '#ffd047', pants: '#1b1d2b', shoe: '#e8e8f0' },
    prof:          { hat: '#d8e0ec', hatTop: '#c4cddb', hair: '#b8c0ce', shirt: '#f4f7fc', collar: '#2878e8', pants: '#3e4a63', shoe: '#47362b' },
    nurse:         { hat: '#ff6996', hatTop: '#ffffff', hair: '#ff8fb3', shirt: '#ffeef4', collar: '#ff4275', pants: '#ff7fa6', shoe: '#ffffff' },
    clerk:         { hat: '#2068d8', hatTop: '#5ca4ff', hair: '#4a3520', shirt: '#2b7bf0', collar: '#ffffff', pants: '#1a2742', shoe: '#222222' },
    guard:         { hat: '#e8b325', hatTop: '#ffe37a', hair: '#382a1e', shirt: '#2a3763', collar: '#ffd047', pants: '#192242', shoe: '#111111' },
    trainer_boy:   { hat: '#26a85a', hatTop: '#7be89e', hair: '#593b1f', shirt: '#3498db', collar: '#ffffff', pants: '#273b59', shoe: '#f0f0f0' },
    trainer_girl:  { hat: '#e85d9e', hatTop: '#ffa8d2', hair: '#6b371b', shirt: '#f06292', collar: '#fff176', pants: '#4a2c6b', shoe: '#ffffff' },
    leader_flora:  { hat: '#2db54a', hatTop: '#89e87b', hair: '#1d6b28', shirt: '#39c255', collar: '#ffe066', pants: '#235e2c', shoe: '#ffffff' },
    leader_marinho:{ hat: '#1d7ae8', hatTop: '#75d4ff', hair: '#133e7a', shirt: '#2694f5', collar: '#ffffff', pants: '#164580', shoe: '#e0f4ff' },
    leader_volt:   { hat: '#e8b715', hatTop: '#fff078', hair: '#2e2a12', shirt: '#f2c724', collar: '#1e1e26', pants: '#2a2d3d', shoe: '#ffffff' },
    leader_brava:  { hat: '#b8763c', hatTop: '#e3b27d', hair: '#5e3516', shirt: '#c47b3d', collar: '#ffe0b2', pants: '#5c3b20', shoe: '#382313' },
    leader_brasa:  { hat: '#e64925', hatTop: '#ff9c47', hair: '#7a1c0c', shirt: '#f05529', collar: '#ffe36b', pants: '#4d1912', shoe: '#221414' },
    leader_vesper: { hat: '#8f32b8', hatTop: '#cf82f5', hair: '#3a144f', shirt: '#9c40c4', collar: '#7cf59b', pants: '#341547', shoe: '#1b1024' },
    leader_neve:   { hat: '#3ebcd4', hatTop: '#bdf7ff', hair: '#226b80', shirt: '#5cd4eb', collar: '#ffffff', pants: '#215973', shoe: '#ffffff' },
    leader_oraculo:{ hat: '#d93d7e', hatTop: '#ff9ec8', hair: '#521536', shirt: '#e64d8c', collar: '#ffe57a', pants: '#3b1540', shoe: '#ffffff' }
  };

  if (kind === 'legendary') {
    // Sprite brilhante de Magnumius no mapa
    px(ctx, 3, 4, 10, 8, '#38b6ff');
    px(ctx, 5, 2, 6, 4, '#ffd747');
    px(ctx, 1, 6, 3, 5, '#2d1b69');
    px(ctx, 12, 6, 3, 5, '#2d1b69');
    px(ctx, 6, 6, 1, 2, '#ffffff');
    px(ctx, 9, 6, 1, 2, '#ffffff');
    outlineCanvas(c);
    spriteCache.set(key, c);
    return c;
  }

  const s = styles[kind] || styles.trainer_boy;
  const stepOff = frame % 2 === 1 ? 1 : 0;

  // Boné/Cabeça
  px(ctx, 4, 1, 8, 2, s.hatTop);
  px(ctx, 3, 3, 10, 2, s.hat);
  if (s.mLogo && dir !== 'up') {
    px(ctx, 6, 2, 4, 2, '#ffffff');
    px(ctx, 7, 2, 2, 2, '#0047cc');
  }
  if (dir === 'up') {
    px(ctx, 4, 5, 8, 4, s.hair);
  } else {
    px(ctx, 4, 5, 8, 4, '#ffe0b2');
    px(ctx, 11, 5, 2, 3, s.hair);
    if (dir === 'down') {
      px(ctx, 5, 6, 2, 2, '#11121a');
      px(ctx, 9, 6, 2, 2, '#11121a');
    } else if (dir === 'left') {
      px(ctx, 5, 6, 2, 2, '#11121a');
    } else {
      px(ctx, 9, 6, 2, 2, '#11121a');
    }
  }
  // Tronco / Camisa
  px(ctx, 4, 9, 8, 4, s.shirt);
  if (dir !== 'up') px(ctx, 7, 9, 2, 1, s.collar);
  // Calça e Tênis com passo alternado
  px(ctx, 4, 13, 3, 2, s.pants);
  px(ctx, 9, 13, 3, 2, s.pants);
  px(ctx, 4, 14 + (stepOff ? 0 : 1), 3, 1, s.shoe);
  px(ctx, 9, 14 + (stepOff ? 1 : 0), 3, 1, s.shoe);

  outlineCanvas(c);
  spriteCache.set(key, c);
  return c;
}

// === 6. LAMPIÃO URBANO (16x16 com luz acesa ao entardecer/noite) ===
export function drawStreetlamp(ctx, sx, sy, isLit = false, hasShadow = true) {
  if (hasShadow) {
    px(ctx, sx + 5, sy + 13, 7, 2, 'rgba(6,10,24,0.32)');
  }
  px(ctx, sx + 7, sy + 5, 2, 9, '#2b364d');
  px(ctx, sx + 6, sy + 13, 4, 2, '#1d2436');
  px(ctx, sx + 5, sy + 2, 6, 4, '#24304a');
  px(ctx, sx + 6, sy + 3, 4, 2, isLit ? '#ffe680' : '#8aa4c9');
  if (isLit) px(ctx, sx + 7, sy + 3, 2, 2, '#ffffff');
}

// === 7. ATLAS DE TILES 16x16 ENRIQUECIDO COM VARIAÇÃO POR BIOMA, REFLEXO E ILUMINAÇÃO ===
export function drawTile(ctx, tile, sx, sy, tick, tx = 0, ty = 0, quality = null, timeInfo = null) {
  const hash = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
  const variant = hash % 4;
  const wave = Math.floor((tick + (tx * 7 + ty * 5)) / 18) % 2;
  const ripple = quality ? quality.waterRipple : true;
  const isLit = Boolean(timeInfo && timeInfo.darkness > 0.32);

  switch (tile) {
    case T.GRASS:
      px(ctx, sx, sy, 16, 16, variant === 0 ? '#5bc25e' : '#5dc460');
      if (variant === 1) {
        px(ctx, sx + 3, sy + 4, 2, 2, '#4eb352');
        px(ctx, sx + 11, sy + 11, 2, 2, '#73d676');
      } else if (variant === 2) {
        px(ctx, sx + 9, sy + 3, 2, 1, '#79de7b');
        px(ctx, sx + 4, sy + 12, 2, 2, '#48ab4c');
      } else if (variant === 3) {
        px(ctx, sx + 6, sy + 7, 1, 2, '#46a34a');
        px(ctx, sx + 7, sy + 8, 1, 1, '#78db7a');
      }
      break;

    case T.TALL_GRASS:
      px(ctx, sx, sy, 16, 16, '#46a649');
      for (let i = 0; i < 4; i++) {
        const sway = ripple ? ((wave + (i % 2)) % 2) : 0;
        const ox = sx + 1 + i * 4 + sway;
        px(ctx, ox, sy + 3, 2, 5, '#226627');
        px(ctx, ox, sy + 9, 2, 5, '#194f1e');
        px(ctx, ox + 1, sy + 2, 1, 2, i % 2 === 0 ? '#85e876' : '#6ed463');
      }
      break;

    case T.PATH:
      px(ctx, sx, sy, 16, 16, '#dfc088');
      px(ctx, sx + 2 + (variant % 2), sy + 3, 3, 2, '#cfa96e');
      px(ctx, sx + 10, sy + 11 - (variant % 2), 3, 2, '#ebd2a2');
      if (variant === 3) px(ctx, sx + 6, sy + 8, 2, 1, '#c49b60');
      break;

    case T.WATER: {
      px(ctx, sx, sy, 16, 16, '#2684e8');
      const shift = ripple ? Math.floor((tick / 14 + tx) % 4) : 0;
      px(ctx, sx + 1 + shift, sy + 3, 5, 2, '#78caff');
      px(ctx, sx + 8 - (shift >> 1), sy + 10, 6, 2, '#54b0ff');
      // Reflexo sutil do céu / lua na água
      if (ripple && ((tx + ty + Math.floor(tick / 24)) % 5 === 0)) {
        px(ctx, sx + 5 + (shift & 1), sy + 6, 3, 1, isLit ? '#d4e8ff' : '#e0f7ff');
      }
      break;
    }

    case T.DEEP_WATER: {
      px(ctx, sx, sy, 16, 16, '#134791');
      const shift = ripple ? Math.floor((tick / 20 + ty) % 3) : 0;
      px(ctx, sx + 3 + shift, sy + 5, 5, 2, '#2466bd');
      px(ctx, sx + 7 - shift, sy + 12, 4, 1, '#3179d4');
      break;
    }

    case T.TREE: {
      const isSwamp = ty < 30 && tx <= 38;
      const isCoast = ty >= 58 && tx >= 39 && tx <= 78;
      const isForest = ty >= 30 && ty < 58 && tx <= 38;
      // Fundo do bioma sob a árvore
      px(ctx, sx, sy, 16, 16, isSwamp ? '#4c3e61' : isCoast ? '#f0d58c' : '#48a84b');
      // Sombra projetada da copa
      if (!quality || quality.shadows) {
        px(ctx, sx + 2, sy + 12, 13, 3, 'rgba(8,14,24,0.28)');
      }
      if (isCoast) {
        // Palmeira tropical na Costa Azul!
        px(ctx, sx + 7, sy + 7, 2, 8, '#8a5b32');
        px(ctx, sx + 6, sy + 11, 2, 3, '#6e4522');
        px(ctx, sx + 2, sy + 3, 12, 3, '#2d9e48');
        px(ctx, sx + 1, sy + 5, 5, 2, '#47ba5c');
        px(ctx, sx + 10, sy + 5, 5, 2, '#47ba5c');
        px(ctx, sx + 5, sy + 1, 6, 3, '#5cd16b');
      } else if (isSwamp) {
        // Árvore retorcida do Pântano Nebuloso
        px(ctx, sx + 6, sy + 9, 4, 6, '#3a2b42');
        px(ctx, sx + 2, sy + 2, 12, 9, '#2e2447');
        px(ctx, sx + 3, sy + 1, 10, 5, '#46376b');
        px(ctx, sx + 5, sy + 4, 2, 2, '#8b5cd9');
      } else if (variant === 0 || isForest) {
        // Pinheiro / árvore frondosa com variação floral
        px(ctx, sx + 6, sy + 10, 4, 6, '#6e4526');
        px(ctx, sx + 2, sy + 3, 12, 9, '#195e27');
        px(ctx, sx + 3, sy + 1, 10, 6, '#2b8a3a');
        px(ctx, sx + 5, sy + 2, 4, 3, '#4bc25a');
        if (isForest && variant === 2) {
          px(ctx, sx + 4, sy + 5, 2, 2, '#ff85a8');
          px(ctx, sx + 10, sy + 4, 2, 2, '#ffe875');
        }
      } else {
        // Carvalho clássico com luz lateral
        px(ctx, sx + 6, sy + 10, 4, 6, '#754b2a');
        px(ctx, sx + 2, sy + 2, 12, 10, '#1f6e2d');
        px(ctx, sx + 3, sy + 1, 10, 6, '#329641');
        px(ctx, sx + 4, sy + 2, 5, 3, '#54c45e');
      }
      break;
    }

    case T.SAND:
      px(ctx, sx, sy, 16, 16, '#f0d58c');
      px(ctx, sx + 3 + variant, sy + 5, 3, 1, '#d9b96c');
      px(ctx, sx + 10, sy + 11, 2, 1, '#fff0ba');
      if (variant === 2 && ty < 58) px(ctx, sx + 2, sy + 12, 2, 2, '#c99b52');
      break;

    case T.SAND_WILD:
      px(ctx, sx, sy, 16, 16, '#e2be6b');
      px(ctx, sx + 2, sy + 4 + wave, 4, 2, '#b88b37');
      px(ctx, sx + 9, sy + 10 - wave, 4, 2, '#b88b37');
      px(ctx, sx + 6, sy + 7, 2, 2, '#ffea9e');
      break;

    case T.SNOW:
      px(ctx, sx, sy, 16, 16, '#e8f4fc');
      px(ctx, sx + 3, sy + 5, 3, 2, '#cde5f5');
      px(ctx, sx + 10, sy + 11, 2, 2, '#ffffff');
      if (variant === 1 && wave) px(ctx, sx + 7, sy + 3, 1, 1, '#9be8ff');
      break;

    case T.SNOW_WILD:
      px(ctx, sx, sy, 16, 16, '#cbe6fa');
      px(ctx, sx + 3, sy + 3, 3, 5, '#82c3eb');
      px(ctx, sx + 10, sy + 7, 3, 5, '#82c3eb');
      px(ctx, sx + 4 + wave, sy + 12, 2, 2, '#ffffff');
      break;

    case T.ROCK_FLOOR:
      px(ctx, sx, sy, 16, 16, '#87786a');
      px(ctx, sx + 2, sy + 4, 4, 3, '#726356');
      px(ctx, sx + 10, sy + 10, 4, 2, '#a39382');
      if (variant === 0) px(ctx, sx + 6, sy + 12, 2, 2, '#625449');
      break;

    case T.ROCK_WILD:
      px(ctx, sx, sy, 16, 16, '#6d5e52');
      px(ctx, sx + 3, sy + 3, 4, 5, '#4fd8eb');
      px(ctx, sx + 10, sy + 8, 4, 5, '#b86bf5');
      if (wave) px(ctx, sx + 4, sy + 4, 2, 2, '#ffffff');
      break;

    case T.WALL:
      px(ctx, sx, sy, 16, 16, '#e8e4d8');
      px(ctx, sx, sy + 14, 16, 2, '#b8b09c');
      // Janela acende com brilho quente ao anoitecer!
      px(ctx, sx + 4, sy + 4, 8, 6, isLit ? '#ffd86b' : '#5ba7e8');
      px(ctx, sx + 5, sy + 5, 2, 2, isLit ? '#fff9d4' : '#bce4ff');
      px(ctx, sx + 7, sy + 4, 1, 6, '#3b5878');
      break;

    case T.ROOF_RED:
      px(ctx, sx, sy, 16, 16, '#d93644');
      px(ctx, sx, sy, 16, 3, '#ff6b78');
      px(ctx, sx, sy + 7, 16, 1, '#b82532');
      px(ctx, sx, sy + 13, 16, 3, '#9c1c28');
      break;

    case T.ROOF_BLUE:
      px(ctx, sx, sy, 16, 16, '#2370e0');
      px(ctx, sx, sy, 16, 3, '#63b0ff');
      px(ctx, sx, sy + 7, 16, 1, '#1a5bc2');
      px(ctx, sx, sy + 13, 16, 3, '#134494');
      break;

    case T.ROOF_GOLD:
      px(ctx, sx, sy, 16, 16, '#e0a81b');
      px(ctx, sx, sy, 16, 3, '#ffe26e');
      px(ctx, sx, sy + 7, 16, 1, '#bf8a0e');
      px(ctx, sx, sy + 13, 16, 3, '#9e6c09');
      break;

    case T.DOOR:
      px(ctx, sx, sy, 16, 16, '#e8e4d8');
      px(ctx, sx + 3, sy + 2, 10, 14, '#3d2817');
      px(ctx, sx + 5, sy + 4, 6, 10, isLit ? '#a87638' : '#634125');
      px(ctx, sx + 10, sy + 9, 1, 2, '#ffd847');
      break;

    case T.BRIDGE:
      px(ctx, sx, sy, 16, 16, '#9c6838');
      for (let i = 0; i < 16; i += 4) px(ctx, sx, sy + i, 16, 1, '#6b431e');
      px(ctx, sx, sy, 16, 2, '#c78c52');
      px(ctx, sx, sy + 14, 16, 2, '#c78c52');
      break;

    case T.SWAMP:
      px(ctx, sx, sy, 16, 16, '#4a3c5f');
      px(ctx, sx + 3, sy + 5, 4, 2, '#624f7d');
      if (variant === 0) px(ctx, sx + 10, sy + 10, 3, 2, '#3d5247');
      break;

    case T.SWAMP_WILD:
      px(ctx, sx, sy, 16, 16, '#392a4d');
      px(ctx, sx + 2, sy + 4, 4, 6, '#7a3eb8');
      px(ctx, sx + 9, sy + 6, 4, 6, '#589c46');
      if (wave) px(ctx, sx + 5, sy + 3, 2, 2, '#d494ff');
      break;

    case T.MYSTIC:
      px(ctx, sx, sy, 16, 16, '#463978');
      px(ctx, sx + 4, sy + 4, 3, 3, '#6352a6');
      px(ctx, sx + 11, sy + 10, 2, 2, '#9988e8');
      if (variant === 2 && wave) px(ctx, sx + 7, sy + 8, 2, 2, '#7ef5ff');
      break;

    case T.MYSTIC_WILD:
      px(ctx, sx, sy, 16, 16, '#342763');
      px(ctx, sx + 3, sy + 3, 4, 6, '#62e0ff');
      px(ctx, sx + 10, sy + 7, 4, 6, '#f062c8');
      if (wave) px(ctx, sx + 7, sy + 2, 2, 2, '#fff08a');
      break;

    case T.FLOWER: {
      px(ctx, sx, sy, 16, 16, '#5dc460');
      const fColors = ['#ff6b8a', '#ffd847', '#6be0ff', '#d48cff'];
      const c1 = fColors[variant];
      const c2 = fColors[(variant + 1) % 4];
      px(ctx, sx + 4, sy + 4 + wave, 3, 3, c1);
      px(ctx, sx + 5, sy + 5 + wave, 1, 1, '#fff5a8');
      px(ctx, sx + 10, sy + 9 - wave, 3, 3, c2);
      px(ctx, sx + 11, sy + 10 - wave, 1, 1, '#ffffff');
      break;
    }

    case T.SIGN:
      px(ctx, sx, sy, 16, 16, '#dfc088');
      if (!quality || quality.shadows) px(ctx, sx + 5, sy + 13, 7, 2, 'rgba(8,12,24,0.28)');
      px(ctx, sx + 7, sy + 9, 2, 6, '#613c1c');
      px(ctx, sx + 2, sy + 2, 12, 8, '#a66b32');
      px(ctx, sx + 4, sy + 4, 8, 1, '#fff2cf');
      px(ctx, sx + 4, sy + 7, 6, 1, '#fff2cf');
      break;

    case T.MOUNTAIN: {
      const isGlacial = ty < 30 && tx >= 79;
      const isVolcano = tx >= 108 && ty >= 44 && ty <= 56;
      px(ctx, sx, sy, 16, 16, isVolcano ? '#422826' : '#574e47');
      px(ctx, sx + 2, sy + 4, 12, 10, isVolcano ? '#5e342c' : '#73685e');
      px(ctx, sx + 4, sy + 2, 8, 4, isGlacial ? '#e8f6ff' : isVolcano ? '#8f4732' : '#9e9286');
      if (isGlacial) px(ctx, sx + 6, sy + 1, 4, 2, '#ffffff');
      if (isVolcano && wave) px(ctx, sx + 7, sy + 6, 2, 2, '#ff6e24');
      break;
    }

    case T.LAVA:
      px(ctx, sx, sy, 16, 16, '#d62e10');
      px(ctx, sx + 2 + wave * 2, sy + 4, 6, 3, '#ff8e24');
      px(ctx, sx + 7 - wave * 2, sy + 10, 5, 3, '#ffe052');
      if (wave) px(ctx, sx + 4, sy + 11, 2, 2, '#fff5a8');
      break;

    default:
      px(ctx, sx, sy, 16, 16, '#5dc460');
  }
}
