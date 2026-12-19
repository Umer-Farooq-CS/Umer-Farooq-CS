// The five panels. Each takes a glyph sheet, a palette and its slice of
// data.mjs, and returns { h, body, label }. Coordinates are px in an 800-wide
// viewBox, which GitHub draws at roughly 1:1 in its 846px README column.
//
// The visual language is lifted from Umer's own Upwork thumbnails: a heavy
// grotesque set tight, spaced mono labels, one signal orange, flat blocks
// with square corners, and a baseline struck through rather than charted.

import { wrap, measure, capHeight } from "./lib/type.mjs";
import { mix, legibleOn } from "./theme.mjs";

export const W = 800;

const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const up = (s) => s.toUpperCase();

// Shared type styles.
const LABEL = { font: "mono-600", size: 13, tracking: 0.2 };
const SMALL = { font: "mono-600", size: 12, tracking: 0.16 };

/* -------------------------------------------------------------------------
   1. Header: name rail, two-weight headline, role.
   ------------------------------------------------------------------------- */
export function header(S, c, d) {
  let o = "";
  o += rect(0, 13, 10, 10, c.accent);
  o += S.text(up(d.name), { ...LABEL, x: 22, y: 23, fill: c.fg, tracking: 0.22 }).svg;
  o += S.text(up(d.field), { ...LABEL, font: "mono-500", x: W, y: 23, fill: c.muted, anchor: "end" }).svg;
  o += rect(0, 40, W, 2, c.rule);

  const style = {
    thin: { font: "display-300", fill: c.muted },
    heavy: { font: "display-800", fill: c.fg },
    accent: { font: "display-800", fill: c.accent },
  };
  const track = -0.025;
  const lineWidth = (line, size) => line.reduce((w, r) => w + measure(up(r.t), style[r.style].font, size, track), 0);
  let size = 96;
  while (Math.max(...d.headline.map((l) => lineWidth(l, size))) > W) size -= 2;

  let y = 40 + 38 + capHeight("display-800", size);
  for (const line of d.headline) {
    o += S.runs(line.map((r) => ({ t: up(r.t), ...style[r.style], size, tracking: track })), { x: -3, y }).svg;
    y += size * 0.97;
  }
  y = y - size * 0.97 + 34;
  o += rect(0, y, 96, 6, c.accent);
  y += 6 + 38;
  o += S.runs(
    [
      { t: d.role, font: "sans-600", size: 21, fill: c.fg },
      { t: ` at ${d.org}`, font: "sans-400", size: 21, fill: c.muted },
    ],
    { x: 0, y },
  ).svg;
  return { h: Math.ceil(y + 10), body: o };
}

/* -------------------------------------------------------------------------
   2. Now: the three letters of the title, as stepped blocks.
   ------------------------------------------------------------------------- */
export function now(S, c, d) {
  const COL = 240;
  const X = [262, 312, 362];
  const BH = 104;
  const GAP = 8;
  let o = "";

  // Label at the top, title at the foot: the text balances the stair.
  const H = 3 * BH + 2 * GAP;
  o += S.text(up(d.since), { ...LABEL, x: 0, y: 22, fill: c.accentType, maxWidth: COL }).svg;
  const last = H - 40;
  d.title.forEach((t, i) => {
    const y = last - (d.title.length - 1 - i) * 34;
    o += S.text(t, { font: "display-800", size: 30, x: 0, y, fill: c.fg, tracking: -0.01, maxWidth: COL }).svg;
  });
  o += S.text(up(d.org), { ...SMALL, font: "mono-500", x: 0, y: H - 4, fill: c.muted, maxWidth: COL }).svg;

  const fills = c.strandFills || [c.accent, c.deep, c.slate];
  d.strands.forEach((s, i) => {
    const x = X[i];
    const y = i * (BH + GAP);
    const ink = c.strandInks ? c.strandInks[i] : i === 0 ? c.onAccent : c.onBlock;
    o += rect(x, y, W - x, BH, fills[i]);

    const big = capHeight("display-800", 76);
    o += S.text(s.letter, { font: "display-800", size: 76, x: x + 22, y: y + BH / 2 + big / 2, fill: ink }).svg;

    const tx = x + 108;
    const lines = wrap(s.text, "sans-500", 16, W - 24 - tx, { maxLines: 2 });
    const labelCap = capHeight("mono-600", 13);
    const bodyCap = capHeight("sans-500", 16);
    const contentH = labelCap + 15 + bodyCap + (lines.length - 1) * 21;
    const top = y + (BH - contentH) / 2;
    o += S.text(up(s.name), { ...LABEL, x: tx, y: top + labelCap, fill: ink }).svg;
    lines.forEach((l, j) => {
      o += S.text(l, { font: "sans-500", size: 16, x: tx, y: top + labelCap + 15 + bodyCap + j * 21, fill: ink }).svg;
    });
  });
  return { h: H, body: o };
}

/* -------------------------------------------------------------------------
   3. Previous role: one featured figure in a block, a ledger beside it.
   ------------------------------------------------------------------------- */
