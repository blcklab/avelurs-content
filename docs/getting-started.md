# Run Skuld locally

You need Node.js (a current LTS release) and a separate Anyo World Loader checkout with the observatory, character pose, shared Web Surface state, dusk lights and universal celestial-body capabilities. This content repository has no npm dependencies or build step.

From the content root:

```bash
npm test
npm run dev
```

The local server listens at `http://127.0.0.1:4174/`. Start the Loader separately, normally on port 4173, then use the local landing page's WebGL2 or WebGPU link. Alternatively, pass `?registryRoot=http://127.0.0.1:4174/` to the Loader URL.

The desktop and project catalog also have browser previews under `web-surface/desktop/` and `web-surface/tessiox-wall/`.

## Update content

Edit `manifest.json` for project information and media, or `about.md` for the biography. Keep existing paths and project IDs stable so both portfolio experiences can consume them. The biography headings are shared with the 2D site; its popup uses a presentation adapter. World changes belong in `world.anyo.json` and its referenced assets.

The tests cover static paths, resource availability, catalog safety, Web Surface configuration and astronomy contracts. They are not a replacement for browser/GPU testing.

See [publishing](publishing.md) before using a public host.

For background music and its theme configuration, see [Music in Skuld](music.md).
