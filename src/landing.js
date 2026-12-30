// Página de Entrada (Landing) de Magnumon 2.0
// Exibe vitrine pixel art animada, botão grande "Jogar" para a página dedicada em tela cheia,
// resumo do save local e menu completo de Configurações acessível ANTES do jogo.

import { STARTER_IDS, getSpecies } from './data/species.js';
import { MOVES } from './data/moves.js';
import { t } from './data/i18n.js';
import { getProtagonistSprite, getMagnumonSprite } from './engine/sprites.js';
import { loadGame } from './engine/state.js';
import { loadSettings, saveSettings } from './engine/settings.js';
import { sound } from './engine/audio.js';
import { renderSettingsBody } from './engine/ui-settings.js';

function initLanding() {
  const root = document.querySelector('#magnumon-landing');
  if (!root) return;

  const settings = loadSettings();
  sound.applySettings(settings);
  const save = loadGame();
  let settingsTab = 'quality';

  const els = {
    langBtn: document.querySelector('#mg-lang-toggle'),
    tag: document.querySelector('#mg-l-tag'),
    subtitle: document.querySelector('#mg-l-subtitle'),
    playBtn: document.querySelector('#mg-l-play'),
    settingsBtn: document.querySelector('#mg-l-settings'),
    saveNote: document.querySelector('#mg-l-save-note'),
    statMons: document.querySelector('#mg-l-stat-mons'),
    statRegions: document.querySelector('#mg-l-stat-regions'),
    statGyms: document.querySelector('#mg-l-stat-gyms'),
    statMoves: document.querySelector('#mg-l-stat-moves'),
    statMovesNum: document.querySelector('#mg-l-stat-moves-num'),
    featTitle: document.querySelector('#mg-l-feat-title'),
    f1t: document.querySelector('#mg-l-f1-t'), f1d: document.querySelector('#mg-l-f1-d'),
    f2t: document.querySelector('#mg-l-f2-t'), f2d: document.querySelector('#mg-l-f2-d'),
    f3t: document.querySelector('#mg-l-f3-t'), f3d: document.querySelector('#mg-l-f3-d'),
    f4t: document.querySelector('#mg-l-f4-t'), f4d: document.querySelector('#mg-l-f4-d'),
    controlsNote: document.querySelector('#mg-l-controls-note'),
    modal: document.querySelector('#mg-landing-modal'),
    modalTitle: document.querySelector('#mg-landing-modal-title'),
    modalClose: document.querySelector('#mg-landing-modal-close'),
    modalBody: document.querySelector('#mg-landing-modal-body'),
    canvas: document.querySelector('#mg-landing-canvas')
  };

  if (els.statMovesNum) {
    els.statMovesNum.textContent = `${Object.keys(MOVES).length}+`;
  }

  function applyTranslations() {
    const lang = settings.lang || 'pt-BR';
    document.documentElement.lang = lang;
    if (els.langBtn) els.langBtn.textContent = lang === 'en' ? 'Idioma: EN' : 'Idioma: PT-BR';
    if (els.tag) els.tag.textContent = t(lang, 'landingTag');
    if (els.subtitle) els.subtitle.textContent = t(lang, 'landingSubtitle');
    if (els.playBtn) {
      els.playBtn.textContent = save?.started
        ? `▶ ${t(lang, 'landingPlay')} (${t(lang, 'landingContinue')})`
        : `▶ ${t(lang, 'landingPlay')}`;
    }
    if (els.settingsBtn) els.settingsBtn.textContent = `⚙ ${t(lang, 'landingSettings')}`;
    if (els.saveNote) {
      els.saveNote.textContent = save?.started
        ? t(lang, 'landingSaveBadge', { badges: save.badges?.length || 0, caught: save.dexCaught?.length || 0 })
        : t(lang, 'landingNoSave');
    }
    if (els.statMons) els.statMons.textContent = t(lang, 'landingStatMons');
    if (els.statRegions) els.statRegions.textContent = t(lang, 'landingStatRegions');
    if (els.statGyms) els.statGyms.textContent = t(lang, 'landingStatGyms');
    if (els.statMoves) els.statMoves.textContent = t(lang, 'landingStatMoves');
    if (els.featTitle) els.featTitle.textContent = t(lang, 'landingFeatureTitle');
    if (els.f1t) els.f1t.textContent = t(lang, 'landingF1Title');
    if (els.f1d) els.f1d.textContent = t(lang, 'landingF1Desc');
    if (els.f2t) els.f2t.textContent = t(lang, 'landingF2Title');
    if (els.f2d) els.f2d.textContent = t(lang, 'landingF2Desc');
    if (els.f3t) els.f3t.textContent = t(lang, 'landingF3Title');
    if (els.f3d) els.f3d.textContent = t(lang, 'landingF3Desc');
    if (els.f4t) els.f4t.textContent = t(lang, 'landingF4Title');
    if (els.f4d) els.f4d.textContent = t(lang, 'landingF4Desc');
    if (els.controlsNote) els.controlsNote.textContent = t(lang, 'landingControlsNote');
    if (els.modalTitle) els.modalTitle.textContent = t(lang, 'settingsTitle');
    if (els.modalClose) els.modalClose.textContent = t(lang, 'closeEsc');
  }

  function openSettings() {
    if (!els.modal || !els.modalBody) return;
    els.modalTitle.textContent = t(settings.lang, 'settingsTitle');
    renderSettingsBody(els.modalBody, {
      settings,
      activeTab: settingsTab,
      onTabChange: (tab) => { settingsTab = tab; },
      onChange: () => applyTranslations()
    });
    els.modal.classList.add('is-open');
  }

  function closeSettings() {
    if (!els.modal) return;
    if (els.modalBody?._mgKeyListener) {
      window.removeEventListener('keydown', els.modalBody._mgKeyListener, true);
      els.modalBody._mgKeyListener = null;
    }
    els.modal.classList.remove('is-open');
  }

  els.settingsBtn?.addEventListener('click', () => {
    sound.ensure();
    sound.sfx('select');
    openSettings();
  });
  els.modalClose?.addEventListener('click', closeSettings);
  els.langBtn?.addEventListener('click', () => {
    settings.lang = settings.lang === 'en' ? 'pt-BR' : 'en';
    saveSettings(settings);
    applyTranslations();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && els.modal?.classList.contains('is-open')) {
      closeSettings();
    }
  });

  // Vitrine Canvas pixel art animada na Landing Page
  if (els.canvas) {
    const ctx = els.canvas.getContext('2d');
    const hero = getProtagonistSprite(false);
    const starters = STARTER_IDS.map(id => ({ sp: getSpecies(id), img: getMagnumonSprite(getSpecies(id)) }));
    let tick = 0;

    const drawShowcase = () => {
      tick++;
      ctx.imageSmoothingEnabled = false;
      const w = els.canvas.width;
      const h = els.canvas.height;

      // Céu gradiente suave com transição de entardecer/aurora
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#091438');
      sky.addColorStop(0.56, '#1c4fb8');
      sky.addColorStop(1, '#2b9c63');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Estrelas e vaga-lumes
      for (let i = 0; i < 36; i++) {
        const sx = (i * 73 + 17) % w;
        const sy = (i * 41 + 9) % 165;
        if ((tick + i * 7) % 44 < 30) {
          ctx.fillStyle = i % 3 === 0 ? '#ffe86b' : '#a8eeff';
          ctx.fillRect(sx, sy, 3, 3);
        }
      }

      // Montanhas ao fundo
      ctx.fillStyle = '#11306b88';
      ctx.beginPath();
      ctx.moveTo(0, 240);
      ctx.lineTo(100, 158);
      ctx.lineTo(205, 214);
      ctx.lineTo(320, 144);
      ctx.lineTo(445, 206);
      ctx.lineTo(555, 152);
      ctx.lineTo(w, 206);
      ctx.lineTo(w, 240);
      ctx.closePath();
      ctx.fill();

      // Solo gramado
      ctx.fillStyle = '#257d3e';
      ctx.fillRect(0, 240, w, h - 240);
      ctx.fillStyle = '#4ec464';
      ctx.fillRect(0, 240, w, 6);

      // Glow da Convergência atrás dos iniciais
      const glow = ctx.createRadialGradient(340, 180, 12, 340, 180, 210);
      glow.addColorStop(0, 'rgba(110, 232, 255, 0.25)');
      glow.addColorStop(1, 'rgba(110, 232, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Protagonista
      const bob = settings.reducedMotion ? 0 : Math.round(Math.sin(tick * 0.07) * 3);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath(); ctx.ellipse(132, 246, 56, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(hero, 56, 94 + bob, 152, 152);

      // 3 Iniciais (Polvix, Tauruno, Besorvo)
      starters.forEach(({ sp, img }, i) => {
        const bounce = settings.reducedMotion ? 0 : Math.round(Math.sin(tick * 0.1 + i * 1.4) * 4);
        const mx = 236 + i * 126;
        const my = 128 + bounce;
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath(); ctx.ellipse(mx + 56, 246, 40, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(img, mx, my, 112, 112);

        ctx.font = '700 12px "Geist Mono", "Cascadia Mono", "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090e1c';
        ctx.fillText(sp.name, mx + 57, 262);
        ctx.fillStyle = '#ffd847';
        ctx.fillText(sp.name, mx + 56, 261);
      });

      requestAnimationFrame(drawShowcase);
    };
    drawShowcase();
  }

  applyTranslations();
  root.dataset.ready = '1';
}

initLanding();
