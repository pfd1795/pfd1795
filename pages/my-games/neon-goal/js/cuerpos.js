import { multiply } from '../../../../scripts/utils/glb.js';
import { DIVE } from './fisica.js';
import {
  KIND, build, cylinder, lathe, move, paint, rotate, rotateX, rotateY, rotateZ, rounded, scaling, sphere, stretch, taper,
  translation,
} from './formas.js';

const HIP = 0.965;
const JOINTS = { waist: 0.1, neck: 0.53, shoulder: [0.27, 0.43], elbow: 0.29, hip: 0.115, knee: 0.42, ankle: 0.41 };
const DARK = [0.035, 0.04, 0.06];
const STEEL = [0.16, 0.18, 0.24];
const SKIN = [0.5, 0.27, 0.17];
const FRAMES = {
  androides: { size: 1.32 },
  hologramas: { size: 1.34 },
  robots: { size: 1.42, shoulder: [0.4, 0.45], hip: 0.17 },
  humanos: { size: 1.28, shoulder: [0.25, 0.43], hip: 0.105 },
  alienigenas: { size: 1.44, shoulder: [0.2, 0.43], hip: 0.09 },
};

const chain = (...matrices) => matrices.reduce((a, b) => multiply(a, b));
const mix = (a, b, amount) => a + (b - a) * amount;
const dark = (shape) => paint(shape, KIND.plain, DARK);
const steel = (shape) => paint(shape, KIND.plain, STEEL);
const primary = (shape) => paint(shape, KIND.primary);
const secondary = (shape) => paint(shape, KIND.secondary);
const glow = (shape, power = 1.6) => paint(shape, KIND.glow, [1, 1, 1], power);
const skin = (shape) => paint(shape, KIND.plain, SKIN);
const light = (shape, power = 1) => paint(shape, KIND.hologram, [1, 1, 1], power);
const across = (shape) => rotate(shape, rotateZ(Math.PI / 2));
const both = (create) => [-1, 1].map(create);

