// Placeholder synth voice: band-limited saw through a gentle low-pass. Also documents the voice contract.
//
//   class Voice {
//     static polyphony = 8;                      // optional: maximum simultaneous voices for this engine
//     constructor(sr)
//     noteOn(freq, vel, p, ctx)                  // start (ctx.legato === true -> glide, do not reset phase/envelopes)
//     noteOff(p, ctx)                            // key released (the host handles the amp envelope release)
//     render(outL, outR, n, freq, p, ctx)        // OVERWRITE n samples. freq can change every block
//   }
//   p   = this engine's parameters {id: value} in display units, already modulated by the lfo
//   ctx = { sr, bpm, time, legato, sample: {L, R, sr, length} | null, input: [L, R], vel, note }
//   Optional static `Voice.Post` (class with constructor(sr) and process(L, R, n, p, ctx)) runs once on the
//   summed voices, before the patch effect. The host applies the amp envelope and key velocity as gain;
//   an engine may additionally use `vel` for timbre.
import { polyBlep } from '../dsp/util.js';

export default class StubVoice {
  constructor(sr) { this.sr = sr; this.ph = 0; this.z = 0; this.vel = 1; }
  noteOn(freq, vel, p, ctx) { this.vel = vel; if (!ctx.legato) { this.ph = 0; this.z = 0; } }
  noteOff() {}
  render(outL, outR, n, freq) {
    const dt = freq / this.sr, a = Math.min(1, (6.283 * Math.min(freq * 6, 9000)) / this.sr);
    let ph = this.ph, z = this.z;
    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      const saw = 2 * ph - 1 - polyBlep(ph, dt);
      z += a * (saw - z);
      outL[i] = outR[i] = z * 0.4;
    }
    this.ph = ph; this.z = z;
  }
}
