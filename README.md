# Al Dhafra 3D

An interactive field guide to the western region of Abu Dhabi. Follow the opening flyover, explore the coastline and dunes, and find directions to nine places across five categories.

## Run locally

Serve the repository root with any static HTTP server. For example, run `python -m http.server 8000` and open [the local atlas](http://localhost:8000). There is no build step or API key. Serve the same directory to host the atlas under a domain or a subpath.

## Explore

- Drag to pan. Scroll, pinch or use the zoom controls to change scale.
- Focus the map and use the arrow keys, plus, minus or Home to navigate with a keyboard.
- Hover or keyboard-focus a pin for its photo preview. Select a pin or listing to see details, sources and directions.
- Filter the guide, search by place or area, or bookmark a place on this device.
- Choose top-down or 3D terrain. The flyover respects the system’s reduced-motion setting.

## Sources and checks

The map renders a local satellite mosaic over a WebGL elevation mesh. A perspective image fallback supports browsers without WebGL. The terrain uses exaggerated elevation for regional orientation. Directions open in Google Maps.

Listings and their tourism or operator references live in [places.js](./places.js). Island listings include crossing information where applicable. Check the linked operator for current access, opening times and reservations.

See [map credits](./MAP-CREDITS.md) and [photo credits](./CREDITS.md) for sources and licenses. Font licenses are included in `assets/fonts/`.

Run `node --test tests/places.test.mjs` with Node.js 22 or later to check the listing data and bundled imagery.
