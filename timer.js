// Precision timer with Web Audio API beeps & mobile vibration (zero external audio files)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  tone(freq, durationSec, volume = 0.16, delaySec = 0) {
    if (this.muted) return;
    try {
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delaySec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore
    }
  }

  tick() {
    this.tone(740, 0.09, 0.14);
  }

  complete() {
    this.tone(880, 0.14, 0.2, 0);
    this.tone(1174.66, 0.24, 0.22, 0.16);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([120, 70, 180]);
    }
  }

  tap() {
    this.tone(587.33, 0.06, 0.09);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }
  }
}

export class WorkoutTimer {
  constructor(onChange, onComplete) {
    this.sound = new SoundEngine();
    this.onChange = onChange;
    this.onComplete = onComplete;
    this.mode = 'rest'; // 'rest' | 'work'
    this.label = '组间休息';
    this.totalSeconds = 45;
    this.remainingMs = 45000;
    this.running = false;
    this.endTimestamp = 0;
    this.intervalId = null;
    this.lastBeepSecond = -1;
    this.contextMeta = null;
  }

  setMuted(muted) {
    this.sound.muted = muted;
    this.emit();
  }

  start(seconds, { mode = 'rest', label = '组间休息', meta = null } = {}) {
    this.sound.unlock();
    this.stopInterval();
    this.mode = mode;
    this.label = label;
    this.totalSeconds = Math.max(5, Math.round(seconds));
    this.remainingMs = this.totalSeconds * 1000;
    this.endTimestamp = Date.now() + this.remainingMs;
    this.running = true;
    this.lastBeepSecond = -1;
    this.contextMeta = meta;
    this.intervalId = setInterval(() => this.step(), 100);
    this.emit();
  }

  pause() {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endTimestamp - Date.now());
    this.running = false;
    this.stopInterval();
    this.emit();
  }

  resume() {
    if (this.running || this.remainingMs <= 0) return;
    this.sound.unlock();
    this.endTimestamp = Date.now() + this.remainingMs;
    this.running = true;
    this.intervalId = setInterval(() => this.step(), 100);
    this.emit();
  }

  togglePause() {
    if (this.running) this.pause();
    else this.resume();
  }

  addSeconds(delta) {
    const deltaMs = delta * 1000;
    if (this.running) {
      this.endTimestamp += deltaMs;
      this.remainingMs = Math.max(0, this.endTimestamp - Date.now());
    } else {
      this.remainingMs = Math.max(0, this.remainingMs + deltaMs);
    }
    this.totalSeconds = Math.max(this.totalSeconds, Math.ceil(this.remainingMs / 1000));
    this.emit();
  }

  reset(seconds = this.totalSeconds) {
    this.stopInterval();
    this.running = false;
    this.totalSeconds = seconds;
    this.remainingMs = seconds * 1000;
    this.lastBeepSecond = -1;
    this.emit();
  }

  skip() {
    this.stopInterval();
    this.running = false;
    this.remainingMs = 0;
    this.emit();
  }

  stopInterval() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  step() {
    const left = Math.max(0, this.endTimestamp - Date.now());
    this.remainingMs = left;
    const secLeft = Math.ceil(left / 1000);
    if (secLeft <= 3 && secLeft >= 1 && secLeft !== this.lastBeepSecond) {
      this.lastBeepSecond = secLeft;
      this.sound.tick();
    }
    if (left <= 0) {
      this.stopInterval();
      this.running = false;
      this.remainingMs = 0;
      this.sound.complete();
      this.emit();
      if (this.onComplete) {
        this.onComplete({ mode: this.mode, label: this.label, meta: this.contextMeta });
      }
      return;
    }
    this.emit();
  }

  getState() {
    const sec = Math.ceil(this.remainingMs / 1000);
    const total = Math.max(1, this.totalSeconds);
    const progress = Math.min(1, Math.max(0, 1 - this.remainingMs / (total * 1000)));
    return {
      mode: this.mode,
      label: this.label,
      totalSeconds: this.totalSeconds,
      remainingSeconds: sec,
      remainingMs: this.remainingMs,
      running: this.running,
      progress,
      muted: this.sound.muted,
      meta: this.contextMeta,
    };
  }

  emit() {
    if (this.onChange) this.onChange(this.getState());
  }
}

export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
