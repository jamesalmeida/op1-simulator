// CWO screen, drawn like the OP-1 field's: frequency dial top left, delay bottom left, feedback top
// right, the sideband ladder bottom right, and in the middle a cow in a meadow, facing left, with
// her four stomachs drawn in. At rest it is the picture from the field guide.
//
// The effect ruminates the sound: every pass round the loop shifts it again. Each stomach answers
// to one encoder, and all of them to what is actually coming out of the effect (the level after
// it, so every audible repeat shows):
//   throat        what she is fed goes down the dashed arrow
//   upper ring    delay. The white bar in it is a hoop seen from the side: it flips open and shut
//                 like a spun coin, faster the shorter the loop
//   lower ring    frequency. Four pips on a circle that widens with the shift and turns at the
//                 shift rate, clockwise for the upper sideband, the other way for the lower
//   stomach       feedback. More of the cud lights up the more feedback there is, and the sound
//                 rocks every bit about its middle, further (right over, in the end) with more
//                 feedback and with a jolt at every repeat
//   gut           swells with the level and carries a bright stretch per pass, closer together
//                 the more feedback there is
//   round organ   sideband. A glint climbs its bars with the upper sideband and sinks with the lower
// She chews while the loop rings, harder with more feedback, and every note rocks her on her feet.
import { shiftHz } from '../../shared/defs/fx-cwo.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
// colours of the field's drawing that the display palette has no name for
const WALL = '#666578', MEADOW = '#23494c', BAR = '#5d564c';
const SOLID = [], GULP = [3.8, 0.7], PASS = [5, 30];
let spin = 0, turn = 0, gulp = 0, pass = 0, swing = 0, avg = 0, rock = 0, chew = 0, glint = 0, flip = 0;

const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

