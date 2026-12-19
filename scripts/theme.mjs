// Two palettes, one per GitHub theme. Same signal orange in both: it is the
// portfolio's "thermal" accent pushed one step hotter, as in the Upwork
// thumbnails. `accent` is for fills and large figures; `accentType` is the
// value small text may use, so it holds WCAG AA against the page.
//
// build.mjs checks every text/background pair listed in CONTRAST below and
// refuses to write the SVGs if one drops under its ratio.

const INK = "#0C1720";
const BONE = "#F2EDE3";
const SIGNAL = "#FF5124";

export const THEMES = {
  light: {
    page: "#FFFFFF",
    fg: INK,
    muted: "#59636E",
    rule: INK,
    accent: SIGNAL,
    accentType: "#C7380A",
    onAccent: INK,
    deep: "#9A2B0E",
    slate: "#4B5563",
    block: INK,
    onBlock: BONE,
    onBlockMuted: "#AEB4BA",
  },
  dark: {
    page: "#0D1117",
    fg: "#ECE7DD",
    muted: "#9198A1",
    rule: "#ECE7DD",
    accent: SIGNAL,
    accentType: SIGNAL,
    onAccent: INK,
    deep: "#9A2B0E",
    slate: "#3A424D",
    block: "#171C23",
    onBlock: BONE,
    onBlockMuted: "#A2A8AF",
  },
};

// [text, background, minimum ratio]. 4.5 for body text, 3 for display sizes.
export const CONTRAST = [
  ["fg", "page", 4.5],
  ["muted", "page", 4.5],
  ["accentType", "page", 4.5],
  ["onAccent", "accent", 4.5],
  ["onBlock", "deep", 4.5],
  ["onBlock", "slate", 4.5],
  ["onBlock", "block", 4.5],
  ["onBlockMuted", "block", 4.5],
  ["accent", "block", 3],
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