export function previous(S, c, d) {
  let o = "";
  // Fixed versions set both labels in the readable label colour and the same
  // weight, so the NDA note is as legible as the date beside it.
  const lab = c.fixed ? c.label : c.muted;
  o += S.text(up(`${d.org} / ${d.when}`), { ...LABEL, x: 0, y: 22, fill: lab }).svg;
  o += S.text(up(d.note), { ...LABEL, font: c.fixed ? "mono-600" : "mono-500", x: W, y: 22, fill: lab, anchor: "end" }).svg;
  o += S.text(d.title, { font: "display-800", size: 30, x: 0, y: 66, fill: c.fg, tracking: -0.01, maxWidth: W }).svg;
  o += rect(0, 86, W, 2, c.rule);

  // Featured block.
  const BX = 0;
  const BY = 106;
  const BW = 290;
  const BHt = 300;
  const f = d.feature;
  o += rect(BX, BY, BW, BHt, c.block);
  o += S.text(up(f.kicker), { ...SMALL, x: BX + 24, y: BY + 32, fill: c.onBlockMuted, maxWidth: BW - 48 }).svg;
  const numTop = BY + 54;
  const featureFill = c.feature || c.accent;
  const num = S.text(f.value, { font: "display-800", size: 116, x: BX + 20, y: numTop + capHeight("display-800", 116), fill: featureFill });
  o += num.svg;
  const lx = num.x0 + num.width + 18;
  const lw = BX + BW - 24 - lx;
  o += S.text(f.label, { font: "sans-600", size: 19, x: lx, y: numTop + 14, fill: c.onBlock, maxWidth: lw }).svg;
  wrap(f.text, "sans-400", 14, lw, { maxLines: 4 }).forEach((l, j) => {
    o += S.text(l, { font: "sans-400", size: 14, x: lx, y: numTop + 38 + j * 19, fill: c.onBlockMuted }).svg;
  });
  const barH = 22;
  const stackTop = BY + BHt - 24 - (f.layers.length * barH + (f.layers.length - 1) * 2);
  f.layers.forEach((name, i) => {
    const t = 1 - i * (0.62 / Math.max(1, f.layers.length - 1));
    const fill = mix(featureFill, c.block, t);
    const y = stackTop + i * (barH + 2);
    o += rect(BX + 24, y, BW - 48, barH, fill);
    const ink = legibleOn(fill, c.onAccent, c.onBlock);
    o += S.text(up(name), { ...SMALL, x: BX + 34, y: y + barH / 2 + capHeight("mono-600", 12) / 2, fill: ink, maxWidth: BW - 68 }).svg;
  });

  // Ledger.
  const RX = 318;
  const NUM_R = 372;
  const TX = 392;
  const RH = BHt / d.rows.length;
  d.rows.forEach((row, i) => {
    const y = BY + i * RH;
    o += S.text(row.value, { font: "display-800", size: 42, x: NUM_R, y: y + 44, fill: c.fg, anchor: "end", maxWidth: NUM_R - RX }).svg;
    o += S.text(up(row.label), { ...SMALL, x: TX, y: y + 18, fill: c.muted, maxWidth: W - TX }).svg;
    wrap(row.text, "sans-400", 15, W - TX, { maxLines: 2 }).forEach((l, j) => {
      o += S.text(l, { font: "sans-400", size: 15, x: TX, y: y + 41 + j * 20, fill: c.fg }).svg;
    });
  });

  // Stack line.
  const sy = BY + BHt + 40;
  const parts = [{ t: up(d.stack.label) + "   ", ...SMALL, fill: c.muted }];
  d.stack.items.forEach((it, i) => {
    if (i) parts.push({ t: "  /  ", font: "mono-600", size: 13, fill: c.accentType });
    parts.push({ t: up(it), font: "mono-600", size: 13, tracking: 0.08, fill: c.fg });
  });
  const line = S.runs(parts, { x: 0, y: sy });
  if (line.width > W) throw new Error(`provisioning line is ${Math.round(line.width)}px; the panel is ${W}px`);
  o += line.svg;
  return { h: sy + 12, body: o };
}

/* -------------------------------------------------------------------------
   4. Research: an orange field holding the pipeline, and a figure that
   straddles the field's edge, ink inside it and orange outside.
   ------------------------------------------------------------------------- */
