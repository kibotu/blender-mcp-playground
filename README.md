# Gleis 2 — a walkable U-Bahn platform

The reference photograph it is built from:

![The real U6 platform, photographed on the platform edge](docs/PXL_20261130_071531485.jpg)

What the browser renders from it:

![Looking down the island platform toward the tunnel, a train passing on the right](docs/station.jpeg)

A browser walk-through of a Berlin U-Bahn platform, U6, Kurt-Schumacher-Platz: an island platform with a track on each side, a train running through every minute or so, commuters walking and waiting, the departure board announcing a disruption, both tunnel mouths glowing red. Walk the platform, glance into either tunnel, read the posters.

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173
```

Production build and preview:

```bash
npm run build
npm run preview
```

Node 20.19 or newer. Everything is procedural at runtime — no texture files to download, only the station geometry in `public/models/subway-station.glb`.

## Controls

Keyboard and mouse:

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / arrows | Walk (arrow keys work too) |
| Mouse | Look. Click to capture the cursor; if the browser refuses pointer lock, hold the left button and drag |
| `Shift` | Hurry |
| `M` | Sound on / off (station hum, tunnel rumble, footsteps, music, announcement chimes) |
| `Esc` | Release the cursor and pause |
| `R` | Back to the start |

Touch:

| Input | Action |
| --- | --- |
| Thumbstick, bottom left | Walk. Analog — a small push walks, pushing to the rim hurries |
| Drag on the view | Look |
| Tap the `Sound` chip | Sound on / off |
| Tap `Pause` | Pause |

`Esc` pauses. The overlay button continues. `R` respawns if you get stuck.

## How this scene was made

One reference photo, OpenCode driving Blender through Blender MCP, and a GLB handed to Three.js.

1. **Reference.** `docs/PXL_20261130_071531485.jpg`, taken standing on the platform: yellow-lit tiled wall, ad frames along the track-side wall, LED departure board, BVG clock, kiosk behind, benches and a bin, tunnel mouth ahead. The station is modelled to match that frame rather than a survey.
2. **Geometry in Blender.** `blender/build_station.py` is a Blender Python script run inside a live Blender session through the Blender MCP: island platform slab, edge stone and yellow safety strip, then a `build_side()` that mirrors the whole track side — trough, ballast, sleepers, two running rails, third rail, retaining wall, pilasters, wall lighting strip, ad frames, name plates and tunnel bore — once for each direction. Plus ceiling slab and beams, support columns, kiosk with counter, shelves, fridge and products, benches, bin, light fixtures, signage housings, and low-poly commuter silhouettes. It is saved to `blender/subway-station.blend` and exported to `public/models/subway-station.glb` (~2.1 MB, 153 objects).
3. **Materials, painted at load.** Nothing is baked into the GLB. `src/materials.js` draws every surface to a canvas texture on first frame: granite floor, wall tiles, tile trim, brick, concrete for ceiling, beams and columns, track ballast, edge stone, the yellow safety strip. `src/posters.js` draws the ad posters and the wall name plates; 18 ad panels and 18 wall plates — nine on each retaining wall, turned through 180° on the far side — are matched by mesh name and re-materialised, and the plate/poster textures set `flipY = false` so the fit-UV maps stand upright on walls that face opposite ways. Kiosk glass becomes a runtime `MeshPhysicalMaterial`.
4. **Signage overlays.** `src/signs.js` adds the readable parts: two dot-matrix LED departure boards (9 Hz refresh, scrolling ticker, U6 destinations and headways) on both faces of the same housing, so the platform reads from either end, an analog BVG clock that ticks in real time, U roundels front and back, exit signs for Kurt-Schumacher-Damm and Scharnwebestraße, the column station sign, the kiosk `Backwaren` fascia and the `Kaltgetränke` fridge board. Every service on both boards is irregular: headways are padded, about thirty percent of departures read `FÄLLT AUS` in red, the rest are delayed by two to nine minutes, and every forty-odd seconds the header flips to `ACHTUNG` and a disruption announcement scrolls through instead of the normal ticker.
5. **Light and post.** `src/main.js` builds the lighting: hemisphere fill, warm point lights along the ceiling fixtures, one shadow-casting spot over the platform, warm spill at the kiosk, cold fridge light, two strip lights over each trough, a red signal down each tunnel, exponential fog, ACES tone mapping and a light UnrealBloom pass so lamps and signs bloom the way they do on camera. Dust motes drift through the light shafts.
6. **Being there.** `src/controls.js` handles pointer-lock look, WASD walking, head bob, and collision resolution against boxes and circles for the kiosk, columns, benches, bin and commuters. `src/audio.js` builds the ambience with WebAudio: mains hum, low rumble, hiss, a footstep for every stride, a slow Am–F–C–G pad with a pentatonic melody over it, and a two-bell chime ahead of every announcement.
7. **Traffic.** `src/train.js` builds a four-car U-Bahn as five merged meshes — body, roof, dark underframe, window band, doors — plus headlights and a cabin light, and sends one through each tunnel every minute or so. The near one arrives from the right, the far one from the left; each eases up to speed, runs through without stopping, and its rumble, roar and rail joint are mixed in `src/audio.js` by distance, ducking the music as it passes.
8. **People.** `src/people.js` keeps the commuters alive: shoulders rising and falling, weight shifting from foot to foot, occasional nod, and four of them walking a stretch of the platform, turning, and starting again, facing the way they move. They stand still while a train is alongside.

## Layout

| Path | What it is |
| --- | --- |
| `blender/build_station.py` | The Blender script that builds and exports the station |
| `blender/subway-station.blend` | The Blender source file |
| `public/models/subway-station.glb` | The exported station |
| `src/main.js` | Renderer, lighting, fog, post-processing, loader, game state |
| `src/materials.js` | Canvas textures and GLB material replacement |
| `src/posters.js` | Poster and wall name plate artwork |
| `src/signs.js` | Departure boards, disruption announcements, clock, U roundels, exit and shop signs |
| `src/train.js` | The two passing U-Bahn trains and their schedule |
| `src/people.js` | Commuter idle motion and walking cycles |
| `src/controls.js` | Movement, look, collisions, pause, thumbstick |
| `src/audio.js` | WebAudio ambience, footsteps, music, announcement chimes |
| `src/quality.js` | Device tier detection and the knobs each tier changes |
| `src/textures-base.js` | Shared seeded RNG and canvas-texture helper |
| `docs/` | Screenshots and the source reference photo |

## Deploying to GitHub Pages

`.github/workflows/deploy-pages.yml` builds on every push to `main` and publishes `dist/` to Pages. Enable it once in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Two details make it work under `https://<user>.github.io/<repo>/`: `vite.config.js` sets `base: './'` so asset URLs (including the GLB) stay relative, and `public/.nojekyll` is copied into `dist` so Pages skips Jekyll processing.

