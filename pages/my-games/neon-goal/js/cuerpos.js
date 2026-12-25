import { multiply } from '../../../../scripts/utils/glb.js';
import { DIVE } from './fisica.js';
import {
  KIND, build, cylinder, lathe, move, paint, rotate, rotateX, rotateY, rotateZ, rounded, scaling, sphere, taper, translation,
} from './formas.js';

const SIZE = 1.32;
const HIP = 0.965;
const JOINTS = { waist: 0.1, neck: 0.53, shoulder: [0.27, 0.43], elbow: 0.29, hip: 0.115, knee: 0.42, ankle: 0.41 };
const DARK = [0.035, 0.04, 0.06];
const STEEL = [0.16, 0.18, 0.24];

const chain = (...matrices) => matrices.reduce((a, b) => multiply(a, b));
const mix = (a, b, amount) => a + (b - a) * amount;
const dark = (shape) => paint(shape, KIND.plain, DARK);
const steel = (shape) => paint(shape, KIND.plain, STEEL);
const primary = (shape) => paint(shape, KIND.primary);
const secondary = (shape) => paint(shape, KIND.secondary);
const glow = (shape, power = 1.6) => paint(shape, KIND.glow, [1, 1, 1], power);

export const TEAMS = [
  {
    name: 'Cian', primary: [0.36, 0.43, 0.54], secondary: [0.012, 0.13, 0.24], glow: [0.02, 0.75, 1],
    keeper: { primary: [0.03, 0.2, 0.3], secondary: [0.3, 0.36, 0.44] },
  },
  {
    name: 'Rosa', primary: [0.26, 0.025, 0.1], secondary: [0.035, 0.03, 0.06], glow: [1, 0.06, 0.32],
    keeper: { primary: [0.045, 0.035, 0.075], secondary: [0.4, 0.04, 0.15] },
  },
];

export function createAndroid() {
  return {
    pelvis: build([
      dark(rounded(0.3, 0.2, 0.21, 0.07)),
      primary(move(taper(rounded(0.16, 0.2, 0.25, 0.05), 0.5, 1), [0, -0.02, 0])),
      glow(move(rounded(0.325, 0.03, 0.225, 0.015, 1), [0, 0.085, 0]), 1.1),
    ]),
    torso: build([
      dark(cylinder(0.115, 0.13, 0.2)),
      steel(move(cylinder(0.135, 0.135, 0.025), [0, 0.06, 0])),
      steel(move(cylinder(0.14, 0.14, 0.025), [0, 0.12, 0])),
      primary(move(taper(rounded(0.47, 0.36, 0.28, 0.1, 3), 0.72, 1.02), [0, 0.32, 0])),
      secondary(move(taper(rounded(0.3, 0.2, 0.06, 0.03), 0.75, 1), [0, 0.36, 0.125])),
      glow(move(rotate(cylinder(0.05, 0.05, 0.03, 14), rotateX(Math.PI / 2)), [0, 0.37, 0.145]), 2.4),
      secondary(move(rounded(0.24, 0.27, 0.1, 0.04), [0, 0.33, -0.14])),
      glow(move(rounded(0.035, 0.2, 0.03, 0.012, 1), [-0.06, 0.33, -0.19]), 1.8),
      glow(move(rounded(0.035, 0.2, 0.03, 0.012, 1), [0.06, 0.33, -0.19]), 1.8),
    ]),
    head: build([
      dark(cylinder(0.055, 0.06, 0.1)),
      primary(move(taper(rounded(0.23, 0.28, 0.26, 0.11, 3), 0.82, 1), [0, 0.2, 0])),
      dark(move(rounded(0.245, 0.11, 0.2, 0.05), [0, 0.2, 0.055])),
      glow(move(rounded(0.255, 0.04, 0.2, 0.018), [0, 0.21, 0.06]), 2.2),
      secondary(move(rounded(0.05, 0.05, 0.24, 0.02, 1), [0, 0.34, -0.01])),
      steel(move(rotate(cylinder(0.05, 0.045, 0.27, 12), rotateZ(Math.PI / 2)), [0.135, 0.19, -0.01])),
    ]),
    upperArm: build([
      primary(sphere(0.1, 7, 12)),
      dark(move(cylinder(0.05, 0.055, 0.28), [0, -0.29, 0])),
      steel(move(sphere(0.06, 6, 10), [0, -0.29, 0])),
    ]),
    foreArm: build([
      primary(move(lathe([[0, 0], [0.045, 0], [0.066, 0.07], [0.058, 0.23], [0, 0.25]], 10), [0, -0.27, 0])),
      glow(move(cylinder(0.064, 0.066, 0.022, 10), [0, -0.21, 0]), 1.3),
      dark(move(rounded(0.075, 0.12, 0.09, 0.035), [0, -0.32, 0.005])),
    ]),
    thigh: build([
      steel(sphere(0.09, 6, 10)),
      secondary(move(lathe([[0, 0], [0.066, 0], [0.098, 0.2], [0.098, 0.31], [0, 0.35]], 11), [0, -0.39, 0])),
      dark(move(sphere(0.07, 6, 10), [0, -0.41, 0])),
    ]),
    shin: build([
      primary(move(rounded(0.11, 0.12, 0.09, 0.04), [0, 0, 0.04])),
      primary(move(lathe([[0, 0], [0.05, 0], [0.085, 0.22], [0.066, 0.36], [0, 0.38]], 11), [0, -0.4, 0])),
      glow(move(rounded(0.03, 0.22, 0.03, 0.012, 1), [0, -0.19, 0.075]), 1.6),
    ]),
    foot: build([
      dark(sphere(0.055, 6, 10)),
      secondary(move(taper(rounded(0.125, 0.1, 0.29, 0.045), 1, 0.82), [0, -0.035, 0.06])),
      glow(move(rounded(0.13, 0.018, 0.3, 0.008, 1), [0, -0.085, 0.06]), 1.4),
    ]),
  };
}

