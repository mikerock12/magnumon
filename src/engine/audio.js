// Sintetizador 8-bit chiptune leve via Web Audio API com volumes independentes
// (Mestre, Música e SFX) integrados ao módulo de Configurações.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.enabled = true;
    this.musicEnabled = true;
    this.masterVol = 0.8;
    this.musicVol = 0.65;
    this.sfxVol = 0.85;
    this.musicTimer = null;
    this.track = null;
    this.step = 0;
  }

  applySettings(settings) {
    if (!settings) return;
    this.enabled = !settings.muted;
    this.masterVol = Math.max(0, Math.min(1, (settings.masterVolume ?? 80) / 100));
    this.musicVol = Math.max(0, Math.min(1, (settings.musicVolume ?? 65) / 100));
    this.sfxVol = Math.max(0, Math.min(1, (settings.sfxVolume ?? 85) / 100));
    this.musicEnabled = this.musicVol > 0.005;
    this._syncGains();
    if (!this.enabled || !this.musicEnabled) {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    } else if (this.track && !this.musicTimer) {
      const cur = this.track;
      this.track = null;
      this.playMusic(cur);
    }
  }

  _syncGains() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.enabled ? this.masterVol : 0, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVol, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol, now, 0.02);
  }

  ensure() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._syncGains();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, dur = 0.08, type = 'square', vol = 0.07, delay = 0, bus = 'sfx') {
    const ctx = this.ensure();
    if (!ctx) return;
    const target = bus === 'music' ? this.musicGain : this.sfxGain;
    if (!target) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(Math.max(0.001, vol), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + dur + 0.015);
  }

  sfx(name) {
    if (!this.enabled || this.sfxVol <= 0.005) return;
    switch (name) {
      case 'select':    this.tone(660, 0.045, 'square', 0.06); break;
      case 'confirm':   this.tone(523, 0.05, 'square', 0.06); this.tone(784, 0.08, 'square', 0.06, 0.05); break;
      case 'cancel':    this.tone(330, 0.06, 'square', 0.05); this.tone(240, 0.08, 'square', 0.05, 0.05); break;
      case 'hit':       this.tone(185, 0.07, 'sawtooth', 0.09); this.tone(110, 0.09, 'triangle', 0.09, 0.05); break;
      case 'super':     this.tone(260, 0.05, 'sawtooth', 0.1); this.tone(175, 0.06, 'sawtooth', 0.1, 0.04); this.tone(95, 0.13, 'square', 0.1, 0.09); break;
      case 'crit':      this.tone(340, 0.04, 'square', 0.1); this.tone(520, 0.05, 'sawtooth', 0.1, 0.04); this.tone(140, 0.14, 'sawtooth', 0.11, 0.08); break;
      case 'special':   this.tone(440, 0.06, 'triangle', 0.08); this.tone(660, 0.06, 'triangle', 0.08, 0.05); this.tone(920, 0.12, 'sine', 0.08, 0.1); break;
      case 'status':    this.tone(310, 0.07, 'sawtooth', 0.06); this.tone(260, 0.09, 'triangle', 0.06, 0.07); break;
      case 'heal':      this.tone(523, 0.08, 'triangle', 0.08); this.tone(659, 0.08, 'triangle', 0.08, 0.08); this.tone(784, 0.12, 'triangle', 0.08, 0.16); this.tone(1046, 0.18, 'triangle', 0.08, 0.25); break;
      case 'boost':     this.tone(392, 0.06, 'square', 0.06); this.tone(494, 0.06, 'square', 0.06, 0.06); this.tone(659, 0.11, 'triangle', 0.07, 0.12); break;
      case 'ball':      this.tone(587, 0.06, 'sine', 0.07); this.tone(440, 0.08, 'sine', 0.06, 0.07); break;
      case 'catch':     [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.07, i * 0.11)); break;
      case 'faint':     [340, 290, 240, 170].forEach((f, i) => this.tone(f, 0.09, 'sawtooth', 0.07, i * 0.08)); break;
      case 'levelup':   [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.08, i * 0.07)); break;
      case 'quest':     [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.08, i * 0.08)); break;
      case 'victory':   [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'square', 0.07, i * 0.1)); break;
      case 'evolve':    [440, 554, 659, 880, 1108].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.08, i * 0.11)); break;
      case 'encounter': [620, 440, 620, 440, 740].forEach((f, i) => this.tone(f, 0.06, 'square', 0.08, i * 0.05)); break;
      case 'step':      this.tone(160, 0.025, 'triangle', 0.025); break;
    }
  }

  playMusic(track) {
    if (this.track === track && this.musicTimer) return;
    this.stopMusic();
    this.track = track;
    if (!this.enabled || !this.musicEnabled || !track || typeof window === 'undefined') return;
    const melodies = {
      overworld: [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 494, 392],
      night:     [392, 440, 523, 494, 440, 392, 330, 392, 440, 523, 587, 523, 440, 392, 330, 294],
      battle:    [440, 0, 523, 494, 440, 392, 440, 587, 523, 0, 659, 587, 523, 494, 440, 330],
      gym:       [587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 880, 1046, 880, 784, 659, 587],
      liga:      [440, 523, 659, 880, 784, 659, 587, 523, 494, 587, 740, 987, 880, 740, 659, 440]
    };
    const notes = melodies[track] || melodies.overworld;
    const tempo = track === 'overworld' || track === 'night' ? 245 : 152;
    this.step = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const f = notes[this.step % notes.length];
      if (f > 0) this.tone(f, tempo / 1200, (track === 'overworld' || track === 'night') ? 'triangle' : 'square', 0.032, 0, 'music');
      if (this.step % 2 === 0 && f > 0) this.tone(f / 2, tempo / 1000, 'triangle', 0.025, 0, 'music');
      this.step++;
    }, tempo);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.track = null;
  }

  toggleMute() {
    this.enabled = !this.enabled;
    this._syncGains();
    if (!this.enabled && this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    return this.enabled;
  }
}

export const sound = new SoundEngine();
