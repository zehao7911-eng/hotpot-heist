// Festive Izakaya Pentatonic Shamisen-Marimba Party Soundtrack + Tactile Chopstick Clacks, Broth Sizzle & Tug-of-War SFX!
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class HotpotAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.nextStep = 0;
    this.step = 0;
    this.fever = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -12;
      this.comp.ratio.value = 4.0;

      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.86;
      this.master.connect(this.comp);
      this.comp.connect(c.destination);

      this.music = c.createGain();
      this.music.gain.value = 0.24;
      this.music.connect(this.master);

      this.sfx = c.createGain();
      this.sfx.gain.value = 0.96;
      this.sfx.connect(this.master);

      const len = c.sampleRate * 1.0;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setFever(on) {
    this.fever = on;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.86, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  _tone(freq, t, dur, { type = 'sine', gain = 0.18, attack = 0.004, glide = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfx);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _noise(t, dur, { type = 'bandpass', freq = 2200, q = 1.6, gain = 0.22, sweep = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(90, sweep), t + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfx);
    s.start(t, Math.random());
    s.stop(t + dur + 0.04);
  }

  startMusic() {
    if (!this.ctx || this.started) return;
    this.started = true;
    this.nextStep = this.ctx.currentTime + 0.05;
    this.step = 0;
    this.timer = setInterval(() => this._schedule(), 35);
  }

  _schedule() {
    const c = this.ctx;
    const bpm = this.fever ? 140 : 124;
    const stepDur = 60 / bpm / 4;
    // Playful Major Pentatonic Festival Shamisen / Taiko / Woodblock Groove!
    const taiko = [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0];
    const shamisen = [74, -1, 76, 79, -1, 81, 79, -1, 76, 74, 79, -1, 86, -1, 81, -1];
    const bass = [50, -1, 57, -1, 55, -1, 57, -1, 50, -1, 57, -1, 62, -1, 57, 55];

    while (this.nextStep < c.currentTime + 0.14) {
      const t = this.nextStep;
      const s16 = this.step % 16;

      if (taiko[s16]) this._tone(118, t, 0.12, { type: 'sine', gain: 0.36, glide: 52, dest: this.music });
      if (s16 === 4 || s16 === 12) this._tone(920, t, 0.045, { type: 'triangle', gain: 0.16, glide: 680, dest: this.music });
      if (bass[s16] > 0) this._tone(NOTE(bass[s16]), t, 0.13, { type: 'triangle', gain: 0.22, dest: this.music });
      if (shamisen[s16] > 0) {
        this._tone(NOTE(shamisen[s16]), t, 0.11, { type: 'triangle', gain: 0.17, dest: this.music });
        this._tone(NOTE(shamisen[s16]), t, 0.06, { type: 'sawtooth', gain: 0.045, dest: this.music });
      }
      this.nextStep += stepDur;
      this.step++;
    }
  }

  chopClack() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp wooden bamboo chopstick CLACK!
    this._tone(1180, t, 0.045, { type: 'triangle', gain: 0.26, glide: 740 });
    this._tone(1620, t + 0.02, 0.04, { type: 'sine', gain: 0.16, glide: 980 });
  }

  brothSplash(big = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, big ? 0.28 : 0.14, { type: 'bandpass', freq: big ? 1600 : 2200, sweep: 620, q: 1.0, gain: big ? 0.32 : 0.18 });
    this._tone(big ? 280 : 360, t, 0.11, { type: 'sine', gain: 0.22, glide: big ? 680 : 540 });
  }

  grabYum(perfect = false, jackpot = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = jackpot ? [74, 79, 81, 86, 91] : perfect ? [74, 79, 81, 86] : [74, 79, 81];
    notes.forEach((n, i) => {
      this._tone(NOTE(n), t + i * 0.045, jackpot ? 0.42 : 0.22, { type: 'triangle', gain: jackpot ? 0.22 : 0.17 });
    });
  }

  meatballBoing() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(210, t, 0.22, { type: 'sine', gain: 0.34, glide: 680 });
    this._tone(580, t + 0.09, 0.14, { type: 'triangle', gain: 0.16, glide: 340 });
  }

  spicyWhistle() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Hilarious steam-kettle whistle out the ears!
    this._tone(620, t, 0.45, { type: 'sine', gain: 0.22, glide: 1960 });
    this._noise(t, 0.42, { type: 'highpass', freq: 3800, gain: 0.22 });
  }

  tugClack(progress = 0.5) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(880 + progress * 650, t, 0.055, { type: 'triangle', gain: 0.28, glide: 620 });
  }

  tugWin() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(260, t, 0.14, { type: 'sine', gain: 0.36, glide: 920 });
    [79, 81, 86, 91].forEach((n, i) => {
      this._tone(NOTE(n), t + 0.04 + i * 0.045, 0.34, { type: 'triangle', gain: 0.20 });
    });
  }

  whirlpoolStir() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.55, { type: 'bandpass', freq: 850, sweep: 2800, q: 1.4, gain: 0.28 });
    this._tone(220, t, 0.42, { type: 'sine', gain: 0.22, glide: 480 });
  }

  finaleGong(won = true) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(196, t, 1.2, { type: 'triangle', gain: 0.34, glide: 186 });
    const fanfare = won ? [74, 79, 81, 86, 91] : [79, 76, 74, 69];
    fanfare.forEach((n, i) => {
      this._tone(NOTE(n), t + 0.14 + i * 0.085, i === fanfare.length - 1 ? 0.85 : 0.24, { type: 'triangle', gain: 0.20 });
    });
  }
}