function legPose(phase, run, stride) {
  const swing = Math.sin(phase);
  const lift = Math.max(0, Math.cos(phase));

  return {
    thigh: mix(0.03, swing * stride + 0.16, run),
    knee: mix(0.06, 0.28 + lift * (0.75 + stride * 0.75) + Math.max(0, -swing) * 0.2, run),
  };
}

export function poseBody(player, time, add) {
  const speed = Math.hypot(...player.velocity);
  const run = Math.min(1, speed / 3);
  const fast = Math.min(1, speed / 8.9);
  const stride = 0.4 + fast * 0.5;
  const { phase } = player;
  const legs = [legPose(phase, run, stride), legPose(phase + Math.PI, run, stride)];
  const arms = [-Math.sin(phase), Math.sin(phase)].map((swing) => ({
    swing: mix(0.05, swing * (0.45 + fast * 0.55), run), out: mix(0.13, 0.2, run), elbow: mix(0.25, 1.1 + fast * 0.4, run),
  }));
  const breath = Math.sin(time * 2.1) * (1 - run);
  let lean = 0.04 + run * 0.08 + fast * 0.2;
  let twist = Math.sin(phase) * 0.22 * run;
  let drop = run * 0.045 + Math.abs(Math.sin(phase)) * -0.05 * run + breath * 0.006;

  if (player.charging) {
    const pull = 0.35 + player.charge * 0.65;

    legs[0] = { thigh: mix(legs[0].thigh, -0.75, pull), knee: mix(legs[0].knee, 1.25, pull) };
    arms[1] = { swing: mix(arms[1].swing, 0.9, pull), out: 0.55, elbow: 0.5 };
    twist -= 0.3 * pull;
  }

  if (player.kick > 0) {
    const part = 1 - player.kick;
    const hit = Math.sin(Math.min(1, part * 1.9) * Math.PI * 0.5) * Math.min(1, player.kick * 2.2);
    const reach = 0.7 + player.kickPower * 0.75;

    legs[0] = { thigh: mix(legs[0].thigh, reach, hit), knee: mix(legs[0].knee, 0.12, hit) };
    legs[1] = { thigh: mix(legs[1].thigh, -0.12, hit), knee: mix(legs[1].knee, 0.16, hit) };
    arms[1] = { swing: mix(arms[1].swing, 0.8, hit), out: 0.6, elbow: 0.4 };
    lean -= 0.22 * hit * player.kickPower;
    twist += 0.35 * hit;
  }

  let hop = 0;
  let fall = 0;

  if (player.tackle > 0) {
    legs[0] = { thigh: 1.15, knee: 0.15 };
    legs[1] = { thigh: 0.35, knee: 1.5 };
    arms.forEach((arm) => Object.assign(arm, { swing: -0.7, out: 0.55, elbow: 0.4 }));
    lean = -0.6;
    drop += 0.34;
  } else if (player.stun > 0) {
    const part = Math.min(1, player.stun * 3);

    arms.forEach((arm) => Object.assign(arm, { swing: mix(arm.swing, 1.2, part), out: 0.7, elbow: 0.5 }));
    lean = mix(lean, 0.75, part);
    drop += 0.14 * part;
  }

  if (player.keeper && player.hold > 0) {
    arms.forEach((arm) => Object.assign(arm, { swing: 0.95, out: -0.18, elbow: 0.75 }));
  } else if (player.dive > 0) {
    const part = 1 - player.dive / DIVE.time;

    fall = Math.min(1, part * 3.5) * 1.25 * player.diveSide * (Math.sin(player.yaw) < 0 ? -1 : 1);
    hop = Math.sin(Math.min(1, part * 1.25) * Math.PI) * 0.35;
    arms.forEach((arm) => Object.assign(arm, { swing: 2.9, out: 0.12, elbow: 0.1 }));
    legs[0] = { thigh: 0.15, knee: 0.5 };
    legs[1] = { thigh: -0.1, knee: 0.25 };
    lean = 0;
    twist = 0;
  } else if (player.keeper) {
    arms.forEach((arm) => Object.assign(arm, { swing: mix(0.55, arm.swing, run * 0.6), out: 0.45, elbow: 0.75 }));
    legs.forEach((leg) => Object.assign(leg, { thigh: leg.thigh + 0.2, knee: leg.knee + 0.35 }));
    lean += 0.14;
    drop += 0.06;
  }

  if (player.celebrate > 0) {
    const joy = Math.min(1, player.celebrate * 2);
    const beat = Math.abs(Math.sin(time * 7));

    arms.forEach((arm) => Object.assign(arm, { swing: mix(arm.swing, 2.75, joy), out: 0.35, elbow: 0.25 + beat * 0.3 }));
    hop = beat * 0.22 * joy * (1 - run);
    lean *= 1 - joy;
  }

  const [x, z] = player.position;
  const root = chain(translation([x, 0, z]), rotateY(player.yaw), scaling([SIZE, SIZE, SIZE]), rotateZ(fall));
  const hips = chain(root, translation([0, HIP - drop + hop, 0]), rotateY(-twist * 0.6), rotateX(lean * 0.35));
  const chest = chain(hips, translation([0, JOINTS.waist, 0]), rotateY(twist * 1.6), rotateX(lean), rotateZ(breath * 0.008));

  add('pelvis', hips);
  add('torso', chest);
  add('head', chain(chest, translation([0, JOINTS.neck, 0]), rotateY(-twist), rotateX(-lean * 0.8)));

  [-1, 1].forEach((side, i) => {
    const [across, height] = JOINTS.shoulder;
    const arm = chain(chest, translation([across * side, height, 0]), rotateX(-arms[i].swing), rotateZ(arms[i].out * side));
    const leg = chain(hips, translation([JOINTS.hip * side, -0.04, 0]), rotateX(-legs[i].thigh));
    const shin = chain(leg, translation([0, -JOINTS.knee, 0]), rotateX(legs[i].knee));

    add('upperArm', arm);
    add('foreArm', chain(arm, translation([0, -JOINTS.elbow, 0]), rotateX(-arms[i].elbow)));
    add('thigh', leg);
    add('shin', shin);
    add('foot', chain(shin, translation([0, -JOINTS.ankle, 0]), rotateX((legs[i].thigh - legs[i].knee) * 0.75)));
  });
}
