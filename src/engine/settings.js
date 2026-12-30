// Configurações persistentes de Magnumon (compartilhadas entre Landing Page e Jogo)
// Zero dependências externas · Compatível com localStorage e ambiente Node/SSR.

export const SETTINGS_KEY = 'slt_magnumon_settings_v2';

export const DEFAULT_KEYBINDS = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  confirm: 'KeyZ',
  cancel: 'KeyX',
  run: 'ShiftLeft',
  map: 'KeyM',
  quests: 'KeyQ',
  settings: 'KeyO'
};

export const SECONDARY_KEYBINDS = {
  up: ['KeyW'],
  down: ['KeyS'],
  left: ['KeyA'],
  right: ['KeyD'],
  confirm: ['Enter', 'Space'],
  cancel: ['Escape'],
  run: ['ShiftRight', 'KeyB'],
  map: [],
  quests: [],
  settings: []
};

export const QUALITY_PRESETS = {
  low: {
    shadows: false,
    weatherParticles: 0,
    lighting: false,
    waterRipple: false,
    battleParticles: 6,
    ambientMotes: false
  },
  medium: {
    shadows: true,
    weatherParticles: 24,
    lighting: true,
    waterRipple: true,
    battleParticles: 16,
    ambientMotes: true
  },
  high: {
    shadows: true,
    weatherParticles: 52,
    lighting: true,
    waterRipple: true,
    battleParticles: 30,
    ambientMotes: true
  }
};

export function createDefaultSettings() {
  return {
    version: 2,
    // Qualidade / Detalhes
    quality: 'high', // 'low' | 'medium' | 'high'
    shadows: true,
    weatherEffects: true,
    dynamicLighting: true,
    // Idioma
    lang: 'pt-BR', // 'pt-BR' | 'en'
    // Jogabilidade
    textSpeed: 'normal', // 'slow' | 'normal' | 'fast'
    battleAnims: true,
    battleSpeed: 1, // 1 | 2
    dayNightCycle: 'auto', // 'auto' | 'day' | 'sunset' | 'night'
    autoSave: true,
    showObjectiveHud: true,
    // Controles
    showDpad: 'auto', // 'auto' | 'always' | 'hidden'
    keybinds: { ...DEFAULT_KEYBINDS },
    // Áudio
    muted: false,
    masterVolume: 80,
    musicVolume: 65,
    sfxVolume: 85,
    // Ajustes gerais
    showFps: false,
    screenShake: true,
    reducedMotion: false,
    pixelCrisp: true
  };
}

function clamp(n, min, max) {
  const num = Number(n);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeSettings(raw) {
  const def = createDefaultSettings();
  if (!raw || typeof raw !== 'object') return def;
  const out = { ...def };

  if (['low', 'medium', 'high'].includes(raw.quality)) out.quality = raw.quality;
  if (typeof raw.shadows === 'boolean') out.shadows = raw.shadows;
  if (typeof raw.weatherEffects === 'boolean') out.weatherEffects = raw.weatherEffects;
  if (typeof raw.dynamicLighting === 'boolean') out.dynamicLighting = raw.dynamicLighting;

  if (['pt-BR', 'en'].includes(raw.lang)) out.lang = raw.lang;

  if (['slow', 'normal', 'fast'].includes(raw.textSpeed)) out.textSpeed = raw.textSpeed;
  if (typeof raw.battleAnims === 'boolean') out.battleAnims = raw.battleAnims;
  out.battleSpeed = raw.battleSpeed === 2 ? 2 : 1;
  if (['auto', 'day', 'sunset', 'night'].includes(raw.dayNightCycle)) out.dayNightCycle = raw.dayNightCycle;
  if (typeof raw.autoSave === 'boolean') out.autoSave = raw.autoSave;
  if (typeof raw.showObjectiveHud === 'boolean') out.showObjectiveHud = raw.showObjectiveHud;

  if (['auto', 'always', 'hidden'].includes(raw.showDpad)) out.showDpad = raw.showDpad;
  if (raw.keybinds && typeof raw.keybinds === 'object') {
    const merged = { ...DEFAULT_KEYBINDS };
    for (const action of Object.keys(DEFAULT_KEYBINDS)) {
      if (typeof raw.keybinds[action] === 'string' && raw.keybinds[action].length > 0 && raw.keybinds[action].length <= 24) {
        merged[action] = raw.keybinds[action];
      }
    }
    out.keybinds = merged;
  }

  if (typeof raw.muted === 'boolean') out.muted = raw.muted;
  out.masterVolume = clamp(raw.masterVolume ?? def.masterVolume, 0, 100);
  out.musicVolume = clamp(raw.musicVolume ?? def.musicVolume, 0, 100);
  out.sfxVolume = clamp(raw.sfxVolume ?? def.sfxVolume, 0, 100);

  if (typeof raw.showFps === 'boolean') out.showFps = raw.showFps;
  if (typeof raw.screenShake === 'boolean') out.screenShake = raw.screenShake;
  if (typeof raw.reducedMotion === 'boolean') out.reducedMotion = raw.reducedMotion;
  if (typeof raw.pixelCrisp === 'boolean') out.pixelCrisp = raw.pixelCrisp;

  return out;
}

export function applyQualityPreset(settings, level) {
  const preset = QUALITY_PRESETS[level] || QUALITY_PRESETS.high;
  settings.quality = level in QUALITY_PRESETS ? level : 'high';
  settings.shadows = preset.shadows;
  settings.weatherEffects = preset.weatherParticles > 0;
  settings.dynamicLighting = preset.lighting;
  return settings;
}

export function getEffectiveQuality(settings) {
  const preset = QUALITY_PRESETS[settings.quality] || QUALITY_PRESETS.high;
  const reduced = Boolean(settings.reducedMotion);
  return {
    shadows: Boolean(settings.shadows && preset.shadows),
    weatherParticles: settings.weatherEffects ? (reduced ? Math.min(10, preset.weatherParticles) : preset.weatherParticles) : 0,
    lighting: Boolean(settings.dynamicLighting && preset.lighting),
    waterRipple: Boolean(preset.waterRipple && !reduced),
    battleParticles: settings.battleAnims ? (reduced ? Math.min(8, preset.battleParticles) : preset.battleParticles) : 0,
    ambientMotes: Boolean(preset.ambientMotes && settings.weatherEffects && !reduced),
    screenShake: Boolean(settings.screenShake && !reduced)
  };
}

export function formatKeyCode(code) {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map = {
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Space: 'Space',
    Enter: 'Enter',
    Escape: 'Esc',
    ShiftLeft: 'Shift',
    ShiftRight: 'R-Shift',
    ControlLeft: 'Ctrl',
    Tab: 'Tab'
  };
  return map[code] || code;
}

export function matchesAction(settings, action, code) {
  const primary = settings.keybinds?.[action] || DEFAULT_KEYBINDS[action];
  if (code === primary) return true;
  // Evita conflito se a tecla secundária foi atribuída como primária em outra ação
  const allPrimary = new Set(Object.values(settings.keybinds || DEFAULT_KEYBINDS));
  const sec = SECONDARY_KEYBINDS[action] || [];
  return sec.includes(code) && !allPrimary.has(code);
}

export function loadSettings() {
  if (typeof localStorage === 'undefined') return createDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return createDefaultSettings();
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return createDefaultSettings();
  }
}

export function saveSettings(settings) {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch {
    return false;
  }
}
