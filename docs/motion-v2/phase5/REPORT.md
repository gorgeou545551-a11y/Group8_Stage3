# Group 8 Resort — Motion V2 / Phase 5, first iteration (5A)

Status: story choreography and composition first pass implemented; scoped browser regression and intermediate-position checks passed. Phase 4 live acceptance is a user-authorized planning assumption, not observed test evidence. The full M01–M50/G01–G22 artistic/interaction acceptance and Phase 6 live deployment remain open.

## Changes
- Search: scenic backdrop, centered editorial title and horizontal date/guest/type controls; search panel transforms into compact gallery summary.
- Collection: larger central card (up to 54% stage width, 61% stage height, photo 73% of card), narrower/darker adjacent cards and chapter jump centered on Deluxe. Shared Deluxe photo stays the same DOM node and expands into room detail.
- Guest details: left photographic summary and right guest form, same dates, room, guest and example quote; special-request chip moves across the panels and reappears in service scene (M31 first pass).
- Hold: centered square ring scaled to half the stage height, headline and explanatory copy separated from the timer, then the same ring moves to payment. The display is illustrative and tied to scroll, not actual availability.
- Payment: centered panel; member comparison animates the separate ¥84 saving, never edits the locked ¥840 main example (M38). Flip.getState/Flip.from drives a reversible method indicator (M39); payment panel's silhouette interpolates to the centered receipt while the receipt reveals with a clip mask (M42). The same ring draws the success checkmark outside the receipt, and the Deluxe photo and receipt continue into history.
- Service: staggered staff rows (M47); request state remains synchronized; SVG path draws illustrative Browser → Spring Boot → MySQL → staff/reminder flow (M48).
- Closing: actual SplitText word tween, scroll-scrubbed and reverted on destroy (M50); opening image reused with a slightly warmer grade. This is not a new verified dusk image.
- Repeated query selectors cached; stage size cached and invalidated on resize/refresh; guarded pose writes and aria state updates. Width/height interpolation remains for shared geometry; no measured FPS improvement claimed.
- Mobile: unpinned editorial chapter flow with progressive entry animation using IntersectionObserver; reduced-motion and disabled-JS preserve readable fallback. No changes to actual booking logic.
- New standalone exporter embeds original local WOFF2 fonts, photos and GSAP. The original Phase 3 exporter remains historical; use the Phase 5 exporter for the current story.

## Actual verification
- Chromium via Playwright on self-contained exported HTML; 11/11 prior lifecycle/reverse/resize/fallback regression check groups passed, zero captured page errors. See legacy-regression.json.
- 221 evenly spaced forward positions per viewport (1440×900, 1366×768, 1920×1080): 663 positions; no document horizontal overflow, no high-opacity (.97+) sampled account/search/next-panel scrollHeight overflow greater than 2 px. See dense-checks.json. This does not detect every visual overlap, invisible/partly visible clip, or timing issue. Not frame-rate measurement.
- In each desktop size, method indicator moves 49 px and returns to the original position on reversal; SplitText creates four word elements; three SVG data-flow paths complete. Mobile observer activates at 390×844, not in reduced-motion mode. All 11 fallback articles remain present.
- Thirteen actual 1440×900 screenshots stored here; screenshot positions include all 11 chapters, payment and booking history. Visual review fixed confirmation photo covering booking ID, checkmark overlapping headline, and compact search clipping. A small number of deliberate transition frames remain to be examined manually.
- Compared with Phase 4 ZIP: 427 original files, 423 byte-identical; 4 changed (three story assets and backlog), none missing. No original business templates, Java, SQL, business JS, security, config, dependencies or GSAP vendor files changed. See integrity.json.

## Reproduce (Windows project root)
```powershell
python -X utf8 .\scripts\export-motion-v2-phase5.py phase5-preview.html
Start-Process .\phase5-preview.html
python -m pip install playwright
python -m playwright install chromium
python -X utf8 .\scripts\verify-motion-v2-phase5-regression.py phase5-preview.html
python -X utf8 .\scripts\verify-motion-v2-phase5-dense.py phase5-preview.html
```
Set CHROMIUM_PATH to an existing Chromium executable if required. On actual Spring Boot the existing experience navigation targets `/webjars/group8-resort/motion-v2/story-full.html`; no new navigation changes.

## Open tasks
- Phase 5B: individually audit M01–M50 and G01–G22 (the implementation coverage above is not individual artistic acceptance), refine shared-element Flip usage beyond the local payment indicator, tune story dwell and transitions, handle additional narrow desktop viewport dimensions, inspect intermediate overlaps/contrast/focus, and complete global component motion (toast/loading/dialog, member tilt, etc.).
- Phase 5C/6: profile actual performance, optimize remaining layout mutations if evidence warrants; validate hosted route, exact dependencies, Java/MySQL regression, accessibility, Docker/tunnel. Existing Phase 4 backlog retained. No real Java/MySQL execution, live payment/SMTP, or deployment claimed.
