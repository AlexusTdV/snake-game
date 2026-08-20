type OscType = OscillatorType;

class Sfx {
  private ctx: AudioContext | null = null;
  muted = false;

  constructor() {
    try {
      this.muted = localStorage.getItem("snake.muted") === "1";
    } catch {
      this.muted = false;
    }
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      /* audio unavailable — silently ignore */
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    try {
      localStorage.setItem("snake.muted", m ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  private tone(
    freq: number,
    dur: number,
    type: OscType,
    vol: number,
    slideTo?: number,
    delay = 0,
  ) {
    if (this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      /* ignore */
    }
  }

  click() {
    this.tone(340, 0.06, "triangle", 0.08, 220);
  }
  turn() {
    this.tone(210, 0.035, "square", 0.028);
  }
  eat() {
    this.tone(520, 0.09, "square", 0.07, 780);
    this.tone(1040, 0.07, "triangle", 0.05, 1300, 0.03);
  }
  golden() {
    [660, 880, 1174, 1568].forEach((f, i) => this.tone(f, 0.11, "square", 0.06, undefined, i * 0.07));
  }
  die() {
    this.tone(300, 0.42, "sawtooth", 0.09, 52);
    this.tone(180, 0.5, "square", 0.05, 40, 0.06);
  }
  record() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.14, "triangle", 0.07, undefined, i * 0.09));
  }
  pause() {
    this.tone(440, 0.08, "triangle", 0.06, 300);
  }
  start() {
    this.tone(392, 0.09, "square", 0.06);
    this.tone(587, 0.12, "square", 0.06, undefined, 0.09);
  }
}

export const sfx = new Sfx();
