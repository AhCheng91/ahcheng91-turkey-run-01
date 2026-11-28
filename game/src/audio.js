export function createAudio() {
  let context, master, music;
  let muted = false;
  try { muted = localStorage.getItem('fowl-play-muted') === 'true'; } catch { /* private mode */ }
  let playing = false;
  let timer = null;
  let nextBeat = 0;
  let step = 0;
  const beat = 60 / 108;
  const musicSources = new Set();

  function voice(frequency, duration, type = 'sine', volume = 0.12, when = 0, slideTo, loop = false) {
    if (!context || muted) return;
    const start = context.currentTime + when;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(loop ? music : master);
    oscillator.start(start); oscillator.stop(start + duration + 0.02);
    if (loop) musicSources.add(oscillator);
    oscillator.onended = () => { musicSources.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  }
  function noise(duration = 0.1, volume = 0.09, frequency = 900, when = 0, loop = false) {
    if (!context || muted) return;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource(); source.buffer = buffer;
    const filter = context.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = 0.65;
    const gain = context.createGain(); const start = context.currentTime + when;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(gain).connect(loop ? music : master); source.start(start);
    if (loop) musicSources.add(source);
    source.onended = () => { musicSources.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }
  function stopLoop() {
    clearInterval(timer); timer = null;
    for (const source of musicSources) { try { source.stop(); } catch { /* already ended */ } }
    musicSources.clear();
    if (music) music.gain.setValueAtTime(0, context.currentTime);
  }
  function startLoop() {
    if (timer || !context || !playing || muted) return;
    music.gain.setValueAtTime(0.7, context.currentTime);
    nextBeat = context.currentTime + 0.025;
    // Four bars of eight eighth-notes: plucked roots, brushed hats, whistled melody.
    const bass = [110, 110, 146.83, 98];
    const lead = [440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      440, 0, 392, 440, 523.25, 0, 440, 0,
      587.33, 0, 659.25, 698.46, 659.25, 0, 587.33, 523.25,
      392, 0, 440, 523.25, 440, 0, 392, 0];
    const schedule = () => {
      if (nextBeat < context.currentTime - 0.1) nextBeat = context.currentTime + 0.02;
      while (nextBeat < context.currentTime + 0.12) {
        const delay = Math.max(0, nextBeat - context.currentTime);
        const bar = Math.floor(step / 8);
        if (step % 2 === 0) voice(bass[bar] * (step % 8 === 4 ? 1.5 : 1), 0.22, 'triangle', 0.14, delay, bass[bar] * 0.98, true);
        noise(0.075, step % 2 ? 0.06 : 0.035, 6200, delay, true);
        if (lead[step]) { voice(lead[step], 0.24, 'sine', 0.07, delay, lead[step] * 1.006, true); voice(lead[step] * 2, 0.19, 'sine', 0.009, delay, null, true); }
        step = (step + 1) % 32; nextBeat += beat / 2;
      }
    };
    schedule(); timer = setInterval(schedule, 30);
  }
  return {
    unlock() {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio(); master = context.createGain(); music = context.createGain();
        master.gain.value = muted ? 0 : 0.35; music.connect(master); master.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
      startLoop();
    },
    setPlaying(value) { playing = value; if (value) startLoop(); else stopLoop(); },
    isMuted: () => muted,
    status: () => ({ unlocked: !!context, playing, looping: !!timer, muted, bpm: 108, bars: 4, master: master?.gain.value ?? null }),
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('fowl-play-muted', String(muted)); } catch { /* private mode */ }
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.35, context.currentTime, 0.015);
      if (muted) stopLoop(); else startLoop();
    },
    play(event, combo = 1) {
      if (!context || muted) return;
      switch (event) {
        case 'start': voice(247, 0.12, 'triangle'); voice(330, 0.19, 'triangle', 0.12, 0.09); break;
        case 'jump': noise(0.23, 0.12, 1300); voice(235, 0.18, 'sine', 0.09, 0, 480); break;
        case 'flap': noise(0.12, 0.13, 1700); noise(0.13, 0.1, 2300, 0.1); break;
        case 'slide': noise(0.2, 0.09, 650); break;
        case 'step': voice(78, 0.055, 'sine', 0.06, 0, 48); noise(0.045, 0.04, 320); break;
        case 'dash': noise(0.45, 0.16, 1700); voice(170, 0.3, 'triangle', 0.06, 0, 390); break;
        case 'transition': noise(1.2, 0.14, 2200); voice(140, 1.2, 'sine', 0.05, 0, 520); break;
        case 'decoy': voice(580, 0.12, 'square', 0.05, 0, 360); break;
        case 'corn': voice(660, 0.1); voice(880, 0.16, 'sine', 0.1, 0.08); break;
        case 'wishbone': voice(523.25, 0.12); voice(783.99, 0.3, 'sine', 0.12, 0.1); break;
        case 'near': voice(440 * 2 ** ((combo - 1) / 6), 0.16, 'sine', 0.1); break;
        case 'hit': noise(0.3, 0.22, 230); voice(94, 0.3, 'triangle', 0.2, 0, 38); break;
        case 'catch': voice(196, 0.6, 'sawtooth', 0.08, 0, 49); voice(233, 0.5, 'triangle', 0.1, 0.06, 55); break;
        case 'escape': [392, 523.25, 659.25, 783.99].forEach((note, i) => voice(note, 0.42, 'triangle', 0.14, i * 0.16)); break;
        default: break;
      }
    },
  };
}
