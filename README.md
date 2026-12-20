<div align="center">
<img src="assets/icon-192.png" width="72" height="72" alt="">

# Al Dhafra 3D

**After the last race at Moreeb Dune, how will a visitor find a Liwa date shop again?**

Tatweer Hackathon 2026 · Edition 2 · Track 2 Community · English and العربية

<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/#demo"><img src="docs/tour.svg" width="174" alt="Play the interactive 24-second tour"></a>
<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html"><img src="docs/film.svg" width="174" alt="Watch the 44-second film"></a>
<a href="JUDGES.md"><img src="docs/guide.svg" width="174" alt="Read the judges’ guide"></a>

<a href="https://mekawyahmedhq-lab.github.io/Dhafra-3D/"><img src="docs/screenshots/atlas.jpg" width="100%" alt="The bilingual atlas of eleven places across the coast, islands and dunes of Al Dhafra"></a>
</div>

## Dunes to dates

A first-time visitor may know the festival and miss the growers, craftspeople and shops around it. [Open the three-stop trail](https://mekawyahmedhq-lab.github.io/Dhafra-3D/#trip=moreeb-dune,liwa-oasis,liwa-dates) or scan a [bilingual pilot card](docs/festival-trail.pdf). The trail connects an event to a tradition and a shop that visitors can reach after they leave.

| Stop | What to do |
| --- | --- |
| **1 · Moreeb Dune** | Find the hill climb and a weaving workshop in the festival souk. |
| **2 · Liwa Oasis** | Learn what keeps the palms green. Answer **Groundwater** to earn a stamp. Find the summer rutab market in **Things to do**. |
| **3 · Liwa Dates** | See how palm fronds become a gift box. Select **Save shop**, reopen the atlas in the same browser and follow **Open store**. **Download contact** keeps a copy of the store link outside the browser. |

The shop is an independent listing. Liwa Dates describes its [roots in Liwa and work with growers](https://liwadates.com/about-us/). The app gives visitors a route back to its own catalogue. Repeat visits, referrals and sales have yet to be measured.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/festival-trail.jpg" alt="A numbered itinerary from Moreeb Dune to Liwa Dates"><br><b>Plan the trail</b> · 73 km in straight lines</td>
<td width="50%"><img src="docs/screenshots/save-shop.jpg" alt="The shop card with save, store and contact actions"><br><b>Keep the shop</b> · save it or download a contact</td>
</tr>
<tr>
<td><img src="docs/screenshots/arabic.jpg" alt="Right-to-left guide and Arabic shop actions"><br><b>العربية</b> · switch languages during a trip</td>
<td><img src="docs/screenshots/passport.jpg" alt="Two earned quiz stamps in the passport"><br><b>Collect stamps</b> · a question at each stop</td>
</tr>
</table>

## What works in v10

- **Explore 11 destinations, 5 routes and 23 sourced activities.** Search in either language for a place, area or activity. Try **weaving** or **خوص النخيل**. Press Enter to open the first match. On a phone, use the arrow above the guide to expand it.
- **Plan a trip.** Preview a shared route without changing your plan. Add missing stops, move them up or down and share the new order. The total updates as you move stops. Island routes include a crossing reminder.
- **Return to a business.** A saved shop appears above the festival trail on the home view and in **Saved**. The contact file contains the business name, town and store URL in the selected language. No account, paid API or analytics service is required.
- **Explore in 3D or overhead.** Switch between [day](docs/screenshots/atlas.jpg), [sunset](docs/screenshots/sir-bani-yas-sunset.jpg) and [night](docs/screenshots/night.jpg). WebGL draws the terrain and animated models. A software renderer draws the same landmarks over an illustrated map when WebGL is unavailable.
- **Take over the tour.** Select **24s tour** on the first route or **Guided tour** for a regional flyover. The short tour reveals the real quiz and shop controls. It leaves the visitor’s trip, bookmarks and stamps alone. Reduced motion opens the route preview directly.

[Phone in English](docs/screenshots/phone.jpg) · [Phone in Arabic](docs/screenshots/phone-arabic.jpg) · [Return visit](docs/screenshots/return.jpg) · [Accessible film and transcript](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html)

## What testing changed

Two friends who had never visited Al Dhafra explored the app in person on 19 December 2026. The iPad tester found the controls small and panning awkward. After [larger targets and gesture fixes](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a), he reported easier tapping and movement. Both testers asked for activities. The [first response](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/c997881f8342f55facd89fd28af171ad16f57980) covered eight places. The current version covers all eleven.

The recordings are prepared statements read by the testers. These walkthroughs provide usability feedback. No resident, grower or shop operator has validated the outcome. The delayed return task is still planned.

[Testing records](docs/testing/round-1.md) · [Follow-up protocol](docs/testing/round-2.md) · [Evidence and limits](JUDGES.md)

## Community engagement

On 19 December 2026, the solo developer reports sending six emails in English and Arabic to three local businesses, offering free independent listings with no payment or partnership requirement. All three are **Sent / Awaiting reply**; no acceptance or endorsement is claimed. See the [outreach record](docs/outreach.md) and [redacted screenshots and evidence limits](docs/evidence/README.md).

## Run locally

From the repository root with Python 3, run the following command. Open [the atlas](http://127.0.0.1:8000/), [the tour](http://127.0.0.1:8000/#demo) or [the film](http://127.0.0.1:8000/watch.html). The source uses ES modules, so serve it over HTTP. There is no build step.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Use Node.js 22.7 or later for the 20 automated checks. The [workflow](.github/workflows/tests.yml) runs them on pushes to main and pull requests.

```sh
node --test tests/*.test.mjs
```

Five additional browser journeys run locally with Google Chrome and Playwright 1.45 or later. The test starts a temporary loopback server, isolates each journey and blocks third-party requests. If Playwright is already available, run just the last command.

```sh
npm install --no-save --no-package-lock playwright
node tests/browser-smoke.mjs
```

[Read the verification steps](JUDGES.md#verification) for offline use, keyboard controls and the test boundaries.

## Implementation

| Area | Source |
| --- | --- |
| Screen layout and behavior | [index.html](index.html), [style.css](style.css), [app.js](app.js), [icons.js](icons.js) |
| Places, translations and questions | [places.js](places.js), [arabic.js](arabic.js), [passport.js](passport.js) |
| Distance, route validation and vCard export | [trip.js](trip.js) |
| Camera, touch and rendering | [map.js](map.js), [world-render.js](world-render.js), [landmarks.js](landmarks.js), [scenery.js](scenery.js) |
| Offline bundle, film and checks | [sw.js](sw.js), [watch.html](watch.html), [tests](tests/) |

GitHub Pages serves the root of main. The public links show the deployed release. For the exact version in this checkout, run it locally. Keep the release number in the entry points, module imports, service worker and [offline tests](tests/offline.test.mjs) in sync when updating bundled files.

## Credits and scope

[Map sources](MAP-CREDITS.md) · [Photo licences](CREDITS.md) · [Font licences](assets/fonts/) · [Film captions](docs/demo.vtt) · [Community outreach](docs/outreach.md)

The geography is illustrative. Landmarks may be enlarged or moved to separate nearby models. Directions use separate coordinates or destinations. Straight-line totals exclude road detours and crossings. The producer controls stock and fulfilment. Passport stamps record quiz answers only.

**Development disclosure.** This is a solo project. Claude and ChatGPT/Codex assisted with code, testing and documentation. The film uses AI narration. The atlas runs without an AI service. Earlier history was reorganised. Backup branches preserve earlier AI-assisted work, as described in the [judges’ guide](JUDGES.md#development-record).

## Creator

Created by [Ahmed Ragab Mekawy (AHM3D)](https://ahm3d.app/). See the [official portfolio](https://ahm3d.app/projects) for more projects.
