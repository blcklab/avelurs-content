# World layout

The pavilion uses metres and a Y-up coordinate system. Its footprint is approximately 16 × 13.2 m, with floor surfaces at Y=0, 4 and 8 m. The surrounding terrain is 76 × 82 m. The roof and upper floor are built from separate slabs around the staircase opening so the stairwell remains traversable.

| Area | What you will find |
| --- | --- |
| Ground floor | Workspace, desktop display, project glass, formulas and AE86 |
| Second floor | Bed, air conditioning, sword display and BLCKLAB lettering |
| Rooftop | Observatory telescope, wooden bench, coffee table and two street lamps |
| Outdoors | Tree, outer grass border, bonfire with three seats, six garden lamps and transmutation circle |

## Editing the scene

`world.anyo.json` is the current authored scene, including geometry, materials, model references, lights, collisions and interactions. Model entities refer to named entries in `assets`; geometry and material references work similarly. Keep resource IDs stable when changing an existing object. Check its collision and interaction proxy as well as its visible placement.

The rooftop and garden lights have paired model and point-light entities. When moving one, also move the other. The telescope, bed and seats have separate invisible interaction boxes, so placement adjustments must include their corresponding proxies and pose anchors.

Run `npm test` after edits and check the scene visually in the Loader. The pavilion is a virtual environment, not a construction drawing.
