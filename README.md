# Al Dhafra 3D

**Tatweer Hackathon · Track 2 · Community**

[Play the 24-second live demo](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#demo) · [Watch the 44-second video](https://mekawyahmedhq-lab.github.io/Dhafra-3D/demo.mp4) · [Explore the atlas](https://mekawyahmedhq-lab.github.io/Dhafra-3D/) · [Judges’ guide and evidence](JUDGES.md)

A visitor can name Moreeb Dune but may never learn which shop sells the dates grown around Liwa. How can a local producer stay within reach once the visitor goes home?

Al Dhafra 3D turns the journey out of the festival into a three-stop story. Start where the hill climb takes place, see the oasis that supports the palms, then save a local producer. Visitors can reopen the shop’s own online store or send the route to a friend without creating an account.

## Try it in a minute

1. Open [Dunes to dates](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#trip=moreeb-dune,liwa-oasis,liwa-dates). Preview three stops, then select **Add to trip**. Reorder a stop in **My trip** to see the numbered map update.
2. Open **Liwa Dates** and select **Save shop**. Refresh, open **Saved** and choose the shop again. **Visit Liwa Dates online** opens the producer’s own website.
3. Select **العربية**. Search for **واحة ليوا** in Explore. Read the story, answer the question and check **Passport**. Switch back with **English**.
4. Use **Share trip** to send a preview. Recipients choose whether to add stops. The link carries place IDs only.

## Changes since Milestone 3

The bilingual planner was built on the Tatweer branch before 15 December. The final release brings it to the public site and adds **Dunes to dates**, links from the dune and oasis to that route, a dedicated save button and bilingual online shop links. A captioned demo plays the route in the atlas. A software renderer preserves the 3D models on browsers without WebGL. [See the release changes](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/10c94bc318cbc0c84030d2e4ec36b7dc72f11503).

## Run and verify

No build step, API key, account or package installation is required. From the repository root, run the following with Python 3 and open [localhost](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the automated checks with Node.js 22 or newer.

```sh
node --test tests/*.test.mjs
```

## Explore and use offline

Drag to pan, scroll or pinch to zoom and Shift-drag to rotate. On a focused map, use the arrow keys, +, − and Home. Escape goes back. The atlas supports reduced motion and can render the same 3D landmarks over an illustrated map without WebGL.

On HTTPS or localhost, open **Credits** and wait for the offline status before disconnecting. Directions and external sites need internet. The browser stores bookmarks, trip order, language and stamps locally. Clearing site data clears them.

Miniatures are enlarged or shifted for visibility. Distances are approximate straight lines between stops. Check operators and directions before travelling, especially for island crossings. Quiz stamps indicate answers, not visits.

GitHub Pages serves the root of `main`. When changing bundled scripts or styles, update the release number across the HTML, module imports, service worker and offline tests.

[Map credits](MAP-CREDITS.md) · [Photography and licences](CREDITS.md) · [Fonts](assets/fonts/)