## Notes

- Dimensions are eyeballed from the photo, not surveyed. The station reads right rather than measures right.
- The photo is taken standing at the platform edge looking down one track, so the kiosk, column row, benches and bin are placed along the near side of the island and sit close to the left platform edge. It reads like the photograph rather than like a planned cross-section.
- Trains run through without stopping: there is no dwell, no doors opening, and no announcement spoken aloud — disruption is text on the boards plus a chime.
- Commuter, product and shoe materials keep the flat colours they were exported with; the 25 unrecognised material names in the console log are those props, not an error.
- The production bundle is one 709 kB chunk (182 kB gzipped), three.js taking most of it. Fine for one page, worth splitting if more is added.
- Two render tiers, picked in `src/quality.js`. Desktop keeps bloom, a 1024 shadow map, 1.75 pixel ratio and full-size canvas textures (44 MB of them). A touch or low-core device gets no post-processing at all, a 512 shadow map, 1.2 pixel ratio, half-size textures (11 MB), fewer dust motes, one trough light per side instead of two, and 6 Hz boards. If a device still cannot hold 30 fps for a couple of seconds, a watchdog drops it to the lower setting once more and says so on screen; texture sizes are decided at load, so they do not shrink mid-session.
- The departure boards used to repaint every lit LED with a canvas arc, about 25000 arcs twice a second, which cost 7.8 ms per refresh on desktop and would have been unplayable on a phone. They now composite into a pixel buffer they own and only repaint the scrolling ticker strip unless a line of text actually changed: 0.6-1.1 ms per refresh, same pixels out.
