export const QUALITY = [
  { samples: 4, scale: 1, shadow: 2048, reflections: true },
  { samples: 2, scale: 1, shadow: 2048, reflections: true },
  { samples: 2, scale: 0.85, shadow: 1024, reflections: true },
  { samples: 2, scale: 0.7, shadow: 1024, reflections: true },
  { samples: 2, scale: 0.7, shadow: 1024, reflections: false },
  { samples: 2, scale: 0.55, shadow: 1024, reflections: false },
  { samples: 0, scale: 0.5, shadow: 512, reflections: false },
];

const SLOW_FRAME = 1 / 45;
const SAMPLE_TIME = 1.5;
const CALM_SAMPLES = 4;
const USEFUL_GAIN = 0.9;
const WORSE_FRAME = 1.2;

export function createQuality(start = 0) {
  const last = QUALITY.length - 1;
  let level = start;
  let elapsed = 0;
  let frames = 0;
  let calm = 0;
  let patience = CALM_SAMPLES;
  let doubt = CALM_SAMPLES;
  let tolerated = 0;
  let fastest = 0;
  let raised = 0;
  let probe = 0;
  let descent = null;
  let fixed = false;

  function settle() {
    const averages = descent.averages.slice(descent.start);
    const best = Math.min(...averages);
    const chosen = averages.findIndex((average) => average * USEFUL_GAIN <= best);

    level = descent.start + chosen;
    tolerated = (chosen ? averages[chosen] : Math.max(...averages)) * WORSE_FRAME;
    fastest = best;
    descent = null;
  }

  function lower(average) {
    calm = 0;
    raised = 0;

    if (!descent) {
      tolerated = 0;
      descent = { start: level, averages: [] };
    }

    descent.averages[level] = average;

    if (level < last) level += 1;
    else settle();
  }

  function measure(average) {
    const slow = average > SLOW_FRAME;

    if (tolerated && average < fastest * USEFUL_GAIN) tolerated = 0;

    if (probe) {
      const helped = !slow || average < probe * USEFUL_GAIN;

      probe = 0;

      if (!helped) {
        level -= 1;
        doubt *= 2;
        return;
      }

      tolerated = 0;
      doubt = CALM_SAMPLES;
    }

    if (slow && raised && (average >= tolerated || average > raised / USEFUL_GAIN)) {
      raised = 0;
      calm = 0;
      level += 1;
      patience *= 2;
      return;
    }

    if (slow && average >= tolerated) {
      lower(average);
      return;
    }

    descent = null;
    calm += 1;

    if (level === 0 && slow) {
      if (calm < doubt) return;

      calm = 0;
      raised = 0;
      probe = average;
      level = 1;
      return;
    }

    if (calm < patience) return;

    calm = 0;

    if (!slow) tolerated = 0;

    if (level > 0) {
      raised = average;
      level -= 1;
    } else {
      raised = 0;
      patience = Math.max(CALM_SAMPLES, patience / 2);
    }
  }

  return {
    get step() { return QUALITY[level]; },
    get level() { return level; },
    set level(value) { level = Math.min(last, Math.max(0, value)); },
    get fixed() { return fixed; },
    set fixed(value) { fixed = Boolean(value); },
    adapt(delta) {
      if (!delta || fixed) return;

      elapsed += delta;
      frames += 1;

      if (elapsed < SAMPLE_TIME) return;

      const average = elapsed / frames;

      elapsed = 0;
      frames = 0;
      measure(average);
    },
  };
}
