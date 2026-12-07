# Music in Skuld

Local recordings and SoundCloud tracks share one playlist. With shuffle enabled, the starting track is randomized. Music is prepared on world load and starts after a trusted visitor gesture, such as entering the world, when the browser permits it. Open **Music** from the World Loader menu (normally **N**) to pause, seek, change volume or inspect recording credits. Music can continue while you explore with the panel closed. The official SoundCloud widget is shown in the Music dialog when a SoundCloud track is selected. Provider and browser behavior may vary; confirm the collapsed presentation meets attribution, notice and advertising requirements before public deployment. The visitor can disable autoplay or mute world audio. Manual pause is respected.

## Classical recordings (MP3)

- Ludwig van Beethoven — Moonlight Sonata, Piano Sonata No. 14, Op. 27 No. 2, I. Adagio sostenuto. Performed by Roel van Kuppevelt; produced by Maarten Schellekens. Credit: [Classicals.de](https://www.classicals.de/) © 2026. [Producer website](https://freemusicarchive.org/music/maarten-schellekens/).
- License: [Creative Commons Attribution-NonCommercial 4.0 International](https://creativecommons.org/licenses/by-nc/4.0/). The supplied [license notice](../assets/audio/moonlight-sonata-license.txt) is preserved. The MP3 is byte-for-byte unchanged. Sharing and adaptation are permitted under the stated terms: give appropriate credit, link the website and license, indicate changes, do not imply endorsement, use noncommercially, and do not add legal or technical restrictions inconsistent with the license.
- The MP3's embedded comment contains an all-rights-reserved notice naming Gregor Quendel, whereas the separately supplied license notice names the performer and producer and grants CC BY-NC 4.0. Confirm the notice applies to this exact recording with the source before public redistribution or use; the complete world remains a private working bundle. Commercial or promotional use may require additional permission.

## SoundCloud recording

- [Again — YUI cover by OR3O](https://soundcloud.com/user-436607290/again-yui-cover-or3o). Attribution follows the supplied track link; the host may display additional credits. Playback uses the official SoundCloud widget through NeiroX, not a downloaded recording. This track is not licensed under the Beethoven recording's CC terms.
- Streaming availability and embedding depend on SoundCloud and the uploader. Browser autoplay restrictions apply. If automatic playback is blocked, use the visible widget or select another track. SoundCloud supplies its own waveform; the Loader does not fetch or decode the recording.

## Customize the player

The world owns [`assets/audio/soundscapes.json`](../assets/audio/soundscapes.json), discovered through `anyo.project.json`. Edit `theme` to change the popup colors without changing the Loader. Supported tokens are `surface`, `raised`, `text`, `muted`, `accent`, `border`, `track` and `playText`; use six-digit hexadecimal colors. Missing or invalid tokens fall back to the Loader defaults. Skuld uses a dark, cool silver-blue palette inspired by its night sky.

Add more licensed local recordings to `tracks`, with same-directory filenames, unique IDs and appropriate credits. MP3, OGG, WAV and M4A are supported. For SoundCloud tracks use `soundcloudUrl` instead of `file`; only canonical public individual track permalinks are accepted. For multiple collections, use the Loader's documented `playlists` format. YouTube and arbitrary remote media are not supported. The Loader supplies NeiroX 0.5.1 playback and respects the browser's autoplay policy.

Local tracks use NeiroX’s live visualizer in the Music dialog; no precomputed `.waveform.json` files or `waveform` fields are required. Browser media-capture support may vary. SoundCloud retains its official widget waveform.
