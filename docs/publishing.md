# Publishing the portfolio

The content is designed for static hosting, but the full working archive is not cleared for public redistribution. GitHub Pages exposes the actual asset files, not just the rendered world. A private repository is not a substitute for a private site if Pages is publicly accessible.

## Assets to resolve before publishing

| Asset | What needs review |
| --- | --- |
| `assets/avatars/avelurs.vrm` | Embedded VRM metadata says author-only use, redistribution prohibited and commercial use disallowed. Confirm rights to all constituent avatar assets and change the distribution policy only if authorized, or replace the model. |
| `assets/animations/{full-body,peace,shoot,spin,model-pose,squat}.vrma` | The included pixiv motion-pack terms prohibit redistributing extractable motions without permission. These are still used by the 2D portfolio hero. Obtain permission or replace them. |
| `assets/animations/{idle,walk,jump}.vrma` | Used by the 3D world. Museum source is recorded, but redistribution terms are not established by the supplied metadata. Confirm permission. |
| `assets/models/ceiling-ceiling-l1-*.glb`, `realistic_grass.glb` | The source metadata identifies Sketchfab Standard licensing. Do not assume that raw downloadable model files or derived meshes can be published. Obtain appropriate permission or replace. |
| `assets/models/divergence-meter-steinsgate.glb` | CC BY-NC-SA 4.0 in the supplied metadata; confirm noncommercial scope, attribution and share-alike requirements, and underlying character/franchise rights. |
| `assets/models/tensa-zangetsu.glb`, `assets/images/transmutation-circle.png`, `assets/materials/tsukuyomi-albedo.webp` | Franchise-inspired content; the sword's model metadata says CC BY 4.0, but underlying rights and the supplied images' redistribution permission are not established. |
| `assets/images/einstein.webp`, project artwork, signature, formulas, screenshots and videos | Confirm image/media source rights and that any private material is suitable for public release. |

| `assets/audio/moonlight-sonata.mp3` | Supplied CC BY-NC 4.0 notice; confirm the notice applies to the exact recording (embedded all-rights-reserved comment), and confirm noncommercial use. See [music credits](music.md). |
| Again — YUI cover (SoundCloud) | Only a public permalink is stored; no recording is redistributed. Respect the uploader’s embedding settings and SoundCloud terms. See [music credits](music.md). |

The remaining third-party model credits and license declarations are in [model credits](../assets/models/ATTRIBUTION.md). Preserve attribution and comply with any license-specific terms. The project does not assign a blanket open-source license to third-party assets. The included motion-pack license text remains unchanged.

Review the configured observer location as well; publish only if you are comfortable exposing it. This inventory is based on supplied files, not an independent rights clearance.

## Hosting after clearance

1. Commit the approved content to a repository. Enable GitHub Pages from the default branch, root directory. The `.nojekyll` file is already included.
2. Use the deployed root URL for the 2D portfolio's `VITE_PORTFOLIO_CDN_BASE` and for the Loader's `registryRoot` query parameter. The latter should end with `/`.
3. Test both experiences, including the avatar, project media, Web Surfaces, observatory controls and both graphics backends. Host caches may delay content updates.

A personal GitHub profile README appears when a nonempty root `README.md` is in a public repository named exactly after your username. The profile text can be published separately now, without any world binaries. If you later host content in that same repository, update both consumers to the new root URL. For an organization profile, use GitHub's organization profile repository convention instead.

Do not make an existing repository public until its entire Git history has been reviewed. Deleting restricted assets in a new commit does not remove them from earlier commits. A fresh repository containing only cleared files is the simplest approach.
