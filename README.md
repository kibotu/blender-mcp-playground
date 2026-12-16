# Gleis 2 — a walkable U-Bahn platform

![Looking down the platform toward the tunnel](docs/station.jpeg)

A browser walk-through of a Berlin U-Bahn platform, U6, Kurt-Schumacher-Platz: ten minutes until the next train, the departure board ticking, one commuter waiting, the tunnel mouth glowing red. Walk the platform, glance into the tunnel, read the posters.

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

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / arrows | Walk (arrow keys work too) |
| Mouse | Look. Click to capture the cursor; if the browser refuses pointer lock, hold the left button and drag |
| `Shift` | Hurry |
| `M` | Sound on / off (station hum, tunnel rumble, footsteps) |
| `Esc` | Release the cursor and pause |
| `R` | Back to the start |

`Esc` pauses. The overlay button continues. `R` respawns if you get stuck.

## How this scene was made

One reference photo, OpenCode driving Blender through Blender MCP, and a GLB handed to Three.js.

1. **Reference.** A photograph of a real U6 platform: yellow-lit tiled wall, ad frames on the track-side wall, LED departure board, BVG clock, kiosk at the near end, benches and a bin, tunnel mouth at the far end.
2. **Geometry in Blender.** `blender/build_station.py` is a Blender Python script run inside a live Blender session through the Blender MCP: platform slab, track bed, ballast, rails, third rail, tunnel bores, ceiling slab and beams, support columns, wall cladding, ad frames, wall name plates, kiosk with counter, shelves, fridge and products, benches, bin, light fixtures, departure-board and signage housings, and low-poly commuter silhouettes. It is saved to `blender/subway-station.blend` and exported to `public/models/subway-station.glb` (~1.9 MB, ~100 objects).
3. **Materials, painted at load.** Nothing is baked into the GLB. `src/materials.js` draws every surface to a canvas texture on first frame: granite floor, wall tiles, tile trim, brick, concrete for ceiling, beams and columns, track ballast, edge stone, the yellow safety strip. `src/posters.js` draws the six ad posters and the wall name plates; 9 ad panels and 9 wall plates in the GLB are matched by mesh name and re-materialised. Kiosk glass becomes a runtime `MeshPhysicalMaterial`.
4. **Signage overlays.** `src/signs.js` adds the readable parts: a dot-matrix LED departure board (9 Hz refresh, scrolling ticker, U6 destinations and delays), an analog BVG clock that ticks in real time, U roundels front and back, exit signs for Kurt-Schumacher-Damm and Scharnwebestraße, the column station sign, the kiosk `Backwaren` fascia and the `Kaltgetränke` fridge board.
5. **Light and post.** `src/main.js` builds the lighting: hemisphere fill, nine warm point lights along the ceiling fixtures, one shadow-casting spot over the platform, warm spill at the kiosk, cold fridge light, a red signal down the tunnel, exponential fog, ACES tone mapping and a light UnrealBloom pass so lamps and signs bloom the way they do on camera. Dust motes drift through the light shafts.
6. **Being there.** `src/controls.js` handles pointer-lock look, WASD walking, head bob, and collision resolution against boxes and circles for the kiosk, columns, benches, bin and commuters. `src/audio.js` builds the ambience with WebAudio: mains hum, low rumble, hiss, and a footstep for every stride.

## Layout

| Path | What it is |
| --- | --- |
| `blender/build_station.py` | The Blender script that builds and exports the station |
| `blender/subway-station.blend` | The Blender source file |
| `public/models/subway-station.glb` | The exported station |
| `src/main.js` | Renderer, lighting, fog, post-processing, loader, game state |
| `src/materials.js` | Canvas textures and GLB material replacement |
| `src/posters.js` | Poster and wall name plate artwork |
| `src/signs.js` | Departure board, clock, U roundels, exit and shop signs |
| `src/controls.js` | Movement, look, collisions, pause |
| `src/audio.js` | WebAudio ambience and footsteps |
| `src/textures-base.js` | Shared seeded RNG and canvas-texture helper |
| `docs/` | Screenshots and the source reference photo |

## Deploying to GitHub Pages

`.github/workflows/deploy-pages.yml` builds on every push to `main` and publishes `dist/` to Pages. Enable it once in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Two details make it work under `https://<user>.github.io/<repo>/`: `vite.config.js` sets `base: './'` so asset URLs (including the GLB) stay relative, and `public/.nojekyll` is copied into `dist` so Pages skips Jekyll processing.

## Notes

- Dimensions are eyeballed from the photo, not surveyed. The station reads right rather than measures right.
- Commuter, product and shoe materials keep the flat colours they were exported with; the 25 unrecognised material names in the console log are those props, not an error.
- The production bundle is one 691 kB chunk (175 kB gzipped), three.js taking most of it. Fine for one page, worth splitting if more is added.
