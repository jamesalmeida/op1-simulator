# OP-1 Simulator

An OP-1 simulator: a pocket synthesizer with a four-track tape recorder, played in your browser. It is an unofficial homage to Teenage Engineering's OP-1 Field and is not affiliated with or endorsed by Teenage Engineering.

## Run locally

From this directory:

```sh
python3 -m http.server
```

Then open [http://localhost:8000/](http://localhost:8000/) in a browser. The app uses an AudioWorklet, which browsers only load over `http(s)`, not from a `file://` URL.
