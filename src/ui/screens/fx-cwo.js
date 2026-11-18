// CWO screen, laid out like the hardware: frequency dial, delay and feedback down the left, the
// sideband sign and its ladder on the right, and in the middle a cow in a meadow, facing left, with
// her four stomachs drawn in. At rest the screen is the hardware's picture, but for the spinning
// core of the upper ring and a blink now and then.
//
// The effect ruminates the sound: every pass round the loop shifts it again. The picture follows
// what is actually coming out of the effect (the level after it, so every audible repeat shows):
//   throat        what she is fed goes down the dashed arrow
//   upper ring    the delay: its white core spins like a top all the time, faster the shorter
//                 the loop, and flashes at every attack and every repeat
//   lower ring    the frequency shifter: four pips turning at the shift rate, clockwise for the
//                 upper sideband, the other way for the lower
//   stomach       the delay loop. The cud circulates, fast for a short loop, in lurches (one per
//                 repeat) for a long one; the way round follows the sideband, and with both
//                 sidebands the columns go opposite ways. More feedback, more cud; a wide shift
//                 shakes it out of its orbits.
//   gut           swells with the level and carries a bright stretch per pass, closer together
//                 the more feedback there is
//   round organ   bars split blue / orange like the sidebands, with a glint that climbs or sinks
// She chews while the loop rings, harder with more feedback, and every note rocks her on her feet.
import { shiftHz } from '../../shared/defs/fx-cwo.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const NARROW = 0.65;                           // the hardware lettering is condensed
const SOLID = [], GULP = [3.2, 2.6], PASS = [5, 30];
let spin = 0, turn = 0, gulp = 0, pass = 0, swing = 0, avg = 0, orbitA = 0, orbitB = 0, shake = 0, chew = 0, glint = 0, top = 0;

const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

