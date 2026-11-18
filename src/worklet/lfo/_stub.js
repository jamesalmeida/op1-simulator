// Placeholder lfo (no modulation). Also documents the lfo contract.
//
//   class Lfo {
//     constructor(sr)
//     noteOn(vel, ctx)                           // optional: a key was pressed (vel 0..1)
//     process(n, p, ctx, sink)                   // called once per block (n frames); push modulation into sink
//     value                                      // last output -1..1, shown on screen
//   }
//   sink.param(mod, enc, amount)   modulate the parameter that encoder `enc` (0..3) edits on module
//                                  mod ('engine' | 'env' | 'fx'); amount is a fraction of its full range (-1..1)
//   sink.pitch(semitones)          add to the pitch of all voices
//   sink.amp(gain)                 multiply the instrument output (1 = unchanged)
//   ctx = { sr, bpm, time, beat, sensors: {ax, ay, az, gx, gy, gz}, inputLevel, envLevel, vel, cc: Float32Array(128) }
export default class StubLfo {
  constructor(sr) { this.sr = sr; this.value = 0; }
  noteOn() {}
  process() {}
}
