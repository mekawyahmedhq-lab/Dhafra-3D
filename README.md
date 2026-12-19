<div align="center">

<img src="assets/icon-192.png" width="96" height="96" alt="Al Dhafra 3D app icon">

# Al Dhafra 3D

**A bilingual 3D atlas of western Abu Dhabi, with a festival trail from the dunes to a local date shop.**

*Tatweer Hackathon Edition 2 · Track 2: Community · final submission*

<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/"><img src="https://img.shields.io/badge/Live_demo-GitHub_Pages-173b35?style=for-the-badge&logo=github&logoColor=white" alt="Live demo on GitHub Pages"></a>
<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html"><img src="https://img.shields.io/badge/Film-44_seconds-c45a32?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch the 44-second film"></a>
<a href="https://github.com/mekawyahmedhq-lab/Dhafra-3D/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/mekawyahmedhq-lab/Dhafra-3D/tests.yml?branch=main&label=tests&style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Tests"></a>
<br>
<img src="https://img.shields.io/badge/Tatweer_Hackathon-Track_2_Community-e8a33d?style=for-the-badge" alt="Tatweer Hackathon, Track 2, Community">
<img src="https://img.shields.io/badge/Languages-English_%7C_Arabic-2f6f62?style=for-the-badge" alt="English and Arabic">
<img src="https://img.shields.io/badge/Works-offline-5a6f8c?style=for-the-badge" alt="Works offline">
<img src="https://img.shields.io/badge/Build_step-none-555555?style=for-the-badge" alt="No build step">

<br><br>

<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html"><img src="docs/film.svg" width="176" alt="Watch the 44-second film"></a>
<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=9#demo"><img src="docs/tour.svg" width="176" alt="Play the 24-second interactive demo"></a>
<a href="JUDGES.md"><img src="docs/guide.svg" width="176" alt="Read the judges’ guide"></a>

<br><br>

<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/"><img src="docs/screenshots/atlas.jpg" width="100%" alt="The Al Dhafra 3D atlas listing eleven places on a 3D map of the region"></a>

</div>

---

## 🏜️ The problem

**What happens after the last race at Moreeb Dune?** A visitor heads home from the festival. They might never hear about the local shop selling dates from Liwa.

Al Dhafra 3D is a bilingual atlas of eleven destinations. Its **Dunes to dates** trail connects the hill climb to Liwa Oasis and Liwa Dates, a date business with an online store and official branches, including a shop in Madinat Zayed. Small Liwa farms are the next step. Visitors can save the shop, reopen its online store from home and send a friend the route. No account is required.

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/festival-trail.jpg" alt="The Dunes to dates trail with three numbered stops"><br><sub><b>Dunes to dates</b> · three stops, 73 km</sub></td>
    <td width="50%"><img src="docs/screenshots/save-shop.jpg" alt="The Liwa Dates card with the shop saved"><br><sub><b>Save shop</b> · find the shop again after the festival</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/arabic.jpg" alt="The atlas in Arabic, laid out right to left"><br><sub><b>العربية</b> · the whole atlas switches to right-to-left</sub></td>
    <td><img src="docs/screenshots/passport.jpg" alt="The passport with two stamps earned"><br><sub><b>Passport</b> · a quiz stamp at each place</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/sir-bani-yas-sunset.jpg" alt="Sir Bani Yas Island and Delma Museum at golden hour"><br><sub><b>Golden hour</b> · Sir Bani Yas Island and Delma Museum</sub></td>
    <td><img src="docs/screenshots/night.jpg" alt="The whole region at night"><br><sub><b>Desert night</b> · day, sunset and night lighting</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/phone.jpg" width="260" alt="The atlas on a phone-sized screen"><br><sub>On a phone</sub></p>

## ✨ Features

| | Feature | What it does |
| :---: | --- | --- |
| 🗺️ | **3D atlas** | Eleven real destinations as 3D models on a sculpted map of the region. |
| 🌴 | **Festival trail** | Dunes to dates links Moreeb Dune, Liwa Oasis and Liwa Dates in one shareable route. |
| 🔖 | **Save shop** | Bookmarks a local business so a visitor can reopen its online store from home. |
| 🧳 | **Trip planner** | Add, reorder and share stops. Distances update as the order changes. |
| 📝 | **Things to do** | Sourced activities on eight place cards, in English and Arabic. |
| 🛂 | **Passport** | A short question at each place earns a digital stamp. |
| 🌐 | **English and Arabic** | One tap switches the whole interface, including right-to-left layout and search. |
| 🌅 | **Day, sunset and night** | Changes the light across the whole region. |
| 📶 | **Works offline** | A service worker caches the atlas on HTTPS, so it keeps working with no signal. |
| 🖥️ | **Runs anywhere** | Uses WebGL, with a software renderer for browsers without it. Respects reduced motion. |
| 🔒 | **Private by design** | No account and no visitor database. Trips, bookmarks and stamps stay in the browser. |

## 🧭 Try the trail

