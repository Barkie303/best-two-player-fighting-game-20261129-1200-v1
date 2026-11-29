// Tiny synth sound effects, no audio files: every sound is an
// oscillator or a filtered noise burst built with WebAudio on the fly.
// The context is created on the first user gesture, so browsers
// never block it, and a silent page stays silent until then.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol, cutoff) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  punch() {
    this._noise(0.09, 0.5, 900);
    this._tone(160, 0.1, 'sine', 0.5, 60);
  }

  kick() {
    this._noise(0.13, 0.6, 600);
    this._tone(110, 0.16, 'sine', 0.6, 45);
  }

  block() {
    this._tone(1250, 0.06, 'square', 0.16, 900);
    this._noise(0.04, 0.2, 4000);
  }

  jump() {
    this._tone(300, 0.12, 'sine', 0.12, 620);
  }

  bell() {
    this._tone(880, 0.5, 'sine', 0.3);
    this._tone(1318, 0.4, 'sine', 0.18);
  }

  ko() {
    this._noise(0.5, 0.7, 400);
    this._tone(220, 0.55, 'sawtooth', 0.3, 40);
  }

  click() {
    this._tone(700, 0.05, 'square', 0.12);
  }
}
