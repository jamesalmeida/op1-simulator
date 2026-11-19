// The pop-up that slides in from the right while an encoder is touched or turned on the Digital and
// Dr Wave screens, laid out as in the OP-1 field guide (pages 11 and 13): a light panel holding the
// parameter name on a coloured plate, the value on black, and the encoder drawn from above: a
// coloured cap on a gray body, a light shaft and a dish around its foot.

const X = 263.8, Y = 9.2, W = 46.7, H = 134.8;
const DISH = '#7c858d', SHAFT = '#b8bab5', COLLAR = '#888e95';
const TAU = Math.PI * 2;

/**
 * slide: 0 (off screen) to 1 (in place). lines: the name, one or two lines. value: the value text.
 * plate and ink: the name plate's colour and its text colour.
 */
export function encoderPopup(g, slide, enc, lines, value, plate, ink) {
  const P = g.pal, c = g.ctx, x = X + (1 - slide) * (322 - X), cx = x + W / 2;
  g.rect(x, Y, W, H, P.white, { fill: true, r: 4.5 });

  // name plate
  g.rect(x + 3, Y + 3, W - 6, 40.8, plate, { fill: true, r: 2.5 });
  let size = 7.5;
  for (const s of lines) size = Math.min(size, (7.5 * (W - 9)) / g.textWidth(s, 7.5));
  for (let i = 0; i < lines.length; i++) {
    g.text(lines[i], cx, Y + 22 + (i - (lines.length - 1) / 2) * 11, { size, color: ink, align: 'center', w: 1 });
  }

  // value
  g.rect(x + 3, Y + 47.1, W - 6, 26.7, '#000', { fill: true, r: 2.5 });
  g.text(value, cx, Y + 60.3, { size: 15, color: P.white, align: 'center' });

  // dish: a crescent under the encoder, thickest at the front
  c.fillStyle = DISH; c.beginPath();
  c.ellipse(cx, 121.5, 19, 16.5, 0, 0, Math.PI);
  c.ellipse(cx, 121.5, 19, 14.5, 0, Math.PI, 0, true);
  c.fill();
  // shaft and the dark collar where it meets the body
  c.fillStyle = SHAFT; c.fillRect(cx - 9.2, 122, 18.4, 12.5);
  c.fillStyle = COLLAR; c.beginPath(); c.ellipse(cx, 123.6, 9.3, 5, 0, 0, TAU); c.fill();
  // body, its bottom edge rounded, and its light top
  c.fillStyle = P.light; c.beginPath();
  c.ellipse(cx, 121.5, 11.85, 4.5, 0, 0, Math.PI);
  c.lineTo(cx - 11.85, 103.5); c.lineTo(cx + 11.85, 103.5); c.closePath(); c.fill();
  c.fillStyle = P.white; c.beginPath(); c.ellipse(cx, 103.5, 11.85, 7.5, 0, 0, TAU); c.fill();
  // cap: a short cylinder in the encoder's colour with a lit rim
  c.fillStyle = g.enc(enc, 'encDim'); c.beginPath();
  c.ellipse(cx, 101.3, 9.3, 6.3, 0, 0, Math.PI);
  c.lineTo(cx - 9.3, 98.4); c.lineTo(cx + 9.3, 98.4); c.closePath(); c.fill();
  c.fillStyle = g.enc(enc); c.beginPath(); c.ellipse(cx, 98.4, 9.3, 6.3, 0, 0, TAU); c.fill();
  c.strokeStyle = g.enc(enc, 'encBright'); c.lineWidth = 1.2;
  c.beginPath(); c.ellipse(cx, 98.4, 8.9, 5.9, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
}
