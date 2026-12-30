const THEME_COLORS = [
  {
    color: "blue",
    labelKey: "colorBlue",
    swatch: "hsl(210 75% 45%)",
    value: "hsl(210 75% 28%)",
    soft: "hsl(210 75% 74%)"
  },
  {
    color: "green",
    labelKey: "colorGreen",
    swatch: "hsl(141 75% 45%)",
    value: "hsl(141 75% 28%)",
    soft: "hsl(141 75% 74%)"
  },
  {
    color: "orange",
    labelKey: "colorOrange",
    swatch: "hsl(16 58% 50%)",
    value: "hsl(16 58% 29%)",
    soft: "hsl(16 58% 74%)"
  },
  {
    color: "red",
    labelKey: "colorRed",
    swatch: "hsl(354 75% 45%)",
    value: "hsl(354 75% 28%)",
    soft: "hsl(354 75% 74%)"
  },
  {
    color: "purple",
    labelKey: "colorPurple",
    swatch: "hsl(241 75% 45%)",
    value: "hsl(241 75% 28%)",
    soft: "hsl(241 75% 74%)"
  },
  {
    color: "pink",
    labelKey: "colorPink",
    swatch: "hsl(330 75% 45%)",
    value: "hsl(330 75% 28%)",
    soft: "hsl(330 75% 74%)"
  }
];

const DEFAULT_THEME_COLOR = "orange";

function getThemeColorDef(color) {
  return THEME_COLORS.find((item) => item.color === color) ??
    THEME_COLORS.find((item) => item.color === DEFAULT_THEME_COLOR);
}

export { THEME_COLORS, DEFAULT_THEME_COLOR, getThemeColorDef };
