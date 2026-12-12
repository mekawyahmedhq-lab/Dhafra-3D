# Al Dhafra 3D

An interactive, bilingual travel atlas for the Tatweer hackathon. Explore nine illustrated destinations in western Abu Dhabi, build a trip and earn digital passport stamps. All map data, photography, fonts and illustrations are bundled. No API key, sign-in or build step is required.

## Try the demo

1. Choose **Guided tour** to fly from the coast to Liwa at sunset. Pause at Liwa Oasis, read its story and answer the question to earn a passport stamp.
2. Select **العربية** to switch the map and guide to Arabic. Search works in either language, regardless of the interface language.
3. Open **Oasis to dunes** under Explore. Add its three stops to **My trip**, change their order and play the new route. The numbered map and distance update with the itinerary.
4. Use the route arrows to explore **Coast & islands** or **A taste of Liwa**. Try the Local businesses filter to find Liwa Dates.
5. Share a place or a trip. A shared trip previews the itinerary before adding any new stops to the recipient’s plan.

## Explore the map

Drag to pan, pinch or scroll to zoom, and use the rotate controls or Shift-drag to look around. When the map has keyboard focus, use the arrow keys, +, − and Home. Select a model or label to see the photo and destination guide. Escape goes back. Switch between an overhead map and the 3D landscape, change the lighting or turn on the synthesised desert wind. The atlas respects reduced motion and has a flat illustrated fallback when WebGL is unavailable.

Miniatures are enlarged and some are shifted for visibility. Map lines show the order of stops. Distances are approximate straight-line distances, excluding the journey to your first stop. Use each listing’s directions and operator links to plan actual travel. For islands, arrange the appropriate boat or ferry separately. Passport stamps reflect quiz answers and do not track physical visits.

## Run and verify

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [the atlas](http://127.0.0.1:8000/). Use [a place link](http://127.0.0.1:8000/#liwa-oasis) or [a shared route](http://127.0.0.1:8000/#trip=al-meel-fort,liwa-oasis,moreeb-dune) to test deep links. Run `node --test tests/*.test.mjs` with Node.js 22 or newer for data, geometry, language, quiz, route and cache checks.

## Offline access

On HTTPS or localhost, open **Credits** and wait for the offline status before disconnecting. Directions, external sources and sending links require connectivity. Saved places, trip order, language and stamps are stored in this browser, with session-only changes when local storage is unavailable.

For each static release, update the file list as needed and bump the cache version in `sw.js`. Reopen after closing existing atlas tabs to activate the new bundle. GitHub Pages serves the root of `main`. Work on a separate branch does not change that site.

See [map sources](./MAP-CREDITS.md), [photography credits](./CREDITS.md) and [font licenses](./assets/fonts/).
