# Motion V2 — Phase 1: GSAP foundation and continuity lab

**Status: PARTIAL — visual prototype and fallback infrastructure passed; official GSAP assets and GSAP runtime verification blocked. Phase 1 gate is not fully passed.**

## Scope and preserved baseline
Source: `Group8_Stage3_Motion_V2_Phase0.zip`. All 305 baseline files are byte-identical. Only new files added; original V1 pages, public routes, Java, SQL, tests, Docker assumptions and deployment configuration are not modified. No GitHub push. The lab is deliberately independent from `/experience`: it lives in the pre-existing public `/webjars/group8-resort/` namespace; actual Spring Boot serving of the new static resource remains to be verified. No real reservation or payment operations occur. Example Deluxe 201, 2 guests, 2 nights, CNY 840, no real hold, no payment.

## Implemented architecture
- `motion-v2/motion-v2.js`: version-pinned sequential local plugin loading (Core, ScrollTrigger, Flip, SplitText); checks versions; plugin registration; `gsap.matchMedia` branch; isolated per-root lifecycle, scoped cleanup; native media-query fallback. No CDN runtime requests.
- `motion-v2/lab.js`: scroll-derived normalized progress, piecewise eased deterministic geometry, one persistent shared image node, three chapter labels; GSAP timeline + ScrollTrigger pin/scrub branch authored; native sticky/RAF branch verified. Chapter buttons, reverse scroll, resize/re-init. The shared photo remains one DOM element; no cross-fade substitution. Uses explicit deterministic geometry instead of invoking Flip per frame. Flip and SplitText are prepared as plugins for later scenes, not exercised by the prototype.
- `motion-v2/motion-v2.css` and `lab.html`: visual prototype; no-js/mobile/reduced-motion static narrative. Independent styles; V1 motion.js never owns this lab's elements.
- `scripts/install-gsap-v2.cjs`: fetch official npm 3.13.0 with scripts disabled, verify version headers, retain notices, record package integrity and per-file SHA256. Syntax checked, actual install blocked.
- `scripts/export-motion-v2-preview.py`: self-contained offline native-mode HTML (existing images embedded; system font fallback in standalone file).
- `scripts/verify-motion-v2-fallback.py`: Playwright verification of the self-contained preview/fallback.
- `scripts/verify-gsap-v2.cjs`: Playwright verification to run once official packages installed; syntax checked, not executed here.

## Dependency blocker
Official sources: https://www.npmjs.com/package/gsap ; https://gsap.com/docs/v3/Installation/ ; https://gsap.com/standard-license/ ; https://github.com/greensock/GSAP/tree/3.13.0 . GSAP 3.13.0 is intentionally pinned as a stable known release, not claimed latest. The official standard license permits website implementation subject to its terms; retain all proprietary notices. Direct npm access failed EAI_AGAIN; raw GitHub DNS and download attempts also failed. No third-party GSAP binaries included; no substitute library mislabeled GSAP. Browser preview explicitly displays NATIVE FALLBACK / SCROLL. A working internet-connected machine must run the installer to obtain official distribution and manifest. GSAP Core/ScrollTrigger/Flip/SplitText runtime not verified here.

## Actual checks
- PASS: JavaScript syntax (engine, lab, installer, GSAP verification script).
- PASS: Chromium Playwright, standalone HTML embedded into browser with `set_content` (local file and local HTTP navigation were restricted in this environment). Six viewport sizes: 1440×900, 1366×768, 1920×1080, 390×844, 320×640, 844×390; no horizontal overflow, broken images or uncaught JS errors in these samples.
- PASS: desktop progress sequence 0 → .23 → .5 → .74 → 1 → .5 → 0; same image DOM node, exact rounded geometry on revisiting start and midpoint; chapter control tested; desktop/mobile resize, destroy and remount tested.
- PASS: simulated local vendor load failure activates native fallback; static mode for small viewport or reduced motion, three articles remain readable with JavaScript disabled.
- PASS: inspected 1440×900 chapter screenshots, corrected overlap between order thumbnail and room title; added photograph overlay for better text legibility; repeated tests after fix.
- NOT TESTED: genuine GSAP branch, Flip/SplitText effects, real served asset requests, keyboard-only assistive-technology audit, continuous frame timing, Chrome/Edge/Safari actual devices, 27 Java/MySQL tests, Docker deployment.
- Note: browser checks used inlined CSS/JS and images with fallback fonts, not a full Spring Boot process. No quantitative FPS or network performance claims.

Evidence: `phase1/browser-check.json`, `phase1/source-integrity.json`, screenshots `phase1/lab-1.png`, `lab-2.png`, `lab-3.png`, `lab-mobile.png`.

## How to use
Open `Group8_Motion_V2_Phase1_Preview.html` in Chrome/Edge for the self-contained native visual experiment. Desktop: scroll to pinned scene, continue to see shared photo grow and shrink, then reverse. Mobile: natural stacked reading. To actually enable GSAP, unzip full package, install Node.js 18+ and npm if needed, run `node scripts/install-gsap-v2.cjs` from project root. Then start the existing project using its normal environment and visit `/webjars/group8-resort/motion-v2/lab.html`. The badge should say `GSAP 3.13.0 / SCROLL` on a desktop viewport with reduced motion disabled. To verify without Spring Boot, install Playwright and browser binaries in an appropriate Node test environment and run `node scripts/verify-gsap-v2.cjs` (must resolve playwright via Node module path). A PASS in that script is a prerequisite for closing Phase 1.

## Phase 1 acceptance
| Item | Status |
|---|---|
| Version and official license review | Passed |
| Local vendor installer + version checks | Implemented; install blocked |
| Reusable lifecycle and timeline | Authored; native branch passed, GSAP branch untested |
| Shared image geometry | Native browser passed |
| Responsive, reduced motion, no-JS | Native browser passed |
| GSAP runtime/cleanup | Not tested |
| Baseline integrity | Passed 305/305 |
| Full application regression | Not tested |

Do not mark Phase 1 complete until official dependencies and GSAP-mode acceptance test pass. Phase 2–6 remain out of scope.