// The cow, standing on y = 144: outline strokes traced from the hardware drawing, [x0, y0, x1, y1, ...].
const COW = [
  [248.5, 108.1, 249.8, 107.9, 250.5, 107.2, 250.5, 102.9, 249.4, 96, 246.9, 90.5, 246.6, 87.3, 246.6, 74.5,
    247.6, 62.8, 247.6, 52.8, 246.9, 44.6, 246.4, 43.2, 246.2, 41.1, 245, 38, 242.8, 35.6, 240.4, 34, 236.1, 32.5,
    230.6, 32, 226, 33.2, 219.9, 33.2, 213, 34.8, 210.5, 35, 178, 34.8, 170.1, 34.5, 158.8, 34.5, 157, 34.8, 147.2, 35,
    144, 34.7, 141.7, 33.8, 136.9, 33.8, 134.6, 34.5, 132.1, 34.5, 121.4, 33.1, 111.1, 28.3],
  [219.9, 143.6, 221.3, 142.9, 221.9, 138.8, 224.4, 138.5, 224.9, 137.8, 224.7, 133.3, 225.4, 128.9, 226.1, 126.9,
    226.5, 126.8, 229.2, 117.2, 231.3, 112.7, 233.2, 109.7, 233.4, 108.6, 233.1, 106.7, 231.3, 102.6, 231.1, 100.6,
    231.5, 100.1, 230.8, 99, 229.7, 94.2, 229.7, 91.4, 230.4, 85.9, 232.5, 79.1, 236.8, 68.1, 238.4, 64.9,
    239.3, 64.4],
  [205.9, 114, 205.7, 115.4, 205.3, 115.7, 203.6, 115.7, 202.8, 114.7, 202.1, 109.9, 197.9, 108.1, 190.9, 103.3,
    189, 102.4, 184.5, 102.2, 177.8, 103.1, 171.2, 103.3, 163.7, 101.9, 160.7, 100.8, 157.2, 100.1, 148.8, 97.2,
    146.5, 96.7, 144.2, 96.7],
  [234.1, 143.1, 234.7, 141.5, 237.3, 138.3, 239.8, 136, 240.4, 134.9, 240.7, 133.3, 240.7, 125.5, 240.4, 124.3,
    239.6, 114, 238.4, 109.5, 235.6, 104.4, 232.9, 100.8, 231.8, 100.1, 236.6, 93.7, 237.9, 90.5, 238.8, 90.1],
  [246, 143.6, 247.1, 143.3, 247.6, 142.6, 247.5, 139.2, 249.2, 138.5, 249.4, 138, 249.2, 136.7, 248, 134.4,
    246.6, 130.5, 246.6, 118.6, 246.9, 114.3, 247.5, 110.8, 248.5, 108.1],
  [139.7, 143.5, 140.4, 143.3, 141, 142, 141.9, 135.3, 142.4, 134.6, 144.2, 133.9, 144, 131.6, 142.6, 125,
    142, 119.8, 142, 114, 143.6, 107.4, 144.2, 102.4, 144.2, 96.7],
  [124.3, 98.7, 124.8, 99.6, 127.1, 109.3, 126.8, 112, 127.5, 116.1, 128, 122.7, 127.6, 131, 125.9, 137.4,
    125.2, 138, 124.4, 138, 122.5, 139.7, 120.5, 143.1],
  [83.9, 21.3, 86.2, 21.5, 87.5, 21.2, 91.7, 16, 93, 15.6, 96.4, 15.6, 99.2, 16.4, 102.4, 20.3, 104.4, 21.7,
    104.9, 23.1],
  [83.9, 21.3, 83, 20.3, 79.8, 20.1, 75, 21.7, 74.1, 22.4, 74.1, 24, 76.3, 26.5, 78.6, 27.7, 81.1, 27.9],
  [243.4, 63.8, 244.1, 65.1, 244.4, 69.5, 244.1, 78.4, 244.4, 80.2, 244.4, 86.9, 244.8, 90, 243.7, 94.8,
    243.2, 95.3],
  [220.6, 113.8, 220.4, 121.1, 219, 128.9, 216, 133.7, 214.8, 137.6, 213.5, 138.7, 211.4, 139.2, 210.8, 140.6],
  [135.5, 133.7, 135.8, 136.9, 135.6, 137.2, 134.8, 137.2, 133.3, 138.1, 132.8, 142.4, 132.1, 143.3, 131, 143.6],
  [135.5, 133.7, 136.2, 133.5, 136.7, 132.4, 136.7, 127.1, 137.2, 123.4, 137.1, 119.5, 136.5, 118.6, 135.8, 118.4],
  [220.6, 113.8, 219, 113.4, 218.5, 112.9, 216.4, 109.2, 215.8, 108.8, 213, 109.3, 208.7, 109.5],
  [135.5, 133.7, 134.8, 133.3, 134.2, 131.7, 134.2, 125.2, 134.8, 119.5, 134.9, 118.9, 135.8, 118.4],
  [220.6, 113.8, 220.8, 111.6, 220.4, 108.6, 215.3, 98.5, 214.6, 96, 214.4, 92.4],
  [104, 34.1, 105.4, 34.8, 106.8, 34.5, 108.6, 30.9, 110.2, 28.8, 111.1, 28.3],
  [124.3, 98.7, 124.3, 96.7, 122.5, 88.4, 122.1, 88.2, 122, 86.9, 120.4, 83.4],
  [133.9, 83.2, 136.9, 86.4, 138.5, 89.8, 138.7, 91.7, 137.6, 94.8, 137.4, 97.1],
  [248.5, 108.1, 247.8, 106.7, 245.2, 104.2, 244.6, 102.9, 243.4, 98.3, 243.2, 95.3],
  [104.9, 23.1, 108.1, 23.1, 109.9, 23.8, 110.9, 25.2, 111.1, 28.3],
  [243.4, 63.8, 243.9, 60.4, 243.7, 53.5, 243.6, 52.8, 242.7, 52.1],
  [238.8, 90.1, 239.6, 84.1, 240.9, 80.4, 241.6, 76.6, 241.1, 66.1],
  [238.8, 90.1, 239.6, 90.8, 240, 91.9, 242, 94.6, 243.2, 95.3],
  [239.3, 64.4, 239.6, 62.2, 241.4, 57.4, 241.8, 52.8, 242.7, 52.1],
  [205.9, 114, 205.5, 112.7, 205.7, 110.6, 206.8, 109.7, 208.7, 109.5],
  [105.2, 25.6, 107, 25.2, 108.1, 25.8, 108.3, 27.4, 107, 29.5],
  [243.4, 63.8, 242.3, 64.4, 242, 65.6, 241.1, 66.1],
  [94.9, 25.4, 93.3, 25.2, 92.1, 25.8, 89.2, 28.8],
  [135.8, 118.4, 136.2, 102.2, 136.5, 99.4, 137.4, 97.1],
  [239.3, 64.4, 240, 64.7, 240.2, 65.4, 241.1, 66.1],
  [205.9, 114, 208, 113.8, 208.5, 113.2, 208.7, 109.5],
  [83.9, 21.3, 83.6, 22.2, 82.1, 22.6],
  [104.9, 23.1, 104.5, 23.6, 102.4, 24.4],
  [77.5, 48.5, 78.4, 47.1, 78.2, 46.6],
  [77.9, 23.1, 79.8, 22.4, 82.1, 22.6],
  [240.2, 39.3, 242.1, 44.3, 242.7, 52.1],
  [72.5, 43.2, 74, 43.9, 75.4, 44.1],
  [85.5, 28.3, 86.9, 25.2],
  [104.5, 28.4, 104.5, 31.1],
  [82.1, 22.6, 81.1, 27.9],
  [137.4, 97.1, 144.2, 96.7],
  [83.2, 36.6, 79.3, 42],
];
// Forehead, muzzle, jaw, neck and chest: one stroke, drawn every frame because the jaw moves.
const HEAD = [
  81.1, 27.9, 81.2, 28.6, 80.9, 29.9, 78, 34.1, 74.3, 37.7, 68.6, 42.3, 68.4, 43.7, 69.9, 46.4, 70.2, 49.8,
  70.9, 50.5, 72, 50.5, 75.2, 53.3, 77.3, 53.3, 81.2, 51.7, 83.6, 51.4, 85, 51.4, 88.2, 52.3, 92.1, 52.3, 97.1, 50.5,
  105.1, 65.6, 108.1, 69.9, 108.8, 76.3, 110, 81.6, 114.1, 90.8, 116.1, 94, 117.9, 96, 122.1, 98.5, 124.3, 98.7
];
const EYE = [91.3, 31.9, 92.6, 29.6, 95.2, 28.4, 97, 29.3, 96.6, 31, 94.6, 31.9, 92.6, 31.6];
// throat: two walls and the way down between them
const GULLET_TOP = [101.4, 41.2, 104, 41.6, 108, 42.4, 111, 44, 114, 45.6, 117, 48.8, 120, 51.7, 123, 54.3, 126, 56.3, 129.5, 57.1, 133, 56.6];
const GULLET_LOW = [100.8, 46, 104, 46.7, 108, 48, 111, 50.2, 114, 53.3, 117, 57.6, 120, 61.1, 123, 63.5, 126, 65.9, 130, 67.5, 134, 69.1, 138.3, 71.9];
const SWALLOW = [102, 43.4, 106, 44.5, 110, 46.4, 114, 49.6, 117, 52.4, 120, 56.5, 123, 59.2, 126.5, 61.3, 131.5, 62.2];
// grass: [x, height] of every blade on the ground line
const GROUND = 144.8, GRASS_GREEN = '#00ed95';   // the hardware's green: the one colour here that is not from the display palette
const GRASS = [75.5, 3.6, 113.6, 3.6, 116.5, 5.2, 135.5, 3.6, 142.7, 5.2, 146.4, 3.6, 165.1, 3.6, 206.1, 3.6, 209.3, 5.2, 228.5, 5.2, 255.2, 5.2, 257.9, 3.6, 291.2, 3.6];
// stomach: a ring, open where the rings and the organ join it, full of cud.
// [x, y, colour, feedback at which it shows] of every bit: 0 blue, 1 ochre, 2 white, 3 orange. The
// first fourteen are the hardware's picture, there from the middle outwards by feedback 45; the rest
// come in between the columns as the feedback goes on up.
const SX = 177.2, SY = 67.8, SR = 25.5;
const BITS = [
  177.5, 62.5, 0, -9, 177.5, 73, 1, -9, 170.3, 67.3, 1, -9, 185, 67.3, 1, 3,
  170.3, 56.8, 2, 8, 185, 78, 2, 13, 185, 56.8, 0, 18, 170.3, 78, 0, 22,
  163.3, 62.5, 0, 26, 192.2, 73, 0, 30, 163.3, 73, 3, 33, 192.2, 62.5, 3, 36,
  177.5, 51.8, 1, 38, 177.5, 83.3, 3, 40,
  173.9, 59.6, 2, 58, 181.2, 64.9, 1, 62, 166.8, 64.9, 1, 66, 188.6, 70.1, 3, 70, 173.9, 70.1, 3, 76,
  181.2, 75.5, 0, 80, 188.6, 59.6, 2, 84, 166.8, 75.5, 3, 88, 181.2, 54.4, 0, 92,
];
const NB = BITS.length >> 2;
const BIT_R = new Float32Array(NB), BIT_A = new Float32Array(NB);   // where each bit sits round the middle
for (let i = 0; i < NB; i++) {
  BIT_R[i] = Math.hypot(BITS[i * 4] - SX, BITS[i * 4 + 1] - SY);
  BIT_A[i] = Math.atan2(BITS[i * 4 + 1] - SY, BITS[i * 4] - SX);
}
// gut: a meander from the stomach to her rear. Uprights at these x, between GUT_TOP and GUT_LOW.
const GUT_X = [210.5, 215.7, 220.9, 226.1, 231.3], GUT_TOP = 46.1, GUT_LOW = 59.2;
// round organ: centre and the half width of its six bars
const OX = 216.5, OY = 75.7, BARS = [3.8, 7.1, 8.3, 8.3, 7.1, 3.8];

