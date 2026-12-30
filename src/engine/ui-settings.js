// Menu de Configurações completo (Qualidade, Idioma, Jogabilidade, Controles, Áudio, Geral)
// Utilizável ANTES do jogo (na Landing Page) e DURANTE o jogo (em play.html / mountMagnumon).
// 100% DOM seguro, zero innerHTML, zero mutações inline de style (compatível com CSP estrita).

import { t } from '../data/i18n.js';
import {
  DEFAULT_KEYBINDS, createDefaultSettings, applyQualityPreset,
  formatKeyCode, saveSettings
} from './settings.js';
import { sound } from './audio.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderSettingsBody(body, {
  settings,
  activeTab = 'quality',
  onTabChange,
  onChange,
  onToggleFullscreen = null,
  isFullscreen = false,
  onResetSave = null
}) {
  body.textContent = '';
  const lang = settings.lang || 'pt-BR';

  let listeningAction = null;
  let confirmResetSave = false;

  const commit = (reRender = true) => {
    saveSettings(settings);
    sound.applySettings(settings);
    if (onChange) onChange(settings);
    if (reRender) {
      renderSettingsBody(body, {
        settings,
        activeTab,
        onTabChange,
        onChange,
        onToggleFullscreen,
        isFullscreen,
        onResetSave
      });
    }
  };

  // Limpa listener de captura de tecla anterior, se houver
  if (body._mgKeyListener) {
    window.removeEventListener('keydown', body._mgKeyListener, true);
    body._mgKeyListener = null;
  }

  // Abas
  const tabs = el('div', 'mg-tabs');
  const tabDefs = [
    ['quality', 'setTabQuality'],
    ['lang', 'setTabLang'],
    ['gameplay', 'setTabGameplay'],
    ['controls', 'setTabControls'],
    ['audio', 'setTabAudio'],
    ['general', 'setTabGeneral']
  ];
  for (const [id, key] of tabDefs) {
    const b = el('button', `mg-btn ${activeTab === id ? 'mg-btn--active' : ''}`, t(lang, key));
    b.type = 'button';
    b.addEventListener('click', () => {
      sound.sfx('select');
      if (onTabChange) onTabChange(id);
      renderSettingsBody(body, {
        settings,
        activeTab: id,
        onTabChange,
        onChange,
        onToggleFullscreen,
        isFullscreen,
        onResetSave
      });
    });
    tabs.append(b);
  }
  body.append(tabs);

  const section = el('div', 'mg-settings-list');

  const addToggleRow = (label, current, onToggle) => {
    const row = el('div', 'mg-setting-row');
    row.append(el('span', 'mg-setting-label', label));
    const btn = el('button', `mg-btn ${current ? 'mg-btn--active' : ''}`, current ? t(lang, 'on') : t(lang, 'off'));
    btn.type = 'button';
    btn.addEventListener('click', () => {
      sound.sfx('select');
      onToggle(!current);
      commit(true);
    });
    row.append(btn);
    section.append(row);
  };

  const addChoiceRow = (label, desc, current, choices, onPick) => {
    const row = el('div', 'mg-setting-block');
    row.append(el('strong', 'mg-setting-label', label));
    if (desc) row.append(el('div', 'mg-muted', desc));
    const group = el('div', 'mg-quick-bar');
    for (const [val, text] of choices) {
      const b = el('button', `mg-btn ${current === val ? 'mg-btn--active' : ''}`, text);
      b.type = 'button';
      b.addEventListener('click', () => {
        sound.sfx('select');
        onPick(val);
        commit(true);
      });
      group.append(b);
    }
    row.append(group);
    section.append(row);
  };

  const addSliderRow = (label, value, onInput) => {
    const row = el('div', 'mg-setting-row');
    const lbl = el('span', 'mg-setting-label', `${label}: ${value}%`);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '5';
    slider.value = String(value);
    slider.className = 'mg-range';
    slider.addEventListener('input', () => {
      const v = Number(slider.value);
      lbl.textContent = `${label}: ${v}%`;
      onInput(v);
      commit(false);
    });
    row.append(lbl, slider);
    section.append(row);
  };

  // === ABA 1: QUALIDADE / DETALHES ===
  if (activeTab === 'quality') {
    addChoiceRow(
      t(lang, 'setQualityLabel'),
      t(lang, 'setQualityDesc'),
      settings.quality,
      [
        ['low', t(lang, 'setLow')],
        ['medium', t(lang, 'setMedium')],
        ['high', t(lang, 'setHigh')]
      ],
      (val) => applyQualityPreset(settings, val)
    );
    addToggleRow(t(lang, 'setShadows'), settings.shadows, (v) => { settings.shadows = v; });
    addToggleRow(t(lang, 'setWeather'), settings.weatherEffects, (v) => { settings.weatherEffects = v; });
    addToggleRow(t(lang, 'setLighting'), settings.dynamicLighting, (v) => { settings.dynamicLighting = v; });
  }

  // === ABA 2: IDIOMA ===
  if (activeTab === 'lang') {
    addChoiceRow(
      t(lang, 'setLangLabel'),
      t(lang, 'setLangDesc'),
      settings.lang,
      [
        ['pt-BR', 'Português (Brasil)'],
        ['en', 'English']
      ],
      (val) => { settings.lang = val; }
    );
  }

  // === ABA 3: JOGABILIDADE ===
  if (activeTab === 'gameplay') {
    addChoiceRow(
      t(lang, 'setTextSpeed'),
      null,
      settings.textSpeed,
      [
        ['slow', t(lang, 'setSlow')],
        ['normal', t(lang, 'setNormal')],
        ['fast', t(lang, 'setFast')]
      ],
      (val) => { settings.textSpeed = val; }
    );
    addChoiceRow(
      t(lang, 'setBattleSpeed'),
      null,
      settings.battleSpeed,
      [
        [1, '1×'],
        [2, '2×']
      ],
      (val) => { settings.battleSpeed = val; }
    );
    addChoiceRow(
      t(lang, 'setDayNight'),
      null,
      settings.dayNightCycle,
      [
        ['auto', t(lang, 'setDayAuto')],
        ['day', t(lang, 'setDayDay')],
        ['sunset', t(lang, 'setDaySunset')],
        ['night', t(lang, 'setDayNightOnly')]
      ],
      (val) => { settings.dayNightCycle = val; }
    );
    addToggleRow(t(lang, 'setBattleAnims'), settings.battleAnims, (v) => { settings.battleAnims = v; });
    addToggleRow(t(lang, 'setObjectiveHud'), settings.showObjectiveHud, (v) => { settings.showObjectiveHud = v; });
    addToggleRow(t(lang, 'setAutoSave'), settings.autoSave, (v) => { settings.autoSave = v; });
  }

  // === ABA 4: CONTROLES ===
  if (activeTab === 'controls') {
    addChoiceRow(
      t(lang, 'setDpadLabel'),
      null,
      settings.showDpad,
      [
        ['auto', t(lang, 'setDpadAuto')],
        ['always', t(lang, 'setDpadAlways')],
        ['hidden', t(lang, 'setDpadHidden')]
      ],
      (val) => { settings.showDpad = val; }
    );

    section.append(el('strong', 'mg-setting-label mg-mt', t(lang, 'setKeybindsHeading')));
    const kbGrid = el('div', 'mg-keybind-grid');
    const actionButtons = new Map();

    const keyListener = (ev) => {
      if (!listeningAction) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.code !== 'Escape') {
        settings.keybinds[listeningAction] = ev.code;
        sound.sfx('confirm');
      } else {
        sound.sfx('cancel');
      }
      listeningAction = null;
      window.removeEventListener('keydown', keyListener, true);
      body._mgKeyListener = null;
      commit(true);
    };

    for (const action of Object.keys(DEFAULT_KEYBINDS)) {
      const row = el('div', 'mg-keybind-row');
      row.append(el('span', 'mg-muted', t(lang, `key_${action}`)));
      const btn = el('button', 'mg-btn', formatKeyCode(settings.keybinds[action] || DEFAULT_KEYBINDS[action]));
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (body._mgKeyListener) window.removeEventListener('keydown', body._mgKeyListener, true);
        listeningAction = action;
        for (const [k, b] of actionButtons.entries()) {
          b.classList.toggle('mg-btn--gold', k === action);
          b.textContent = k === action ? t(lang, 'setListening') : formatKeyCode(settings.keybinds[k] || DEFAULT_KEYBINDS[k]);
        }
        body._mgKeyListener = keyListener;
        window.addEventListener('keydown', keyListener, true);
      });
      actionButtons.set(action, btn);
      row.append(btn);
      kbGrid.append(row);
    }
    section.append(kbGrid);

    const resetKeys = el('button', 'mg-btn mg-mt', t(lang, 'setResetKeys'));
    resetKeys.type = 'button';
    resetKeys.addEventListener('click', () => {
      settings.keybinds = { ...DEFAULT_KEYBINDS };
      sound.sfx('confirm');
      commit(true);
    });
    section.append(resetKeys);
  }

  // === ABA 5: ÁUDIO ===
  if (activeTab === 'audio') {
    addToggleRow(t(lang, 'setAudioMute'), settings.muted, (v) => { settings.muted = v; });
    addSliderRow(t(lang, 'setMasterVol'), settings.masterVolume, (v) => { settings.masterVolume = v; });
    addSliderRow(t(lang, 'setMusicVol'), settings.musicVolume, (v) => { settings.musicVolume = v; });
    addSliderRow(t(lang, 'setSfxVol'), settings.sfxVolume, (v) => { settings.sfxVolume = v; });

    const testBtn = el('button', 'mg-btn mg-btn--gold mg-mt', t(lang, 'setTestSfx'));
    testBtn.type = 'button';
    testBtn.addEventListener('click', () => {
      sound.ensure();
      sound.sfx('confirm');
    });
    section.append(testBtn);
  }

  // === ABA 6: GERAL ===
  if (activeTab === 'general') {
    if (onToggleFullscreen) {
      const fsBlock = el('div', 'mg-setting-row');
      const info = el('div');
      info.append(
        el('div', 'mg-setting-label', t(lang, 'setFullscreenLabel')),
        el('div', 'mg-muted', t(lang, 'setFullscreenDesc'))
      );
      const fsBtn = el('button', `mg-btn ${isFullscreen ? 'mg-btn--active' : 'mg-btn--gold'}`, isFullscreen ? t(lang, 'btnExitFullscreen') : t(lang, 'btnFullscreen'));
      fsBtn.type = 'button';
      fsBtn.addEventListener('click', () => {
        onToggleFullscreen();
      });
      fsBlock.append(info, fsBtn);
      section.append(fsBlock);
    }

    addToggleRow(t(lang, 'setShowFps'), settings.showFps, (v) => { settings.showFps = v; });
    addToggleRow(t(lang, 'setScreenShake'), settings.screenShake, (v) => { settings.screenShake = v; });
    addToggleRow(t(lang, 'setReducedMotion'), settings.reducedMotion, (v) => { settings.reducedMotion = v; });

    const tools = el('div', 'mg-quick-bar mg-mt');
    const resetSet = el('button', 'mg-btn', t(lang, 'setResetSettings'));
    resetSet.type = 'button';
    resetSet.addEventListener('click', () => {
      Object.assign(settings, createDefaultSettings());
      sound.sfx('confirm');
      commit(true);
    });
    tools.append(resetSet);

    if (onResetSave) {
      const resetSave = el('button', 'mg-btn mg-btn--danger', t(lang, 'setResetSave'));
      resetSave.type = 'button';
      resetSave.addEventListener('click', () => {
        if (!confirmResetSave) {
          confirmResetSave = true;
          resetSave.textContent = t(lang, 'setResetSaveConfirm');
          return;
        }
        confirmResetSave = false;
        onResetSave();
      });
      tools.append(resetSave);
    }
    section.append(tools);
  }

  body.append(section);
}
