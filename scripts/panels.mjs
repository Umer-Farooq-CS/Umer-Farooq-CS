// The three figures. Each takes a glyph sheet, a palette and its slice of
// data.mjs, and returns { h, body, defs }. Coordinates are px in an 800-wide
// viewBox, which GitHub draws at about 1:1 in its 846px README column.
//
// The grammar is the one Umer's proposal figures and technical decks use:
//   - a sheet with an 11px radius, 26px side margins
//   - a title in Sora, sentence case, ending in a full stop, then one
//     plain-language "stand" line in muted text
//   - bands: a tinted name column, then white cells on 1px gutters, each cell
//     with an accent bar on its leading edge, a title, a mono tag for the
//     figure that matters, and one muted line
//   - a navy side panel with coloured rails for a separate list
//   - a key row under the figure when colour carries meaning
// No eyebrows, marks or furniture inside a figure: the README carries those.

import { wrap, measure, capHeight } from "./lib/type.mjs";

export const W = 800;
const PX = 26;
const CW = W - 2 * PX;
const R = 11;

const n = (v) => Math.round(v * 100) / 100;
const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
const up = (s) => s.toUpperCase();

// Type ramp, restated from the decks at README scale.
const T = {
  title: { font: "display-700", size: 32, tracking: -0.025 },
  stand: { font: "sans-400", size: 15 },
  name: { font: "sans-600", size: 16 },
  cellTitle: { font: "sans-600", size: 15 },
  body: { font: "sans-400", size: 13 },
  mono: { font: "mono-500", size: 11, tracking: 0.07 },
  tag: { font: "mono-500", size: 10.5, tracking: 0.03 },
  num: { font: "mono-600", size: 15, tracking: 0.01 },
  key: { font: "sans-400", size: 12.5 },
};

/** Baseline that centres a line of `style` in a box starting at `top`. */
const base = (top, boxH, style) => top + (boxH + capHeight(style.font, style.size)) / 2;

/* ------------------------------------------------------------------ head */
function head(S, c, title, stand) {
  let o = "";
  const ty = 26 + capHeight(T.title.font, T.title.size);
  o += S.text(title, { ...T.title, x: PX - 1, y: ty, fill: c.text, maxWidth: CW }).svg;
  let y = ty + 28;
  for (const l of wrap(stand, T.stand.font, T.stand.size, CW, { maxLines: 3 })) {
    o += S.text(l, { ...T.stand, x: PX, y, fill: c.muted }).svg;
    y += 21;
  }
  return { svg: o, y: y - 21 + 22 };
}

/* ----------------------------------------------------------------- cells */
const PAD = 14;
const BAR = 3;

function tagWidth(tag) {
  return tag ? measure(tag, T.tag.font, T.tag.size, T.tag.tracking) + 14 : 0;
}

function cellLines(cell, w) {
  const inner = w - BAR - 2 * PAD;
  const tw = tagWidth(cell.tag);
  const tm = measure(cell.title, T.cellTitle.font, T.cellTitle.size);
  if (tm + (tw ? tw + 8 : 0) > inner) {
    throw new Error(`cell "${cell.title}" with tag "${cell.tag}" is ${Math.round(tm + tw + 8)}px in a ${Math.round(inner)}px cell`);
  }
  return cell.text ? wrap(cell.text, T.body.font, T.body.size, inner, { maxLines: 3 }) : [];
}

const cellHeight = (lines) => 20 + (lines.length ? 4 + lines.length * 18 : 0);

function drawCell(S, c, cell, x, y, w, h, lines) {
  let o = rect(x, y, w, h, c.surface);
  o += rect(x, y, BAR, h, c.accent);
  const top = y + (h - cellHeight(lines)) / 2;
  const tx = x + BAR + PAD;
  const tb = base(top, 20, T.cellTitle);
  o += S.text(cell.title, { ...T.cellTitle, x: tx, y: tb, fill: c.accent }).svg;
  if (cell.tag) {
    const tw = tagWidth(cell.tag);
    const rx = x + w - PAD - tw;
    o += rect(rx, top + 2, tw, 17, c.tagBg, ' rx="4"');
    o += S.text(cell.tag, { ...T.tag, x: rx + 7, y: base(top + 2, 17, T.tag), fill: c.muted }).svg;
  }
  lines.forEach((l, i) => {
    o += S.text(l, { ...T.body, x: tx, y: top + 24 + i * 18 + 13, fill: c.muted }).svg;
  });
  return o;
}

