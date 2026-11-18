// Key cap legends, drawn as thin-line inline SVG. Every legend lives in a 40 x 40 box that covers the
// round cap face (centre 20,20). Lettering uses a small single-stroke alphabet defined here, so legends
// look the same on every platform. Colours come from CSS: currentColor (ink) and var(--orange).

const r = (n) => Math.round(n * 100) / 100;

/** Single-stroke glyphs in a box 10 units tall (baseline at y = 10): [advance width, path]. */
const GLYPHS = {
  1: [0, 'M0 0V10'],
  2: [8.4, 'M0 2.7v-.1A2.6 2.6 0 0 1 2.6 0h2.9a2.7 2.6 0 0 1 2.7 2.6c0 1.2-.6 2-1.7 2.8L0 10h8.4'],
  3: [8.4, 'M.2 2a2 2 0 0 1 2-2h3.6a2.4 2.4 0 0 1 0 4.8H3.2M5.8 4.8a2.6 2.6 0 0 1 0 5.2H2.2a2 2 0 0 1-2-2'],
  4: [9.1, 'M7 10V0L0 6.8h9.1'],
  5: [8.2, 'M7.9 0H.2v4.8h5.4a2.6 2.6 0 0 1 0 5.2H0'],
  6: [8.3, 'M8.1 2Q7.8 0 5.5 0H2.9A2.9 2.9 0 0 0 0 2.9v4.2A2.9 2.9 0 0 0 2.9 10h2.8a2.6 2.6 0 0 0 0-5.2H.2'],
  7: [8.4, 'M0 0h8.4L1.6 10'],
  8: [8.4, 'M2.9 0h2.6a2.4 2.4 0 0 1 0 4.8H2.9a2.4 2.4 0 0 1 0-4.8zM2.6 4.8h3.2a2.6 2.6 0 0 1 0 5.2H2.6a2.6 2.6 0 0 1 0-5.2z'],
  I: [0, 'M0 0V10'],
  N: [7.4, 'M0 10V0l7.4 10V0'],
  O: [7.5, 'M3.4 0h.7a3.4 3.4 0 0 1 3.4 3.4v3.2a3.4 3.4 0 0 1-3.4 3.4h-.7A3.4 3.4 0 0 1 0 6.6V3.4A3.4 3.4 0 0 1 3.4 0z'],
  U: [7.2, 'M0 0v6.4a3.6 3.6 0 0 0 7.2 0V0'],
  T: [8.6, 'M0 0h8.6M4.3 0v10'],
  C: [7.8, 'M7.8 2.9A3.2 3.2 0 0 0 4.6 0H3.4A3.4 3.4 0 0 0 0 3.4v3.2A3.4 3.4 0 0 0 3.4 10h1.2a3.2 3.2 0 0 0 3.2-2.9'],
  M: [8.5, 'M0 10V0l4.25 6.3L8.5 0v10'],
  Я: [8, 'M8 10V0H3.2a2.9 2.9 0 0 0 0 5.8H8M4.6 5.8L.4 10'],
  s: [5.2, 'M5.1 5.2a1.7 1.6 0 0 0-1.7-1.6H1.7a1.6 1.6 0 0 0 0 3.2h1.9a1.6 1.6 0 0 1 0 3.2H1.7A1.7 1.6 0 0 1 0 8.5'],
  h: [4.8, 'M0 0v10M0 6.1a2.4 2.5 0 0 1 4.8 0V10'],
  i: [0, 'M0 3.6V10M0 .9v.05'],
  f: [4.4, 'M2 10V2.2A2.2 2.2 0 0 1 4.2 0h.3M0 3.6h4.3'],
  t: [3.9, 'M1.7 .9v7.3A1.8 1.8 0 0 0 3.5 10h.4M0 3.6h3.8'],
  a: [4.9, 'M4.9 3.6V10M4.9 6.8a2.45 3.2 0 1 1-4.9 0 2.45 3.2 0 1 1 4.9 0'],
  p: [4.9, 'M0 3.6v9M0 6.8a2.45 3.2 0 1 1 4.9 0 2.45 3.2 0 1 1-4.9 0'],
  b: [4.9, 'M0 0v10M0 6.8a2.45 3.2 0 1 1 4.9 0 2.45 3.2 0 1 1-4.9 0'],
  e: [4.9, 'M0 6.8h4.9a2.45 3.2 0 1 0-.57 2.06'],
  n: [4.8, 'M0 3.6V10M0 6.1a2.4 2.5 0 0 1 4.8 0V10'],
  y: [5, 'M0 3.6L2.5 10M5 3.6L1.4 12.8'],
  w: [7.4, 'M0 3.6l1.85 6.4L3.7 3.6l1.85 6.4L7.4 3.6'],
  o: [4.9, 'M4.9 6.8a2.45 3.2 0 1 1-4.9 0 2.45 3.2 0 1 1 4.9 0'],
  m: [8.4, 'M0 3.6V10M0 6.1a2.1 2.5 0 0 1 4.2 0V10M4.2 6.1a2.1 2.5 0 0 1 4.2 0V10'],
  g: [4.9, 'M4.9 3.6v6.7a2.4 2.5 0 0 1-2.4 2.5H1.2M4.9 6.8a2.45 3.2 0 1 1-4.9 0 2.45 3.2 0 1 1 4.9 0'],
  ' ': [3.4, ''],
};

