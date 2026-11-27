const PENTATONIC = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const MELODY = [
  0, 2, 4, 2, 5, 4, 2, 0,
  1, 3, 5, 3, 4, 2, 0, -1,
  0, 2, 4, 5, 7, 5, 4, 2,
  3, 4, 5, 4, 2, 1, 0, -1,
  2, 4, 5, 7, 5, 4, 2, 4,
  1, 2, 3, 4, 3, 2, 1, 0,
  0, 4, 2, 5, 4, 2, 1, 2,
  3, 2, 1, 0, -1, 0, 2, 0,
];
const BASS = [0, 1, 0, 2, 0, 1, 2, 1];
const EIGHTH = 0.27;

export function createAudio() {
  let context = null;
  let master = null;
  let musicBus = null;
  let noiseBuffer = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  let nextNoteTime = 0;

  function ensure() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      try {
        context = new AudioCtor();
        master = context.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(context.destination);
        musicBus = context.createGain();
        musicBus.gain.value = 0.05;
        musicBus.connect(master);
      } catch {
        context = null;
        master = null;
        musicBus = null;
        return false;
      }
    }
    if (context.state === 'suspended') {
      try {
        const pending = context.resume();
        if (pending && pending.catch) pending.catch(() => {});
      } catch {
        return false;
      }
    }
    return true;
  }

  function unlocked() {
    return Boolean(context && context.state === 'running');
  }

  function makeNoise() {
    if (!context) return null;
    if (noiseBuffer) return noiseBuffer;
    try {
      const length = Math.floor(context.sampleRate * 0.5);
      noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let value = 0x1234567;
      for (let index = 0; index < length; index += 1) {
        value ^= value << 13;
        value ^= value >>> 17;
        value ^= value << 5;
        data[index] = ((value >>> 0) / 2147483648 - 1) * 0.8;
      }
    } catch {
      noiseBuffer = null;
    }
    return noiseBuffer;
  }

  function tone(type, startFrequency, endFrequency, duration, gain, delay = 0) {
    if (!ensure()) return;
    try {
      const now = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(20, startFrequency), now);
      if (endFrequency !== startFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
      }
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    } catch {
      // A missing or locked context must never stop the game.
    }
  }

  function noise(duration, gain, filterFrequency, filterType = 'bandpass', delay = 0) {
    if (!ensure()) return;
    const buffer = makeNoise();
    if (!buffer) return;
    try {
      const now = context.currentTime + delay;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFrequency, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFrequency * 0.25), now + duration);
      filter.Q.value = 0.9;
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(Math.max(0.0002, gain), now);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(master);
      source.start(now);
      source.stop(now + duration + 0.02);
    } catch {
      // Ignore.
    }
  }

  function marimba(frequency, when, duration, gain) {
    if (!context || !musicBus) return;
    try {
      const fundamental = context.createOscillator();
      const overtone = context.createOscillator();
      const envelope = context.createGain();
      fundamental.type = 'sine';
      overtone.type = 'sine';
      fundamental.frequency.setValueAtTime(frequency, when);
      overtone.frequency.setValueAtTime(frequency * 3.02, when);
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(gain, when + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      const overtoneGain = context.createGain();
      overtoneGain.gain.value = 0.16;
      fundamental.connect(envelope);
      overtone.connect(overtoneGain);
      overtoneGain.connect(envelope);
      envelope.connect(musicBus);
      fundamental.start(when);
      overtone.start(when);
      fundamental.stop(when + duration + 0.03);
      overtone.stop(when + duration + 0.03);
    } catch {
      // Ignore.
    }
  }

  function scheduleMusic() {
    if (!context || !musicBus) return;
    try {
      while (nextNoteTime < context.currentTime + 0.35) {
        const index = musicStep % MELODY.length;
        const note = MELODY[index];
        if (note >= 0) {
          marimba(PENTATONIC[note % PENTATONIC.length], nextNoteTime, 0.62, 0.34);
        }
        if (musicStep % 8 === 0) {
          const bar = Math.floor(musicStep / 8) % BASS.length;
          marimba(PENTATONIC[BASS[bar]] / 2, nextNoteTime, 0.9, 0.22);
        }
        nextNoteTime += EIGHTH;
        musicStep += 1;
      }
    } catch {
      // Ignore.
    }
  }

  return {
    unlock() {
      if (ensure()) return true;
      return false;
    },

    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      musicStep = 0;
      nextNoteTime = context.currentTime + 0.12;
      try {
        scheduleMusic();
        musicTimer = window.setInterval(scheduleMusic, 120);
      } catch {
        musicTimer = null;
      }
    },

    stopMusic() {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },

    jump() {
      tone('triangle', 300, 640, 0.17, 0.14);
      tone('sine', 150, 230, 0.12, 0.05);
    },

    dash() {
      noise(0.24, 0.10, 2200, 'bandpass');
      tone('sawtooth', 190, 70, 0.2, 0.04);
    },

    duck() {
      noise(0.12, 0.05, 900, 'lowpass');
    },

    corn(combo = 0) {
      const note = Math.min(PENTATONIC.length - 1, 2 + (combo % 6));
      tone('sine', PENTATONIC[note], PENTATONIC[note], 0.13, 0.10);
      tone('triangle', PENTATONIC[note] * 2, PENTATONIC[note] * 2, 0.09, 0.035);
    },

    wishbone() {
      [0, 2, 4, 7].forEach((note, index) => {
        tone('sine', PENTATONIC[note], PENTATONIC[note], 0.24, 0.10, index * 0.07);
      });
    },

    stumble() {
      tone('sine', 120, 48, 0.3, 0.24);
      noise(0.22, 0.16, 420, 'lowpass');
      tone('square', 90, 62, 0.18, 0.06);
    },

    gobble() {
      tone('sawtooth', 210, 160, 0.075, 0.09);
      tone('sawtooth', 185, 145, 0.085, 0.08, 0.105);
      tone('sine', 240, 200, 0.16, 0.03, 0.01);
    },

    land() {
      noise(0.1, 0.06, 360, 'lowpass');
      tone('sine', 110, 70, 0.09, 0.05);
    },

    stage() {
      [0, 2, 4].forEach((note, index) => {
        tone('triangle', PENTATONIC[note] * 2, PENTATONIC[note] * 2, 0.2, 0.07, index * 0.08);
      });
    },

    fanfare() {
      const notes = [0, 2, 4, 7, 4, 7, 9];
      notes.forEach((note, index) => {
        const frequency = PENTATONIC[Math.min(PENTATONIC.length - 1, note)] * 2;
        tone('triangle', frequency, frequency, 0.42, 0.11, index * 0.12);
        tone('sine', frequency / 2, frequency / 2, 0.4, 0.05, index * 0.12);
      });
    },

    sadTrombone() {
      [0, 1, 0, -1].forEach((note, index) => {
        const frequency = PENTATONIC[Math.max(0, note + 1)] / 2;
        tone('sawtooth', frequency * 1.15, frequency * 0.82, 0.34, 0.09, index * 0.26);
      });
      tone('sine', 70, 45, 1.1, 0.08, 0.9);
    },

    toggleMute() {
      muted = !muted;
      if (master && context) {
        try {
          master.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.02);
        } catch {
          master.gain.value = muted ? 0 : 1;
        }
      }
      return muted;
    },

    isMuted() {
      return muted;
    },

    isUnlocked: unlocked,
  };
}