/** A row of cells on 1px gutters, optionally led by a name column. */
function band(S, c, b, { x, y, w, clip, index, nameW = 170, minH = 0 }) {
  const hasName = Boolean(b.name);
  const cx = hasName ? x + nameW + 1 : x;
  const cw = (hasName ? w - nameW - 1 : w);
  const each = (cw - (b.cells.length - 1)) / b.cells.length;
  const lines = b.cells.map((cell) => cellLines(cell, each));

  let nameLines = [];
  let nameH = 0;
  if (hasName) {
    nameLines = wrap(b.name, T.name.font, T.name.size, nameW - 36, { maxLines: 3 });
    nameH = (index ? 15 : 0) + 15 + 6 + nameLines.length * 20;
  }
  const h = Math.max(minH, nameH + 28, ...lines.map((l) => cellHeight(l) + 28));

  let o = `<clipPath id="${clip}">${rect(x, y, w, h, "#000", ` rx="${R}"`)}</clipPath><g clip-path="url(#${clip})">`;
  o += rect(x, y, w, h, c.border);
  if (hasName) {
    o += rect(x, y, nameW, h, c.surface2);
    let ty = y + (h - nameH) / 2;
    if (index) {
      o += S.text(index, { ...T.mono, x: x + 18, y: ty + 11, fill: c.muted }).svg;
      ty += 15;
    }
    o += S.text(up(b.kicker), { ...T.mono, x: x + 18, y: ty + 11, fill: c.muted, maxWidth: nameW - 30 }).svg;
    ty += 15 + 6;
    nameLines.forEach((l, i) => {
      o += S.text(l, { ...T.name, x: x + 18, y: ty + i * 20 + 15, fill: c.text }).svg;
    });
  }
  b.cells.forEach((cell, i) => {
    o += drawCell(S, c, cell, cx + i * (each + 1), y, each, h, lines[i]);
  });
  o += `</g>`;
  return { svg: o, h };
}

/* --------------------------------------------------------------- figures */
export function header(S, c, d) {
  const hd = head(S, c, d.title, d.stand);
  const b = band(S, c, d.band, { x: PX, y: hd.y, w: CW, clip: "b0" });
  const h = hd.y + b.h + 26;
  return { h, body: rect(0, 0, W, h, c.sheet, ` rx="${R}"`) + hd.svg + b.svg };
}

export function stack(S, c, d) {
  const hd = head(S, c, d.title, d.stand);
  let y = hd.y;
  let o = "";
  d.bands.forEach((b, i) => {
    const r = band(S, c, b, { x: PX, y, w: CW, clip: `b${i}`, index: String(d.bands.length - i).padStart(2, "0") });
    o += r.svg;
    y += r.h + 7;
  });
  const h = y - 7 + 26;
  return { h, body: rect(0, 0, W, h, c.sheet, ` rx="${R}"`) + hd.svg + o };
}