| Stop | What to try |
| --- | --- |
| **01 · Moreeb Dune** | Open [Dunes to dates](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=9#trip=moreeb-dune,liwa-oasis,liwa-dates) and select **Add to trip**. Move a stop in **My trip** and watch the map renumber. |
| **02 · Liwa Oasis** | Switch to **العربية** and search for **واحة ليوا**. Answer the groundwater question and check your **Passport**. |
| **03 · Liwa Dates** | Select **Save shop**, reload and open **Saved**. Follow the store link or use **Share trip** to send a route preview. |

🗺️ [Explore all eleven places](https://mekawyahmedhq-lab.github.io/Dhafra-3D/) · 🎬 [Watch the MP4](https://mekawyahmedhq-lab.github.io/Dhafra-3D/demo.mp4?v=2) · 🧪 [Review testing and architecture](JUDGES.md)

## 👥 What testers said

Two friends who have never visited Al Dhafra tried the atlas in person on 19 December 2026. They stand in for first-time visitors. No Al Dhafra residents have tested it yet.

| Tester | Feedback | Change | Commit | Retest |
| --- | --- | --- | --- | --- |
| **Mohammed Ragab** · iPad | Buttons too small, moving the map not smooth | Bigger buttons and pins, smoother drag and pinch, two-finger turn, double-tap zoom | [1a99993](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a) | “It's improved. It's easier to move around and tap things now.” |
| **Wagdy Wael** · laptop | Not many activities yet (Mohammed said the same) | **Things to do** on eight place cards, with source links, in both languages | [c997881](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/c997881f8342f55facd89fd28af171ad16f57980) | PENDING |

Quotes come from voice notes the testers read from a prepared script. Full records: [round 1](docs/testing/round-1.md) · planned [round 2](docs/testing/round-2.md) · [judges’ guide](JUDGES.md#-real-users-and-what-changed)

## 🆕 Changes since Milestone 3

The bilingual planner is now live. The festival trail arrived in [496e18c](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/496e18cf7b71171fdd3253899d40706aaa4604f9), the touch fixes in [1a99993](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a), and the [final release](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/95217384b70d4d2d6ffc770bdb7f1333b60183ff) on `main` adds sourced things to do and fixes empty route labels in the demo tour. Release v9 adds two Liwa forts, Dhafeer and Mezaira’a, with a **Liwa forts** route, and more detailed 3D landmarks. Together they add the festival trail, links from the dune and oasis, **Save shop**, bilingual store links and a captioned live demo. Browsers without WebGL can display the same 3D landmarks with a software renderer.

On 19 December I fixed the last two review findings that still applied: the map now stops orbiting when reduced motion is switched on, and labels are laid out again when the place guide opens or closes. The release also adds a home-screen icon, a link preview image, icons on the film page and an automated test run on every push.

## ⚙️ How it works

```mermaid
flowchart LR
  P["places.js<br>IDs, coordinates, links"] --> A["app.js<br>views and state"]
  L["arabic.js<br>translations by ID"] --> A
  R["trip.js<br>routes and shared links"] --> A
  A --> M["map.js<br>camera, markers, route"]
  M --> G["WebGL or software renderer"]
  A --> C["Place cards and passport"]
  C --> S["Bookmarks, trip and stamps<br>saved in the browser"]
```

Every place has a stable ID, so a shared link, a bookmark or a change of language all point to the same destination. There is no server: GitHub Pages serves the static files and the browser keeps personal state. The [judges’ guide](JUDGES.md) explains the architecture, testing and user feedback in detail.

## 🚀 Quick start

Serve the repository root with Python 3, then open [the atlas](http://127.0.0.1:8000/). There is no build step or API key.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the checks in another terminal with Node.js 22 or newer.

```sh
node --test tests/*.test.mjs
```

The 16 automated checks cover data, translations, challenges, geometry, route validation, distance, release versions and offline asset coverage. They also run on every push through the [test workflow](.github/workflows/tests.yml).

## 🗂️ Project structure

| Area | Files |
| --- | --- |
| Interface | [index.html](index.html), [watch.html](watch.html), [app.js](app.js), [style.css](style.css), [icons.js](icons.js), [app icons](assets/) |
| Bilingual content | [places.js](places.js), [arabic.js](arabic.js), [passport.js](passport.js) |
| Planning and rendering | [trip.js](trip.js), [map.js](map.js), [landmarks.js](landmarks.js), [scenery.js](scenery.js), [world-render.js](world-render.js) |
| Offline and checks | [sw.js](sw.js), [tests](tests/), [test workflow](.github/workflows/tests.yml) |
| Documentation | [JUDGES.md](JUDGES.md), [docs](docs/), [screenshots](docs/screenshots/) |

GitHub Pages serves the root of `main`. When changing bundled scripts or styles, update the release number across the HTML, module imports, service worker and offline tests.

<details>
<summary><strong>🎮 Controls, offline use and privacy</strong></summary>

Drag to pan, pinch or scroll to zoom and Shift-drag to rotate. On a focused map, use the arrow keys, +, − and Home. Escape goes back. The atlas respects reduced motion.

On HTTPS or localhost, open **Credits** and wait for the offline status before disconnecting. Directions, the film and external sites need internet. Bookmarks, trips, language and stamps stay in this browser until site data is cleared. Shared links contain ordered place IDs.

Models can be enlarged or shifted for visibility. Distances are approximate straight lines. Check directions and ferry availability before travelling. Stamps record quiz answers only.

</details>

## 🙏 Credits

📍 [Map sources](MAP-CREDITS.md) · 📷 [Photography and licences](CREDITS.md) · 🔤 [Fonts](assets/fonts/)

Liwa Dates is an independent business listed for visitors. It has not been contacted, and no partnership is claimed. A [permission request](docs/outreach.md) is drafted but not sent.

**Development disclosure.** AI tools including Claude and ChatGPT/Codex assisted with implementation, testing and documentation. The app runs without an AI service.
Older branches (`backup/main-before-rewrite`, `fix/coderabbit-review`) hold AI-assisted commits with `Co-Authored-By` trailers. `main` was tidied before submission, and every commit is authored by me, the solo entrant.

---

<div align="center">
<img src="assets/icon-192.png" width="40" height="40" alt=""><br>
<sub>Built for Al Dhafra · Tatweer Hackathon 2026</sub>
</div>
