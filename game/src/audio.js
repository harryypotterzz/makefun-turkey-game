// All sound is synthesized live with WebAudio: no audio files, no network.
// Every effect is a short oscillator or noise burst with an envelope, tuned
// to sound like the farmyard it belongs to.

export function createAudio() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return context;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.35;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const when = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), when + duration);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  }

  function noiseBurst(duration, volume, lowpass = 1200, delay = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const when = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(when);
  }

  return {
    /** Call from any real input so the context is allowed to start. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** The turkey's gobble: two quick low wobbles. */
    gobble() {
      tone(320, 180, 0.09, 'sawtooth', 0.5);
      tone(280, 150, 0.11, 'sawtooth', 0.5, 0.1);
      tone(340, 200, 0.08, 'square', 0.25, 0.2);
    },
    /** Jump: a rising chirp. */
    jump() {
      tone(300, 720, 0.16, 'sine', 0.5);
    },
    /** Corn picked up: two bright blips. */
    pickup() {
      tone(880, 880, 0.07, 'triangle', 0.45);
      tone(1318, 1318, 0.1, 'triangle', 0.45, 0.07);
    },
    /** Stumble into an obstacle: a dull thud plus a squawk. */
    hit() {
      noiseBurst(0.14, 0.6, 500);
      tone(220, 90, 0.22, 'sawtooth', 0.5);
    },
    /** A knife whistles past. */
    whoosh() {
      noiseBurst(0.18, 0.35, 2600);
    },
    /** The farmer is right behind: a short alarm. */
    alarm() {
      tone(520, 520, 0.09, 'square', 0.3);
      tone(392, 392, 0.09, 'square', 0.3, 0.11);
    },
    /** Hiding worked: a soft relieved sigh of a chord. */
    hide() {
      tone(523, 523, 0.12, 'sine', 0.3);
      tone(659, 659, 0.14, 'sine', 0.3, 0.1);
      tone(784, 784, 0.2, 'sine', 0.3, 0.2);
    },
    /** Caught: a sad descending slide. */
    caught() {
      tone(392, 370, 0.25, 'triangle', 0.5);
      tone(370, 349, 0.25, 'triangle', 0.5, 0.24);
      tone(349, 311, 0.25, 'triangle', 0.5, 0.48);
      tone(311, 233, 0.55, 'triangle', 0.55, 0.72);
    },
    /** Escaped: a little victory fanfare. */
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => tone(freq, freq, 0.18, 'triangle', 0.45, i * 0.13));
      tone(1319, 1319, 0.4, 'triangle', 0.4, 0.55);
    },
    /** Menu click. */
    click() {
      tone(660, 660, 0.05, 'square', 0.25);
    },
  };
}
