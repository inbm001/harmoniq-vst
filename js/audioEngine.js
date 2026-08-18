/**
 * Web Audio API Engine for Realistic Instruments
 * Features:
 *  - Anti-Click / Anti-Explosion Smooth Attack Envelopes
 *  - Distortion-free Active Voice Choking
 *  - 2-Beat Accurate Connected Previews
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.isPlaying = false;
    this.bpm = 90;
    this.beatsPerChord = 2;
    this.currentStep = 0;
    this.sequenceTimer = null;
    this.previewTimer = null;
    this.volume = 0.7;
    this.soundType = 'elec_piano';
    this.previewMode = 'connected';
    this.activeVoices = [];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.reverbNode = this.createReverb();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createReverb() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.4;
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    const decay = 2.2;
    for (let i = 0; i < length; i++) {
      const n = i / length;
      const factor = Math.exp(-n * decay);
      left[i] = (Math.random() * 2 - 1) * factor;
      right[i] = (Math.random() * 2 - 1) * factor;
    }

    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;

    const reverbGain = this.ctx.createGain();
    reverbGain.gain.value = 0.22;

    convolver.connect(reverbGain);
    reverbGain.connect(this.masterGain);

    return convolver;
  }

  chokeActiveVoices(fadeTime = 0.02) {
    if (!this.ctx || this.activeVoices.length === 0) return;
    const now = this.ctx.currentTime;
    
    this.activeVoices.forEach(v => {
      try {
        if (v.gainNode) {
          v.gainNode.gain.cancelScheduledValues(now);
          v.gainNode.gain.setValueAtTime(Math.max(0.00001, v.gainNode.gain.value), now);
          v.gainNode.gain.linearRampToValueAtTime(0.00001, now + fadeTime);
        }
        if (v.oscs) {
          v.oscs.forEach(osc => osc.stop(now + fadeTime + 0.01));
        }
      } catch (e) {}
    });
    this.activeVoices = [];
  }

  noteToFreq(noteName) {
    const regex = /^([A-G][#b]?)(-?\d+)$/;
    const match = noteName.match(regex);
    if (!match) return 440;

    const pitch = match[1];
    const octave = parseInt(match[2], 10);

    const semitones = {
      'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
      'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
      'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
    };

    const semi = semitones[pitch] !== undefined ? semitones[pitch] : 0;
    const midiNumber = (octave + 1) * 12 + semi;
    return 440 * Math.pow(2, (midiNumber - 69) / 12);
  }

  playNote(freq, startTime, duration = 1.4, velocity = 0.75) {
    if (!this.ctx) this.init();
    
    // Smooth attack timing to prevent audio popping/explosion
    const t = Math.max(startTime || this.ctx.currentTime, this.ctx.currentTime + 0.005);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const noteGain = this.ctx.createGain();

    let peakGain = 0.16 * velocity;

    if (this.soundType === 'elec_piano') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq * 2, t);
      osc2.detune.setValueAtTime(3, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(freq * 4, 3800), t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.2, 260), t + duration);

      noteGain.gain.setValueAtTime(0.00001, t);
      noteGain.gain.linearRampToValueAtTime(peakGain, t + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.6, t + 0.3);
      noteGain.gain.exponentialRampToValueAtTime(0.00001, t + duration);

    } else if (this.soundType === 'piano') {
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq, t);
      osc2.detune.setValueAtTime(2, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, t);
      filter.frequency.exponentialRampToValueAtTime(320, t + duration);

      noteGain.gain.setValueAtTime(0.00001, t);
      noteGain.gain.linearRampToValueAtTime(peakGain * 1.05, t + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.45, t + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.00001, t + duration);

    } else if (this.soundType === 'pad') {
      peakGain = 0.13 * velocity;
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq, t);
      osc1.detune.setValueAtTime(-5, t);
      osc2.detune.setValueAtTime(5, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, t);
      filter.frequency.exponentialRampToValueAtTime(2400, t + 0.35);
      filter.frequency.exponentialRampToValueAtTime(550, t + duration);

      noteGain.gain.setValueAtTime(0.00001, t);
      noteGain.gain.linearRampToValueAtTime(peakGain, t + 0.12);
      noteGain.gain.setValueAtTime(peakGain * 0.85, t + duration * 0.7);
      noteGain.gain.exponentialRampToValueAtTime(0.00001, t + duration + 0.15);

    } else if (this.soundType === 'synth') {
      peakGain = 0.14 * velocity;
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq, t);
      osc1.detune.setValueAtTime(-6, t);
      osc2.detune.setValueAtTime(6, t);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.0, t);
      filter.frequency.setValueAtTime(3200, t);
      filter.frequency.exponentialRampToValueAtTime(800, t + 0.3);

      noteGain.gain.setValueAtTime(0.00001, t);
      noteGain.gain.linearRampToValueAtTime(peakGain, t + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.6, t + 0.2);
      noteGain.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    }

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(noteGain);

    noteGain.connect(this.masterGain);
    if (this.reverbNode) {
      noteGain.connect(this.reverbNode);
    }

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.2);
    osc2.stop(t + duration + 0.2);

    this.activeVoices.push({
      gainNode: noteGain,
      oscs: [osc1, osc2],
      stopTime: t + duration + 0.2
    });
  }

  playChord(chordData, duration = null, arpeggiate = false, startTime = null, chokePrev = false) {
    this.init();
    if (chokePrev) {
      this.chokeActiveVoices(0.02);
    }

    const now = startTime || this.ctx.currentTime;
    const secondsPerBeat = 60 / this.bpm;
    const chordDuration = duration !== null ? duration : (secondsPerBeat * this.beatsPerChord * 0.95);
    
    const notesToPlay = [];
    if (chordData.bassNote) {
      notesToPlay.push({ note: chordData.bassNote, delay: 0, vel: 0.9 });
    }
    
    chordData.voicing.forEach((note, idx) => {
      const delay = arpeggiate ? (idx + 1) * 0.025 : 0.003 * idx;
      notesToPlay.push({ note, delay, vel: 0.72 });
    });

    notesToPlay.forEach(item => {
      const freq = this.noteToFreq(item.note);
      this.playNote(freq, now + item.delay, chordDuration, item.vel);
    });
  }

  playConnectedPreview(prevChordData, targetChordData) {
    if (this.previewMode === 'mute' || this.isPlaying) return;
    this.init();
    this.stopPreview();
    this.chokeActiveVoices(0.02);

    const secondsPerBeat = 60 / this.bpm;
    const fullTwoBeats = secondsPerBeat * this.beatsPerChord;

    if (this.previewMode === 'single' || !prevChordData) {
      this.playChord(targetChordData, fullTwoBeats, false, null, true);
      return;
    }

    const now = this.ctx.currentTime;
    const prevChordTime = secondsPerBeat * 1.5;

    this.playChord(prevChordData, prevChordTime * 1.02, false, now, false);

    this.previewTimer = setTimeout(() => {
      if (!this.isPlaying) {
        this.chokeActiveVoices(0.025);
        this.playChord(targetChordData, fullTwoBeats, true, null, false);
      }
    }, prevChordTime * 1000);
  }

  stopPreview() {
    if (this.previewTimer) {
      clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
  }

  playProgression(progressionList, onStepCallback, onFinishCallback, loop = true) {
    if (progressionList.length === 0) return;
    this.init();
    this.stop();
    this.isPlaying = true;
    this.currentStep = 0;

    const secondsPerBeat = 60 / this.bpm;
    const chordDuration = secondsPerBeat * this.beatsPerChord;

    const playNext = () => {
      if (!this.isPlaying) return;

      const chordData = progressionList[this.currentStep];
      if (chordData) {
        this.chokeActiveVoices(0.02);
        this.playChord(chordData, chordDuration * 0.95, false, null, false);
        if (onStepCallback) {
          onStepCallback(this.currentStep, chordData);
        }
      }

      this.currentStep++;
      if (this.currentStep >= progressionList.length) {
        if (loop) {
          this.currentStep = 0;
          this.sequenceTimer = setTimeout(playNext, chordDuration * 1000);
        } else {
          this.isPlaying = false;
          if (onFinishCallback) onFinishCallback();
        }
      } else {
        this.sequenceTimer = setTimeout(playNext, chordDuration * 1000);
      }
    };

    playNext();
  }

  stop() {
    this.isPlaying = false;
    this.stopPreview();
    this.chokeActiveVoices(0.02);
    if (this.sequenceTimer) {
      clearTimeout(this.sequenceTimer);
      this.sequenceTimer = null;
    }
  }

  setBpm(bpm) {
    this.bpm = Math.max(40, Math.min(220, bpm));
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }
}

export const audioEngine = new AudioEngine();