// The cow, standing on y = 146: outline strokes traced from the field guide, [x0, y0, x1, y1, ...].
const COW = [
  [235.2, 112.7, 236.6, 112.4, 236.9, 111.6, 236.9, 107, 236.1, 101.9, 235.2, 99.4, 234, 97.4, 233.4, 93,
    233.4, 80.7, 234.3, 70.5, 234.3, 61.5, 233.8, 54.6, 232.9, 50.1, 231.7, 47.3, 230, 45.4, 227.8, 43.9, 224.4, 42.7,
    219, 42, 213.3, 43.3, 209.7, 43.1, 202.4, 44.5, 199.5, 44.8, 166.3, 44.3, 151, 44.3, 142, 44.8, 139.4, 44.7,
    135, 43.6, 127.5, 44.3, 117.9, 43.1, 107.7, 38.5],
  [209.4, 118, 209, 125.1, 208, 131.1, 204.8, 136.8, 203.5, 140.4, 200.4, 141.7, 198.6, 144.1, 198, 145.7,
    198.8, 146.4, 208.2, 146.4, 209.7, 145.3, 210.1, 144.6, 210, 142.7, 210.3, 141.2, 211.2, 140.7, 212.4, 140.8,
    213.1, 140.4, 213.3, 134.5, 213.6, 132.3, 215.7, 126.6, 217, 121.4, 221, 113.8, 221, 111.9, 219.2, 107.4, 219.2, 105],
  [219.9, 105, 223.7, 110, 225.9, 114.2, 226.9, 117.8, 227.8, 128.3, 227.8, 136.6, 227, 138.5, 221.9, 144.2,
    221.6, 145.3, 222, 146.1, 222.6, 146.3, 233.2, 146.2, 234.4, 144.4, 234.1, 141.3, 236.1, 140.5, 233.8, 134.8,
    233.3, 132.6, 233.7, 119.2, 234.4, 114.4, 235.2, 112.7],
  [120.1, 103.9, 122.5, 113, 122.4, 117.3, 123.3, 122.6, 123.4, 126.3, 123.1, 133.6, 121.9, 137.4, 121.7, 139.4,
    121.2, 140, 119.5, 140.7, 118.2, 142.2, 116.7, 144.6, 116.5, 146.1, 117.1, 146.4, 127.1, 146.2],
  [138.6, 102, 138, 111.6, 136.4, 119.3, 136.4, 122.1, 137.1, 128.5, 138.6, 136.7, 137, 137, 136.3, 137.8,
    136.1, 141.6, 135, 145.5, 134.4, 146.3, 127.4, 146.4, 127.1, 146.2],
  [138.6, 102, 142.6, 102.5, 151.7, 105.4, 162.2, 107.9, 167.8, 108.1, 175.8, 107.1, 180.1, 107.3, 187.9, 112.3,
    192.1, 114.1, 192.9, 119, 193.3, 119.6, 195.2, 119.7, 195.6, 118],
  [82.9, 32.3, 85.9, 31.9, 89.5, 27.4, 90.4, 26.9, 92.5, 26.7, 95.8, 27.2, 96.9, 27.7, 99.7, 31.1, 102.1, 33,
    102.4, 33.9],
  [82.9, 32.3, 82.5, 31.3, 79.1, 30.9, 74.6, 32.3, 73.5, 33.1, 73.5, 34.5, 75.5, 36.9, 77.7, 38, 80.2, 38],
  [219.2, 105, 218.8, 104.7, 217.7, 99.7, 217.7, 96.6, 218.6, 91.2, 223.6, 77.2, 226, 72, 226.7, 71.6],
  [130.8, 121.7, 131.4, 122, 132, 123.7, 132, 125.8, 131.4, 132.6, 131.6, 135.1, 131.4, 135.7, 130.3, 136.6],
  [230.5, 70.5, 231, 71.1, 231.1, 73.7, 231, 83.6, 231.6, 96.6, 230.7, 100.5, 230.4, 100.9],
  [132.1, 102.3, 132.3, 100.9, 133.2, 98, 133.2, 95.9, 132.7, 94.3, 131.4, 92, 128.4, 89],
  [130.8, 121.7, 130.1, 122.1, 129.8, 122.7, 129.2, 127.7, 129.2, 134.3, 129.6, 135.9, 130.3, 136.6],
  [103.6, 40.3, 104.9, 38.1, 105, 36.5, 104.7, 35.9, 103.8, 35.7, 101.8, 36.4],
  [127.1, 146.2, 128.2, 143.4, 128.4, 140.5, 129.1, 139.7, 130.8, 139.3, 130.3, 136.6],
  [230.4, 100.9, 230.6, 104.2, 231.3, 107.3, 232.3, 109.1, 235, 111.8, 235.2, 112.7],
  [100.8, 43.3, 101.9, 44.4, 103.7, 44.4, 105.4, 41.1, 107.2, 38.6, 107.7, 38.5],
  [209.4, 118, 208.2, 117.9, 207.5, 117.3, 205.1, 113.3, 198.3, 113.8],
  [229.6, 58.4, 229, 59, 228.8, 64.5, 227, 69.7, 226.7, 71.6],
  [93.6, 36, 92.3, 35.7, 90.6, 35.9, 88, 38.2, 86.8, 39.8],
  [226.2, 95.3, 226.9, 90.7, 228.7, 84.5, 228.8, 81.3, 228.2, 74.2],
  [195.6, 118, 195.3, 116.3, 195.4, 114.7, 196.9, 113.8, 198.3, 113.8],
  [102.4, 33.9, 104.4, 33.6, 106.7, 34.5, 107.7, 36, 107.7, 38.5],
  [101.3, 38.2, 101.6, 38.7, 101.4, 40.5, 101.6, 41.1, 102.4, 41.5],
  [230.5, 70.5, 230.7, 61.9, 230.4, 58.9, 229.6, 58.4],
  [230.5, 70.5, 229.6, 71.1, 228.8, 73.9, 228.2, 74.2],
  [209.4, 118, 209.2, 113.5, 204.3, 103.4, 203.4, 97.2],
  [229.6, 58.4, 229.5, 54.6, 228.4, 51, 227, 48.2],
  [120.1, 103.9, 118.8, 96.2, 117.7, 92.6, 116, 89],
  [77, 54.7, 77.4, 56.1, 76.8, 57.3, 76.1, 57.7],
  [132.1, 102.3, 131.6, 103.3, 130.9, 109.6, 130.8, 121.7],
  [226.7, 71.6, 227.2, 71.9, 227.6, 73.6, 228.2, 74.2],
  [226.2, 95.3, 225.4, 95.8, 224.1, 99.2, 219.9, 105],
  [226.2, 95.3, 227.8, 98.3, 229.3, 100.3, 230.4, 100.9],
  [195.6, 118, 197.2, 118, 198.1, 117.5, 198.3, 113.8],
  [76.3, 34.1, 78.6, 33.2, 80.2, 33, 81.1, 33.2],
  [71.7, 52.1, 74, 53.2, 75.3, 53.2],
  [80.2, 38, 80.4, 35.3, 81.1, 33.2],
  [83.7, 39.2, 85.5, 35.3],
  [138.6, 102, 132.1, 102.3],
  [219.2, 105, 219.9, 105],
  [82.3, 45.8, 77.7, 51.9],
  [82.9, 32.3, 81.1, 33.2],
  [102.4, 33.9, 99.2, 35.2],
  [94.7, 59, 97.1, 57.3],
];
// Forehead, muzzle, jaw, neck and chest: one stroke, drawn every frame because the jaw moves.
const HEAD = [
  80.2, 38, 79.9, 39.6, 79.1, 41.3, 77.2, 43.8, 68.3, 51.7, 68.3, 53.2, 69.5, 55.2, 69.7, 58.4, 71.9, 59.4,
  74.1, 61.5, 74.8, 61.8, 76.3, 61.8, 78.7, 60.7, 82.8, 60, 86.3, 60.7, 90.1, 60.7, 94.7, 59, 102.4, 73.4, 104.9, 77.1,
  107, 88.6, 110.9, 97, 112.8, 100, 114.4, 101.6, 117.4, 103.3, 120.1, 103.9,
];
const EYE = [89.4, 41.5, 90.1, 39.8, 91.5, 38.7, 93.6, 38.3, 94.7, 38.9, 94.8, 39.9, 93.7, 40.8, 91.9, 40.9, 90.7, 41.8];
// throat: two walls and the way down between them
const GULLET_TOP = [97.9, 50.1, 100, 50.2, 102, 50.6, 104, 51.1, 106, 51.8, 108, 52.7, 110, 53.9, 112, 55.8, 114, 57.8, 116, 59.8, 118, 61.6, 120, 63.1, 122, 64.2, 124, 64.8, 126, 64.8, 128, 64.5, 129.5, 64.1];
const GULLET_LOW = [97.2, 54.5, 100, 54.9, 102, 55.3, 104, 56, 106, 57.1, 108, 58.7, 110, 60.9, 112, 63.7, 114, 66.2, 116, 68.5, 118, 70.3, 120, 71.9, 122, 73.1, 124, 74.2, 126, 74.9, 128, 75.5, 130, 76.2, 132, 77.6, 133.8, 79.2];
const SWALLOW = [98.2, 52.3, 100, 52.4, 104, 53.5, 108, 55.6, 110, 57.4, 112, 59.1, 114, 61.4, 116, 64.2, 118, 66, 120, 67.7, 122, 68.9, 124, 69.6, 126.5, 69.7];
// meadow: [x, height] of every blade
const GROUND = 146.7;
const GRASS = [
  15.8, 2.7, 26.4, 2.7, 45, 4.4, 56.7, 5.9, 60.6, 4.4, 71.2, 2.9, 78.8, 4.4, 87.3, 2.7, 91.9, 4.4, 97.5, 2.7, 108.1, 2.7, 111.6, 4.4,
  140, 4.4, 146.6, 2.7, 160.7, 4.4, 172.3, 5.9, 176.2, 4.4, 186.8, 2.7, 194.4, 4.4, 214.1, 2.7, 237.7, 2.9, 242.3, 4.4, 245.4, 2.7,
  255.1, 4.4, 265.6, 2.7, 273.2, 4.4, 281.9, 2.7, 286.5, 4.4, 292.1, 2.7, 302.5, 2.7,
];
// the two rings behind her shoulder
const RX = 143.4, UPPER_Y = 63.45, LOWER_Y = 85.1;
// stomach: a ring, open where the two rings and the organ join it, full of cud.
// [x, y, colour, feedback at which it lights] of every bit: 1 ochre, 2 white, 3 orange. Below that
// feedback a bit is there but dark. The guide's picture (feedback 48) has the first nine lit.
const SX = 169.3, SY = 74.75, SR = 23.4;
const BITS = [
  169.2, 79.65, 1, 2, 162.5, 74.45, 1, 7, 176.2, 74.45, 1, 12, 162.5, 64.55, 2, 17, 176.2, 84.25, 2, 22,
  169.2, 59.95, 1, 27, 182.8, 69.65, 3, 32, 156.2, 79.65, 3, 37, 169.2, 89.35, 3, 42,
  169.2, 69.75, 2, 55, 176.2, 64.55, 1, 64, 162.5, 84.15, 3, 73, 156.2, 69.75, 1, 82, 182.8, 79.55, 2, 91,
];
const NB = BITS.length >> 2;
// gut: a meander from the stomach to her rear. Uprights at these x, between GUT_TOP and GUT_LOW.
const GUT_X = [199.9, 204.75, 209.6, 214.45, 219.3], GUT_TOP = 54.75, GUT_LOW = 67.1;
// round organ: centre, and the height and half width of its six bars
const OX = 205.3, OY = 82.05;
const BARS = [75.6, 3.65, 78.3, 6.55, 80.85, 7.55, 83.4, 7.55, 85.8, 6.55, 88.5, 3.65];

