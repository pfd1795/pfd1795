export const BACKGROUND_THEMES = [
  { key: 'default', labelKey: 'themeDefault' },
  { key: 'blue', labelKey: 'colorBlue' },
  { key: 'red', labelKey: 'colorRed' },
  { key: 'green', labelKey: 'colorGreen' },
  { key: 'amber', labelKey: 'colorAmber' },
  { key: 'cyan', labelKey: 'colorCyan' },
  { key: 'pink', labelKey: 'colorPink' },
  { key: 'violet', labelKey: 'colorViolet' },
  { key: 'orange', labelKey: 'colorOrange' },
  { key: 'multicolor', labelKey: 'themeMulticolor' }
];

const DIRECTION_ICONS = {
  topToBottom: '<path d="M11 3v12H7l5 6 5-6h-4V3z"/>',
  bottomToTop: '<path d="M11 21V9H7l5-6 5 6h-4v12z"/>',
  leftToRight: '<path d="M3 11h12V7l6 5-6 5v-4H3z"/>',
  rightToLeft: '<path d="M21 11H9V7l-6 5 6 5v-4h12z"/>',
  inside: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3"/>',
  outside: '<circle cx="12" cy="12" r="8"/>',
  solid: '<rect x="4" y="4" width="16" height="16" rx="2"/>'
};

export const GRADIENT_DIRECTIONS = [
  { key: 'topToBottom', labelKey: 'directionTopToBottom' },
  { key: 'bottomToTop', labelKey: 'directionBottomToTop' },
  { key: 'leftToRight', labelKey: 'directionLeftToRight' },
  { key: 'rightToLeft', labelKey: 'directionRightToLeft' },
  { key: 'inside', labelKey: 'directionInside' },
  { key: 'outside', labelKey: 'directionOutside' },
  { key: 'solid', labelKey: 'directionSolid' }
];

export const PSYCHEDELIC_SPEEDS = [
  { key: 'lento', labelKey: 'speedSlow', duration: '180s' },
  { key: 'normal', labelKey: 'speedNormal', duration: '30s' },
  { key: 'rapido', labelKey: 'speedFast', duration: '10s' }
];

export const FONT_SCALE_OPTIONS = [
  { value: 0.85, labelKey: 'sizeSmall', size: 12 },
  { value: 1, labelKey: 'sizeNormal', size: 16 },
  { value: 1.15, labelKey: 'sizeLarge', size: 20 }
];

export const DEFAULT_BACKGROUND_THEME = 'default';
export const DEFAULT_GRADIENT_DIRECTION = 'topToBottom';
export const DEFAULT_PSYCHEDELIC_SPEED = 'normal';
export const DEFAULT_FONT_SCALE = 1;

const THEME_KEYS = BACKGROUND_THEMES.map((theme) => theme.key);
const DIRECTION_KEYS = GRADIENT_DIRECTIONS.map((direction) => direction.key);
const SPEED_KEYS = PSYCHEDELIC_SPEEDS.map((speed) => speed.key);

const RAINBOW_GRADIENT =
  'linear-gradient(90deg, var(--bg-theme-red), var(--bg-theme-amber), ' +
  'var(--bg-theme-green), var(--bg-theme-cyan), var(--bg-theme-blue), ' +
  'var(--bg-theme-violet), var(--bg-theme-pink), var(--bg-theme-red))';

export function isBackgroundTheme(value) {
  return THEME_KEYS.includes(value);
}

export function isGradientDirection(value) {
  return DIRECTION_KEYS.includes(value);
}

export function isPsychedelicSpeed(value) {
  return SPEED_KEYS.includes(value);
}

export function isFontScale(value) {
  return FONT_SCALE_OPTIONS.some((option) => option.value === value);
}

export function getDirectionIcon(key) {
  return DIRECTION_ICONS[key] ?? DIRECTION_ICONS.topToBottom;
}

export function themeSwatch(key) {
  if (key === 'default') {
    return 'var(--color-background)';
  }

  if (key === 'multicolor') {
    return 'linear-gradient(135deg, var(--red-normal), var(--amber-normal), ' +
      'var(--green-normal), var(--cyan-normal), var(--blue-normal), ' +
      'var(--violet-normal), var(--pink-normal), var(--red-normal))';
  }

  return `linear-gradient(135deg, var(--${key}-oscuro), var(--${key}-normal))`;
}

function buildGradient(themeKey, direction) {
  const start = `var(--${themeKey}-oscuro)`;
  const end = 'var(--neutral-background-soft)';

  switch (direction) {
    case 'bottomToTop':
      return `linear-gradient(0deg, ${start}, ${end})`;
    case 'leftToRight':
      return `linear-gradient(90deg, ${start}, ${end})`;
    case 'rightToLeft':
      return `linear-gradient(270deg, ${start}, ${end})`;
    case 'inside':
      return `radial-gradient(circle at center, ${end}, ${start})`;
    case 'outside':
      return `radial-gradient(circle at center, ${start}, ${end})`;
    case 'solid':
      return null;
    case 'topToBottom':
    default:
      return `linear-gradient(180deg, ${start}, ${end})`;
  }
}

export function getPageThemeStyles(themeKey, direction, speed) {
  const theme = isBackgroundTheme(themeKey) ? themeKey : DEFAULT_BACKGROUND_THEME;
  const gradientDirection = isGradientDirection(direction) ? direction : DEFAULT_GRADIENT_DIRECTION;
  const psychedelicSpeed = isPsychedelicSpeed(speed) ? speed : DEFAULT_PSYCHEDELIC_SPEED;

  if (theme === 'default') {
    return {
      background: 'var(--color-background)',
      gradient: null,
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      animation: 'none'
    };
  }

  if (theme === 'multicolor') {
    const speedDef = PSYCHEDELIC_SPEEDS.find((item) => item.key === psychedelicSpeed);
    const duration = speedDef?.duration ?? '30s';

    return {
      background: 'var(--dn100)',
      gradient: RAINBOW_GRADIENT,
      backgroundSize: '400% 100%',
      backgroundRepeat: 'repeat-x',
      animation: `page-rainbow ${duration} linear infinite`
    };
  }

  return {
    background: `var(--bg-theme-${theme})`,
    gradient: buildGradient(theme, gradientDirection),
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    animation: 'none'
  };
}
