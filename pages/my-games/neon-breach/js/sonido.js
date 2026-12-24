const AMBIENCE = 1;
const CHORDS = [[50, 57, 62], [48, 55, 60], [46, 53, 58], [45, 52, 61], [50, 57, 62], [53, 57, 60], [55, 58, 62], [57, 61, 64]];
const ROOTS = [38, 36, 34, 33, 38, 41, 43, 45];

export function createSound() {
  const audio = window.createAudio({
    sample: 'shot',
    music: {
      bpm: 80,
      tracks: [
        { wave: 'triangle', vol: 0.3, hold: 3, notes: [
          74, 0, 0, 0, 69, 0, 0, 0, 76, 0, 0, 74, 0, 0, 72, 0, 74, 0, 0, 0, 70, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0,
          65, 0, 0, 0, 69, 0, 0, 0, 77, 0, 0, 76, 0, 0, 72, 0, 70, 0, 0, 0, 67, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          ...Array(64).fill(0),
        ] },
        { wave: 'square', vol: 0.06, hold: 1.6, notes: CHORDS.flatMap(([a, b, c]) => [a, 0, b, c, 0, b, c, b]) },
        { wave: 'triangle', vol: 0.5, hold: 5, notes: ROOTS.flatMap((root) => [root, 0, 0, 0, 0, root, 0, 0]) },
        { vol: 0.4, notes: 'k---h---s---h-h-' },
      ],
    },
    sfx: {
      shot: [['sawtooth', 1500, 0, 0.17, 0.32, 110], ['square', 420, 0, 0.12, 0.2, 60], ['highpass', 2600, 0, 0.07, 0.3]],
      impact: [['bandpass', 3200, 0, 0.12, 0.9], ['triangle', 900, 0, 0.1, 0.6, 180]],
      step: [['lowpass', 320, 0, 0.07, 2]],
      jump: [['triangle', 170, 0, 0.12, 0.35, 300]],
      land: [['lowpass', 240, 0, 0.14, 2.4]],
      teleport: [
        ['sawtooth', 90, 0, 0.75, 0.35, 1600], ['square', 45, 0, 0.75, 0.2, 700], ['bandpass', 2200, 0, 0.8, 0.5],
        ...[0.1, 0.28, 0.46, 0.6].map((delay) => ['square', 1200 + delay * 2000, delay, 0.06, 0.25, 300]),
      ],
      arrive: [['triangle', 1700, 0, 0.55, 0.4, 180], ['sine', 880, 0.1, 0.25, 0.2, 1320], ['highpass', 3200, 0, 0.35, 0.3]],
    },
  });
  const bar = document.getElementById('vol-sfx');
  let context = null;
  let output = null;
  let rainGain = null;
  let raining = true;

  function ambience() {
    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    const rain = context.createBufferSource();
    const rainFilter = context.createBiquadFilter();

    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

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

  function fade(on) {
    if (!context) return;

    const now = context.currentTime;

    output.gain.cancelScheduledValues(now);
    output.gain.setValueAtTime(output.gain.value, now);
    output.gain.linearRampToValueAtTime(on ? AMBIENCE * (Number(bar.value) / 10) ** 2 : 0, now + 0.03);
  }

  function start() {
    const opened = context ? null : audio.open();

    if (opened) {
      context = opened.ac;
      output = context.createGain();
      output.gain.value = 0;
      output.connect(context.destination);
      ambience();
    }

    audio.music(true);
    fade(true);
  }

  return {
    start,
    stop() {
      audio.music(false);
      fade(false);
    },
    shot: () => audio.play('shot'),
    impact: (distance) => audio.play('impact', 1, 1 / (1 + distance * 0.25)),
    step: (running) => audio.play('step', running ? 1.3 : 1, running ? 1.6 : 1),
    jump: () => audio.play('jump'),
    land: (force) => audio.play('land', 1, 0.6 + force),
    rain(on) {
      raining = on;
      if (rainGain) rainGain.gain.setTargetAtTime(on ? 0.035 : 0, context.currentTime, 0.4);
    },
    teleport: () => audio.play('teleport'),
    arrive: () => audio.play('arrive'),
  };
}
