/**
 * Built-in Felt Piano & Music Box Rendition of 《童话》 (C Major)
 * + Pentatonic UI Chimes + Optional Custom MP3 Upload
 */

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
};

// 《童话》 iconic melody + warm left-hand chords (time in beats, 1 beat = 0.78s ~ 77 BPM)
// Format: [beatOffset, noteName, durationBeats, velocity, isBass]
function buildTonghuaScore() {
  const events = [];
  let b = 0;

  const addChord = (startBeat, bass, mid1, mid2, mid3) => {
    events.push([startBeat + 0.0, bass, 3.6, 0.24, true]);
    events.push([startBeat + 0.5, mid1, 2.8, 0.16, true]);
    events.push([startBeat + 1.0, mid2, 2.4, 0.15, true]);
    events.push([startBeat + 1.5, mid3, 2.0, 0.14, true]);
    events.push([startBeat + 2.0, mid1, 1.8, 0.13, true]);
    events.push([startBeat + 2.5, mid2, 1.4, 0.12, true]);
  };

  const addPhrase = (notes) => {
    for (const [note, dur, vel = 0.55] of notes) {
      if (note) events.push([b, note, dur, vel, false]);
      b += dur;
    }
  };

  // --- Dreamy 4-Bar Piano Intro (16 beats) ---
  addChord(0, 'F3', 'C4', 'A4', 'C5');
  addChord(4, 'G3', 'D4', 'B4', 'D5');
  addChord(8, 'E3', 'B3', 'G4', 'B4');
  addChord(12, 'A3', 'E4', 'C5', 'E5');
  addPhrase([
    ['C5', 1.0, 0.42], ['B4', 1.0, 0.40], ['A4', 1.5, 0.42], ['G4', 0.5, 0.36],
    ['G4', 1.5, 0.42], ['A4', 0.5, 0.38], ['B4', 2.0, 0.42],
    ['B4', 1.0, 0.42], ['A4', 1.0, 0.40], ['G4', 1.5, 0.42], ['E4', 0.5, 0.36],
    ['E4', 1.5, 0.40], ['G4', 0.5, 0.38], ['A4', 2.0, 0.44],
  ]);

  // --- Verse: 忘了有多久，再没听到你，对我说你最爱的故事 ---
  addChord(b, 'C3', 'G3', 'E4', 'G4');
  addChord(b + 4, 'G3', 'D4', 'B4', 'D5');
  addChord(b + 8, 'A3', 'E4', 'C5', 'E5');
  addChord(b + 12, 'E3', 'B3', 'G4', 'B4');
  addPhrase([
    [null, 0.5], ['G4', 0.5], ['C5', 0.5], ['B4', 0.5], ['C5', 1.0], ['G4', 1.0],
    [null, 0.5], ['G4', 0.5], ['C5', 0.5], ['B4', 0.5], ['C5', 1.0], ['G4', 1.0],
    [null, 0.5], ['G4', 0.5], ['C5', 0.5], ['B4', 0.5], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
    ['C5', 1.0], ['A4', 3.0],
  ]);

  // --- Chorus Climax: 我愿变成童话里，你爱的那个天使，张开双手变成翅膀守护你 ---
  addChord(b, 'F3', 'C4', 'A4', 'C5');
  addChord(b + 4, 'G3', 'D4', 'B4', 'D5');
  addChord(b + 8, 'E3', 'B3', 'G4', 'B4');
  addChord(b + 12, 'A3', 'E4', 'C5', 'E5');
  addPhrase([
    [null, 0.5], ['G4', 0.5, 0.62], ['G4', 0.5, 0.62], ['C5', 0.5, 0.68], ['B4', 0.5, 0.65], ['B4', 0.5, 0.64], ['A4', 1.0, 0.65],
    [null, 0.5], ['A4', 0.5, 0.62], ['A4', 0.5, 0.62], ['D5', 0.5, 0.70], ['C5', 0.5, 0.68], ['C5', 0.5, 0.66], ['B4', 0.5, 0.64], ['G4', 0.5, 0.60],
    [null, 0.5], ['G4', 0.5, 0.64], ['E5', 1.0, 0.72], ['D5', 1.0, 0.68], ['C5', 1.0, 0.68],
    ['C5', 0.5, 0.65], ['D5', 0.5, 0.68], ['C5', 0.5, 0.65], ['B4', 0.5, 0.62], ['C5', 0.5, 0.64], ['B4', 0.5, 0.60], ['A4', 1.0, 0.62],
  ]);

  // --- Finale: 你要相信，相信我们会像童话故事里，幸福和快乐是结局 ---
  addChord(b, 'D3', 'A3', 'F4', 'A4');
  addChord(b + 4, 'G3', 'D4', 'B4', 'D5');
  addChord(b + 8, 'C3', 'G3', 'E4', 'G4');
  addChord(b + 12, 'C3', 'G3', 'E4', 'C5');
  addPhrase([
    [null, 0.5], ['A4', 0.5, 0.64], ['D5', 1.0, 0.70], ['C5', 1.0, 0.66], ['B4', 1.0, 0.64],
    ['B4', 0.5, 0.62], ['C5', 0.5, 0.65], ['D5', 0.5, 0.68], ['C5', 0.5, 0.65], ['B4', 0.5, 0.62], ['A4', 0.5, 0.60], ['G4', 1.0, 0.60],
    [null, 0.5], ['G4', 0.5, 0.62], ['C5', 0.5, 0.68], ['B4', 0.5, 0.65], ['C5', 0.5, 0.68], ['D5', 0.5, 0.70], ['C5', 0.5, 0.68], ['B4', 0.5, 0.64],
    ['C5', 4.0, 0.70],
  ]);

  return { events, totalBeats: b + 2 };
}