export function research(S, c, d) {
  const H = 340;
  const FW = 240;
  let o = "";
  const field = c.field || c.accent;
  const onField = c.onField || c.onAccent;
  o += rect(0, 0, FW, H, field);

  // Pipeline, drawn rather than described.
  o += S.text(up(d.pipeline.label), { ...SMALL, x: 24, y: 30, fill: onField, maxWidth: FW - 48 }).svg;
  const ys = d.pipeline.agents.map((_, i) => 64 + i * 30);
  const cap = capHeight("mono-600", 15);
  const NX = 58;
  const mid = (y) => y - cap / 2;
  o += `<g stroke="${onField}" stroke-width="3" fill="none" stroke-linecap="square">`;
  o += `<path d="M${NX} ${mid(ys[0])}V${mid(ys[ys.length - 1])}"/>`;
  o += `<path d="M${NX - 6} ${mid(ys[1])}H34V${mid(ys[0])}H${NX - 14}"/>`;
  o += `<path d="M${NX - 6} ${mid(ys[2])}H34"/>`;
  o += `</g><g fill="${onField}">`;
  o += `<path d="M${NX - 15} ${mid(ys[0]) - 6}L${NX - 6} ${mid(ys[0])}L${NX - 15} ${mid(ys[0]) + 6}Z"/>`;
  for (let i = 0; i < ys.length - 1; i++) {
    const m = (mid(ys[i]) + mid(ys[i + 1])) / 2;
    o += `<path d="M${NX - 6} ${m - 4}H${NX + 6}L${NX} ${m + 5}Z"/>`;
  }
  ys.forEach((y) => (o += rect(NX - 6, mid(y) - 6, 12, 12, onField)));
  o += `</g>`;
  d.pipeline.agents.forEach((a, i) => {
    o += S.text(up(a), { font: "mono-600", size: 15, tracking: 0.08, x: NX + 22, y: ys[i], fill: onField, maxWidth: FW - NX - 30 }).svg;
  });

  o += rect(24, 182, FW - 48, 2, onField);
  o += S.text(up(d.hero.label), { ...SMALL, x: 24, y: 202, fill: onField, maxWidth: FW - 48 }).svg;

  // The figure, twice: clipped to the field in ink, outside it in orange.
  let size = 150;
  const fig = (fill, sz) =>
    S.runs(
      [
        { t: d.hero.value, font: "display-800", size: sz, tracking: -0.04, fill },
        { t: d.hero.unit, font: "display-800", size: sz * (c.fixed ? 0.6 : 0.82), tracking: -0.02, fill },
      ],
      { x: c.fixed ? 22 : 14, y: H - (c.fixed ? 26 : 16) },
    );
  let figRight;
  if (c.fixed) {
    // The whole figure sits inside the field, in one colour.
    while (fig(onField, size).width > FW - 44) size -= 2;
    const whole = fig(onField, size);
    o += whole.svg;
    figRight = FW;
  } else {
    const inside = fig(onField, size);
    const outside = fig(c.accent, size);
    o += `<g clip-path="url(#field)">${inside.svg}</g><g clip-path="url(#beyond)">${outside.svg}</g>`;
    figRight = 14 + inside.width;
  }

  // Right side.
  const RX = 272;
  o += S.text(up(`${d.org} / ${d.when}`), { ...LABEL, x: RX, y: 24, fill: c.accentType, maxWidth: W - RX }).svg;
  d.title.forEach((t, i) => {
    o += S.text(t, { font: "display-800", size: 30, x: RX, y: 66 + i * 34, fill: c.fg, tracking: -0.01, maxWidth: W - RX }).svg;
  });
  wrap(d.text, "sans-400", 16, W - RX, { maxLines: 3 }).forEach((l, j) => {
    o += S.text(l, { font: "sans-400", size: 16, x: RX, y: 136 + j * 22, fill: c.fg }).svg;
  });

  const cols = [d.baseline, ...d.facts];
  const CW = 136;
  const CX0 = W - cols.length * CW - (cols.length - 1) * 8;
  if (CX0 < figRight + 16) throw new Error("research figures collide with the big number; shorten them");
  cols.forEach((col, i) => {
    const x = CX0 + i * (CW + 8);
    o += rect(x, 218, CW, 2, i === 0 ? c.muted : c.rule);
    wrap(up(col.label), "mono-600", 12, CW, { tracking: 0.12, maxLines: 2 }).forEach((l, j) => {
      o += S.text(l, { font: "mono-600", size: 12, tracking: 0.12, x, y: 240 + j * 16, fill: c.muted }).svg;
    });
    const v = S.text(col.value, { font: "display-800", size: 42, x, y: H - 22, fill: i === 0 ? c.muted : c.fg, tracking: -0.02, maxWidth: CW });
    o += v.svg;
    if (i === 0) o += rect(x - 4, H - 22 - capHeight("display-800", 42) * 0.46, v.width + 8, 6, c.accent);
  });

  const defs = `<clipPath id="field">${rect(0, 0, FW, H)}</clipPath><clipPath id="beyond">${rect(FW, 0, W - FW, H)}</clipPath>`;
  return { h: H, body: o, defs };
}

/* -------------------------------------------------------------------------
   5. Earlier record, as a ruled strip.
   ------------------------------------------------------------------------- */
export function credentials(S, c, d) {
  const CW = W / d.length;
  let o = rect(0, 0, W, 2, c.rule);
  d.forEach((item, i) => {
    const x = i * CW;
    o += S.text(item.value, { font: "display-800", size: 34, x, y: 54, fill: c.fg, tracking: -0.02, maxWidth: CW - 16 }).svg;
    o += S.text(up(item.label), { ...SMALL, x, y: 80, fill: c.muted, maxWidth: CW - 16 }).svg;
    wrap(item.text, "sans-400", 14, CW - 24, { maxLines: 2 }).forEach((l, j) => {
      o += S.text(l, { font: "sans-400", size: 14, x, y: 102 + j * 19, fill: c.fg }).svg;
    });
  });
  return { h: 132, body: o };
}
