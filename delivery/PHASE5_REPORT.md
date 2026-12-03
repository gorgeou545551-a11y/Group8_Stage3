# Group 8 Resort — Motion V2 / Phase 5 integrated delivery

Status: Phase 5A–5C development integrated; scoped Chromium QA passed. Final performance targets and Phase 6 live business/deployment acceptance remain open. The user reported Phase 4 ran normally on their own Windows deployment; the actual local Codex source changes and test logs were not supplied. The delivered project is based on the published 5B archive.

## 1. Phase 5A/B/C scope

- 5A: varied story layouts and the three visual climaxes; progressive request, payment choice Flip, receipt mask, SVG data flow, closing SplitText, local fonts and mobile entry. See 5A report.
- 5B: title SplitText, chapter feedback, membership tilt, existing form feedback and notices, small-window fallback and 72-task audit. See 5B report.
- 5C: renderer-owned style cache, duplicate-progress guard, deduplicated aria/chapter updates and GSAP tween progress, single member-card transform composition, pointer events coalesced to animation frames, real listing card stagger. Added opening mark stroke/line entrance, date range coverage, guest count motion, filter underline feedback and individual room title entry masks. The stable peripheral room labels no longer remain partially masked. No new photos; first-view CSS animation is intentionally independent of the scrubbed timeline. Existing separate demonstration data, native fallback and static fallback retained.

Only three runtime files differ from published 5B (story-full.js, story-full.css, motion.js); no Java, SQL, business templates, price calculations, authentication, form payloads, simulated payment, mail or deployment configuration changes. The cumulative patch updates seven frontend files relative to Phase 4. The full archive retains previous source, historical reports and tests. See integrity.json. Windows patch checks all source and target hashes first, backs up originals and attempts rollback if a copy/check fails; it was not actually executed on Windows.

## 2. Motion inventory

58/72 have corresponding source implementation (not final artistic acceptance); 14/72 remain partial or intentionally use alternatives. See Phase5_Motion_Audit.csv for exact IDs and evidence. The filter remains a pulse rather than a shared selector; no independent foreground photography or dusk shot; real transaction status and totals stay server-authoritative; inline notices, native controls and immediate dialog closing are deliberately retained instead of adding potentially disruptive animations. No claim of 72/72 completion.

## 3. Independent QA (actually executed)

- Before the last room-title mask-only correction, legacy browser regression 11/11, 663 dense + 333 additional samples (996 total) on three main and two additional desktop sizes, no detected page/visible panel overflow, reversible Flip 49 px, SplitText, SVG paths, reduced motion, no-JS, forced native mode, lifecycle and mobile checks. Evidence in docs/motion-v2/phase5c/regression-before-title-fix and associated logs. Last correction modifies only room title clipPath timing. Final performance/fast-jump checks and screenshot review ran against the corrected final HTML.
- 48/48 offline business projection checks (16 templates × 1440×900, 390×844, 320×640), zero captured page errors. Projection uses local Bootstrap 5.3.6 rather than project 5.3.3 and does not run Thymeleaf/Spring/MySQL. All 32 screenshots and result JSON in phase5c/business.
- Final performance test: 1440×900 headless Chromium, two runs per version, 241 requested animation-frame positions per run, forward and reverse. Reproducible baseline and final self-contained HTML in delivery; exact raw results in docs/motion-v2/phase5c/performance.json.

| Measurement | Phase 5B mean | Phase 5C mean |
|---|---:|---:|
| DOM mutation records per run | 3925 | 3055 |
| Median frame interval | 16.7 ms | 16.7 ms |
| P95 frame interval (mean of run percentiles) | 33.4 ms | 50.0 ms |
| Intervals over 33.4 ms | 18 | 23 |
| Layout count | 203 | 206 |
| Total task duration | 0.984 s | 0.988 s |

DOM mutation records decreased by 22.2%; neither layout count nor frame timing is demonstrably improved. Earlier pre-title-fix run showed a different timing direction, evidence of variability. Shared container, programmatic scroll jumps and two runs per version cannot establish a stable 60 FPS guarantee or real device performance. Do not interpret the median interval as sustained FPS.

- 90 deterministic pseudo-random jumps (rapid forward/reverse), returned to identical sampled state: room geometry, chapter, timer, request and locked quote. Date highlight intermediate state and reset confirmed. One active trigger. No JS errors captured.
- Six destroy/reboot cycles plus original mount: DOM nodes stayed 1002. After forced GC the JS heap grew from 2,273,420 to 2,573,356 bytes (~0.30 MB). No claim of leak-free behavior; longer baseline-controlled profiling and attribution remain necessary. Final screenshots of seven scenes captured. Visual review of collection confirms stable title mask corrected; screenshots are sampled, not exhaustive visual acceptance.

## 4. Reproduction

From project root (Python + Playwright + Chromium required):

```
python scripts/export-motion-v2-phase5.py final-preview.html
python scripts/verify-motion-v2-phase5c-performance.py delivery/Phase5B_Benchmark_Baseline.html final-preview.html
python scripts/verify-motion-v2-phase5b-regression.py final-preview.html
python scripts/verify-motion-v2-phase5b-dense.py final-preview.html
python scripts/verify-motion-v2-phase5b.py final-preview.html
python scripts/verify-motion-v2-phase5b-business.py --bootstrap PATH_TO_BOOTSTRAP_CSS
```

The legacy 5B test scripts write into phase5b; preserve those historical files if needed, or run in a scratch copy. Current archive retains historical and new evidence separately. CHROMIUM_PATH can override system Chromium for supported scripts; adjust --chromium for business projection. The bootstrap stylesheet used in the offline test is not part of the runtime patch.

## 5. Phase 6 remaining gates

- Real Spring Boot/MySQL/Thymeleaf regression against the updated source (mvn verify with dedicated test schema), browser smoke tests with actual authentication, booking, hold expiry, payment success/failure, member discount, permissions and reminders; actual Spring-hosted Experience route and assets.
- Windows patch and local restart smoke test, then optional Docker rebuild/deployment. Do not overwrite local Codex configurations or initialize existing databases again.
- Longer physical scroll profiles on user's PC (CPU/GPU, frame intervals, layout/paint and heap across sustained remount); investigate heap trend. Review all intermediate frames manually, keyboard/focus and reduced motion, remaining artistic motion gaps and photography. Retain PHASE4_BACKLOG.md.

No real backend tests, deployment, real payments or live SMTP were executed here. Phase 5 is an integrated development milestone, not a claim of final release or full functional/performance acceptance.