export class AudioEngine {
  constructor(audioEl) {
    this.audioEl = audioEl;
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.customLoaded = false;

    this.bgmPlaying = false;
    this.score = buildTonghuaScore();
    this.beatSec = 0.76; // Warm, tender 79 BPM
    this.loopTimer = null;
    this.nextLoopStart = 0;

    // Auto-detect user's local original MP3 at /audio/tonghua.mp3 if placed in D:\zoumadeng-memory\audio\
    this._probeLocalOriginalMp3();
  }

  async _probeLocalOriginalMp3() {
    try {
      const res = await fetch('/audio/tonghua.mp3', { method: 'HEAD' });
      if (res.ok) {
        this.audioEl.src = '/audio/tonghua.mp3';
        this.audioEl.volume = 0.65;
        this.customLoaded = true;
      }
    } catch {}
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.75;

        // Soft stereo echo tail for dreamy concert-hall warmth
        const delay = this.ctx.createDelay(1.0);
        delay.delayTime.value = 0.34;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.28;
        const wetFilter = this.ctx.createBiquadFilter();
        wetFilter.type = 'lowpass';
        wetFilter.frequency.value = 2200;

        this.masterGain.connect(this.ctx.destination);
        this.masterGain.connect(delay);
        delay.connect(wetFilter);
        wetFilter.connect(fb);
        fb.connect(delay);
        wetFilter.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Warm Felt Piano + Music Box note synthesis
   */
  _playPianoNote(freq, startTime, durationSec, velocity = 0.5, isBass = false) {
    if (!this.ctx || !this.masterGain) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Subtle bell/music-box harmonic overtone on melody notes
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * (isBass ? 2.0 : 2.0), startTime);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(isBass ? 0.14 : 0.22, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(durationSec, 0.9));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isBass ? 950 : 2600, startTime);
    filter.frequency.exponentialRampToValueAtTime(isBass ? 380 : 880, startTime + durationSec);

    const peak = velocity * (isBass ? 0.16 : 0.14);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.022);
    gain.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + durationSec * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.35);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    const stopAt = startTime + durationSec + 0.4;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  _scheduleTonghuaPass(startAt) {
    if (!this.bgmPlaying || !this.ctx) return;
    for (const [beat, noteName, durBeats, vel, isBass] of this.score.events) {
      const freq = NOTE_FREQ[noteName];
      if (!freq) continue;
      const t = startAt + beat * this.beatSec;
      const d = Math.max(0.35, durBeats * this.beatSec);
      this._playPianoNote(freq, t, d, vel, isBass);
    }
    const loopMs = this.score.totalBeats * this.beatSec * 1000;
    this.nextLoopStart = startAt + this.score.totalBeats * this.beatSec;
    this.loopTimer = setTimeout(() => {
      if (this.bgmPlaying) {
        this._scheduleTonghuaPass(Math.max(this.ctx.currentTime + 0.05, this.nextLoopStart));
      }
    }, Math.max(200, loopMs - 400));
  }

  startTonghua() {
    if (this.customLoaded) {
      this.audioEl.play().catch(() => {});
      this.bgmPlaying = true;
      return true;
    }
    this._ensureCtx();
    if (!this.ctx) return false;
    if (this.bgmPlaying) return true;
    this.bgmPlaying = true;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.75, this.ctx.currentTime, 0.15);
    }
    this._scheduleTonghuaPass(this.ctx.currentTime + 0.08);
    return true;
  }

  stopTonghua() {
    this.bgmPlaying = false;
    clearTimeout(this.loopTimer);
    this.loopTimer = null;
    if (this.customLoaded) {
      this.audioEl.pause();
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
  }

  toggleBgm() {
    if (this.bgmPlaying) {
      this.stopTonghua();
      return false;
    }
    return this.startTonghua();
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
    this.stopTonghua();
    const url = URL.createObjectURL(file);
    this.audioEl.src = url;
    this.audioEl.volume = 0.55;
    this.audioEl.play().catch(() => {});
    this.customLoaded = true;
    this.bgmPlaying = true;
  }
}
