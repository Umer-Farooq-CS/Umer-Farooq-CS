// Two palettes, one per GitHub theme.
//
// Light is the house technical-diagram palette as Umer's decks and proposal
// figures use it: a cool grey-blue sheet, white cells on 1px gutters, ink
// text, one blue for the thing being described, a warm tint for anything
// that is a comparison or somebody else's, and a navy side panel. Dark is
// the same system inverted around that navy, not a separate design.
//
// build.mjs checks every pair in CONTRAST and refuses to write the SVGs if
// one falls under its ratio.

export const THEMES = {
  light: {
    page: "#FFFFFF",
    sheet: "#EAF0F5",
    surface: "#FFFFFF",
    surface2: "#DDE7EF",
    text: "#0C2233",
    muted: "#516171",
    border: "#D9E4EC",
    border2: "#C3D5E1",
    accent: "#1B6382",
    navy: "#1D465F",
    tagBg: "#E6EEF4",
    warn: "#A9570A",
    warnBar: "#D9A860",
    panel: "#10202F",
    onPanel: "#FFFFFF",
    onPanelMuted: "#A9BDCC",
    panelLabel: "#7FA8C2",
    rails: ["#4FA37E", "#1B78B5", "#D9A860", "#9FB6C6"],
  },
  dark: {
    page: "#0D1117",
    sheet: "#111C27",
    surface: "#172636",
    surface2: "#1D3043",
    text: "#E6EDF3",
    muted: "#9FB0BF",
    border: "#22364A",
    border2: "#2F4A61",
    accent: "#6CB4DE",
    navy: "#9FC3DA",
    tagBg: "#22384D",
    warn: "#E7A15A",
    warnBar: "#B07A33",
    panel: "#0A131C",
    onPanel: "#FFFFFF",
    onPanelMuted: "#A9BDCC",
    panelLabel: "#7FA8C2",
    rails: ["#4FA37E", "#3C93CC", "#D9A860", "#9FB6C6"],
  },
};

// [text, background, minimum ratio]. 4.5 for text, 3 for display sizes.
export const CONTRAST = [
  ["text", "sheet", 4.5],
  ["muted", "sheet", 4.5],
  ["text", "surface", 4.5],
  ["muted", "surface", 4.5],
  ["text", "surface2", 4.5],
  ["muted", "surface2", 4.5],
  ["accent", "surface", 4.5],
  ["muted", "tagBg", 4.5],
  ["warn", "surface", 4.5],
  ["onPanel", "panel", 4.5],
  ["onPanelMuted", "panel", 4.5],
  ["panelLabel", "panel", 4.5],
];

const lin = (c) => {
  const v = parseInt(c, 16) / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
export const luminance = (hex) => {
  const h = hex.replace("#", "");
  return 0.2126 * lin(h.slice(0, 2)) + 0.7152 * lin(h.slice(2, 4)) + 0.0722 * lin(h.slice(4, 6));
};
export const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