function createAndroid() {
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

function createHologram() {
  return {
    pelvis: build([
      glow(sphere(0.05, 6, 10), 1.6),
      glow(move(across(cylinder(0.014, 0.014, 0.23, 6)), [0.115, -0.02, 0]), 1),
    ]),
    torso: build([
      glow(cylinder(0.016, 0.016, 0.5, 6), 1),
      glow(move(sphere(0.062, 8, 12), [0, 0.33, 0.02]), 2.6),
      glow(move(across(cylinder(0.014, 0.014, 0.54, 6)), [0.27, 0.43, 0]), 1),
    ]),
    head: build([
      glow(cylinder(0.014, 0.014, 0.12, 6), 1),
      glow(move(rounded(0.2, 0.035, 0.05, 0.015), [0, 0.21, 0.11]), 2.6),
    ]),
    upperArm: build([glow(sphere(0.03, 6, 8), 1.4), glow(move(cylinder(0.012, 0.014, 0.29, 6), [0, -0.29, 0]), 0.9)]),
    foreArm: build([glow(sphere(0.026, 6, 8), 1.4), glow(move(cylinder(0.01, 0.012, 0.3, 6), [0, -0.3, 0]), 0.9)]),
    thigh: build([glow(sphere(0.034, 6, 8), 1.4), glow(move(cylinder(0.014, 0.016, 0.42, 6), [0, -0.42, 0]), 0.9)]),
    shin: build([glow(sphere(0.03, 6, 8), 1.4), glow(move(cylinder(0.012, 0.014, 0.41, 6), [0, -0.41, 0]), 0.9)]),
    foot: build([glow(move(rounded(0.09, 0.02, 0.26, 0.01, 1), [0, -0.08, 0.06]), 1.6)]),
  };
}

function createAura() {
  return {
    pelvis: build([light(taper(rounded(0.3, 0.2, 0.22, 0.09, 3), 0.7, 1))]),
    torso: build([
      light(move(cylinder(0.12, 0.13, 0.14, 14), [0, 0.02, 0])),
      light(move(taper(rounded(0.45, 0.34, 0.27, 0.12, 3), 0.68, 1.02), [0, 0.33, 0])),
      light(move(taper(rounded(0.62, 0.05, 0.2, 0.02), 0.8, 1), [0, 0.47, -0.02]), 1.5),
    ]),
    head: build([
      light(move(stretch(sphere(0.14, 12, 16), [0.88, 1.12, 1]), [0, 0.2, 0])),
      light(move(taper(rounded(0.03, 0.2, 0.26, 0.01, 1), 1, 0.4), [0, 0.32, -0.05]), 1.6),
    ]),
    upperArm: build([
      light(sphere(0.095, 8, 14)), light(move(lathe([[0, 0], [0.05, 0], [0.066, 0.2], [0, 0.22]], 12), [0, -0.29, 0])),
    ]),
    foreArm: build([light(move(lathe([[0, 0], [0.034, 0], [0.066, 0.24], [0, 0.27]], 12), [0, -0.32, 0]))]),
    thigh: build([light(move(lathe([[0, 0], [0.064, 0], [0.1, 0.28], [0, 0.38]], 14), [0, -0.38, 0]))]),
    shin: build([light(move(lathe([[0, 0], [0.042, 0], [0.084, 0.24], [0, 0.37]], 14), [0, -0.38, 0]))]),
    foot: build([light(move(taper(rounded(0.12, 0.11, 0.3, 0.05), 1, 0.7), [0, -0.03, 0.06]), 1.3)]),
  };
}

function createRobot() {
  return {
    pelvis: build([
      dark(rounded(0.4, 0.22, 0.28, 0.04)),
      primary(move(taper(rounded(0.24, 0.26, 0.34, 0.03), 0.6, 1), [0, -0.03, 0])),
      steel(move(across(cylinder(0.1, 0.1, 0.46, 12)), [0.23, -0.04, 0])),
    ]),
    torso: build([
      dark(cylinder(0.17, 0.2, 0.2, 12)),
      primary(move(taper(rounded(0.68, 0.42, 0.44, 0.06), 0.72, 1), [0, 0.34, 0])),
      secondary(move(rounded(0.36, 0.2, 0.08, 0.02), [0, 0.39, 0.2])),
      ...[-0.05, 0, 0.05].map((y) => glow(move(rounded(0.28, 0.022, 0.04, 0.008, 1), [0, 0.39 + y, 0.235]), 1.9)),
      secondary(move(rounded(0.44, 0.34, 0.16, 0.04), [0, 0.38, -0.25])),
      ...both((side) => steel(move(cylinder(0.055, 0.045, 0.24, 10), [0.15 * side, 0.5, -0.26]))),
      ...both((side) => glow(move(cylinder(0.036, 0.036, 0.012, 10), [0.15 * side, 0.74, -0.26]), 2.4)),
    ]),
    head: build([
      steel(cylinder(0.11, 0.1, 0.08, 12)),
      primary(move(taper(rounded(0.27, 0.19, 0.27, 0.035), 1, 0.8), [0, 0.13, 0.02])),
      dark(move(rounded(0.24, 0.07, 0.1, 0.02), [0, 0.13, 0.12])),
      glow(move(rounded(0.2, 0.032, 0.1, 0.01, 1), [0, 0.13, 0.13]), 2.8),
    ]),
    upperArm: build([
      primary(move(rounded(0.25, 0.25, 0.29, 0.05), [0, 0.02, 0])),
      glow(move(rounded(0.255, 0.022, 0.295, 0.008, 1), [0, -0.07, 0]), 1.3),
      steel(move(cylinder(0.065, 0.07, 0.24, 10), [0, -0.29, 0])),
      dark(move(across(cylinder(0.085, 0.085, 0.17, 12)), [0.085, -0.29, 0])),
    ]),
    foreArm: build([
      primary(move(taper(rounded(0.2, 0.26, 0.22, 0.04), 1.05, 0.8), [0, -0.16, 0])),
      glow(move(rounded(0.05, 0.14, 0.23, 0.01, 1), [0, -0.16, 0]), 1.2),
      dark(move(rounded(0.16, 0.12, 0.17, 0.04), [0, -0.34, 0])),
    ]),
    thigh: build([
      dark(sphere(0.12, 7, 12)),
      secondary(move(taper(rounded(0.2, 0.3, 0.23, 0.04), 0.86, 1), [0, -0.21, 0])),
      steel(move(across(cylinder(0.09, 0.09, 0.2, 12)), [0.1, -0.42, 0])),
    ]),
    shin: build([
      primary(move(taper(rounded(0.22, 0.32, 0.25, 0.04), 1.1, 0.8), [0, -0.21, 0.01])),
      glow(move(rounded(0.1, 0.03, 0.05, 0.01, 1), [0, -0.14, 0.12]), 1.6),
      glow(move(rounded(0.1, 0.03, 0.05, 0.01, 1), [0, -0.21, 0.13]), 1.6),
    ]),
    foot: build([
      steel(sphere(0.075, 6, 10)),
      secondary(move(taper(rounded(0.24, 0.13, 0.38, 0.04), 1, 0.78), [0, -0.025, 0.06])),
      glow(move(rounded(0.245, 0.018, 0.385, 0.008, 1), [0, -0.08, 0.06]), 1.2),
    ]),
  };
}

function createHuman() {
  return {
    pelvis: build([
      secondary(taper(rounded(0.3, 0.22, 0.2, 0.08, 3), 0.9, 1)),
      dark(move(rounded(0.305, 0.045, 0.21, 0.02), [0, 0.08, 0])),
      glow(move(rounded(0.06, 0.035, 0.03, 0.01, 1), [0, 0.08, 0.1]), 1.8),
    ]),
    torso: build([
      secondary(cylinder(0.125, 0.135, 0.16, 14)),
      primary(move(taper(rounded(0.44, 0.42, 0.25, 0.1, 3), 0.8, 1), [0, 0.28, 0])),
      dark(move(rounded(0.05, 0.36, 0.03, 0.01, 1), [0, 0.28, 0.115])),
      ...both((side) => glow(move(rounded(0.018, 0.3, 0.02, 0.008, 1), [0.045 * side, 0.29, 0.122]), 1.7)),
      primary(move(cylinder(0.11, 0.135, 0.09, 14), [0, 0.45, -0.01])),
      glow(move(rounded(0.26, 0.035, 0.02, 0.01, 1), [0, 0.38, -0.125]), 1.7),
      glow(move(rounded(0.035, 0.18, 0.02, 0.01, 1), [0, 0.27, -0.12]), 1.7),
    ]),
    head: build([
      skin(cylinder(0.05, 0.052, 0.12, 12)),
      skin(move(stretch(sphere(0.118, 12, 16), [0.9, 1.16, 1]), [0, 0.18, 0.005])),
      skin(move(rounded(0.028, 0.045, 0.04, 0.012), [0, 0.165, 0.12])),
      dark(move(stretch(sphere(0.126, 10, 16), [0.92, 0.98, 0.98]), [0, 0.225, -0.028])),
      secondary(move(taper(rounded(0.055, 0.13, 0.26, 0.02), 1, 0.45), [0, 0.345, -0.03])),
      glow(move(taper(rounded(0.03, 0.07, 0.24, 0.01, 1), 1, 0.5), [0, 0.42, -0.03]), 1.5),
      glow(move(rounded(0.2, 0.042, 0.07, 0.015), [0, 0.2, 0.09]), 2.1),
    ]),
    upperArm: build([
      primary(sphere(0.088, 8, 14)),
      primary(move(lathe([[0, 0], [0.058, 0], [0.074, 0.2], [0, 0.24]], 14), [0, -0.25, 0])),
      glow(move(cylinder(0.062, 0.062, 0.016, 14), [0, -0.24, 0]), 1.3),
      steel(move(sphere(0.052, 7, 10), [0, -0.29, 0])),
    ]),
    foreArm: build([
      skin(move(lathe([[0, 0], [0.034, 0], [0.052, 0.17], [0, 0.23]], 12), [0, -0.27, 0])),
      dark(move(cylinder(0.044, 0.05, 0.08, 12), [0, -0.25, 0])),
      glow(move(rounded(0.05, 0.035, 0.03, 0.01, 1), [0, -0.21, 0.04]), 1.6),
      skin(move(rounded(0.06, 0.1, 0.075, 0.028), [0, -0.32, 0.005])),
    ]),
    thigh: build([
      secondary(move(lathe([[0, 0], [0.066, 0], [0.098, 0.28], [0.09, 0.4], [0, 0.45]], 14), [0, -0.41, 0])),
      glow(move(rounded(0.012, 0.28, 0.02, 0.005, 1), [0, -0.22, -0.085]), 0.9),
    ]),
    shin: build([
      secondary(sphere(0.066, 7, 12)),
      primary(move(lathe([[0, 0], [0.052, 0], [0.078, 0.23], [0.066, 0.33], [0, 0.35]], 14), [0, -0.38, 0])),
      glow(move(cylinder(0.072, 0.072, 0.016, 14), [0, -0.07, 0]), 1.3),
    ]),
    foot: build([
      dark(sphere(0.052, 6, 10)),
      primary(move(taper(rounded(0.115, 0.1, 0.27, 0.045), 1, 0.75), [0, -0.03, 0.055])),
      glow(move(rounded(0.12, 0.022, 0.28, 0.01, 1), [0, -0.082, 0.055]), 1.8),
    ]),
  };
}

function createAlien() {
  const spots = (list, size, power) => list.map((point) => glow(move(sphere(size, 5, 8), point), power));

  return {
    pelvis: build([
      primary(stretch(sphere(0.13, 9, 14), [1.05, 0.95, 0.85])),
      secondary(move(taper(rounded(0.15, 0.22, 0.2, 0.05), 0.4, 1), [0, -0.05, 0])),
    ]),
    torso: build([
      primary(lathe([[0, 0], [0.085, 0], [0.075, 0.12], [0.15, 0.32], [0.12, 0.45], [0, 0.5]], 16)),
      secondary(move(stretch(sphere(0.12, 8, 14), [1.35, 0.8, 0.9]), [0, 0.38, 0])),
      glow(move(stretch(sphere(0.05, 7, 10), [0.7, 1.5, 0.6]), [0, 0.31, 0.125]), 2.3),
      ...[0.1, 0.2, 0.3, 0.4].map((y, i) => (
        primary(move(taper(rounded(0.025, 0.1, 0.12, 0.01, 1), 1, 0.2), [0, y + 0.02, -0.09 - i * 0.018]))
      )),
      ...spots([[-0.09, 0.2, 0.07], [0.09, 0.2, 0.07], [-0.075, 0.13, 0.055], [0.075, 0.13, 0.055]], 0.016, 1.8),
    ]),
    head: build([
      primary(cylinder(0.04, 0.036, 0.15, 10)),
      primary(move(stretch(sphere(0.16, 14, 18), [0.95, 1.12, 1.35]), [0, 0.28, -0.06])),
      primary(move(stretch(sphere(0.085, 9, 12), [0.9, 1.05, 1]), [0, 0.17, 0.055])),
      ...both((side) => glow(
        move(rotate(stretch(sphere(0.055, 9, 12), [0.72, 1.15, 0.6]), rotateZ(side * -0.5)), [0.075 * side, 0.245, 0.115]), 2.1,
      )),
      ...both((side) => secondary(
        move(rotate(lathe([[0, 0], [0.042, 0], [0.028, 0.2], [0, 0.42]], 8), rotateX(-2.1)), [0.08 * side, 0.32, -0.2]),
      )),
      ...both((side) => glow(move(sphere(0.026, 6, 8), [0.08 * side, 0.11, -0.56]), 2)),
    ]),
    upperArm: build([
      secondary(stretch(sphere(0.075, 7, 12), [1, 1.1, 1])),
      primary(move(lathe([[0, 0], [0.03, 0], [0.044, 0.18], [0, 0.29]], 10), [0, -0.29, 0])),
    ]),
    foreArm: build([
      primary(move(lathe([[0, 0], [0.026, 0], [0.05, 0.2], [0.03, 0.3], [0, 0.31]], 10), [0, -0.3, 0])),
      ...spots([[0, -0.1, 0.045], [0, -0.16, 0.042], [0, -0.22, 0.036]], 0.013, 1.8),
      ...[-0.025, 0, 0.025].map((x) => primary(move(cylinder(0.006, 0.013, 0.13, 6), [x, -0.42, 0]))),
    ]),
    thigh: build([
      primary(move(lathe([[0, 0], [0.042, 0], [0.085, 0.27], [0.07, 0.4], [0, 0.44]], 12), [0, -0.42, 0])),
      ...spots([[0, -0.14, 0.084], [0, -0.21, 0.074], [0, -0.28, 0.064]], 0.014, 1.8),
    ]),
    shin: build([
      primary(move(lathe([[0, 0], [0.03, 0], [0.066, 0.26], [0.042, 0.4], [0, 0.42]], 12), [0, -0.41, 0])),
      secondary(move(taper(rounded(0.05, 0.26, 0.04, 0.015), 0.5, 1), [0, -0.17, 0.06])),
    ]),
    foot: build([
      primary(sphere(0.045, 6, 10)),
      ...[-0.4, 0, 0.4].map((turn) => secondary(rotate(
        move(taper(rounded(0.05, 0.06, 0.24, 0.02), 1, 0.6), [0, -0.055, 0.08]), rotateY(turn),
      ))),
      ...[-0.4, 0, 0.4].map((turn) => glow(move(sphere(0.016, 5, 8), [Math.sin(turn) * 0.2, -0.05, Math.cos(turn) * 0.2]), 1.8)),
    ]),
  };
}

export function createBodies() {
  return {
    androides: { parts: createAndroid() },
    hologramas: { parts: createHologram(), aura: createAura() },
    robots: { parts: createRobot() },
    humanos: { parts: createHuman() },
    alienigenas: { parts: createAlien() },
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

export function poseBody(player, team, time, add) {
  const { size, shoulder = JOINTS.shoulder, hip = JOINTS.hip } = FRAMES[team];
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
  const root = chain(translation([x, 0, z]), rotateY(player.yaw), scaling([size, size, size]), rotateZ(fall));
  const hips = chain(root, translation([0, HIP - drop + hop, 0]), rotateY(-twist * 0.6), rotateX(lean * 0.35));
  const chest = chain(hips, translation([0, JOINTS.waist, 0]), rotateY(twist * 1.6), rotateX(lean), rotateZ(breath * 0.008));

  add('pelvis', hips);
  add('torso', chest);
  add('head', chain(chest, translation([0, JOINTS.neck, 0]), rotateY(-twist), rotateX(-lean * 0.8)));

  [-1, 1].forEach((side, i) => {
    const [wide, height] = shoulder;
    const arm = chain(chest, translation([wide * side, height, 0]), rotateX(-arms[i].swing), rotateZ(arms[i].out * side));
    const leg = chain(hips, translation([hip * side, -0.04, 0]), rotateX(-legs[i].thigh));
    const shin = chain(leg, translation([0, -JOINTS.knee, 0]), rotateX(legs[i].knee));

    add('upperArm', arm);
    add('foreArm', chain(arm, translation([0, -JOINTS.elbow, 0]), rotateX(-arms[i].elbow)));
    add('thigh', leg);
    add('shin', shin);
    add('foot', chain(shin, translation([0, -JOINTS.ankle, 0]), rotateX((legs[i].thigh - legs[i].knee) * 0.75)));
  });
}
