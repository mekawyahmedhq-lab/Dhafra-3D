<img src="assets/icon-192.png" width="56" height="56" alt="" align="left">

# Al Dhafra 3D · Track 2 evidence

[Play the live demo](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=9#demo) · [Watch the 44-second video](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html) · [Start with the interactive route](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=9#trip=moreeb-dune,liwa-oasis,liwa-dates) · [Open the shop card](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=9#liwa-dates)

**What happens after the hill climb?** A first-time visitor knows Moreeb Dune but not the businesses around it. Dunes to dates takes that visitor via the palms of Liwa Oasis to Liwa Dates, a date business with an online store and official branches, and lets them find it again from home. Small Liwa farms with no online shop are the next step, and they have the most to gain.

## 🧭 Reproduce the experience

The demo drives the live atlas for 24 seconds. Interact to take over at any point. Reduced-motion browsers go straight to the route preview.

| Try this | What to check |
| --- | --- |
| Open the route link above. | Three numbered stops, 73 km of straight-line segments. The route is a preview. |
| Select **Add to trip**, then move Liwa Oasis up one place. | The distance changes from 73 to 90 km and the markers renumber. **Share trip** encodes the new order. |
| Open Liwa Oasis. Choose **Groundwater** under **Earn a stamp**. | A stamp appears in **Passport**. It records a quiz answer only. |
| Open Liwa Dates. Select **Save shop** and reload. | Open **Saved**, then Liwa Dates. **Visit Liwa Dates online** takes you to the producer’s own store. |
| Switch to Arabic and search for **Liwa Dates** in Explore. | The interface changes to right-to-left. The same destination and bookmark work across languages. |

**Release check, 19 December.** On the published site in Chrome, I checked all three demo stops, the 73 km to 90 km change, the groundwater stamp, a saved shop after reload and both language-specific store links. Credits reported that the offline bundle was ready. This browser used the software renderer.

The [44-second film](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html) has AI narration, an original score and [timed captions](docs/demo.vtt). Its scenes are of two kinds:

| Time | Scene | Kind |
| --- | --- | --- |
| 0:00–0:09 | “After the last race” and “Take a little detour” | Illustration and animated 3D models |
| 0:09–0:15 | The Dunes to dates route in the atlas | Screen capture of the working app |
| 0:15–0:24 | “What keeps it green?” and the Liwa Dates title | Illustration with the app’s 3D models |
| 0:24–0:29 | **Save shop** on the Liwa Dates card | Screen capture of the working app |
| 0:29–0:38 | “One week later”, in English and then Arabic | Screen capture of the working app. The week-later return is acted out to show the intended use. |
| 0:38–0:44 | End card with the link | Illustration |

The testers’ feedback is recorded separately below.

## 👥 Real users and what changed

**Who tested.** Two friends who have never visited Al Dhafra. They stand in for first-time visitors. No Al Dhafra residents have tested the app yet. Both tried it in person on 19 December 2026 as a free walkthrough. Their voice notes were read aloud from a prepared script. Full records and recordings are in [testing round 1](docs/testing/round-1.md).

| Tester | Feedback | Change | Commit | Retest |
| --- | --- | --- | --- | --- |
| **Mohammed Ragab** · iPad | “The buttons were small and moving the map didn't feel smooth.” | Bigger map buttons and pins. A drag that starts on a pin moves the map. A pinch no longer zooms the page. Two-finger turning and double-tap zoom. | [1a99993](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a) | “Today I tried the updated version on my iPad, and it's improved. It's easier to move around and tap things now.” |
| **Wagdy Wael** · laptop | “The map doesn't have many activities yet.” Mohammed said the same. | A **Things to do** list on eight place cards, in English and Arabic, each linked to its source | [c997881](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/c997881f8342f55facd89fd28af171ad16f57980) | PENDING |

**Also new in v9.** Two Liwa forts, Dhafeer and Mezaira’a, each with a source, coordinates, a licensed photo, Arabic text and a quiz question, plus a **Liwa forts** route. Both reuse the existing fort model. The nine original landmark models gained detail with 12% more triangles; a software-renderer benchmark ran in 5.14 ms before and 5.17 ms after. Phone frame rate was not measured.

**Next test.** [Round 2](docs/testing/round-2.md) asks both testers to save Liwa Dates and find it again an hour later without the link. Results are PENDING.

## ⚙️ How it works

```mermaid
flowchart TD
  P["places.js · IDs, coordinates, links"] --> V["app.js · selected places"]
  L["arabic.js · translated fields by ID"] --> V
  R["trip.js · routes and validated shared IDs"] --> V
  V --> M["map.js · camera, markers and route"]
  M --> G["WebGL or software-rendered models"]
  V --> C["Place cards and passport questions"]
  C --> S["Local bookmarks, trip, language and stamps"]
  C --> E["External shop and directions"]
  V --> F["Shareable URL with ordered IDs"]
```

Each place has a stable ID, category, coordinates, text, photo credit and source. The [route code](trip.js) uses the ordered IDs to compute great-circle distances, rounded once after summing the legs. Unknown or repeated stops invalidate a shared link. [Arabic text](arabic.js) and [questions](passport.js) use the same keys, so changing language preserves the plan.

[Map code](map.js) projects coordinates and positions the miniatures. [Landmarks](landmarks.js) generate animated mesh data. The [renderer](world-render.js) draws terrain and models with WebGL. Without WebGL, a software depth buffer draws the same landmark meshes over an illustrated map using a 2D canvas. [The service worker](sw.js) caches the bundled atlas on HTTPS or localhost. The browser keeps personal state locally. There is no visitor database.

## ✨ What is distinctive

The route is the link between the landscape, a learning activity and a business. A visitor can arrive via a shared three-stop link, find out what keeps the oasis green, and take the shop home as a bookmark. See `harvest` in [trip.js](trip.js) and `localLink`, `playDemo` and `followLink` in [app.js](app.js). The same map supports self-guided exploration and the demonstration.

## ✅ What is real

- **Working now.** Eleven real destinations with curated information, 18 sourced things to do, a Liwa forts route, bilingual search, route planning, sharing, bookmarks, quiz stamps, offline atlas assets and external links to [Liwa Dates](https://liwadates.com/shop/) and directions. The business is independently listed. No partnership is claimed.
- **Illustrated.** Terrain, lighting, wildlife and buildings are a simulation. Some models are offset for readability. Coordinates for directions are separate. Photos may illustrate a product or setting. See [map sources](MAP-CREDITS.md) and [photo credits](CREDITS.md).
- **Outside the atlas.** Road navigation, ferry arrangements, purchases and availability are handled externally. The app does not verify visits, stock, income or sales.

## 🔍 Compared with what visitors use today

Checked on 19 December 2026 against [Google Maps lists](https://support.google.com/maps/answer/7280933?hl=en), the [Experience Abu Dhabi page for Tel Moreeb](https://visitabudhabi.ae/en/things-to-do/nature-and-wildlife/natural-wonders/tel-moreeb/) and the [Abu Dhabi Culture page for Liwa Oasis](https://abudhabiculture.ae/en/Cultural-Heritage/Tangible/Cultural-Landscapes-And-Oases/Liwa-Oasis).

| | Google Maps lists | Experience Abu Dhabi | Abu Dhabi Culture | Al Dhafra 3D |
| --- | --- | --- | --- | --- |
| Save a place | Yes | Yes, **Save** | Not seen | Yes, **Save shop** |
| Share a set of places | Yes, a list link | **Add to itinerary** | Not seen | Yes, an ordered route link |
| Ready-made route from a festival landmark to a local business | Not seen | Not seen | Not seen | Yes, Dunes to dates |
| Something to learn at each stop | Not seen | Visitor tips | History and heritage | A quiz stamp at each place |
| Arabic | Not checked | Yes | Yes | Yes, right to left |
| Works offline after one visit | Not checked | Not checked | Not checked | Yes, on HTTPS |

What only this app does is join the three: a festival landmark, something to learn, and a business to find again, in one link that needs no account.

## 🏪 Pilot plan

**Aim, not a claim.** The aim is for a future operator, such as a festival organiser or a local tourism team, to run the trail. Nobody has been contacted and there is no partnership.

1. **Now.** Run [round 2](docs/testing/round-2.md) with the same two testers.
2. **Next.** Ask Liwa Dates, then a small Liwa farm, for permission to be listed, using the [draft message](docs/outreach.md). It has not been sent.
3. **Then.** Test with Al Dhafra residents and first-time visitors, giving them the trail on a QR card and asking the next day how many can reach the store without help.

**Cost.** AED 0 in hosting: GitHub Pages serves the static files, with no paid API, server database or app-store account. Content checks, translations and image permissions take my time. No visits, referrals or sales have been measured.

## 🧪 Run and verify

Serve the repository root with Python 3 and open [the local demo](http://127.0.0.1:8000/#demo). Use Node.js 22 or newer for the tests.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# In another terminal, from the same folder
node --test tests/*.test.mjs
```

The 16 automated checks cover data, translations, challenges, geometry, route validation, distance, release versions and offline asset coverage. They are separate from the Milestone 3 user feedback. They run automatically on every push through the [test workflow](.github/workflows/tests.yml).

**Final update, 19 December.** Two automated review findings still applied after the release and are fixed: the map now stops orbiting when reduced motion is switched on, and map labels are laid out again when the place guide opens or closes. The release number moved to v7 so returning visitors get the new files, and the site gained a home-screen icon and a link preview image.

**Development disclosure.** AI tools including Claude and ChatGPT/Codex assisted with implementation, testing and documentation. The app runs without an AI service.
Older branches (`backup/main-before-rewrite`, `fix/coderabbit-review`) hold AI-assisted commits with `Co-Authored-By` trailers. `main` was tidied before submission, and every commit is authored by me, the solo entrant.
