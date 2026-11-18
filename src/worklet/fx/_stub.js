// Placeholder effect (bypass). Also documents the effect contract.
//
//   class Fx {
//     constructor(sr)
//     process(L, R, n, p, ctx)                   // process n samples IN PLACE (stereo)
//     reset()                                    // optional: clear delay lines when (re)enabled
//   }
//   p = effect parameters {id: value} in display units; ctx = { sr, bpm, time }
//   The same class is used as a patch effect (synth / drum) and as the master effect in the mixer.
export default class StubFx {
  constructor(sr) { this.sr = sr; }
  process() {}
  reset() {}
}
