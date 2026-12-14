/**
 * Delicate Chinese Pentatonic (宫商角徵羽) UI Chimes + Optional Custom MP3 Player
 */
export class AudioEngine {
  constructor(audioEl) {
    this.audioEl = audioEl;
    this.ctx = null;
    this.enabled = true;
    this.customLoaded = false;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playChime(type = 'morph') {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const scales = {
      lantern: [523.25, 659.25, 783.99],
      galaxy: [587.33, 783.99, 1046.5],
      moon: [659.25, 880.0, 1174.66],
      focus: [783.99, 1046.5],
    };
    const notes = scales[type] || scales.lantern;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.035, now + idx * 0.085 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 1.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 1.35);
    });
  }

  loadCustomBgm(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    this.audioEl.src = url;
    this.audioEl.volume = 0.55;
    this.audioEl.play().catch(() => {});
    this.customLoaded = true;
  }

  toggleCustomBgm() {
    if (!this.customLoaded) return false;
    if (this.audioEl.paused) {
      this.audioEl.play().catch(() => {});
      return true;
    } else {
      this.audioEl.pause();
      return false;
    }
  }
}
