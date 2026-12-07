# Inside Skuld

Skuld is a personal workspace, not a game with objectives. I wanted a quiet place to explore my projects, experiment with browser graphics, and watch the sky change.

The ground floor contains the desk, desktop portfolio, AE86 and interactive project wall. The second floor is a quieter room with a bed and a glass BLCKLAB sign. The rooftop is an open observation deck with a telescope, bench and coffee corner. Outside, the bonfire, tree, garden lights and transmutation circle form a small landscape around the pavilion.

## One source of content

The 2D portfolio and Skuld consume the same root `manifest.json` and `about.md`. Project artwork and media live under `projects/`. Shared assets, including the hero avatar and its gestures, live under `assets/`. The project wall uses a static catalog adapter; it does not require a compiled Tessiox package.

## The sky

Helios, Luna and SiriusX provide the astronomical calculations through Anyo World Loader. The rooftop telescope opens the observatory controls for date, time and observer location. The default observer is an authored location. Device location is never requested on world load; open the observatory and choose Use device location to request permission, or enter coordinates manually. Reset to world default restores the authored observer. The stars and black ringed planet are artistic scene elements. Cloud cards drift independently of the time preview.

The crimson ringless planet is fictional. Its `data.astronomy.runtime.celestialBodies` entry uses a `lunar-offset` orbit with `offsetDays: -29`. It follows the chosen date and time, and faces the world center. This is an artistic lunar-derived path, not a physical simulation of an independent planet. Garden and rooftop lights use `duskLights` to follow the day/night cycle.

## Interaction

Click the desktop or project tiles to explore the portfolio. Click the glass sign to adjust its appearance from either side. The chair, bed, bench and bonfire seats use the Loader's procedural character poses. These interactions need a Loader build with the corresponding capabilities.

See [local setup](getting-started.md) and [publishing](publishing.md).
