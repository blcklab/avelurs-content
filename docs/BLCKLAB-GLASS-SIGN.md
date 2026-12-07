# BLCKLAB glass sign

The second-floor glass carries an animated BLCKLAB wordmark. It reads normally from outside and appears mirrored from inside, like lettering on real glass. Click the sign from either side to open readable lighting controls. Choose individual letter colors, palettes, effects, direction, speed, brightness and glow. Done or Escape closes the controls.

## How it works

A double-sided display renders the wordmark. Two transparent, front-facing editor surfaces share the same application and `blcklab-lighting` session channel. The Loader relays settings between those surfaces; all three stay in sync. Settings are not persisted across world sessions or shared between visitors.

The canvas adapter uses RGBKun 1.0.0 color and timing helpers with local palette fallbacks. The texture updates are capped at 24 FPS. Older Loaders can display the fallback sign but require the shared-state capability to edit it.

The application lives in `web-surface/blcklab-sign/` and `web-surface/blcklab-sign-display/`. Run `npm test` to check the content contracts. To exercise the client and host bridge against a matching Loader checkout, run:

```bash
node scripts/test-shared-lighting-bridge.mjs /path/to/anyo-world-loader
```

Check actual pointer input and visual synchronization in the browser as well.
