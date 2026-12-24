const AMBIENCE = 0.75;
const GEARS = [0, 0.16, 0.34, 0.54, 0.76, 1.01];
const ENGINES = {
  turbo: { base: 46, range: 3.4, waves: ['square', 'sawtooth'], ratio: 2, cutoff: [500, 2600], volume: 0.05, whistle: 14 },
  v8: { base: 30, range: 3.1, waves: ['sawtooth', 'sawtooth'], ratio: 1.5, cutoff: [260, 1500], volume: 0.075, whistle: 0 },
  hover: { base: 72, range: 2.6, waves: ['triangle', 'sine'], ratio: 2.01, cutoff: [700, 2400], volume: 0.06, whistle: 0 },
};

const ROOTS = [45, 41, 36, 43];
const CHORDS = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]];

export function createSound() {
  const audio = window.createAudio({
    sample: 'impact',
    music: {
      bpm: 112,
      tracks: [
        { wave: 'sawtooth', vol: 0.3, hold: 1.8, notes: [
          76, 0, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 72, 0, 0, 0, 67, 0, 0, 0, 72, 0, 74, 0, 74, 0, 0, 0, 71, 0, 0, 0,
          76, 0, 0, 0, 79, 0, 76, 0, 81, 0, 0, 0, 77, 0, 76, 0, 76, 0, 0, 74, 0, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0,
          ...Array(32).fill(0),
        ] },
        { wave: 'sawtooth', vol: 0.42, hold: 0.9, notes: ROOTS.flatMap((root) => [root, root, root + 12, root, root, root + 12, root, root + 12]) },
        { wave: 'square', vol: 0.13, hold: 0.7, notes: CHORDS.flatMap(([a, b, c]) => [0, a, 0, b, 0, c, 0, b]) },
        { vol: 1.2, notes: 'k-h-s-h-k-hks-hh' },
      ],
    },
    sfx: {
      impact: [['lowpass', 700, 0, 0.25, 1.1], ['triangle', 140, 0, 0.2, 0.7, 40]],
      crash: [['highpass', 3000, 0, 0.18, 0.4]],
      land: [['lowpass', 260, 0, 0.18, 1.6], ['sine', 90, 0, 0.16, 0.6, 35]],
      select: [['square', 520, 0, 0.08, 0.25, 780], ['square', 780, 0.06, 0.08, 0.2, 1040]],
      choose: [330, 440, 660, 880].map((frequency, i) => ['square', frequency, i * 0.07, 0.18, 0.25]),
      reset: [['sawtooth', 1400, 0, 0.4, 0.25, 160], ['bandpass', 2400, 0, 0.35, 0.3]],
    },
  });
  const bar = document.getElementById('vol-sfx');
  let context = null;
  let output = null;
  let noise = null;
  let engine = null;
  let skid = null;
  let kind = 'turbo';

  const ramp = (param, value, time = 0.05) => param.setTargetAtTime(value, context.currentTime, time);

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

  function fade(on) {
    if (!context) return;

    const now = context.currentTime;

    output.gain.cancelScheduledValues(now);
    output.gain.setValueAtTime(output.gain.value, now);
    output.gain.linearRampToValueAtTime(on ? AMBIENCE * (Number(bar.value) / 10) ** 2 : 0, now + 0.03);
  }

  function build() {
    output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);

    const samples = noise.getChannelData(0);

    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    ambience();
    skid = loopNoise('bandpass', 1700, 0.9);
    buildEngine();
  }

  function start(driving) {
    const opened = context ? null : audio.open();

    if (opened) {
      context = opened.ac;
      build();
    }

    audio.music(driving);
    fade(true);
  }

  function revolutions(ratio, throttle) {
    if (kind === 'hover') return 0.12 + ratio * 0.8 + throttle * 0.12;

    const gear = Math.max(0, GEARS.findIndex((limit) => ratio < limit) - 1);
    const within = (ratio - GEARS[gear]) / (GEARS[gear + 1] - GEARS[gear]);

    return Math.min(1.05, (gear === 0 ? 0.12 : 0.38) + within * 0.6 + throttle * 0.08);
  }

  return {
    start,
    stop() {
      audio.music(false);
      fade(false);
    },
    car(type) {
      kind = ENGINES[type] ? type : 'turbo';
      if (context) buildEngine();
    },
    update({ ratio = 0, throttle = 0, drift = 0 }) {
      if (!context || context.state !== 'running' || !engine) return;

      const { spec } = engine;
      const rpm = revolutions(Math.min(1, Math.abs(ratio)), throttle);
      const frequency = spec.base * (1 + rpm * spec.range);

      engine.oscillators.slice(0, 2).forEach((oscillator, i) => {
        ramp(oscillator.frequency, frequency * (i ? spec.ratio : 1), 0.03);
      });
      ramp(engine.filter.frequency, spec.cutoff[0] + (spec.cutoff[1] - spec.cutoff[0]) * Math.min(1, rpm * 0.7 + throttle * 0.3));
      ramp(engine.gain.gain, spec.volume * (0.6 + 0.4 * throttle + 0.2 * rpm), 0.08);
      ramp(engine.whistle.frequency, frequency * (spec.whistle || 1) * 1.5);
      ramp(engine.whistleGain.gain, spec.whistle ? throttle * rpm * 0.012 : 0, 0.1);
      ramp(engine.air.filter.frequency, (kind === 'hover' ? 380 : 500) + Math.abs(ratio) * 1800);
      ramp(engine.air.gain.gain, kind === 'hover' ? 0.03 + Math.abs(ratio) * 0.07 : Math.abs(ratio) ** 2 * 0.06, 0.1);
      ramp(skid.filter.frequency, kind === 'hover' ? 700 : 1500 + drift * 500);
      ramp(skid.gain.gain, drift * (kind === 'hover' ? 0.05 : 0.09), 0.06);
    },
    impact(force) {
      const strength = Math.min(1, 0.14 + force * 0.034);

      audio.play('impact', 1, strength);
      if (force > 12) audio.play('crash', 1, strength);
    },
    land: (force) => audio.play('land', 1, 0.3 + force * 0.7),
    select: () => audio.play('select'),
    choose() {
      audio.rewind();
      audio.play('choose');
    },
    reset: () => audio.play('reset'),
  };
}
