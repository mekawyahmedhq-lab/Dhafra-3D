# Al Dhafra 3D · Track 2 evidence

[Try the 24-second tour](https://mekawyahmedhq-lab.github.io/Dhafra-3D/#demo) · [Open the trail](https://mekawyahmedhq-lab.github.io/Dhafra-3D/#trip=moreeb-dune,liwa-oasis,liwa-dates) · [Watch the film](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html) · [Print two QR cards](docs/festival-trail.pdf)

**The visitor remembers the race. Can they find the shop a week later?** Dunes to dates follows a first-time visitor from Moreeb Dune to a palm grove and a shop in Madinat Zayed. Saving that shop gives the visitor a way back to its own catalogue after leaving Al Dhafra.

## Community benefit

The [Edition 2 Community brief](https://tatweerhackathon.com/hackathon) asks teams to show the local beneficiary, the benefit and the evidence.

| Question | Answer and evidence |
| --- | --- |
| Who gains locally? | Liwa Dates is the first business on the trail. It describes its [origins in Liwa and support for local date producers](https://liwadates.com/about-us/) and lists a [Madinat Zayed branch](https://linktr.ee/liwadates.official). It has no affiliation with this project. |
| What can visitors do for the business? | Keep the store address, reopen the English or Arabic catalogue at home, or share the route with someone else. The shop gets a direct path for future enquiries or orders without having to join a new marketplace. |
| What has been demonstrated? | Two visitor proxies tried the atlas. Their feedback led to concrete changes. Browser tests independently reproduce the route, shop save, offline reload and direct store link. No human return-rate or sales result is available. |

## Local business outreach

On 19 December 2026, the solo developer reports sending English and Arabic emails to Liwa Dates, Ghanayem Farm and Kharayf: **three businesses, six messages**. Each offered a free, independent listing without payment or partnership requirements and offered edits, photo replacement or removal on request. All three are **Sent / Awaiting reply**. No acceptance, reply, endorsement or partnership is claimed. The [outreach table and contact sources](docs/outreach.md) and [redacted screenshots with evidence limits](docs/evidence/README.md) distinguish sender-provided evidence from independent verification.

**Why this trail?** The winter hill climb brings visitors to the dunes. The summer date harvest gives them a reason to return. In July 2026, the separate Liwa Dates Festival had 97 Rutab Market outlets and 68 Heritage Souq stalls, according to the [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/22nd-liwa-dates-festival-attracts-record-breaking-participation-and-visitor-numbers/). Those are festival figures. None are attributed to this app.

A visitor could already [build a list in Google Maps](https://support.google.com/maps/answer/7280933?hl=en), read about [Tel Moreeb](https://visitabudhabi.ae/en/things-to-do/nature-and-wildlife/natural-wonders/tel-moreeb/) or look up [Liwa Oasis](https://abudhabiculture.ae/en/Cultural-Heritage/Tangible/Cultural-Landscapes-And-Oases/Liwa-Oasis). This trail puts the event, a groundwater question and a local product in one ordered link. Visitors see a date palm in the oasis, then learn how palm fronds become a [woven gift box](https://liwadates.com/product/mezaira-box/).

## A one-minute walkthrough

Use a fresh browser profile for the original stop order. Public links follow the deployed version. [Run this checkout locally](README.md#run-locally) to check every v10 feature.

| Action | What to look for |
| --- | --- |
| Open the [interactive trail](https://mekawyahmedhq-lab.github.io/Dhafra-3D/#trip=moreeb-dune,liwa-oasis,liwa-dates). | Three stops, 73 km in straight lines. Previewing the link leaves **My trip** untouched. |
| Select **Add to trip**. Move Liwa Oasis up one place. | The total becomes 90 km. Pin numbers change and **Share trip** carries the new order. |
| Open Liwa Oasis and answer **Groundwater**. | A stamp appears in **Passport**. It records knowledge, without checking location. |
| Open Liwa Dates and select **Save shop**. Return to **Explore**. | In v10 the shop appears above the trail. Open **Saved** after a reload to verify persistence. |
| Switch to Arabic, then search for **خوص النخيل** in Explore. | The shop appears from the activity text. **Open store** targets the Arabic catalogue. **Download contact** exports a vCard with the store URL. |

![A returning visitor can reach Liwa Dates from the home view](docs/screenshots/return.jpg)

## Evidence from real people

On 19 December 2026, two friends each explored the working atlas in person. Neither had visited Al Dhafra. The invitation was an open walkthrough, with no timed task or prompt to buy. The [test notes, audio and transcripts](docs/testing/round-1.md) identify the testers and devices. The recorded statements were read from a prepared script. Treat the comments as qualitative reports.

| Observation | Response | Follow-up |
| --- | --- | --- |
| The iPad tester found buttons small and movement awkward. | [Larger targets, pin dragging, pinch and rotation](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a) | The same tester reported easier movement and tapping that evening. |
| Both testers wanted reasons to visit each place. | [Activities on eight cards](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/c997881f8342f55facd89fd28af171ad16f57980), expanded in v10 to 23 activities across 11 places. | The activity retest is still open. |
| Can a first-time visitor find the shop later without a link? | Return shortcut, independent contact download and [follow-up protocol](docs/testing/round-2.md). | Automated persistence verified. Human recall remains untested. |

No residents or producers have tested the app. The records above are dated 19 December and do not establish completion of any earlier milestone.

## Pilot proposal

1. **Follow up on outreach.** Await replies to the [three business contacts](docs/outreach.md). Ask each business to verify its details before describing a listing as approved. Offer correction and removal. Seek further listings only with the business's agreement.
2. **Try the printed trail.** With organiser approval, invite ten first-time visitors to scan the [festival card](docs/festival-trail.pdf). Let them explore unprompted. Record how many reach the shop and save it, and whether language or connectivity gets in the way.
3. **Check recall the next day.** Ask the same volunteers to reach the store without sending the link again. Record independent completions out of all ten and report nonresponses separately. A proposed target is seven successful returns. Ask those who got stuck where they looked first.
4. **Check the benefit with the seller.** If the business opts in, ask it to count enquiries mentioning the trail for one week. Keep enquiries separate from purchases. Review wording with the seller before expanding. Collect aggregate counts only and no customer contact or order details.

The initial two-person [same-day test](docs/testing/round-2.md) is a rehearsal for that pilot. Neither study has reported outcomes yet. Current hosting uses GitHub Pages with no paid API or database. A local operator would still need time for seasonal checks, translation and seller review, plus a printing budget.

## Verification

**Local release check · 19 December 2026.** The [20 Node checks](tests/) cover bilingual data, all 11 quizzes, models, route validation, distances, contact export, cache scope and bundled assets. The [Chrome suite](tests/browser-smoke.mjs) runs five separate journeys. See [commands](README.md#run-locally).

| Check | Reproduced locally |
| --- | --- |
| Film | Playback, 44-second duration and timed English text track. |
| Tour without WebGL | Three stops at eight-second intervals using a simulated clock. No automatic saves, stamps or imports. |
| Desktop route | Take over, import, reorder, inspect manual share text, retry the quiz, earn a stamp, save the shop, disconnect and reload twice. |
| Touch and Arabic | Reduced motion, invalid route recovery, phone guide expansion, cross-language search and Arabic contact file contents. |
| Storage blocked | Search by activity, open with Enter, go back with Escape and retain a session-only bookmark with an explicit warning. |

A separate upgrade check served v9 and then v10 at the same local address. After the worker checked for updates, one refresh brought up v10 and retired the old cache without interrupting the open page.

The checks use isolated browsers. Touch is emulated. The tests inspect the handoff URL without placing orders. The QR handout links to the public route. Its two codes were decoded from the A4 render. A physical print and a field pilot are still outstanding.

**Offline.** On localhost or HTTPS, wait for **Credits** to report that the atlas is available offline. Disconnect and reload. Store pages, directions and the hosted film need internet. If an older version is cached, open the site online and refresh after the new offline bundle installs. A fresh private window is another way to check the deployed build.

**Access.** Use Tab to reach the map, arrow keys to pan, + and − to zoom, Home to reset and Escape to go back. Reduced motion skips the initial 24-second sequence. The list remains available when the map hides crowded labels at small sizes.

## What the film shows

[Watch with transcript](https://mekawyahmedhq-lab.github.io/Dhafra-3D/watch.html) · [Timed captions](docs/demo.vtt) · [MP4](demo.mp4)

The film has AI narration and an original score. The route at 0:09–0:15 and the shop and language screens at 0:24–0:38 are app captures. The opening, oasis interlude and end card use illustrations and animated models. The return one week later is staged. It illustrates the proposed use and supplies no retention evidence. The captures predate v10.

## Development record

The [planner](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/7c3b1dc) preceded the [festival trail](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/496e18cf7b71171fdd3253899d40706aaa4604f9). [Version 9](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/95217384b70d4d2d6ffc770bdb7f1333b60183ff) added Dhafeer and Mezaira’a forts. Those two reuse the fort model. Version 10 adds activity search, more coverage and Arabic sources, shop return and contact actions, a phone reading view and browser tests.

[Place IDs](places.js) tie [translations](arabic.js), [questions](passport.js) and [ordered trips](trip.js) to the same destination. The browser rejects unknown and duplicate stops and rounds the total great-circle distance after summing the legs. [Map code](map.js) projects and separates miniatures for legibility. [WebGL and software drawing](world-render.js) share [landmark meshes](landmarks.js). The [service worker](sw.js) caches a complete release under the site scope. Personal state stays in the browser. See [photography](CREDITS.md) and [terrain sources](MAP-CREDITS.md).

The solo entrant used Claude and ChatGPT/Codex for implementation, testing and documentation. The atlas requires no AI service. Main history was reorganised during development. Earlier AI-assisted commits with co-author trailers remain in [backup/main-before-rewrite](https://github.com/mekawyahmedhq-lab/Dhafra-3D/tree/backup/main-before-rewrite) and [fix/coderabbit-review](https://github.com/mekawyahmedhq-lab/Dhafra-3D/tree/fix/coderabbit-review).
