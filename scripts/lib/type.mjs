// Text as outlines.
//
// GitHub serves README images through <img>, where an SVG cannot load web
// fonts and falls back to whatever the reader's OS has. So every string is
// drawn from the real font files instead: each glyph is defined once per SVG
// (in font units), and every occurrence is a <use> of it, scaled into place.
// The fonts are set in DEFAULT_FONTS below.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";

const require = createRequire(import.meta.url);

// A font set names one @fontsource family and weight per role:
// Sora for headlines, IBM Plex Sans for text, IBM Plex Mono for labels.
export const DEFAULT_FONTS = {
  display: ["sora", 300, 800],
  sans: ["ibm-plex-sans", 400, 500, 600],
  mono: ["ibm-plex-mono", 500, 600],
};

const fonts = {};
const file = (fam, w) => `@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff`;

/** Load a font set. Keys stay display-300/800, sans-400/500/600, mono-500/600. */
export function setFonts(set = DEFAULT_FONTS) {
  const roles = {
    "display-300": file(set.display[0], set.display[1]),
    "display-800": file(set.display[0], set.display[2]),
    "sans-400": file(set.sans[0], set.sans[1]),
    "sans-500": file(set.sans[0], set.sans[2]),
    "sans-600": file(set.sans[0], set.sans[3]),
    "mono-500": file(set.mono[0], set.mono[1]),
    "mono-600": file(set.mono[0], set.mono[2]),
  };
  for (const [key, f] of Object.entries(roles)) {
    const buf = readFileSync(require.resolve(f));
    fonts[key] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
}
setFonts();

const r = (n) => Math.round(n * 100) / 100;

/** Lay out a string: the glyphs it uses and where each one starts, in px. */
function shape(str, font, size, tracking = 0) {
  const f = fonts[font];
  if (!f) throw new Error(`unknown font "${font}"`);
  const scale = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(str);
  const placed = [];
  let x = 0;
  glyphs.forEach((g, i) => {
    if (g.index === 0) throw new Error(`"${str[i]}" is not in ${font}: rephrase "${str}"`);
    placed.push({ g, x });
    x += g.advanceWidth * scale;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) * scale + tracking * size;
  });
  return { placed, width: x, scale, f };
}

export const measure = (str, font, size, tracking = 0) => shape(str, font, size, tracking).width;

/** Greedy word wrap. Throws if the result needs more than maxLines. */
export function wrap(str, font, size, maxWidth, { tracking = 0, maxLines = Infinity } = {}) {
  const lines = [];
  let line = "";
  for (const word of str.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, font, size, tracking) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    throw new Error(`"${str}" needs ${lines.length} lines at ${size}px in ${maxWidth}px; the layout allows ${maxLines}. Shorten it.`);
  }
  return lines;
}

/** One SVG document's worth of glyph definitions, shared by every string in it. */
export class Sheet {
  constructor() {
    this.defs = new Map();
  }

  ref(fontKey, g, f) {
    const id = `${fontKey.replace(/-/g, "")}g${g.index}`;
    if (!this.defs.has(id)) {
      const d = g.getPath(0, 0, f.unitsPerEm).toPathData(0);
      this.defs.set(id, d ? `<path id="${id}" d="${d}"/>` : "");
    }
    return this.defs.get(id) ? id : null;
  }

  /**
   * Draw a string. `anchor` is start | middle | end; `maxWidth` makes an
   * overflow a build error rather than a clipped word on GitHub.
   */
  text(str, { font, size, x = 0, y, fill, tracking = 0, anchor = "start", maxWidth, opacity }) {
    const { placed, width, scale, f } = shape(str, font, size, tracking);
    if (maxWidth !== undefined && width > maxWidth + 0.5) {
      throw new Error(`"${str}" is ${Math.round(width)}px wide in a ${maxWidth}px slot. Shorten it.`);
    }
    const x0 = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
    const s = Math.round(scale * 1e5) / 1e5;
    const uses = placed
      .map(({ g, x: gx }) => {
        const id = this.ref(font, g, f);
        return id ? `<use href="#${id}" transform="matrix(${s} 0 0 ${s} ${r(x0 + gx)} ${r(y)})"/>` : "";
      })
      .join("");
    const op = opacity !== undefined ? ` fill-opacity="${opacity}"` : "";
    return { svg: `<g fill="${fill}"${op}>${uses}</g>`, width, x0 };
  }

  /** Several differently styled runs on one baseline, left to right. */
  runs(parts, { x = 0, y }) {
    let cx = x;
    let out = "";
    for (const p of parts) {
      const t = this.text(p.t, { ...p, x: cx, y });
      out += t.svg;
      cx += t.width;
    }
    return { svg: out, width: cx - x };
  }

  defsSvg() {
    return [...this.defs.values()].filter(Boolean).join("");
  }
}

/** Vertical metrics, for placing type by its cap height rather than its box. */
export const capHeight = (font, size) => {
  const f = fonts[font];
  const os2 = f.tables.os2;
  const cap = os2 && os2.sCapHeight ? os2.sCapHeight : f.charToGlyph("H").yMax;
  return (cap / f.unitsPerEm) * size;
};