export function before(S, c, d) {
  const hd = head(S, c, d.title, d.stand);
  let o = "";
  const LW = 474;
  const GAP = 12;
  const RX = PX + LW + GAP;
  const RW = CW - LW - GAP;
  const y0 = hd.y;
  const P = 18;
  const res = d.result;

  // The result panel: the pipeline drawn, then the two runs as bars.
  let y = y0 + P;
  let inner = "";
  inner += S.text(up(res.kicker), { ...T.mono, x: PX + P, y: y + 8, fill: c.muted, maxWidth: LW - 2 * P }).svg;
  y += 24;

  const NW = (LW - 2 * P - 3 * 20) / 4;
  const NH = 30;
  const loopY = y + 6;
  const ny = y + 22;
  const nx = (i) => PX + P + i * (NW + 20);
  const midX = (i) => nx(i) + NW / 2;
  // Retry: the validator and the optimizer both send work back to the designer.
  inner += `<g fill="none" stroke="${c.accent}" stroke-width="1.5" stroke-dasharray="4 3">`;
  inner += `<path d="M${n(midX(2))} ${ny}V${loopY}H${n(midX(0))}V${ny - 6}"/>`;
  inner += `<path d="M${n(midX(1))} ${ny}V${loopY}"/></g>`;
  inner += `<path d="M${n(midX(0) - 4.5)} ${ny - 7}L${n(midX(0))} ${ny}L${n(midX(0) + 4.5)} ${ny - 7}Z" fill="${c.accent}"/>`;
  // The label knocks the line out behind it rather than sitting on top of it.
  const rl = S.text("retry", { ...T.tag, x: n((midX(0) + midX(1)) / 2), y: loopY + 3.5, fill: c.accent, anchor: "middle" });
  inner += rect(rl.x0 - 5, loopY - 7, rl.width + 10, 14, c.surface) + rl.svg;
  res.agents.forEach((a, i) => {
    inner += rect(nx(i), ny, NW, NH, c.surface2, ` rx="6"`);
    inner += S.text(up(a), { font: "mono-600", size: 11, tracking: 0.04, x: midX(i), y: base(ny, NH, { font: "mono-600", size: 11 }), fill: c.text, anchor: "middle", maxWidth: NW - 8 }).svg;
    if (i < res.agents.length - 1) {
      const ax = nx(i) + NW + 3;
      inner += `<path d="M${n(ax)} ${ny + NH / 2}H${n(ax + 10)}" stroke="${c.muted}" stroke-width="1.5"/>`;
      inner += `<path d="M${n(ax + 9)} ${ny + NH / 2 - 4}L${n(ax + 15)} ${ny + NH / 2}L${n(ax + 9)} ${ny + NH / 2 + 4}Z" fill="${c.muted}"/>`;
    }
  });
  y = ny + NH + 22;

  const LABW = 168;
  const barX = PX + P + LABW;
  const barMax = LW - 2 * P - LABW - 52;
  res.bars.forEach((bar, i) => {
    const by = y + i * 30;
    inner += S.text(bar.label, { ...T.body, font: "sans-500", x: PX + P, y: base(by, 18, T.body), fill: bar.baseline ? c.muted : c.text, maxWidth: LABW - 10 }).svg;
    const bw = (barMax * bar.value) / 100;
    inner += rect(barX, by + 2, bw, 14, bar.baseline ? c.warnBar : c.accent, ' rx="3"');
    inner += S.text(`${bar.value}%`, { ...T.num, x: barX + bw + 8, y: base(by, 18, T.num), fill: bar.baseline ? c.warn : c.text }).svg;
  });
  y += res.bars.length * 30 + 4;
  for (const l of wrap(res.note, T.body.font, T.body.size, LW - 2 * P, { maxLines: 2 })) {
    inner += S.text(l, { ...T.body, x: PX + P, y: y + 13, fill: c.muted }).svg;
    y += 18;
  }
  const resH = y + P - y0;
  o += rect(PX, y0, LW, resH, c.surface, ` rx="${R}" stroke="${c.border}"`);
  o += inner;

  // Two more projects as a band of cells under it.
  const cells = band(S, c, { cells: d.cells }, { x: PX, y: y0 + resH + 7, w: LW, clip: "bc" });
  o += cells.svg;
  const leftH = resH + 7 + cells.h;

  // The navy side panel: the earlier record, one rail per item.
  let side = "";
  let sy = y0 + 24;
  side += S.text(up(d.earlier.kicker), { ...T.mono, x: RX + 20, y: sy + 4, fill: c.panelLabel }).svg;
  sy += 16;
  side += rect(RX + 20, sy, RW - 40, 1, c.panelLabel, ' fill-opacity="0.4"');
  sy += 16;
  const items = d.earlier.items.map((it) => ({ ...it, lines: wrap(it.text, T.body.font, T.body.size, RW - 40 - 16, { maxLines: 2 }) }));
  const itemsH = items.reduce((s, it) => s + 20 + 2 + it.lines.length * 18, 0);
  const space = (leftH - (sy - y0) - 18 - itemsH) / (items.length - 1);
  if (space < 10) throw new Error("the Earlier panel is too full for its height; shorten an item");
  items.forEach((it, i) => {
    const ih = 20 + 2 + it.lines.length * 18;
    side += rect(RX + 20, sy, 3, ih, c.rails[i % c.rails.length], ' rx="1.5"');
    side += S.text(it.title, { ...T.cellTitle, x: RX + 36, y: sy + 15, fill: c.onPanel, maxWidth: RW - 56 }).svg;
    it.lines.forEach((l, j) => {
      side += S.text(l, { ...T.body, x: RX + 36, y: sy + 22 + j * 18 + 13, fill: c.onPanelMuted }).svg;
    });
    sy += ih + space;
  });
  o += rect(RX, y0, RW, leftH, c.panel, ` rx="${R}"`) + side;

  // Key.
  let ky = y0 + leftH + 14;
  let kx = PX;
  for (const k of d.key) {
    o += rect(kx, ky + 1, 12, 12, k.swatch === "warn" ? c.warnBar : c.accent, ' rx="3"');
    const t = S.text(k.label, { ...T.key, x: kx + 20, y: ky + 11.5, fill: c.muted });
    o += t.svg;
    kx += 20 + t.width + 26;
  }
  const h = ky + 14 + 24;
  return { h, body: rect(0, 0, W, h, c.sheet, ` rx="${R}"`) + hd.svg + o };
}
