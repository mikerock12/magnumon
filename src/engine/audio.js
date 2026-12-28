// Sintetizador 8-bit chiptune super leve via Web Audio API (0 KB de arquivos externos!)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.track = null;
    this.step = 0;
  }

  ensure() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, dur = 0.08, type = 'square', vol = 0.06, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  sfx(name) {
    if (!this.enabled) return;
    switch (name) {
      case 'select':  this.tone(660, 0.05, 'square', 0.05); break;
      case 'confirm': this.tone(523, 0.05, 'square', 0.05); this.tone(784, 0.08, 'square', 0.05, 0.05); break;
      case 'cancel':  this.tone(330, 0.06, 'square', 0.04); this.tone(240, 0.08, 'square', 0.04, 0.05); break;
      case 'hit':     this.tone(180, 0.07, 'sawtooth', 0.08); this.tone(110, 0.09, 'triangle', 0.08, 0.05); break;
      case 'super':   this.tone(240, 0.05, 'sawtooth', 0.08); this.tone(160, 0.06, 'sawtooth', 0.08, 0.04); this.tone(95, 0.12, 'square', 0.09, 0.09); break;
      case 'special': this.tone(440, 0.06, 'triangle', 0.07); this.tone(660, 0.06, 'triangle', 0.07, 0.05); this.tone(880, 0.1, 'sine', 0.07, 0.1); break;
      case 'heal':    this.tone(523, 0.08, 'triangle', 0.07); this.tone(659, 0.08, 'triangle', 0.07, 0.08); this.tone(784, 0.12, 'triangle', 0.07, 0.16); this.tone(1046, 0.18, 'triangle', 0.07, 0.25); break;
      case 'boost':   this.tone(392, 0.06, 'square', 0.05); this.tone(494, 0.06, 'square', 0.05, 0.06); this.tone(587, 0.1, 'square', 0.05, 0.12); break;
      case 'ball':    this.tone(587, 0.06, 'sine', 0.06); this.tone(440, 0.08, 'sine', 0.05, 0.07); break;
      case 'catch':   [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.06, i * 0.11)); break;
      case 'faint':   [340, 290, 240, 170].forEach((f, i) => this.tone(f, 0.09, 'sawtooth', 0.06, i * 0.08)); break;
      case 'victory': [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'square', 0.06, i * 0.1)); break;
      case 'evolve':  [440, 554, 659, 880, 1108].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.07, i * 0.11)); break;
      case 'encounter': [620, 440, 620, 440, 740].forEach((f, i) => this.tone(f, 0.06, 'square', 0.07, i * 0.05)); break;
      case 'step':    this.tone(160, 0.025, 'triangle', 0.02); break;
    }
  }

  playMusic(track) {
    if (this.track === track) return;
    this.stopMusic();
    this.track = track;
    if (!this.enabled || !this.musicEnabled || !track || typeof window === 'undefined') return;
    const melodies = {
      overworld: [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 494, 392],
      battle:    [440, 0, 523, 494, 440, 392, 440, 587, 523, 0, 659, 587, 523, 494, 440, 330],
      gym:       [587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 880, 1046, 880, 784, 659, 587],
      liga:      [440, 523, 659, 880, 784, 659, 587, 523, 494, 587, 740, 987, 880, 740, 659, 440]
    };
    const notes = melodies[track] || melodies.overworld;
    const tempo = track === 'overworld' ? 240 : 155;
    this.step = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const f = notes[this.step % notes.length];
      if (f > 0) this.tone(f, tempo / 1200, track === 'overworld' ? 'triangle' : 'square', 0.022);
      if (this.step % 2 === 0 && f > 0) this.tone(f / 2, tempo / 1000, 'triangle', 0.018);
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
    if (!this.enabled) this.stopMusic();
    return this.enabled;
  }
}

export const sound = new SoundEngine();