// how far each point of HEAD follows the jaw: the chin fully, fading out along the jaw line to the throat
const NH = HEAD.length >> 1, JAW = new Float32Array(NH), HEAD_NOW = new Float32Array(HEAD.length);
{
  let nose = 0;
  for (let i = 1; i < NH; i++) if (HEAD[i * 2] < HEAD[nose * 2]) nose = i;
  for (let i = nose + 1; i < NH && HEAD[i * 2] < 97; i++) if (HEAD[i * 2 + 1] > 49.5) JAW[i] = unit((97.1 - HEAD[i * 2]) / 16);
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
  gut.moveTo(199.7, GUT_LOW);
  gut.arcTo(GUT_X[0], GUT_LOW, GUT_X[0], GUT_TOP, 2.2);
  for (let i = 0; i < n - 1; i++) {
    const y = i & 1 ? GUT_LOW : GUT_TOP, to = i & 1 ? GUT_TOP : GUT_LOW;
    gut.arcTo(GUT_X[i], y, GUT_X[i + 1], y, 2.6);
    gut.arcTo(GUT_X[i + 1], y, GUT_X[i + 1], to, 2.6);
  }
  gut.arcTo(GUT_X[n - 1], GUT_TOP, 240, GUT_TOP, 2.6);
  gut.lineTo(240, GUT_TOP);
}

