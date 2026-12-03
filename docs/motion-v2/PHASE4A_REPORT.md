# Group 8 Resort · Motion V2 / Phase 4A

**Status: Phase 4A implementation and scoped offline browser QA complete. Live Spring Boot integration and business acceptance pending.** Phase 4B–4E and Phase 5–6 have not started.

## 1. Baseline and integrity
Input: `Group8_Stage3_Motion_V2_Phase3.zip`. Byte comparison against the input: 365 existing regular files unchanged; exactly two existing files changed (`templates/home.html`, `templates/layout.html`); no missing existing files. All Java, SQL, security, configuration, original CSS/JS, story-full and GSAP vendor assets are unchanged. New files are additive.

## 2. Delivered changes
- Shared visual layer `phase4.css`: warm ivory, forest green, champagne accent; existing local Instrument Serif and DM Sans; scoped homepage design; reusable control radius, spacing and navigation styles. Existing design system retained rather than overwritten.
- Home: near full-viewport photography, editorial headline, two CTAs, horizontal availability control, asymmetric room collection with Deluxe as the large feature, photographic Experience section, facility content and closing CTA.
- `layout.html`: public navigation and footer link to existing `story-full.html` (security permits `/webjars/**`); old `/experience` kept intact; mobile menu; booking link; existing viewer role expressions and POST logout retained.
- `phase4.js`: responsive menu with Escape and aria-expanded, click-to-close, transparent-to-solid header with requestAnimationFrame throttling, no-JS expanded menu.
- Existing date validation and room category selection continue to use `site.js`. Search remains GET `/rooms`, existing four field names and values preserved. No fake inventory/prices shown; existing illustrative photography reused.
- Existing V1 native motion effects provide G02/G03/G04/G05/G06/G20; G01 and G08 added. No additional GSAP loaded on ordinary business pages; story's local GSAP unchanged. Motion effects have not been individually acceptance-tested against the full M/G list.

## 3. Browser QA
`python scripts/verify-motion-v2-phase4a.py --bootstrap <path-to-bootstrap-5.3-css> --chromium <path-to-chromium>`

Used Python Playwright, system Chromium, `set_content` with a guest-only static projection of actual home and layout templates; actual local fonts, photos, CSS and JS inlined. Local Bootstrap **5.3.6** used in preview instead of project-pinned 5.3.3, because the exact dependency is not present. HTTP navigation was blocked by the browser environment, so no Spring server was involved. Five viewport groups passed: 1920×1080, 1440×900, 1366×768, 390×844, 320×640. Image decode, transparent/solid header, mobile menu/Escape where applicable, date initialization and ordering, Deluxe category selection, action/Experience href, horizontal overflow and page errors checked. Reduced-motion and disabled-JS checks also passed. Results and 17 screenshot files are under `docs/motion-v2/phase4a`. Visual review of desktop hero/full page and 390px hero completed. This is not a complete accessibility or all-state visual audit.

## 4. Limitations and decisions
- Maven and dependency cache unavailable; no Spring Boot, MySQL, actual Thymeleaf rendering, backend regression, authenticated views, Docker or tunnel test performed. Actual navigation to story was not exercised on a server; link target and existing security rule inspected. No live business submission performed.
- Existing image assets and native motion retained to avoid introducing dependencies. Shared GSAP integration remains for later detailed motion work. Phase 4A shared design system is preliminary; remaining forms, dialogs, statuses and staff components to unify in 4B–4E.
- Offline preview is a guest visual projection, not a working booking service. Standalone distributable preview intentionally disables backend links and search submission and links to a separate standalone Phase 3 story file.
- Featured Deluxe appears first visually; desktop/mobile reading and focus order merits refinement in subsequent accessibility review. Full motion, intermediate frames and performance not measured here.

## 5. Next work
4B login/register, rooms/search/detail. 4C booking/hold/payment/confirmation. 4D membership/account/staff. 4E shared component and all-site regression. See `PHASE4_BACKLOG.md` for Phase 3 carryover and subsequent acceptance requirements.
