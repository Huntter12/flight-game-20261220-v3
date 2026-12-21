// Procedural WebAudio: engine hum, gate chime, splash and warning bell.
export class PostAudio {
  constructor() { this.ctx = null; this.muted = false; this.engine = null; }
  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    try {
      this.ctx = new AudioContext();
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.value = 62; gain.gain.value = 0.0;
      const filt = this.ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
      osc.connect(filt).connect(gain).connect(this.ctx.destination); osc.start();
      this.engine = { osc, gain };
    } catch { this.ctx = null; }
  }
  setEngine(throttle, flying) {
    if (!this.engine) return;
    const t = this.ctx.currentTime;
    this.engine.osc.frequency.setTargetAtTime(52 + throttle * 74, t, 0.08);
    this.engine.gain.gain.setTargetAtTime(this.muted || !flying ? 0 : 0.018 + throttle * 0.03, t, 0.1);
  }
  tone(freq, dur = 0.16, type = 'sine', vol = 0.08, slide = 0) {
    if (!this.ctx || this.muted) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  gate(good) { this.tone(good ? 880 : 220, 0.22, 'triangle', 0.09, good ? 340 : -80); }
  splash(good) { this.tone(good ? 320 : 140, 0.5, 'sine', 0.11, good ? 180 : -90); }
  bell() { this.tone(1240, 0.3, 'triangle', 0.06); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
