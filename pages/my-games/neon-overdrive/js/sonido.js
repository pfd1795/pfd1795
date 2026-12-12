const GEARS = [0, 0.16, 0.34, 0.54, 0.76, 1.01];
const ENGINES = {
  turbo: { base: 46, range: 3.4, waves: ['square', 'sawtooth'], ratio: 2, cutoff: [500, 2600], volume: 0.05, whistle: 14 },
  v8: { base: 30, range: 3.1, waves: ['sawtooth', 'sawtooth'], ratio: 1.5, cutoff: [260, 1500], volume: 0.075, whistle: 0 },
  hover: { base: 72, range: 2.6, waves: ['triangle', 'sine'], ratio: 2.01, cutoff: [700, 2400], volume: 0.06, whistle: 0 },
};

export function createSound() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  let context = null;
  let output = null;
  let noise = null;
  let engine = null;
  let skid = null;
  let kind = 'turbo';

  const ramp = (param, value, time = 0.05) => param.setTargetAtTime(value, context.currentTime, time);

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

  function loopNoise(type, frequency, q) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(output);
    source.start(0, Math.random());

    return { source, filter, gain };
  }

  function ambience() {
    loopNoise('bandpass', 1400, 0.4).gain.gain.value = 0.03;

    [41, 41.3, 61.7].forEach((frequency) => {
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.value = frequency;
      filter.type = 'lowpass';
      filter.frequency.value = 140;
      gain.gain.value = 0.025;
      oscillator.connect(filter).connect(gain).connect(output);
      oscillator.start();
    });
  }

  function buildEngine() {
    if (engine) {
      engine.oscillators.forEach((oscillator) => oscillator.stop());
      engine.air.source.stop();
      engine.gain.disconnect();
    }

    const spec = ENGINES[kind];
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const oscillators = spec.waves.map((wave) => {
      const oscillator = context.createOscillator();

      oscillator.type = wave;
      oscillator.connect(filter);
      oscillator.start();

      return oscillator;
    });
    const whistle = context.createOscillator();
    const whistleGain = context.createGain();

    filter.type = 'lowpass';
    filter.Q.value = 2;
    gain.gain.value = 0;
    filter.connect(gain).connect(output);
    whistle.type = 'sine';
    whistleGain.gain.value = 0;
    whistle.connect(whistleGain).connect(output);
    whistle.start();
    oscillators.push(whistle);

    const air = loopNoise('bandpass', 600, kind === 'hover' ? 1.4 : 0.6);

    engine = { spec, filter, gain, oscillators, whistle, whistleGain, air };
  }

  function start() {
    if (!Context) return;

    if (context) {
      context.resume();
      return;
    }

    context = new Context();
    output = context.createDynamicsCompressor();
    output.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);

    const samples = noise.getChannelData(0);

    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    ambience();
    skid = loopNoise('bandpass', 1700, 0.9);
    buildEngine();
  }

  function play(effect) {
    if (context?.state === 'running') effect();
  }

  function revolutions(ratio, throttle) {
    if (kind === 'hover') return 0.12 + ratio * 0.8 + throttle * 0.12;

    const gear = Math.max(0, GEARS.findIndex((limit) => ratio < limit) - 1);
    const within = (ratio - GEARS[gear]) / (GEARS[gear + 1] - GEARS[gear]);

    return Math.min(1.05, (gear === 0 ? 0.12 : 0.38) + within * 0.6 + throttle * 0.08);
  }

  return {
    start,
    stop: () => context?.suspend(),
    wake: () => context?.resume(),
    car(type) {
      kind = ENGINES[type] ? type : 'turbo';
      if (context) buildEngine();
    },
    update({ ratio = 0, throttle = 0, drift = 0, on = true }) {
      if (!context || context.state !== 'running' || !engine) return;

      const { spec } = engine;
      const rpm = revolutions(Math.min(1, Math.abs(ratio)), throttle);
      const frequency = spec.base * (1 + rpm * spec.range);

      engine.oscillators.slice(0, 2).forEach((oscillator, i) => {
        ramp(oscillator.frequency, frequency * (i ? spec.ratio : 1), 0.03);
      });
      ramp(engine.filter.frequency, spec.cutoff[0] + (spec.cutoff[1] - spec.cutoff[0]) * Math.min(1, rpm * 0.7 + throttle * 0.3));
      ramp(engine.gain.gain, on ? spec.volume * (0.6 + 0.4 * throttle + 0.2 * rpm) : 0, 0.08);
      ramp(engine.whistle.frequency, frequency * (spec.whistle || 1) * 1.5);
      ramp(engine.whistleGain.gain, on && spec.whistle ? throttle * rpm * 0.012 : 0, 0.1);
      ramp(engine.air.filter.frequency, (kind === 'hover' ? 380 : 500) + Math.abs(ratio) * 1800);
      ramp(engine.air.gain.gain, on ? (kind === 'hover' ? 0.03 + Math.abs(ratio) * 0.07 : Math.abs(ratio) ** 2 * 0.06) : 0, 0.1);
      ramp(skid.filter.frequency, kind === 'hover' ? 700 : 1500 + drift * 500);
      ramp(skid.gain.gain, on ? drift * (kind === 'hover' ? 0.05 : 0.09) : 0, 0.06);
    },
    impact: (force) => play(() => {
      const volume = Math.min(0.35, 0.05 + force * 0.012);

      hiss('lowpass', 700, 0.25, volume);
      tone('triangle', 140, 40, 0.2, volume * 0.8);
      if (force > 12) hiss('highpass', 3000, 0.18, volume * 0.5);
    }),
    land: (force) => play(() => {
      hiss('lowpass', 260, 0.18, 0.1 + force * 0.25);
      tone('sine', 90, 35, 0.16, 0.12 * force);
    }),
    select: () => play(() => {
      tone('square', 520, 780, 0.08, 0.05);
      tone('square', 780, 1040, 0.08, 0.04, 0.06);
    }),
    choose: () => play(() => [330, 440, 660, 880].forEach((frequency, i) => {
      tone('square', frequency, frequency * 1.01, 0.18, 0.05, i * 0.07);
    })),
    reset: () => play(() => {
      tone('sawtooth', 1400, 160, 0.4, 0.05);
      hiss('bandpass', 2400, 0.35, 0.06);
    }),
  };
}