/** Width of a string in glyph units (10 = cap height). */
function measure(str, gap) {
  const chars = [...str];
  return chars.reduce((w, ch, i) => w + GLYPHS[ch][0] + (i < chars.length - 1 ? gap : 0), 0);
}

/**
 * Lettering as SVG paths: centred on cx, standing on the baseline, `cap` units tall, stroke `w` units wide.
 * `gap` is the letter spacing in glyph units.
 */
export function lettering(str, cx, baseline, cap, w = 1.1, gap = 2) {
  const s = cap / 10;
  let x = cx - (measure(str, gap) * s) / 2;
  let out = '';
  for (const ch of str) {
    const [adv, d] = GLYPHS[ch];
    if (d) out += `<path transform="translate(${r(x)} ${r(baseline - cap)}) scale(${r(s)})" stroke-width="${r(w / s)}" d="${d}"/>`;
    x += (adv + gap) * s;
  }
  return out;
}

const svg = (body, w = 1.1) => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const dot = (x, y, rad) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="currentColor" stroke="none"/>`;

/** Large numeral of a track key. */
const track = (n, dx = 0) => svg(lettering(String(n), 20 + dx, 30, 19.7, 1.05), 1.05);
/** Sound key: small numeral over a second legend. */
const sound = (n, sub, dx = 0) => svg(lettering(String(n), 20.2 + dx, 19.3, 9.9, 1.1) + sub);
const sub = (txt) => lettering(txt, 20.2, 31.1, 7.2, 1.1, 2.6);

const reels = (x1, x2, y, rad) => `<circle cx="${x1}" cy="${y}" r="${rad}"/><circle cx="${x2}" cy="${y}" r="${rad}"/><path d="M${x1} ${y + rad}H${x2}"/>`;

export const ICONS = {
  // speech bubble
  help: svg('<rect x="11.2" y="14.2" width="17.7" height="10.5" rx="4.9"/><path d="M18.4 24.7q1.6 0 1.6 1.6v2.4M21.6 24.7q-1.6 0-1.6 1.6"/>'),
  // metronome
  tempo: svg(`<path d="M18.9 13.2h2.3l4.5 13.7H14.4z"/><path d="M19.7 24.8l5.9-8.3"/>${dot(26.4, 15.5, 1.3)}`),
  // input: needle with a ball tip
  mic: svg('<path d="M14.2 26.2l7.7-7.9" stroke="var(--orange)" stroke-width="1.8"/><circle cx="23.3" cy="16.9" r="3.15" fill="var(--orange)" stroke="none"/>'),
  com: svg(`<circle cx="20" cy="13.2" r="4.6"/>${dot(20, 13.2, 1.4)}${lettering('COM', 20.1, 29.8, 6.9, 1.15, 2.4)}`),

  // rounded square wave with hooked ends
  synth: svg('<path d="M9.05 21.4v1.5a1.825 1.825 0 0 0 3.65 0v-5.7a1.825 1.825 0 0 1 3.65 0v5.7a1.825 1.825 0 0 0 3.65 0v-5.7a1.825 1.825 0 0 1 3.65 0v5.7a1.825 1.825 0 0 0 3.65 0v-5.7a1.825 1.825 0 0 1 3.65 0v1.5"/>'),
  drum: svg('<circle cx="20" cy="20" r="6.1"/><rect x="18.75" y="18.6" width="2.5" height="2.5" rx=".4" fill="currentColor" stroke="none"/><path d="M20 20.5v8.2"/>'),
  tape: svg(reels(14.4, 25.6, 20, 3.5)),
  mixer: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><path d="M15.6 16.9v7M18.65 13.7v10.2M21.7 18.6v5.3M24.75 16.9v7"/></svg>`,

  t1: track(1), t2: track(2), t3: track(3), t4: track(4, -1),

  s1: sound(1, sub('IN')),
  s2: sound(2, sub('OUT')),
  // loop with an arrow head on the top run
  s3: sound(3, '<path d="M17.3 24.7h-.6a3 3 0 0 0 0 6h7.6a3 3 0 0 0 0-6h-2.9"/><path d="M20.3 24.7l2.5-1.9v3.8z" fill="currentColor" stroke-width=".5"/>'),
  // tape reels with an arc
  s4: sound(4, `${reels(15.6, 23.6, 28.3, 3)}<path d="M26.4 23.3a6.2 6.2 0 0 1 3.1 4.9"/>`, -0.4),
  s5: sound(5, sub('Я')),
  s6: sound(6, dot(15, 27.6, 0.85) + dot(18.67, 27.6, 0.85) + dot(22.33, 27.6, 0.85) + dot(26, 27.6, 0.85)),
  s7: sound(7, sub('M1')),
  s8: sound(8, sub('M2')),
  // sequencer: low, high, low, low
  seq: svg(dot(12.8, 21, 1.45) + dot(17.7, 16.1, 1.45) + dot(22.6, 21, 1.45) + dot(27.4, 21, 1.45)),

  lift: svg('<path d="M20 23.8V12.6M14 18.7l6-6.1 6 6.1M14 26.3h12"/>'),
  drop: svg('<path d="M20 12.1v11.5M14 17.4l6 6.2 6-6.2M14 26.3h12"/>'),
  split: svg('<circle cx="15.3" cy="16.2" r="2.2"/><circle cx="15.3" cy="23.9" r="2.2"/><path d="M17.2 17.3l12.6 6.4M17.2 22.8l12.6-6.2"/>'),

  rec: svg('<circle class="rec-dot" cx="20" cy="20" r="5.45" fill="var(--orange)" stroke="none"/>'),
  play: svg('<path d="M16.6 15.4l9.5 4.8-9.5 4.9z" fill="currentColor" stroke-width=".9"/>'),
  stop: svg('<rect x="15.65" y="15.65" width="8.7" height="8.7" rx=".7" fill="currentColor" stroke="none"/>'),

  left: svg('<path d="M26.7 20H13.3M18.7 14.6L13.3 20l5.4 5.4"/>'),
  right: svg('<path d="M13.3 20h13.4M21.3 14.6l5.4 5.4-5.4 5.4"/>'),
  shift: svg(lettering('shift', 19.9, 24.2, 9.8, 1.15, 1.9), 1.15),
};

