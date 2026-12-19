<p align="center">
  <img src="assets/icon-192.png" width="72" height="72" alt="Al Dhafra 3D app icon">
</p>
<p align="center">
  <img src="docs/cover.svg" width="100%" alt="Al Dhafra 3D • Dunes to dates • Tatweer Hackathon, Track 2, Community">
</p>
<p align="center">
  <a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html"><img src="docs/film.svg" width="176" alt="Watch the 44-second film"></a>
  <a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#demo"><img src="docs/tour.svg" width="176" alt="Play the 24-second interactive demo"></a>
  <a href="JUDGES.md"><img src="docs/guide.svg" width="176" alt="Read the judges’ guide"></a>
</p>
<p align="center">
  <a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/"><img src="https://img.shields.io/badge/Live_demo-GitHub_Pages-173b35?style=for-the-badge&logo=github&logoColor=white" alt="Live demo on GitHub Pages"></a>
  <a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html"><img src="https://img.shields.io/badge/Film-44_seconds-c45a32?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch the 44-second film"></a>
  <a href="https://github.com/mekawyahmedhq-lab/Dhafra-3D/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/mekawyahmedhq-lab/Dhafra-3D/tests.yml?branch=main&label=tests&style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Tests"></a>
  <br>
  <img src="https://img.shields.io/badge/Tatweer_Hackathon-Track_2_Community-e8a33d?style=for-the-badge" alt="Tatweer Hackathon, Track 2, Community">
  <img src="https://img.shields.io/badge/Languages-English_%7C_Arabic-2f6f62?style=for-the-badge" alt="English and Arabic">
  <img src="https://img.shields.io/badge/Build_step-none-555555?style=for-the-badge" alt="No build step">
</p>

**What happens after the last race at Moreeb Dune?** A visitor heads home from the festival. They might never hear about the local shop selling dates from Liwa.

Al Dhafra 3D is a bilingual atlas of nine destinations. Its **Dunes to dates** trail connects the hill climb to Liwa Oasis and a local producer in Madinat Zayed. Visitors can save the shop, reopen its online store from home and send a friend the route. No account is required.

## 🧭 Try the trail

| Stop | What to try |
| --- | --- |
| **01 · Moreeb Dune** | Open [Dunes to dates](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#trip=moreeb-dune,liwa-oasis,liwa-dates) and select **Add to trip**. Move a stop in **My trip** and watch the map renumber. |
| **02 · Liwa Oasis** | Switch to **العربية** and search for **واحة ليوا**. Answer the groundwater question and check your **Passport**. |
| **03 · Liwa Dates** | Select **Save shop**, reload and open **Saved**. Follow the producer’s store link or use **Share trip** to send a route preview. |

🗺️ [Explore all nine places](https://mekawyahmedhq-lab.github.io/Dhafra-3D/) · 🎬 [Watch the MP4](https://mekawyahmedhq-lab.github.io/Dhafra-3D/demo.mp4?v=2) · 🧪 [Review testing and architecture](JUDGES.md)

## 🆕 Changes since Milestone 3

The bilingual planner is now live. The [final release](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/10c94bc318cbc0c84030d2e4ec36b7dc72f11503) adds the festival trail, links from the dune and oasis, **Save shop**, bilingual store links and a captioned live demo. Browsers without WebGL can display the same 3D landmarks with a software renderer.

On 19 December I fixed the last two review findings that still applied: the map now stops orbiting when reduced motion is switched on, and labels are laid out again when the place guide opens or closes. The release also adds a home-screen icon, a link preview image, icons on the film page and an automated test run on every push.

## 💻 Run locally

Serve the repository root with Python 3, then open [the atlas](http://127.0.0.1:8000/). There is no build step or API key.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the checks in another terminal with Node.js 22 or newer.

```sh
node --test tests/*.test.mjs
```

<details>
<summary><strong>🎮 Controls, offline use and privacy</strong></summary>

Drag to pan, pinch or scroll to zoom and Shift-drag to rotate. On a focused map, use the arrow keys, +, − and Home. Escape goes back. The atlas respects reduced motion.

On HTTPS or localhost, open **Credits** and wait for the offline status before disconnecting. Directions, the film and external sites need internet. Bookmarks, trips, language and stamps stay in this browser until site data is cleared. Shared links contain ordered place IDs.

Models can be enlarged or shifted for visibility. Distances are approximate straight lines. Check directions and ferry availability before travelling. Stamps record quiz answers only.

</details>

<details>
<summary><strong>🗂️ Project structure and deployment</strong></summary>

| Area | Files |
| --- | --- |
| Interface | [index.html](index.html), [watch.html](watch.html), [app.js](app.js), [style.css](style.css), [icons.js](icons.js), [app icons](assets/) |
| Bilingual content | [places.js](places.js), [arabic.js](arabic.js), [passport.js](passport.js) |
| Planning and rendering | [trip.js](trip.js), [map.js](map.js), [landmarks.js](landmarks.js), [scenery.js](scenery.js), [world-render.js](world-render.js) |
| Offline and checks | [sw.js](sw.js), [tests](tests/), [test workflow](.github/workflows/tests.yml) |

GitHub Pages serves the root of `main`. When changing bundled scripts or styles, update the release number across the HTML, module imports, service worker and offline tests.

</details>

📍 [Map sources](MAP-CREDITS.md) · 📷 [Photography and licences](CREDITS.md) · 🔤 [Fonts](assets/fonts/)
