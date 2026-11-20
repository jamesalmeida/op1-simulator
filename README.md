# OP-1 Simulator

An OP-1 simulator: a pocket synthesizer with a four-track tape recorder, played in your browser. It is an unofficial homage to Teenage Engineering's OP-1 Field and is not affiliated with or endorsed by Teenage Engineering.

## What's in it

- **Synth and drum engines** from the field: CLUSTER, DIGITAL, DIMENSION, DNA, DR WAVE, DSYNTH, FM, PHASE, PULSE, SAMPLER, STRING, VOLTAGE and VOCODER for synth, and DRUM and DBOX for drums, each with factory presets.
- **Envelopes, effects, LFOs and sequencers**: CWO, Delay, Grid, Mother, Nitro, Phone, Punch, Spring and Terminal effects; six LFOs; and the Arpeggio, Endless, Finger, Hold, Pattern, Sketch and Tombola sequencers.
- **Four-track tape**: record, play and stop, with a mixer for the four tracks and the instrument.
- **Displays drawn to match the OP-1 field**, including animated screens for CWO, Spring, Digital and Dr Wave. The cow ruminates with the CWO's output, the Spring coils wind, and Digital's links fold into stairs at high digitalness.
- **Toolbar help**: a computer-keyboard shortcut sheet (the Z row plays the lower octave and the Q row the upper one) and a book button that opens teenage engineering's OP-1 field user guide PDF in a new tab.

It installs as a web app and works offline after the first load: a service worker precaches the app.

## Run locally

From this directory:

```sh
python3 -m http.server
```

Then open [http://localhost:8000/](http://localhost:8000/) in a browser. The app uses an AudioWorklet, which browsers only load over `http(s)`, not from a `file://` URL.

Click or tap the instrument first to let the browser start audio. The audio engine asks for the smallest output buffer the browser will give it, to keep key-to-sound latency down.