/** Page toolbar glyphs (24 x 24). */
const ui = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const UI_ICONS = {
  fullscreen: ui('<path d="M4.5 9.5v-5h5M14.5 4.5h5v5M19.5 14.5v5h-5M9.5 19.5h-5v-5"/>'),
  windowed: ui('<path d="M9.5 4.5v5h-5M19.5 9.5h-5v-5M14.5 19.5v-5h5M4.5 14.5h5v5"/>'),
  zoomIn: ui('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5M8 10.5h5M10.5 8v5"/>'),
  zoomOut: ui('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5M8 10.5h5"/>'),
  help: ui('<path d="M9 9.2a3.1 3.1 0 1 1 4.6 2.7c-1 .6-1.6 1.2-1.6 2.4M12 17.6v.1"/>'),
  close: ui('<path d="M6 6l12 12M18 6L6 18"/>'),
  update: ui('<path d="M19 12a7 7 0 1 1-2.3-5.2M19 4.5v4h-4"/>'),
  guide: ui('<path d="M12 7c-1.9-1.4-4.4-2-7.5-1.9v12.4c3.1-.1 5.6.5 7.5 1.9 1.9-1.4 4.4-2 7.5-1.9V5.1C16.4 5 13.9 5.6 12 7zM12 7v12.4"/>'),
};
