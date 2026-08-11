// WEB AUDIO API SOUND & SYNTHESIZER ENGINE

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.isMuted = false;
    this.volume = 0.7;
    this.bpm = 124;
    this.isPlaying = false;
    this.currentStep = 0;
    this.timerId = null;

    // Track notes/instruments
    this.tracks = [
      { name: 'KICK', type: 'kick', steps: Array(16).fill(false) },
      { name: 'SNARE', type: 'snare', steps: Array(16).fill(false) },
      { name: 'HI-HAT', type: 'hihat', steps: Array(16).fill(false) },
      { name: 'BASS', type: 'bass', steps: Array(16).fill(false) },
      { name: 'LEAD', type: 'lead', steps: Array(16).fill(false) }
    ];

    // Default beat pattern
    this.tracks[0].steps = [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false];
    this.tracks[1].steps = [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false];
    this.tracks[2].steps = [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true];
    this.tracks[3].steps = [true, false, true, false, false, false, true, false, true, false, true, false, false, false, true, false];
    this.tracks[4].steps = [false, false, true, false, false, true, false, false, false, false, true, false, false, true, false, false];

    this.waveform = 'sawtooth';
    this.attack = 0.05;
    this.decay = 0.3;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = parseFloat(val);
    if (this.masterGain && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  setMute(muteState) {
    this.isMuted = muteState;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  // --- Sound Synthesis Effects ---
  playJumpSound() {
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playOrbSound() {
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
    osc.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.05); // E5
    osc.frequency.setValueAtTime(783.99, this.ctx.currentTime + 0.1); // G5
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playPowerupSound() {
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(1200, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playCrashSound() {
    this.ensureContext();
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    noise.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  // --- Sequencer Instrument Generators ---
  triggerInstrument(type) {
    this.ensureContext();
    const t = this.ctx.currentTime;

    if (type === 'kick') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.1);
      gain.gain.setValueAtTime(0.8, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === 'snare') {
      const bufferSize = this.ctx.sampleRate * 0.15;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 800;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(t);
    } else if (type === 'hihat') {
      const bufferSize = this.ctx.sampleRate * 0.05;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 7000;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(t);
    } else if (type === 'bass') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const notes = [65.41, 73.42, 82.41, 98.00]; // C2, D2, E2, G2
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], t);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    } else if (type === 'lead') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.waveform;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], t);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + this.decay);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + this.decay);
    }
  }

  startSequencer(onStepCallback) {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;

    const stepInterval = (60 / this.bpm / 4) * 1000;

    const tick = () => {
      if (!this.isPlaying) return;

      this.tracks.forEach(track => {
        if (track.steps[this.currentStep]) {
          this.triggerInstrument(track.type);
        }
      });

      if (onStepCallback) onStepCallback(this.currentStep);

      this.currentStep = (this.currentStep + 1) % 16;
      this.timerId = setTimeout(tick, stepInterval);
    };

    tick();
  }

  stopSequencer() {
    this.isPlaying = false;
    if (this.timerId) clearTimeout(this.timerId);
    this.currentStep = 0;
  }
}

export const soundEngine = new SoundEngine();
