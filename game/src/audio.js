/* Asset-free WebAudio: plucked harvest music, footfalls, gobbles and responsive action cues. */
import { createRandom } from './random.js';
const NOTES = [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220, 196, 293.66, 392, 440, 392, 329.63, 293.66, 246.94];
export function createAudio() {
  let context = null, master = null, muted = false, nextNote = 0, beat = 0, noiseBuffer = null;
  function tone(frequency, duration, volume = .1, type = 'triangle', when = context?.currentTime ?? 0, end = frequency) {
    if (!context || muted) return;
    const oscillator = context.createOscillator(), envelope = context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, when);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), when + duration);
    envelope.gain.setValueAtTime(.0001, when); envelope.gain.exponentialRampToValueAtTime(volume, when + .008); envelope.gain.exponentialRampToValueAtTime(.0001, when + duration);
    oscillator.connect(envelope); envelope.connect(master); oscillator.start(when); oscillator.stop(when + duration + .02);
  }
  function rustle(duration, volume = .05, cutoff = 1200) {
    if (!context || muted) return;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), envelope = context.createGain();
    source.buffer = noiseBuffer; filter.type = 'lowpass'; filter.frequency.value = cutoff;
    envelope.gain.setValueAtTime(volume, context.currentTime); envelope.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration);
    source.connect(filter); filter.connect(envelope); envelope.connect(master); source.start(); source.stop(context.currentTime + duration);
  }
  function unlock() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return;
      try {
        context = new Audio(); master = context.createGain(); master.gain.value = muted ? 0 : .65; master.connect(context.destination);
        noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const data = noiseBuffer.getChannelData(0), rng = createRandom(44); for (let i = 0; i < data.length; i++) data[i] = rng() * 2 - 1;
        nextNote = context.currentTime + .1;
      } catch { context = null; return; }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }
  function play(name) {
    if (!context || muted) return;
    const now = context.currentTime;
    switch (name) {
      case 'jump': tone(230, .17, .09, 'triangle', now, 520); break;
      case 'flap': rustle(.2, .13, 1800); tone(370, .15, .06, 'sine', now, 650); break;
      case 'dash': rustle(.24, .12, 4100); tone(150, .23, .07, 'sine', now, 900); break;
      case 'corn': tone(740, .08, .08, 'triangle'); tone(1110, .13, .07, 'sine', now + .07); break;
      case 'wishbone': [523, 659, 784].forEach((f, i) => tone(f, .2, .075, 'triangle', now + i * .08)); break;
      case 'decoy': tone(480, .1, .08, 'triangle', now, 180); tone(260, .19, .08, 'triangle', now + .2, 95); break;
      case 'hurt': rustle(.25, .17, 900); tone(180, .25, .14, 'sawtooth', now, 58); break;
      case 'near': tone(800, .18, .08, 'sine', now, 1250); rustle(.1, .055, 3800); break;
      case 'knife': rustle(.17, .08, 6000); break;
      case 'step': rustle(.035, .035, 600); break;
      case 'stage': [330, 440, 554, 659].forEach((f, i) => tone(f, .3, .06, 'triangle', now + i * .12)); break;
      case 'escaped': [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone(f, .6, .1, 'triangle', now + i * .14)); break;
      case 'caught': [330, 311, 294, 196].forEach((f, i) => tone(f, .5, .1, 'triangle', now + i * .24)); break;
      case 'pause': tone(440, .08, .07); break;
    }
  }
  return {
    unlock, play,
    get muted() { return muted; },
    toggle() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : .65, context.currentTime, .05); return muted; },
    update(playing = true) {
      if (!context || muted || context.state !== 'running') return;
      if (nextNote < context.currentTime - .5) nextNote = context.currentTime;
      while (nextNote < context.currentTime + .12) {
        tone(NOTES[beat % NOTES.length], .24, playing ? .032 : .02, 'triangle', nextNote);
        if (beat % 4 === 0) tone(98 * (beat % 8 ? 1.5 : 1), .4, .045, 'sine', nextNote);
        beat++; nextNote += .255;
      }
    },
  };
}
