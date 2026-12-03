# Motion V2 — Phase 2: Escape to room selection

Status: visual implementation and native-browser acceptance passed; GSAP runtime acceptance pending. User approved proceeding while Phase 1's official GSAP runtime is not yet verified. This does not convert Not Tested into Passed.

## Scope and design
New isolated `/webjars/group8-resort/motion-v2/story.html` in the existing public resource namespace. Phase 1 engine reused. Existing `/experience`, Java controllers, templates, security, DB, tests, and deployment files are untouched (322/322 baseline files byte-identical). No GitHub changes. All examples are visual DOM content, no actual authentication, search, booking, hold, or payment requests. Main path: Alex Morgan / alex@example.test / 15–17 Jan 2027 / 2 guests / all types / Deluxe 201 / ¥420 per night, ¥840 for two nights. Exact example room facilities from `db/sample-data.sql`; no claim of real availability. The filter briefly demonstrates Deluxe then resets to All types to retain all three sample rooms. Existing guest can sign in directly and actual guest may browse before signing in. Phase 3 begins at guest details, without a real Hold yet.

## Scene motion coverage
| ID | Implementation and qualification |
|---|---|
| M01–M05 | Logo SVG path present; CSS entry text masks; scroll-linked title retreat, photograph zoom, same hero element from full screen to left-hand account window. No actual SplitText invocation; SVG logo initially visible, not a dedicated entry drawing sequence. |
| M06–M10 | Account panel enters, example values fill sequentially, register/login/welcome states, simulated button compression; same avatar moves from account panel to nav. Register/login text state changes at deterministic progress thresholds; not a full Flip morph. |
| M11–M18 | Search panel appears, calendar opens/closes, example dates and highlighted range, guests and room type change, simulated searching, panel shrinks to upper-right, sample cards stagger. Guests are a discrete 1→2 update, not a smooth numeric tween. |
| M19–M24 | Vertical progress moves horizontal cards, focused card scales up, neighbours dim, caption reflects focus, chapter/progress indicator. Title stays consistent rather than individually SplitText-revealed. |
| M25–M27 | One Deluxe image is positioned over its card photo region and expands to fill stage; zoom and sequential facilities. No actual booking made. |
| M28–M50, G01–G22 | Out of scope for this phase; existing V1 unchanged. |

The desktop uses one pinned scene for roughly ten viewport heights (native wrapper 11vh units of 100, with 100vh sticky stage); chapter buttons jump to selected reading points. Mobile/short viewport/reduced motion/no-JS use five readable articles. Shared hero, avatar, search and Deluxe nodes retain identity; the pose depends on progress, not playback history. GSAP timeline + ScrollTrigger pin/scrub code authored, using the same deterministic renderer; no Flip or SplitText calls claimed as executed. Preview uses existing photography and system fallback fonts; served version uses existing local fonts. This is a visual prototype, not the integrated final introduction page.

## Verification
- PASS: Node syntax checks; export script generated independent native HTML. No extra vendor downloads succeeded (npm DNS failure remains). No fabricated library.
- PASS: Chromium/Playwright set_content on 1920×1080, 1440×900, 1366×768, 390×844, 320×640 and 844×390; no horizontal overflow, broken image or uncaught JS errors in these checks. On desktops tested 14 progress samples including reverse and revisiting; four shared nodes stay identical and revisited poses match, chapter jump, resize, destroy/remount. Reduced motion and no-JS static articles visible. Inspected desktop contact sheet, fixed first-frame title and serif mask clipping, retested. Screenshot and raw JSON evidence alongside this report.
- NOT TESTED: genuine GSAP mode, plugin loading/version compatibility on local machine, real Spring Boot HTTP routing, full Java/MySQL regression, Docker, frame-time metrics, actual mobile devices. No claim of all M01–M27 passing final polish; remaining plugin-specific effects/precise choreography in Phase 5.

## Reproduce
Standalone preview: open `Group8_Motion_V2_Phase2_Preview.html` in Chrome/Edge. Scroll, reverse, or use chapter navigation; this file explicitly uses native fallback. No live booking link in standalone.

On a machine with internet and Node/npm, from project root:
```
node scripts/install-gsap-v2.cjs
python scripts/export-motion-v2-phase2.py phase2-gsap-preview.html --gsap
```
The second command requires Python and actual installed vendor files. Open resulting HTML; if loaded correctly the footer says GSAP 3.13.0 / SCROLL on desktop. Do not claim PASS based only on the label: run the local Playwright checks after installing playwright + Chromium in a separate test environment (make playwright resolvable via NODE_PATH): `node scripts/verify-gsap-v2.cjs` and `node scripts/verify-gsap-v2-phase2.cjs`. For served version run the original Spring Boot deployment and visit `/webjars/group8-resort/motion-v2/story.html`. On real deployment “Search real rooms” goes to `/rooms`. Original Experience continues to serve V1 until later integration.

Native test command on this Linux environment: `python scripts/verify-motion-v2-phase2.py /path/to/Group8_Motion_V2_Phase2_Preview.html` (requires Playwright and `/usr/bin/chromium`).