// how far each point of HEAD follows the jaw: the chin fully, fading out along the jaw line to the throat
const NH = HEAD.length >> 1, JAW = new Float32Array(NH), HEAD_NOW = new Float32Array(HEAD.length);
{
  let nose = 0;
  for (let i = 1; i < NH; i++) if (HEAD[i * 2] < HEAD[nose * 2]) nose = i;
  for (let i = nose + 1; i < NH && HEAD[i * 2] < 95; i++) if (HEAD[i * 2 + 1] > 57.5) JAW[i] = unit((95 - HEAD[i * 2]) / 14);
}
const TX = new Float32Array(64), TY = new Float32Array(64);

let cow = null, eye = null, walls = null, swallow = null, gut = null;

/** Add a smooth line through [x0, y0, x1, y1, ...] to a path. Sharp turns stay corners. */
function through(path, p) {
  const n = p.length >> 1;
  path.moveTo(p[0], p[1]);
  if (n < 3) { path.lineTo(p[2], p[3]); return; }
  const closed = p[0] === p[n * 2 - 2] && p[1] === p[n * 2 - 1];
  // unit tangent at every point (0, 0 at a corner or an open end)
  const tx = n > 64 ? new Float32Array(n) : TX, ty = n > 64 ? new Float32Array(n) : TY;
  tx.fill(0, 0, n); ty.fill(0, 0, n);
  for (let i = 0; i < n; i++) {
    let a = i - 1, b = i + 1;
    if (closed) { if (a < 0) a = n - 2; if (b >= n) b = 1; } else if (a < 0 || b >= n) continue;
    const ax = p[i * 2] - p[a * 2], ay = p[i * 2 + 1] - p[a * 2 + 1], bx = p[b * 2] - p[i * 2], by = p[b * 2 + 1] - p[i * 2 + 1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (la < 1e-6 || lb < 1e-6 || (ax * bx + ay * by) / (la * lb) < 0.3) continue;
    const dx = ax / la + bx / lb, dy = ay / la + by / lb, l = Math.hypot(dx, dy);
    tx[i] = dx / l; ty[i] = dy / l;
  }
  for (let i = 0; i < n - 1; i++) {
    const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = p[i * 2 + 2], y1 = p[i * 2 + 3], h = Math.hypot(x1 - x0, y1 - y0) / 3;
    path.bezierCurveTo(x0 + tx[i] * h, y0 + ty[i] * h, x1 - tx[i + 1] * h, y1 - ty[i + 1] * h, x1, y1);
  }
}

function build() {
  cow = new Path2D();
  for (const s of COW) through(cow, s);
  eye = new Path2D(); through(eye, EYE); eye.closePath();
  walls = new Path2D(); through(walls, GULLET_TOP); through(walls, GULLET_LOW);
  swallow = new Path2D(); through(swallow, SWALLOW);
  // gut: in from the stomach along the bottom, up and down over every upright, out along the top
  gut = new Path2D();
  const n = GUT_X.length;
  gut.moveTo(190.4, GUT_LOW);
  gut.arcTo(GUT_X[0], GUT_LOW, GUT_X[0], GUT_TOP, 2.4);
  for (let i = 0; i < n - 1; i++) {
    const y = i & 1 ? GUT_LOW : GUT_TOP, to = i & 1 ? GUT_TOP : GUT_LOW;
    gut.arcTo(GUT_X[i], y, GUT_X[i + 1], y, 2.43);
    gut.arcTo(GUT_X[i + 1], y, GUT_X[i + 1], to, 2.43);
  }
  gut.arcTo(GUT_X[n - 1], GUT_TOP, 226.5, GUT_TOP, 2.43);
  gut.lineTo(226.5, GUT_TOP);
}

/**
 * Big read-out set like the field's: wide figures, and a 1 that is a bare stroke. `edge` is where
 * it starts (dir 1) or ends (dir -1). It lights up and grows while its encoder is turned (h: 1 falling to 0).
 */
function readout(g, value, edge, y, dir, h) {
  const ctx = g.ctx, str = String(Math.round(value)), n = str.length, k = 1 + 0.06 * h, size = 22 * k, gap = 4.1 * k, one = 4.4 * k;
  // every figure is as wide as the next, but for the 4 (wider) and the 1
  const wide = (ch) => (ch === '1' ? one : (ch === '4' ? 19.8 : 17.4) * k);
  let w = -gap;
  for (let i = 0; i < n; i++) w += gap + wide(str[i]);
  const o = { size, color: g.pal.light, w: 1.1 / 1.05 };
  for (let pass = 0; pass < 2; pass++) {
    let px = dir > 0 ? edge : edge - w;
    for (let i = 0; i < n; i++) {
      if (str[i] === '1') { g.line(px + one / 2, y - size / 2, px + one / 2, y + size / 2, o.color, 1.1); px += one + gap; continue; }
      // the figures are a little wider than the typeface draws them
      const fw = wide(str[i]);
      ctx.save(); ctx.translate(px, y); ctx.scale(fw / (0.72 * size), 1);
      g.text(str[i], 0, 0, o);
      ctx.restore();
      px += fw + gap;
    }
    if (h < 0.01) break;
    ctx.globalAlpha = h; o.color = g.pal.white;
  }
  ctx.globalAlpha = 1;
}

export default {
  draw(g, c) {
    const p = c.p, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, t = c.t || 0, dt = a.dt;
    if (!cow) build();
    const hz = shiftHz(p.freq), f01 = unit(p.freq / 99), d01 = unit(p.delay / 99);
    const fb = unit(p.feedback / 99), fbE = c.ease('cw.fb', p.feedback, 0.12), sb = c.ease('cw.sb', unit(p.sideband / 99), 0.09);
    // what comes out of the effect, repeats and all (quiet tails still show), and what is going in
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    const act = unit(Math.sqrt(lv) * 1.6);
    const fed = c.mod === 'master' || a.env === undefined ? act : Math.max(unit(a.env) * unit(act * 4), a.kick);
    // every attack and every repeat stands out of the running level for a moment
    avg += (act - avg) * (1 - Math.exp(-dt / 0.22));
    const punch = c.ease('cw.pn', unit((act - avg) * 3), 0.03);
    const up = sb >= 0.5 ? 1 : -1, both = 1 - Math.abs(2 * sb - 1);

    const blue = g.enc(0), navy = g.enc(0, 'encDim'), ochre = g.enc(1), orange = g.enc(3), hide = pal.slate;
    const INK = [blue, ochre, pal.white, orange];
    const W = 1.25;                                // the one line weight of the drawing

    // the pips turn with the sound (or while the dial is turned) and coast down
    spin += (0.09 * Math.sqrt(hz) * TAU * Math.max(act, hl[0]) * up * Math.max(0.35, 1 - both) - spin) * (1 - Math.exp(-dt / 0.3));
    turn += spin * dt; if (turn > TAU * 64) turn -= TAU * 64; else if (turn < -TAU * 64) turn += TAU * 64;
    gulp += dt * (14 + 30 * fed) * unit(fed * 4); if (gulp > 1170) gulp -= 1170;
    pass += dt * (26 + 40 * (1 - d01)) * act; if (pass > 1e6) pass = 0;
    rock += dt * TAU * (0.5 + 1.1 * act + 2.5 * punch); if (rock > TAU * 64) rock -= TAU * 64;
    swing += dt * TAU * 0.8; if (swing > TAU * 64) swing -= TAU * 64;
    glint += dt * (2.5 + 6 * (1 - d01)) * (0.4 * act + punch); if (glint > 6) glint -= 6;
    // the hoop flips while there is sound (or the delay is being set) and comes to rest flat
    const awake = Math.max(act, hl[1]);
    flip += dt * TAU * (0.2 + 1.6 * Math.pow(1 - d01, 1.5)) * unit(awake * 3);
    flip -= (flip - Math.round(flip / Math.PI) * Math.PI) * (1 - unit(awake * 6)) * (1 - Math.exp(-dt / 0.25));
    if (flip > TAU * 64) flip -= TAU * 64;

    // every note rocks her on her feet; feedback keeps her swaying
    let sway = c.spring('cw.sw', a.kick * 4 * (0.4 + fb) + act * fb * 2 * Math.sin(swing), 1.7, 0.5 - 0.38 * fb);
    sway = sway > 5 ? 5 : sway < -5 ? -5 : sway;
    const sh = sway / 130;

    // left: frequency dial and delay
    g.text('FREQ', 23.4, 20.75, { size: 7.1, color: hl[0] > 0 ? g.enc(0, 'encBright') : blue });
    const dx = 36.9, dy = 51.4;
    ctx.lineCap = 'butt';
    for (let i = 0; i < 11; i++) {
      const an = (195 + 15 * i) * DEG, cs = Math.cos(an), sn = Math.sin(an);
      g.line(dx + cs * 16, dy + sn * 16, dx + cs * 20.3, dy + sn * 20.3, pal.light, 1.05);
    }
    ctx.lineCap = 'round';
    const na = (195 + 150 * c.spring('cw.fq', f01, 5, 0.6)) * DEG;
    g.line(dx, dy, dx + Math.cos(na) * 20.2, dy + Math.sin(na) * 20.2, blue, 1.3 + 0.5 * hl[0]);
    g.circle(dx, dy, 2.1 + 0.6 * hl[0], blue, { fill: true });
    g.text('DELAY', 22.8, 90.95, { size: 7.1, color: hl[1] > 0 ? g.enc(1, 'encBright') : ochre, spacing: -0.3 });
    readout(g, p.delay, 22.8, 112.8, 1, hl[1]);

    // right: feedback, and the sideband ladder, lit from the bottom (lower sideband) upwards
    g.text('FEEDBACK', 301.6, 20.75, { size: 7.1, color: hl[2] > 0 ? pal.light : hide, align: 'right', spacing: -0.2 });
    readout(g, p.feedback, 301.6, 42.6, -1, hl[2]);
    g.text('SIDEBAND', 301.6, 90.95, { size: 7.1, color: hl[3] > 0 ? g.enc(3, 'encBright') : orange, align: 'right' });
    const lit = Math.round(sb * 10);
    ctx.lineCap = 'butt';
    for (let i = 0; i < 10; i++) g.line(273.2, 139.15 - i * 4.14, 282.5, 139.15 - i * 4.14, i < lit ? orange : pal.light, 1.1);
    // meadow
    for (let i = 0; i < GRASS.length; i += 2) g.line(GRASS[i], GROUND, GRASS[i] + sway * 0.2, GROUND - GRASS[i + 1], MEADOW, 1.2);
    ctx.lineCap = 'round';

    // the cow leans from her feet
    ctx.save();
    ctx.transform(1, 0, -sh, 1, sh * GROUND, 0);
    // she chews while the loop rings: the jaw drops and slides, harder with more feedback
    const bite = c.ease('cw.ch', act > 0.03 ? 0.45 + 0.55 * fb : 0, 0.25);
    if (bite > 0.01) { chew += dt * TAU * (1.2 + 1.3 * fb); if (chew > TAU * 64) chew -= TAU * 64; } else chew = 0;
    const drop = bite * 2.4 * (0.5 - 0.5 * Math.cos(chew)), slide = bite * 1 * Math.sin(chew);
    for (let i = 0; i < NH; i++) { HEAD_NOW[i * 2] = HEAD[i * 2] + slide * JAW[i]; HEAD_NOW[i * 2 + 1] = HEAD[i * 2 + 1] + drop * JAW[i]; }
    ctx.strokeStyle = hide; ctx.lineWidth = W; ctx.stroke(cow);
    ctx.beginPath(); through(ctx, HEAD_NOW); ctx.stroke();
    // the eye blinks now and then and widens at a hit
    const b1 = t % 4.7, b2 = t % 11.3;
    if (b1 < 0.12 || (b2 > 5 && b2 < 5.11)) g.line(89.8, 41, 94.6, 39.2, pal.white, 1.1);
    else {
      ctx.fillStyle = pal.white; ctx.fill(eye);
      if (a.kick > 0.05) { ctx.strokeStyle = pal.white; ctx.lineWidth = a.kick; ctx.stroke(eye); }
    }

    // throat: what she is fed on its way in
    ctx.strokeStyle = WALL; ctx.lineWidth = W; ctx.stroke(walls);
    ctx.lineCap = 'butt'; ctx.setLineDash(GULP); ctx.lineDashOffset = -gulp;
    ctx.strokeStyle = navy; ctx.lineWidth = W; ctx.stroke(swallow);
    ctx.setLineDash(SOLID); ctx.lineDashOffset = 0; ctx.lineCap = 'round';
    g.poly([126.3, 67.1, 129.6, 69.7, 126.3, 72.3], navy, { fill: true });

    // upper ring: the delay. The white bar is a hoop seen from the side, flipping open and shut
    g.circle(RX, UPPER_Y, 9.2, hl[1] > 0 ? g.enc(1, 'encBright') : ochre, { w: W + 0.3 * hl[1] });
    ctx.beginPath(); ctx.ellipse(RX, UPPER_Y + 0.15, 4.95, 4.95 * Math.abs(Math.sin(flip)), 0, 0, TAU);
    ctx.strokeStyle = punch > 0.3 ? '#ffffff' : pal.white; ctx.lineWidth = 1 + 0.7 * punch; ctx.stroke();
    ctx.lineCap = 'butt';
    g.line(RX - 1.35, UPPER_Y + 9.4, RX - 1.35, LOWER_Y - 8.6, ochre, 1.2); g.line(RX + 1.35, UPPER_Y + 9.4, RX + 1.35, LOWER_Y - 8.6, ochre, 1.2);
    // lower ring: the frequency shifter. The wider the shift, the wider the circle its pips ride
    g.circle(RX, LOWER_Y, 9, hl[0] > 0 ? blue : navy, { w: W + 0.3 * hl[0] });
    const ride = 2.7 + 1.9 * c.ease('cw.fr', f01, 0.1);
    for (let k = 0; k < 4; k++) {
      const an = turn + (k - 1) * (TAU / 4);
      g.circle(RX - 0.1 + Math.cos(an) * ride, LOWER_Y - 0.2 + Math.sin(an) * ride, 1.75, k === 0 ? blue : k === 1 ? pal.white : k === 2 ? orange : ochre, { fill: true });
    }
    g.line(152.4, 84.15, 156.4, 84.15, navy, 1.2); g.line(152.4, 86.7, 156.4, 86.7, navy, 1.2);
    ctx.lineCap = 'round';

    // stomach: the loop, and the cud in it
    g.arc(SX, SY, SR, 226.5 * DEG, 335.5 * DEG, WALL, W);
    g.arc(SX, SY, SR, -15.5 * DEG, 5 * DEG, WALL, W);
    g.arc(SX, SY, SR, 13 * DEG, 134 * DEG, WALL, W);
    g.line(192.6, 77.3, 198, 78.7, WALL, W); g.line(191.9, 79.9, 197.8, 81.1, WALL, W);
    // every bit rocks about its middle, each to its own beat; feedback sets how far it goes
    const reach = Math.max(act, 0.5 * hl[2]) * (0.35 + 1.3 * fb);
    ctx.lineCap = 'butt'; ctx.lineWidth = 1.2;
    for (let i = 0; i < NB; i++) {
      const x = BITS[i * 4], y = BITS[i * 4 + 1], on = unit((fbE - BITS[i * 4 + 3]) / 5);
      const tilt = reach * Math.sin(rock * (0.7 + 0.13 * ((i * 5) % 7)) + i * 2.4), ux = Math.sin(tilt) * 2.5, uy = Math.cos(tilt) * 2.5;
      ctx.strokeStyle = pal.deepPurple;
      ctx.beginPath(); ctx.moveTo(x - ux, y - uy); ctx.lineTo(x + ux, y + uy); ctx.stroke();
      if (on > 0.02) { ctx.globalAlpha = on; ctx.strokeStyle = INK[BITS[i * 4 + 2]]; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.lineCap = 'round';

    // gut: swells with the level; every pass sends a bright stretch along it, closer together with more feedback
    ctx.strokeStyle = orange; ctx.lineWidth = W; ctx.stroke(gut);
    if (act > 0.02) {
      ctx.globalAlpha = act; ctx.strokeStyle = g.enc(3, 'encBright'); ctx.lineWidth = W + 1.4 * act * act; ctx.stroke(gut);
      PASS[1] = 34 - 24 * fbE / 99;
      ctx.setLineDash(PASS); ctx.lineDashOffset = -pass;
      ctx.strokeStyle = pal.white; ctx.lineWidth = 1; ctx.stroke(gut);
      ctx.setLineDash(SOLID); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    }
    // round organ: the sideband. A glint climbs its bars with the upper sideband and sinks with
    // the lower, as the repeats do in pitch
    g.circle(OX, OY, 9.3, pal.deepPurple, { w: W });
    ctx.lineCap = 'butt';
    for (let i = 0; i < 6; i++) {
      const y = BARS[i * 2], hw = BARS[i * 2 + 1];
      g.line(OX - hw, y, OX + hw, y, BAR, 1.2);
      const lift = Math.max(act, 0.6 * hl[3]);
      if (lift > 0.02) {
        let du = Math.abs(i - (6 - glint)), dd = Math.abs(i - glint);
        du = du > 3 ? 6 - du : du; dd = dd > 3 ? 6 - dd : dd;
        const shine = lift * (sb * unit(1 - du) + (1 - sb) * unit(1 - dd));
        if (shine > 0.03) { ctx.globalAlpha = shine; g.line(OX - hw, y, OX + hw, y, sb >= 0.5 ? orange : blue, 1.2); ctx.globalAlpha = 1; }
      }
    }
    ctx.lineCap = 'round';
    ctx.restore();
  },
};
