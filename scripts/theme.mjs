// Two palettes, one per GitHub theme: emerald and deep teal on slate
// ("B4", chosen 2026-12-19). `accent` is for fills and large figures;
// `accentType` is the value small text may use. `label` is for the small
// spaced captions, set brighter than `muted` so they read at a glance.
//
// build.mjs checks every text/background pair in CONTRAST against the page
// and refuses to write the SVGs if one drops under its ratio.

export const PAGE = { dark: "#0D1117", light: "#FFFFFF" };

export const THEMES = {
  dark: {
    fixed: true, fg: "#E6EDF3", muted: "#9DA7B1", label: "#C5CDD5", rule: "#E6EDF3",
    accent: "#2DD4A0", accentType: "#2DD4A0", onAccent: "#04140F",
    strandFills: ["#2DD4A0", "#0F766E", "#334155"], strandInks: ["#04140F", "#F0FDF9", "#F1F5F9"],
    block: "#121A1F", onBlock: "#E6EDF3", onBlockMuted: "#9DA7B1",
    feature: "#2DD4A0", field: "#2DD4A0", onField: "#04140F",
  },
  light: {
    fixed: true, fg: "#0B1F1A", muted: "#4B5A57", label: "#24332F", rule: "#0B1F1A",
    accent: "#10B981", accentType: "#047857", onAccent: "#04140F",
    strandFills: ["#10B981", "#0F766E", "#334155"], strandInks: ["#04140F", "#FFFFFF", "#FFFFFF"],
    block: "#0B1F1A", onBlock: "#ECFDF5", onBlockMuted: "#9FB7B0",
    feature: "#34D399", field: "#10B981", onField: "#04140F",
  },
};

// [name, text, background, minimum ratio]. 4.5 for body text, 3 for display sizes.
export const contrastPairs = (c, page) => [
  ["fg", c.fg, page, 4.5],
  ["muted", c.muted, page, 4.5],
  ["label", c.label, page, 7],
  ["accentType", c.accentType, page, 4.5],
  ["onBlock", c.onBlock, c.block, 4.5],
  ["onBlockMuted", c.onBlockMuted, c.block, 4.5],
  ["onField", c.onField, c.field, 4.5],
  ["feature on block", c.feature, c.block, 3],
  ...c.strandFills.map((f, i) => [`strand ${i + 1}`, c.strandInks[i], f, 4.5]),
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

/** Mix two hex colours, t = share of `a`. */
export const mix = (a, b, t) => {
  const pa = a.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  const pb = b.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  return "#" + pa.map((v, i) => Math.round(v * t + pb[i] * (1 - t)).toString(16).padStart(2, "0")).join("").toUpperCase();
};

/** Whichever of the two inks reads better on `bg`. */
export const legibleOn = (bg, a, b) => (ratio(a, bg) >= ratio(b, bg) ? a : b);
