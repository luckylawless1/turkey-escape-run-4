// All sound is synthesized with WebAudio: no audio files, nothing over the
// network. A tiny step-sequenced autumn tune (A minor, plucked lead over a
// walking bass) plus one-shot effects for every game event. v4 adds the
// cat's meow and pounce, the GOBBLE BLAST, the glide whoosh, the golden
// corn chime and a brighter dawn variation of the tune in stage 5.
export function createAudio() {
  return {
    ctx: null,
    master: null,
    musicGain: null,
    muted: false,
    musicOn: false,
    step: 0,
    nextStepTime: 0,
    stepDur: 0.22,
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.master);
    },
    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.5;
    },
    tone(freq, dur, type, vol, when = 0, slideTo = null) {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },
    noise(dur, vol, when = 0, lowpass = 1200) {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime + when;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      const g = this.ctx.createGain();
      g.gain.value = vol;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t0);
    },
    // --- one-shot effects -------------------------------------------------
    jump() {
      this.tone(320, 0.16, 'sine', 0.5, 0, 620);
    },
    flap() {
      this.noise(0.12, 0.25, 0, 2400);
      this.tone(420, 0.12, 'sine', 0.35, 0, 760);
    },
    // v4: the glide whoosh — a soft rush as the wings spread.
    glide() {
      this.noise(0.3, 0.2, 0, 1800);
    },
    dash() {
      this.noise(0.22, 0.4, 0, 3200);
      this.tone(180, 0.2, 'sawtooth', 0.12, 0, 420);
    },
    corn(combo) {
      const base = 520 + Math.min(combo, 5) * 60;
      this.tone(base, 0.1, 'triangle', 0.5, 0, base * 1.5);
      this.tone(base * 2, 0.08, 'sine', 0.25, 0.02);
    },
    // v4: golden corn — a bright two-note chime, worth twice the fanfare.
    goldenCorn() {
      this.tone(1047, 0.12, 'triangle', 0.5, 0, 1568);
      this.tone(1568, 0.2, 'sine', 0.4, 0.08, 2093);
      this.tone(2093, 0.22, 'sine', 0.25, 0.16);
    },
    feather() {
      this.tone(880, 0.14, 'sine', 0.4, 0, 1320);
      this.tone(1320, 0.18, 'sine', 0.3, 0.08);
    },
    pie() {
      this.tone(300, 0.1, 'square', 0.25, 0, 200);
      this.tone(420, 0.12, 'square', 0.25, 0.09, 560);
      this.tone(640, 0.16, 'triangle', 0.35, 0.18);
    },
    wishbone() {
      [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.4, i * 0.07));
    },
    bark() {
      this.tone(340, 0.09, 'square', 0.4, 0, 180);
      this.tone(380, 0.09, 'square', 0.4, 0.11, 200);
    },
    // v4: Mittens' meow — a rising slide, then a short yowl.
    meow() {
      this.tone(620, 0.22, 'sine', 0.4, 0, 940);
      this.tone(880, 0.16, 'sine', 0.3, 0.24, 700);
    },
    // v4: the pounce — a fast whoosh as she leaves the ground.
    pounce() {
      this.noise(0.2, 0.4, 0, 2600);
      this.tone(500, 0.16, 'sawtooth', 0.15, 0, 900);
    },
    // v4: GOBBLE BLAST — a deep gobble (low square blats) over a shockwave boom.
    gobble() {
      this.tone(160, 0.12, 'square', 0.5, 0, 90);
      this.tone(160, 0.12, 'square', 0.5, 0.13, 90);
      this.tone(160, 0.2, 'square', 0.5, 0.26, 70);
      this.tone(90, 0.5, 'sine', 0.55, 0, 40);
      this.noise(0.4, 0.35, 0, 700);
    },
    // v4: the meter is full — a little ready-chime.
    gobbleReady() {
      this.tone(784, 0.12, 'triangle', 0.4, 0, 1047);
      this.tone(1047, 0.18, 'triangle', 0.4, 0.1);
    },
    splash() {
      this.noise(0.35, 0.5, 0, 900);
      this.tone(300, 0.25, 'sine', 0.3, 0, 90);
    },
    cranberry() {
      this.tone(660, 0.09, 'triangle', 0.45, 0, 990);
      this.tone(990, 0.12, 'sine', 0.3, 0.06);
    },
    feast() {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.4, i * 0.06));
    },
    knifeWhoosh() {
      this.noise(0.18, 0.3, 0, 4800);
    },
    hurt() {
      this.tone(900, 0.22, 'sawtooth', 0.45, 0, 240);
      this.tone(620, 0.18, 'square', 0.3, 0.05, 180);
      this.noise(0.15, 0.3, 0, 900);
    },
    stumble() {
      this.noise(0.16, 0.4, 0, 700);
      this.tone(140, 0.18, 'sine', 0.5, 0, 70);
    },
    spotted() {
      this.tone(220, 0.1, 'square', 0.35);
      this.tone(220, 0.1, 'square', 0.35, 0.12);
      this.tone(440, 0.28, 'square', 0.4, 0.24, 880);
    },
    hideRustle() {
      this.noise(0.25, 0.3, 0, 1800);
    },
    sneak() {
      [660, 880, 990].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.35, i * 0.06));
    },
    stageClear() {
      [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.4, i * 0.09));
    },
    // v4: the dawn jingle — the stage-clear arpeggio, one octave higher.
    dawn() {
      [784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.26, 'triangle', 0.4, i * 0.09));
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.4, 'sawtooth', 0.3, i * 0.16));
      this.noise(0.5, 0.25, 0.1, 500);
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.4, i * 0.1));
      this.tone(262, 0.9, 'sine', 0.25, 0.1);
    },
    click() {
      this.tone(700, 0.06, 'sine', 0.3);
    },
    // --- music: 16-step loop, A minor --------------------------------------
    startMusic() {
      this.ensure();
      if (!this.ctx || this.musicOn) return;
      this.musicOn = true;
      this.step = 0;
      this.nextStepTime = this.ctx.currentTime + 0.05;
    },
    stopMusic() {
      this.musicOn = false;
    },
    musicTick(stageIndex) {
      if (!this.ctx || !this.musicOn || this.muted) return;
      const bass = [110, 0, 110, 0, 87, 0, 98, 0, 110, 0, 110, 0, 123, 0, 98, 0];
      const lead = [440, 0, 523, 659, 0, 523, 440, 0, 392, 0, 440, 523, 0, 659, 587, 0];
      // v4: the dawn stage plays the same tune brighter and faster — a high
      // harmony rides over the lead every other step.
      const dawn = stageIndex >= 4;
      const harmony = [880, 0, 1047, 1319, 0, 1047, 880, 0, 784, 0, 880, 1047, 0, 1319, 1175, 0];
      this.stepDur = dawn ? 0.16 : stageIndex >= 3 ? 0.17 : stageIndex >= 2 ? 0.19 : 0.22;
      while (this.nextStepTime < this.ctx.currentTime + 0.12) {
        const when = this.nextStepTime - this.ctx.currentTime;
        const b = bass[this.step % 16];
        const l = lead[this.step % 16];
        if (b) this.musicTone(b, this.stepDur * 0.9, 'triangle', 0.5, when);
        if (l && this.step % 2 === 0) this.musicTone(l, this.stepDur * 0.8, 'sine', 0.22, when);
        if (dawn) {
          const h = harmony[this.step % 16];
          if (h && this.step % 4 === 0) this.musicTone(h, this.stepDur * 0.8, 'sine', 0.12, when);
        }
        this.step++;
        this.nextStepTime += this.stepDur;
      }
    },
    musicTone(freq, dur, type, vol, when) {
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + Math.max(0, when);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },
  };
}