/**
 * Big read-out centred on x, set like the hardware's: narrow figures and a 1 that is a bare stroke.
 * It lights up and grows while its encoder is being turned (h: 1 falling to 0).
 */
function readout(g, value, x, y, color, hot, h) {
  const str = String(Math.round(value)), n = str.length, k = 1 + 0.06 * h, size = 28 * k, fw = 14.2 * k, gap = 5.6 * k;
  const o = { size, color, w: 1.4, sx: fw / (0.72 * size) };
  let left = x + gap / 2;
  for (let i = 0; i < n; i++) left -= (gap + (str[i] === '1' ? 0 : fw)) / 2;
  for (let pass = 0; pass < 2; pass++) {
    let px = left;
    for (let i = 0; i < n; i++) {
      if (str[i] === '1') g.line(px, y - size / 2, px, y + size / 2, o.color, 1.4);
      else { g.text(str[i], px, y, o); px += fw; }
      px += gap;
    }
    if (h < 0.01) break;
    g.ctx.globalAlpha = h; o.color = hot;
  }
  g.ctx.globalAlpha = 1;
}

export default {
  /** Where the view writes OFF while the effect is bypassed: under the sideband sign. */
  offAt: [312.4, 28],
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

    const blue = g.enc(0, 'encBright'), ochre = g.enc(1), gold = g.enc(1, 'encBright'), orange = g.enc(3);
    const hide = pal.slate, wall = pal.dark;
    const INK = [blue, gold, pal.white, orange];

    // the pips turn with the sound (or while the dial is turned) and coast down
    spin += (0.09 * Math.sqrt(hz) * TAU * Math.max(act, hl[0]) * up * Math.max(0.35, 1 - both) - spin) * (1 - Math.exp(-dt / 0.3));
    turn += spin * dt; if (turn > TAU * 64) turn -= TAU * 64; else if (turn < -TAU * 64) turn += TAU * 64;
    gulp += dt * (14 + 30 * fed) * unit(fed * 4); if (gulp > 1160) gulp -= 1160;
    pass += dt * (26 + 40 * (1 - d01)) * act; if (pass > 1e6) pass = 0;
    shake += dt * TAU * (0.6 + 5 * f01); if (shake > TAU * 64) shake -= TAU * 64;
    swing += dt * TAU * 0.8; if (swing > TAU * 64) swing -= TAU * 64;
    // cud: round the stomach with the level, a lurch at every repeat; the two sets of columns go the
    // way of their sideband. Once it is quiet (and no dial is showing the way) it settles where it was.
    const awake = Math.max(act, hl[1], hl[3]), rate = TAU * (0.12 + 0.5 * (1 - d01)) * Math.max(0.45 * act + 1.6 * punch, 0.5 * hl[1], 0.5 * hl[3]);
    const home = (1 - unit(awake * 6)) * (1 - Math.exp(-dt / 0.6));
    orbitA += rate * (2 * sb - 1 + both) * dt; orbitA -= (orbitA - Math.round(orbitA / TAU) * TAU) * home;
    orbitB += rate * (2 * sb - 1 - both) * dt; orbitB -= (orbitB - Math.round(orbitB / TAU) * TAU) * home;
    if (orbitA > TAU * 64 || orbitA < -TAU * 64) orbitA %= TAU;
    if (orbitB > TAU * 64 || orbitB < -TAU * 64) orbitB %= TAU;
    glint += dt * (2.5 + 6 * (1 - d01)) * (0.4 * act + punch); if (glint > 6) glint -= 6;
    top += dt * TAU * (0.25 + 2.2 * Math.pow(1 - d01, 1.5)); if (top > TAU * 64) top -= TAU * 64;

    // every note rocks her on her feet; feedback keeps her swaying
    let sway = c.spring('cw.sw', a.kick * 4 * (0.4 + fb) + act * fb * 2 * Math.sin(swing), 1.7, 0.5 - 0.38 * fb);
    sway = sway > 5 ? 5 : sway < -5 ? -5 : sway;
    const sh = sway / 130;

    // left: frequency dial, delay, feedback
    g.text('FREQ', 17, 11, { size: 9, color: blue, w: 1.4, spacing: 1.4, sx: NARROW });
    const dx = 30, dy = 38.3;
    for (let i = 0; i < 5; i++) {
      const an = Math.PI + (Math.PI * i) / 4, cs = Math.cos(an), sn = Math.sin(an);
      g.line(dx + cs * 13.2, dy + sn * 13.2, dx + cs * 16.8, dy + sn * 16.8, hide, 1.5);
    }
    const na = Math.PI * (1 + c.spring('cw.fq', f01, 5, 0.6));
    g.line(dx, dy, dx + Math.cos(na) * 16.5, dy + Math.sin(na) * 16.5, blue, 1.6 + 0.5 * hl[0]);
    g.circle(dx, dy, 2.2 + 0.7 * hl[0], blue, { fill: true });
    g.text('DELAY', 14, 55, { size: 9, color: hl[1] > 0 ? gold : ochre, w: 1.4, spacing: 1.4, sx: NARROW });
    readout(g, p.delay, 29.5, 80.3, gold, pal.white, hl[1]);
    g.text('FDBACK', 11, 108.8, { size: 9, color: hl[2] > 0 ? pal.light : hide, w: 1.4, spacing: 1.4, sx: NARROW });
    readout(g, p.feedback, 29.5, 133.2, pal.white, '#ffffff', hl[2]);

    // right: the sideband sign and its ladder, lit from the bottom (lower sideband) upwards
    const sign = hl[3] > 0 ? g.enc(3, 'encBright') : orange;
    g.rect(258.8, 7.1, 53.6, 13.5, sign, { w: 1.3 });
    g.text('SIDEBAND', 285.6, 13.8, { size: 9, color: sign, w: 1.4, spacing: 1.4, align: 'center', sx: NARROW });
    const lit = Math.round(sb * 10);
    for (let i = 0; i < 10; i++) {
      const y = 110.7 - i * 5.68;
      if (i < lit) g.line(286, y, 294.8, y, orange, 1.5); else g.line(286.8, y, 294, y, pal.purple, 1);
    }

    // meadow
    g.line(58.4, GROUND, 308, GROUND, GRASS_GREEN, 1.6);
    for (let i = 0; i < GRASS.length; i += 2) g.line(GRASS[i], GROUND, GRASS[i] + sway * 0.2, GROUND - GRASS[i + 1], GRASS_GREEN, 1.4);

    // the cow leans from her feet
    ctx.save();
    ctx.transform(1, 0, -sh, 1, sh * GROUND, 0);
    // she chews while the loop rings: the jaw drops and slides, harder with more feedback
    const bite = c.ease('cw.ch', act > 0.03 ? 0.45 + 0.55 * fb : 0, 0.25);
    if (bite > 0.01) { chew += dt * TAU * (1.2 + 1.3 * fb); if (chew > TAU * 64) chew -= TAU * 64; } else chew = 0;
    const drop = bite * 2.6 * (0.5 - 0.5 * Math.cos(chew)), slide = bite * 1.1 * Math.sin(chew);
    for (let i = 0; i < NH; i++) { HEAD_NOW[i * 2] = HEAD[i * 2] + slide * JAW[i]; HEAD_NOW[i * 2 + 1] = HEAD[i * 2 + 1] + drop * JAW[i]; }
    ctx.strokeStyle = hide; ctx.lineWidth = 1.35; ctx.stroke(cow);
    ctx.beginPath(); through(ctx, HEAD_NOW); ctx.stroke();
    // the eye blinks now and then and widens at a hit
    const b1 = t % 4.7, b2 = t % 11.3;
    if (b1 < 0.12 || (b2 > 5 && b2 < 5.11)) g.line(91.6, 31.4, 96.6, 29.8, blue, 1.2);
    else {
      ctx.fillStyle = blue; ctx.fill(eye);
      if (a.kick > 0.05) { ctx.strokeStyle = blue; ctx.lineWidth = a.kick; ctx.stroke(eye); }
    }

    // throat: what she is fed on its way in
    ctx.strokeStyle = wall; ctx.lineWidth = 1.3; ctx.stroke(walls);
    ctx.lineCap = 'butt'; ctx.setLineDash(GULP); ctx.lineDashOffset = -gulp;
    ctx.strokeStyle = blue; ctx.lineWidth = 1.5; ctx.stroke(swallow);
    ctx.setLineDash(SOLID); ctx.lineDashOffset = 0; ctx.lineCap = 'round';
    g.poly([131.2, 59.5, 135.2, 62.3, 131.2, 65], blue, { fill: true });

    // upper ring: the delay. Its white core is a hoop spinning on its upright axis (seen from the side
    // it narrows to a line and opens again), faster the shorter the loop; every attack and repeat lights it
    g.circle(149.6, 55.2, 9.7, gold, { w: 1.9 + 0.4 * hl[1] });
    ctx.beginPath(); ctx.ellipse(149.4, 55.6, 6.7 * Math.abs(Math.cos(top)), 6.7, 0, 0, TAU);
    ctx.strokeStyle = punch > 0.3 ? '#ffffff' : pal.white; ctx.lineWidth = 1.3 + 0.9 * punch; ctx.stroke();
    g.line(147.7, 65.6, 147.7, 69.2, gold, 1.4); g.line(150.8, 65.6, 150.8, 69.2, gold, 1.4);
    // lower ring: the frequency shifter
    g.circle(149.1, 78.9, 9.8, blue, { w: 1.2 + 0.5 * hl[0] });
    for (let k = 0; k < 4; k++) {
      const an = turn + (k - 1) * (TAU / 4);
      g.circle(149.4 + Math.cos(an) * 4.6, 78.6 + Math.sin(an) * 4.6, 2.1, k === 0 ? g.enc(0) : k === 1 ? pal.white : k === 2 ? orange : gold, { fill: true });
    }
    g.line(158.9, 77.8, 163.2, 77.8, blue, 1.2); g.line(158.9, 80.7, 163.2, 80.7, blue, 1.2);

    // stomach: the delay loop and the cud going round in it
    g.arc(SX, SY, SR, 229 * DEG, 332.5 * DEG, wall, 1.3);
    g.arc(SX, SY, SR, -13.5 * DEG, 6 * DEG, wall, 1.3);
    g.arc(SX, SY, SR, 16 * DEG, 132.5 * DEG, wall, 1.3);
    g.line(202.6, 70.4, 207, 71.9, wall, 1.3); g.line(201.7, 74.8, 207, 73.5, wall, 1.3);
    const wild = Math.max(act, hl[0]) * (0.3 + 2.2 * f01);
    ctx.lineCap = 'butt'; ctx.lineWidth = 1.5;
    for (let i = 0; i < NB; i++) {
      const al = unit((fbE - BITS[i * 4 + 3]) / 5);
      if (al < 0.02) continue;
      // columns take turns between the two orbits; a wide shift pushes every bit in and out of its own
      const set = Math.round((BITS[i * 4] - 163.3) / 7.2) & 1, an = BIT_A[i] + (set ? orbitB : orbitA) + wild * 0.03 * Math.sin(shake * 1.7 + i * 5.1);
      let r = BIT_R[i] + wild * Math.sin(shake + i * 2.4);
      r = r < 0 ? -r : r > 20.5 ? 20.5 : r;
      const x = SX + Math.cos(an) * r, y = SY + Math.sin(an) * r;
      ctx.globalAlpha = al; ctx.strokeStyle = INK[BITS[i * 4 + 2]];
      ctx.beginPath(); ctx.moveTo(x, y - 2.7); ctx.lineTo(x, y + 2.7); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'round';

    // gut: swells with the level; every pass sends a bright stretch along it, closer together with more feedback
    ctx.strokeStyle = orange; ctx.lineWidth = 1.5; ctx.stroke(gut);
    if (act > 0.02) {
      ctx.globalAlpha = act; ctx.strokeStyle = g.enc(3, 'encBright'); ctx.lineWidth = 1.5 + 1.4 * act * act; ctx.stroke(gut);
      PASS[1] = 34 - 24 * fbE / 99;
      ctx.setLineDash(PASS); ctx.lineDashOffset = -pass;
      ctx.strokeStyle = pal.white; ctx.lineWidth = 1.1; ctx.stroke(gut);
      ctx.setLineDash(SOLID); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    }
    // round organ: blue bars for the lower sideband, orange ones for the upper; the glint climbs
    // with the upper sideband and sinks with the lower, as the repeats do in pitch
    g.circle(OX, OY, 9.9, sign, { w: 1.6 });
    const low = Math.round((1 - sb) * 6);
    for (let i = 0; i < 6; i++) {
      const y = OY - 6.9 + i * 2.75;
      g.line(OX - BARS[i], y, OX + BARS[i], y, i < low ? blue : orange, 1.4);
      if (act > 0.02) {
        let du = Math.abs(i - (6 - glint)), dd = Math.abs(i - glint);
        du = du > 3 ? 6 - du : du; dd = dd > 3 ? 6 - dd : dd;
        const shine = act * (sb * unit(1 - du) + (1 - sb) * unit(1 - dd));
        if (shine > 0.03) { ctx.globalAlpha = shine; g.line(OX - BARS[i], y, OX + BARS[i], y, '#ffffff', 1.4); ctx.globalAlpha = 1; }
      }
    }
    ctx.restore();
  },
};
