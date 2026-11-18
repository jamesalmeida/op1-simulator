// Placeholder drum engine: 24 decaying sine/noise hits. Also documents the drum engine contract.
//
//   class DrumEngine {
//     constructor(sr)
//     noteOn(key, vel, p, ctx)                   // key 0..23 (musical keyboard index)
//     noteOff(key, p, ctx)
//     process(outL, outR, n, p, ctx)             // OVERWRITE n samples with the sum of all sounding hits
//   }
//   p   = engine parameters {id: value}; ctx = { sr, bpm, time, env: {drum envelope params}, patch, sample, input }
import { Noise } from '../dsp/util.js';

export default class StubDrum {
  constructor(sr) {
    this.sr = sr; this.noise = new Noise(7);
    this.amp = new Float32Array(24); this.ph = new Float32Array(24); this.f = new Float32Array(24);
  }
  noteOn(key, vel) { this.amp[key] = vel; this.ph[key] = 0; this.f[key] = 60 * Math.pow(2, key / 6); }
  noteOff() {}
  process(outL, outR, n) {
    outL.fill(0, 0, n);
    for (let k = 0; k < 24; k++) {
      let a = this.amp[k]; if (a < 1e-4) continue;
      let ph = this.ph[k]; const inc = this.f[k] / this.sr, dec = Math.exp(-1 / (0.12 * this.sr));
      for (let i = 0; i < n; i++) {
        ph += inc; if (ph >= 1) ph -= 1;
        outL[i] += (Math.sin(ph * 6.2831853) * 0.7 + this.noise.next() * 0.15 * (k / 24)) * a * 0.6;
        a *= dec;
      }
      this.amp[k] = a; this.ph[k] = ph;
    }
    for (let i = 0; i < n; i++) outR[i] = outL[i];
  }
}
