// Placeholder sequencer: plays keys straight through. Also documents the sequencer contract.
//
//   class Seq {
//     constructor(sr)
//     setData(data) / getData()                  // persistent JSON data (patterns, recorded notes ...)
//     keyDown(note, vel, out, clk) / keyUp(note, out, clk)   // musical keyboard while this sequencer is selected
//     process(n, p, clk, out)                    // once per block; emit notes through `out`
//     command(name, args, out)                   // UI actions from the sequencer screen (optional)
//     view()                                     // small JSON for the screen (current step etc.)
//     dirty                                      // set true when data changed; host posts {evt:'seqData'} and clears it
//     stop(out)                                  // release everything this sequencer is holding
//   }
//   out.noteOn(note, vel, offset = 0) / out.noteOff(note, offset = 0)   offset in frames inside this block
//   clk = { bpm, running, beat (float quarter notes at block start), beatInc (quarter notes per frame), sr }
//   p   = sequencer parameters {id: value}
export default class StubSeq {
  constructor(sr) { this.sr = sr; this.dirty = false; this.held = new Set(); }
  setData() {}
  getData() { return null; }
  keyDown(note, vel, out) { this.held.add(note); out.noteOn(note, vel); }
  keyUp(note, out) { this.held.delete(note); out.noteOff(note); }
  process() {}
  command() {}
  view() { return null; }
  stop(out) { for (const n of this.held) out.noteOff(n); this.held.clear(); }
}
