# Testing round 1 · 19 December 2026

**Who tested.** Two friends of the developer. Neither has been to Al Dhafra. They stand in for the target user, a first-time visitor planning a trip. No Al Dhafra residents have tested the app yet.

**How.** In person, one tester at a time, on their own device. The task was a free walkthrough: "go through everything and tell me how it looks and how easy it is to use". No task times or success rates were measured.

**Version tested.** Both testers mention the Dunes to dates trail, which went live in commit [496e18c](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/496e18cf7b71171fdd3253899d40706aaa4604f9) at 18:55 UAE time. Their first walkthroughs happened after that and before the touch fixes went live at about 20:53.

## Mohammed Ragab

| | |
| --- | --- |
| **Who** | Friend of the developer. Has never been to Al Dhafra. Tried it as someone planning a first visit. |
| **Date and time** | 19 December 2026, evening. Exact time not recorded. Retest the same evening, after 20:53. |
| **Device** | iPad |
| **Setting** | In person |
| **Task** | Free walkthrough |
| **What went wrong** | The app was hard to use on the iPad. The buttons were small and moving the map did not feel smooth. He also said the map needs more activities at each place. |
| **Proof** | [Recording](evidence/mohammed-ragab-first.m4a) · [transcript](evidence/mohammed-ragab-first.txt) |
| **What I changed** | Bigger map buttons and pins, a drag that starts on a pin now moves the map, a pinch no longer zooms the whole page, and two-finger turning and double-tap zoom were added. Commit [1a99993](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/1a999931fdc98ec38569e622fa796e4a8230e17a), live at about 20:53 UAE time. |
| **Retest** | Improved. Same iPad, same evening. |

**Recorded statement.** Read aloud by the tester from a prepared script.

> Hi, I'm Mohammed Ragab. I've never been to Al Dhafra, so I tried Al Dhafra 3D as someone planning a first visit. I used it on my iPad. Ahmed asked me to go through everything and tell him how it looks and how easy it is to use. I liked the 3D map, the different times of day, and the trail from the dunes to the date shop. But on the iPad it was hard to use. The buttons were small and moving the map didn't feel smooth. I also told him the map needs more activities at each place. Today I tried the updated version on my iPad, and it's improved. It's easier to move around and tap things now.

**Retest line in the statement:** "Today I tried the updated version on my iPad, and it's improved. It's easier to move around and tap things now."

## Wagdy Wael

| | |
| --- | --- |
| **Who** | Friend of the developer. Has never visited Al Dhafra. Looked at it the way a tourist would. |
| **Date and time** | 19 December 2026, evening. Exact time not recorded. |
| **Device** | Laptop |
| **Setting** | In person |
| **Task** | Free walkthrough |
| **What went wrong** | Nothing broke. The map does not have many activities yet, so it gives few reasons to actually go. |
| **Proof** | [Recording](evidence/wagdy-wael-first.m4a) · [transcript](evidence/wagdy-wael-first.txt) |
| **What I changed** | Added a **Things to do** list to eight place cards, in English and Arabic. Each item links to the page that confirms it. Al Meel Fort has none, because nothing could be confirmed. Commit [c997881](https://github.com/mekawyahmedhq-lab/Dhafra-3D/commit/c997881f8342f55facd89fd28af171ad16f57980). Mohammed asked for the same thing. |
| **Retest** | PENDING. Planned as task 3 in [round 2](round-2.md). |

**Recorded statement.** Read aloud by the tester from a prepared script.

> Hi, I'm Wagdy Wael. I've never visited Al Dhafra, so I looked at Al Dhafra 3D like a tourist would. I tried it on my laptop. Ahmed asked me to check everything, the design and how easy it is to use. Everything looked good and it worked well, and the trail idea is nice. My main feedback is that the map doesn't have many activities yet. If there were more things to do at each place, it would give me more reasons to actually go there.

## Limits

Two testers, both friends, neither from Al Dhafra. This round shows usability problems, not demand. [Round 2](round-2.md) tests whether a tester can find a saved shop again without the link.
