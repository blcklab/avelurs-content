# SKULD — Performance Edition, pass 1 (revision 37)

Base: supplied `portfolio-content(1).zip`, world revision 36. The Loader, engines and 2D portfolio do not change. This is a shared content budget, not automatic device-specific quality selection. All 379 top-level world entities remain; collision, positions, interaction, astronomy, materials and audio behavior are unchanged. Original 2D avatar, all project files and web-surface app code remain byte-identical.

## Measured asset budgets

| Metric | Original | Pass 1 |
|---|---:|---:|
| Declared world asset bytes | 88.21 MiB | 56.10 MiB |
| GLB model bytes | 84.39 MiB | 52.27 MiB |
| Imported triangle estimate (per authored model instance) | 1,275,838 | 862,774 |
| Unique model embedded texture pixels, hypothetical RGBA8 bytes | 573.50 MiB | 137.00 MiB |
| World default avatar bytes | 16.23 MiB | 11.29 MiB |
| World avatar hypothetical RGBA8 texture bytes | 92.25 MiB | 44.25 MiB |
| Grass triangles per instance | 30,752 | 7,804 |
| Bonfire particle capacity | 188 | 94 |

Textures: 68 embedded images in nine static GLBs and four in the new world avatar were resized, retaining PNG/JPEG encodings, transparency and original material references. Smaller props use a 512px maximum dimension; other resized models and avatar use 1024px. Grass uses spatially stratified sampling (1,943 of 7,680 cards retained, plus the original ground primitive). All retained grass triangles and attributes are from the original model; bounds are unchanged. No mesh/texture compression extension or new runtime decoder is introduced. Original avatar is still used by the portfolio; a separate world-only VRM is selected via assets/avatars/avatars.json. Preserve source rights, embedded VRM metadata and model attribution. The original publishing-rights warnings remain in docs/publishing.md.

## World budgets

- Shadow map 2048 → 1024; anisotropy 8 → 4; sky texture 1536×768 → 768×384.
- Tessiox 1920×1080 → 1280×720; desktop surface 1280×720 → 960×540.
- Animated BLCKLAB sign 1536×576 → 768×288; interactive editors 1536×576 → 1152×432. All three update at 12 rather than 24 FPS. Existing app input conversion scales to its logical coordinates.
- Bonfire capacities halved; rates and bursts reduced to around 60%.

## Validation and acceptance

`node scripts/test-performance.mjs` checks the revision, world budgets, GLB headers, index bounds, model triangle estimate and world avatar catalog. Offline comparative checks also verified all non-image buffer views and all other glTF JSON metadata for texture-only changes, image decoding, alpha presence, retained original grass triangles and bounds, and unchanged world content outside approved budget fields.

Existing root catalog, Pages path simulation, glass input, BLCKLAB sign and music tests pass. Two existing content assertions already fail on the original ZIP: observatory expects lunar offset -29 but content is -16; profile popup expects the old hobbies wording without anime. These are not changed by optimization. The optional shared lighting bridge test needs the Loader repository. Actual browser/mobile visual quality, frame rate, memory consumption and loading latency are not yet measured; check both WebGL2 and WebGPU if available. Test avatar motions and poses, grass density, sign input, astronomy, shadows and music on the phone before committing/public deployment. Texture estimates exclude mipmaps and do not measure GPU allocation.

## Remaining work

General mesh decimation of divergence meter, ceiling panels, bed and coffee machine is deferred: a suitable simplifier was unavailable and visual fidelity cannot be verified here. These are still heavy. No changes to the Loader; after device testing, consider safe mesh decimation, draw-call reduction, automatic device profiles and progressive loading. Revert this isolated content commit to roll back, including the new VRM file. Keep the original ZIP outside the deployed repository.
