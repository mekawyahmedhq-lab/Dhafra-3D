# Al Dhafra 3D

[Explore the public 3D atlas](https://mekawyahmedhq-lab.github.io/Dhafra-3D/)

A browser-based miniature of western Abu Dhabi with sculpted sand dunes and nine animated destinations. The forts, date shop, restaurant, resort, boardwalk, palms and wildlife are original illustrations. Their proportions are enlarged for the regional view. Each listing links to photographs, a tourism or operator source, and directions to the real place.

## Explore

- Drag to pan. Scroll or pinch to zoom. Use the curved arrows to rotate around the scene.
- Hover over a building, landmark or place label for a photo preview and a model animation. Tap or click to inspect the place and open directions.
- Search by name or area, filter the five categories, swipe through the place guide or save a bookmark on this device.
- Start the guided tour for a captioned coast-to-desert flight. The sun sets over the Empty Quarter, then the camera visits each place in turn and slowly circles it. Pause or resume the tour from any place card.
- Switch between day, sunset and night. Sunset relights the dunes from a low western sun and swings every shadow. Night brings moonlight, lit windows and glowing towns. Falcons circle the landmarks, the sea shimmers, cloud shadows drift and palms sway.
- Each place card shows the distance from Abu Dhabi city and can be shared. A link such as `#liwa-oasis` opens straight onto that place. The speaker button plays a synthesised desert wind.
- Reduced motion is respected. An illustrated map remains available when WebGL cannot run.

## Run locally

Serve this directory with a static HTTP server. For example, run `python -m http.server 8000` and open [the local atlas](http://localhost:8000). Assets resolve relative to the page. No API key or build step is required.

GitHub Pages publishes the root directory of the `main` branch. Verify the data and model geometry with `node --test tests/*.test.mjs` on Node.js 22 or newer.

See [map sources](./MAP-CREDITS.md), [photography credits](./CREDITS.md) and the font licenses in `assets/fonts/`.
