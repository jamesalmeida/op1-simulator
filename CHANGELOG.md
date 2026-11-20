# Changelog

## Unreleased

### Added

- The simulator itself: a browser OP-1 field with synth and drum engines, envelopes, effects, LFOs, sequencers, a four-track tape and a mixer, driven by an AudioWorklet.
- Displays for every engine, effect, LFO and sequencer, drawn from the hardware and the field guide, with animated screens for CWO, Spring, Digital and Dr Wave.
- A computer-keyboard shortcut sheet in the toolbar.
- A book button in the toolbar that opens teenage engineering's OP-1 field user guide PDF in a new tab.
- Offline use: the app installs as a web app and a service worker precaches it.

### Changed

- The CWO screen was redrawn to follow the OP-1 field guide rather than the original OP-1: frequency dial and delay on the left, feedback and the sideband ladder on the right, a green meadow and a cow traced from the guide. Each stomach answers to one encoder, and the animation follows the effect's output.
- The Spring screen's coils now stand up from the line with arcs underneath, as on the hardware, and the lower spring's end blocks are solid orange.
- The Digital and Dr Wave screens share one pop-up laid out and coloured from the field guide; Digital's links stay straight at usual settings and only fold into stairs over the top part of the digitalness range.

### Fixed

- Key-to-sound latency: the audio engine now requests the smallest output buffer the browser allows.
