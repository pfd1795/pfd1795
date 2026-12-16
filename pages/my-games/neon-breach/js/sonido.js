export function createSound() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  let context = null;
  let output = null;
  let noise = null;
  let rainGain = null;
  let raining = true;
  let waking = Promise.resolve();

  function envelope(volume, duration, delay = 0) {
    const gain = context.createGain();
    const start = context.currentTime + delay;

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(output);

    return gain;
  }

  function tone(type, from, to, duration, volume, delay = 0) {
    const oscillator = context.createOscillator();
    const start = context.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    oscillator.connect(envelope(volume, duration, delay));
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function hiss(filterType, frequency, duration, volume) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();

    source.buffer = noise;
    filter.type = filterType;
    filter.frequency.value = frequency;
    source.connect(filter).connect(envelope(volume, duration));
    source.start(0, Math.random());
    source.stop(context.currentTime + duration);
  }

  function ambience() {
    const rain = context.createBufferSource();
    const rainFilter = context.createBiquadFilter();
    rainGain = context.createGain();
    rain.buffer = noise;
    rain.loop = true;
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1400;
    rainFilter.Q.value = 0.4;
    rainGain.gain.value = raining ? 0.035 : 0;
    rain.connect(rainFilter).connect(rainGain).connect(output);
    rain.start();

    [55, 55.4, 82.5].forEach((frequency) => {
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.value = frequency;
      filter.type = 'lowpass';
      filter.frequency.value = 170;
      gain.gain.value = 0.035;
      oscillator.connect(filter).connect(gain).connect(output);
      oscillator.start();
    });
  }

  function start() {
    if (!Context) return;

    if (context) {
      if (context.state !== 'running') waking = context.resume();
      return;
    }

    context = new Context();
    output = context.createDynamicsCompressor();
    output.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);

    const samples = noise.getChannelData(0);

    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    ambience();
  }

  async function play(effect) {
    await waking;
    if (context?.state === 'running') effect();
  }

  return {
    start,
    stop: () => context?.suspend(),
    shot: () => play(() => {
      tone('sawtooth', 1500, 110, 0.17, 0.16);
      tone('square', 420, 60, 0.12, 0.1);
      hiss('highpass', 2600, 0.07, 0.12);
    }),
    impact: (distance) => play(() => {
      const volume = 0.16 / (1 + distance * 0.25);

      hiss('bandpass', 3200, 0.12, volume);
      tone('triangle', 900, 180, 0.1, volume);
    }),
    step: (running) => play(() => hiss('lowpass', running ? 420 : 320, 0.07, running ? 0.2 : 0.12)),
    jump: () => play(() => tone('triangle', 170, 300, 0.12, 0.06)),
    land: (force) => play(() => hiss('lowpass', 240, 0.14, 0.15 + force * 0.25)),
    action: () => play(() => [330, 495, 660, 990].forEach((frequency, i) => {
      tone('square', frequency, frequency, 0.16, 0.05, i * 0.07);
    })),
    rain(on) {
      raining = on;
      if (rainGain) rainGain.gain.setTargetAtTime(on ? 0.035 : 0, context.currentTime, 0.4);
    },
    teleport: () => play(() => {
      tone('sawtooth', 90, 1600, 0.75, 0.07);
      tone('square', 45, 700, 0.75, 0.04);
      hiss('bandpass', 2200, 0.8, 0.1);
      [0.1, 0.28, 0.46, 0.6].forEach((delay) => tone('square', 1200 + delay * 2000, 300, 0.06, 0.05, delay));
    }),
    arrive: () => play(() => {
      tone('triangle', 1700, 180, 0.55, 0.08);
      tone('sine', 880, 1320, 0.25, 0.04, 0.1);
      hiss('highpass', 3200, 0.35, 0.06);
    }),
  };
}
