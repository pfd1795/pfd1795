const CROWD = 0.8;
const CROWD_PEAK = 0.2;
const ROOTS = [40, 36, 43, 38];
const CHORDS = [[64, 67, 71], [64, 67, 72], [62, 67, 71], [62, 66, 69]];
const WHISTLE = (at, time) => [['sine', 2790, at, time, 0.3], ['sine', 2825, at, time, 0.3], ['bandpass', 5200, at, time, 0.12]];

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function createSound() {
  const audio = window.createAudio({
    sample: 'shot',
    music: {
      bpm: 128,
      tracks: [
        { wave: 'sawtooth', vol: 0.19, hold: 1.7, notes: [
          71, 0, 71, 0, 74, 0, 71, 0, 72, 0, 0, 71, 0, 67, 0, 0, 71, 0, 71, 0, 74, 0, 76, 0, 74, 0, 0, 69, 0, 0, 0, 0,
          71, 0, 71, 0, 74, 0, 71, 0, 72, 0, 0, 71, 0, 67, 0, 64, 67, 0, 69, 0, 71, 0, 74, 0, 69, 0, 0, 66, 0, 0, 0, 0,
          ...Array(64).fill(0),
        ] },
        { wave: 'sawtooth', vol: 0.36, hold: 0.85, notes: ROOTS.flatMap((root) => [0, root, 0, root, 0, root, root + 12, root]) },
        { wave: 'square', vol: 0.09, hold: 0.6, notes: CHORDS.flatMap(([a, b, c]) => [a, b, c, b, a, c, b, c]) },
        { vol: 1, notes: 'k-' },
        { vol: 1, notes: '-h' },
        { vol: 0.75, notes: '--s---s---s---sh' },
      ],
    },
    sfx: {
      pass: [['triangle', 210, 0, 0.09, 0.6, 90], ['lowpass', 1400, 0, 0.05, 0.6]],
      shot: [['sine', 190, 0, 0.2, 1, 45], ['lowpass', 2200, 0, 0.1, 1], ['sawtooth', 620, 0, 0.16, 0.16, 120]],
      touch: [['triangle', 150, 0, 0.06, 0.4, 80]],
      floor: [['sine', 120, 0, 0.09, 0.5, 60]],
      wall: [['sine', 880, 0, 0.22, 0.22, 300], ['square', 220, 0, 0.1, 0.16, 110], ['bandpass', 1500, 0, 0.08, 0.5]],
      post: [['triangle', 1240, 0, 0.55, 0.5], ['sine', 1873, 0, 0.4, 0.3], ['lowpass', 900, 0, 0.06, 0.8]],
      net: [['highpass', 2600, 0, 0.22, 0.3], ['bandpass', 900, 0.03, 0.25, 0.4]],
      save: [['lowpass', 900, 0, 0.14, 1.2], ['triangle', 170, 0, 0.16, 0.7, 60]],
      block: [['lowpass', 700, 0, 0.1, 0.9], ['triangle', 140, 0, 0.09, 0.5, 70]],
      lunge: [['bandpass', 900, 0, 0.18, 0.4, 2400]],
      steal: [['square', 300, 0, 0.09, 0.22, 600], ['lowpass', 1200, 0, 0.08, 0.7]],
      resist: [['square', 170, 0, 0.14, 0.26, 90], ['lowpass', 600, 0, 0.12, 0.9]],
      goal: [[220, 0], [277, 0], [330, 0], [440, 0], [277, 0.35], [330, 0.35], [440, 0.35], [554, 0.35]]
        .map(([frequency, delay]) => ['sawtooth', frequency, delay, delay ? 1.4 : 0.4, 0.14]),
      against: [['sawtooth', 247, 0, 0.35, 0.24, 233], ['sawtooth', 185, 0.3, 0.9, 0.24, 139]],
      start: WHISTLE(0, 0.45),
      half: [...WHISTLE(0, 0.3), ...WHISTLE(0.4, 0.7)],
      end: [...WHISTLE(0, 0.3), ...WHISTLE(0.4, 0.3), ...WHISTLE(0.8, 1.1)],
      select: [['square', 520, 0, 0.08, 0.2, 780]],
      choose: [330, 494, 659, 988].map((frequency, i) => ['square', frequency, i * 0.06, 0.16, 0.22]),
    },
  });
  const bar = document.getElementById('vol-sfx');
  const crowd = { time: 0, roar: 0, present: 0, leaving: false };
  let context = null;
  let output = null;
  let voices = null;

  const ramp = (param, value, time) => param.setTargetAtTime(value, context.currentTime, time);
  const cheer = (amount) => { crowd.roar = Math.max(crowd.roar, amount); };

  function loopNoise(noise, type, frequency, q, rate) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = rate;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(output);
    source.start(0, Math.random() * noise.duration);

    return { filter, gain: gain.gain };
  }

  function connect() {
    if (context) return;

    const opened = audio.open();

    if (!opened) return;

    context = opened.ac;
    output = context.createGain();
    output.gain.value = 0;

    const limiter = context.createWaveShaper();

    limiter.curve = Float32Array.from({ length: 1025 }, (_, i) => CROWD_PEAK * Math.tanh((i / 512 - 1) / CROWD_PEAK));
    output.connect(limiter).connect(context.destination);

    const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const samples = noise.getChannelData(0);

    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    voices = {
      murmur: loopNoise(noise, 'bandpass', 420, 1.6, 0.83),
      chatter: loopNoise(noise, 'bandpass', 900, 2.2, 1.07),
      roar: loopNoise(noise, 'bandpass', 760, 1.1, 0.94),
      claps: loopNoise(noise, 'bandpass', 2300, 0.8, 1.16),
      groan: loopNoise(noise, 'bandpass', 700, 4, 1),
    };
    fade(true);
  }

  function fade(on) {
    if (!context) return;

    const now = context.currentTime;

    output.gain.cancelScheduledValues(now);
    output.gain.setValueAtTime(output.gain.value, now);
    output.gain.linearRampToValueAtTime(on ? CROWD * (Number(bar.value) / 10) ** 2 : 0, now + 0.03);
  }

  function groan(force) {
    if (!context) return;

    const now = context.currentTime;
    const { gain, filter } = voices.groan;

    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(1.3 * force, now + 0.16);
    gain.setTargetAtTime(0, now + 0.45, 0.32);
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setValueAtTime(720, now);
    filter.frequency.exponentialRampToValueAtTime(330, now + 1.3);
  }

  function resume() {
    connect();
    audio.music(true);
    fade(true);
  }

  const REACTIONS = {
    kick({ power }) {
      if (power < 0.5) audio.play('pass', 0.95 + Math.random() * 0.1, 0.8);
      else audio.play('shot', 1.15 - power * 0.25, power);
    },
    touch({ speed }) {
      if (speed > 4) audio.play('touch', 1, clamp(speed / 18, 0.3, 1));
    },
    floor: ({ speed }) => audio.play('floor', 1, clamp(speed / 7, 0.2, 1)),
    wall({ speed }) {
      if (speed > 2) audio.play('wall', 0.9 + Math.random() * 0.2, clamp(speed / 20, 0.15, 1));
    },
    post({ speed }) {
      audio.play('post', 1, clamp(speed / 14, 0.3, 1));
      if (speed > 6) groan(0.9);
    },
    net: ({ speed }) => audio.play('net', 1, clamp(speed / 14, 0.2, 1)),
    block: () => audio.play('block'),
    lunge: () => audio.play('lunge', 1, 0.7),
    resist: () => audio.play('resist'),
    save({ player }) {
      audio.play('save');
      if (player.team) groan(0.8);
      else cheer(0.6);
    },
    steal({ player }) {
      audio.play('steal', player.team ? 0.75 : 1);
      if (!player.team) cheer(0.25);
    },
    goal({ team }) {
      audio.play(team ? 'against' : 'goal');
      cheer(team ? 0.45 : 1);
      if (team) groan(1);
    },
    play: () => audio.play('start'),
    half() {
      audio.play('half');
      cheer(0.4);
    },
    end: () => audio.play('end'),
  };

  return {
    begin() {
      Object.assign(crowd, { roar: 0.35, present: 1, leaving: false });
      audio.rewind();
      audio.play('choose');
      resume();
    },
    resume,
    stop() {
      audio.music(false);
      fade(false);
    },
    finish(difference) {
      crowd.leaving = true;
      audio.music(false);
      if (difference < 0) groan(1);
      else cheer(difference ? 1 : 0.5);
    },
    hear: (event) => REACTIONS[event.type]?.(event),
    update(delta, tension) {
      if (!context) connect();
      crowd.time += delta;
      crowd.roar *= Math.exp(-0.3 * delta);
      if (crowd.leaving) crowd.present *= Math.exp(-0.4 * delta);
      if (context?.state !== 'running') return;

      const { time, roar, present } = crowd;
      const wave = 1 + 0.18 * Math.sin(time * 0.9) + 0.12 * Math.sin(time * 2.3 + 1);

      ramp(voices.murmur.gain, 0.32 * wave * present * (1 + tension * 0.6), 0.25);
      ramp(voices.chatter.gain, (0.1 + tension * 0.42) * wave * present, 0.35);
      ramp(voices.chatter.filter.frequency, 850 + tension * 350, 0.4);
      ramp(voices.roar.gain, roar ** 1.5 * 1.3 * present, 0.09);
      ramp(voices.roar.filter.frequency, 640 + roar * 420, 0.12);
      ramp(voices.claps.gain, roar ** 2 * 0.3 * present, 0.2);
    },
    select: () => audio.play('select'),
  };
}
