<img src="assets/icon-192.png" width="56" height="56" alt="" align="left">

# Al Dhafra 3D · Track 2 evidence

[Play the live demo](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#demo) · [Watch the 44-second video](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html) · [Start with the interactive route](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#trip=moreeb-dune,liwa-oasis,liwa-dates) · [Open the shop card](https://mekawyahmedhq-lab.github.io/Dhafra-3D/?v=4#liwa-dates)

**What happens after the hill climb?** A first-time visitor knows Moreeb Dune. A date producer in Madinat Zayed needs a way for that visitor to find the business again from home. Dunes to dates connects those two moments via the palms of Liwa Oasis.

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

The [44-second film](https://mekawyahmedhq-lab.github.io/Dhafra-3D/demo.mp4?v=2) combines screen captures from the working app with animation of its 3D models, AI narration, an original score and [timed captions](docs/demo.vtt). The return visit a week later illustrates the intended use. The two testers’ feedback is recorded separately below.

## 👥 Real users and what changed

Two people tried the working atlas. This was a small qualitative check. No task times, conversion rates or sales were measured.

| Tester | Device | What they told me |
| --- | --- | --- |
| **Mohammed Ragab** | iPad | He liked the atlas. Like Wagdy, he felt the map needs more activities, and he found it harder to use on a tablet or phone than on a bigger screen. |
| **Wagdy Wael** | Laptop | He liked it and said everything looked good. His one point was that the map does not yet have many activities to do. |

**What changed after testing.** After Mohammed found the map hard to use on his iPad, I made the map buttons and pins bigger, let a drag that starts on a pin move the map, stopped a pinch from zooming the whole page, and added two-finger turning and double-tap zoom.

**Next step.** Both testers asked for more to do on the map, so the next step is to add activities to each place, starting with the festival trail. This is planned, not finished.

I kept the map and place cards. The question still open was whether someone could go from a familiar festival landmark to a business they could find again later. I added a festival route, an explicit **Save shop** action and a direct link to the online store. These changes are design decisions. A follow-up test should ask visitors to find the producer again the next day without being given the link.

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

The route is the link between the landscape, a learning activity and a business. A visitor can arrive via a shared three-stop link, find out what keeps the oasis green, and take the producer’s shop home as a bookmark. See `harvest` in [trip.js](trip.js) and `localLink`, `playDemo` and `followLink` in [app.js](app.js). The same map supports self-guided exploration and the demonstration.

## ✅ What is real

- **Working now.** Nine real destinations with curated information, bilingual search, route planning, sharing, bookmarks, quiz stamps, offline atlas assets and external links to [Liwa Dates](https://liwadates.com/shop/) and directions. The business is independently listed. No partnership is claimed.
- **Illustrated.** Terrain, lighting, wildlife and buildings are a simulation. Some models are offset for readability. Coordinates for directions are separate. Photos may illustrate a product or setting. See [map sources](MAP-CREDITS.md) and [photo credits](CREDITS.md).
- **Outside the atlas.** Road navigation, ferry arrangements, purchases and availability are handled externally. The app does not verify visits, stock, income or sales.

## 🏪 Operating a pilot

I can maintain the site by checking business links before each festival, updating the bilingual records and publishing the static files. The current build needs no paid API, server database or app-store account. The pilot budget assumes AED 0 in new hosting fees on the existing GitHub Pages site. Content checks, translations and image permissions take staff time.

A next pilot would give visitors the same link on a QR card and ask how many can retrieve the store unaided the next day. A willing business could separately compare aggregate referrals. The pilot has yet to measure either outcome.

## 🧪 Run and verify

Serve the repository root with Python 3 and open [the local demo](http://127.0.0.1:8000/#demo). Use Node.js 22 or newer for the tests.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# In another terminal, from the same folder
node --test tests/*.test.mjs
```

The 15 automated checks cover data, translations, challenges, geometry, route validation, distance, release versions and offline asset coverage. They are separate from the Milestone 3 user feedback. They run automatically on every push through the [test workflow](.github/workflows/tests.yml).

**Final update, 19 December.** Two automated review findings still applied after the release and are fixed: the map now stops orbiting when reduced motion is switched on, and map labels are laid out again when the place guide opens or closes. The release number moved to v7 so returning visitors get the new files, and the site gained a home-screen icon and a link preview image.

**Development disclosure.** AI tools including Claude and ChatGPT/Codex assisted with implementation, testing and documentation. The app runs without an AI service.
