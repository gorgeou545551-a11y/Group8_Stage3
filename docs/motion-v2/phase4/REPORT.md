# Group 8 Resort — Motion V2 / Phase 4

Status: 4A–4D frontend implementation and 4E scoped offline visual/integrity checks completed. Live functional acceptance remains pending; not a final release.

## 4B
Login/register share an editorial split layout with existing photography and responsive form. Rooms search has a photographic banner and full-width editorial results, an explicit detail link using the existing route and search parameters. Room detail has larger photography and a sticky desktop reservation panel.

## 4C
Booking and payment share a progress indicator and summary layout. Existing server quote and member eligibility rules remain unchanged. Payment displays the server hold expiry when payable, using the existing device-estimate countdown; no new transaction logic. Booking details adds a confirmation banner only when server status is CONFIRMED and retains original receipt and request display. No payment success is inferred client-side.

## 4D
Membership has a branded digital card with a reduced-motion-aware light sweep. Account and booking history have editorial photography and list layouts. Staff workspace has an updated sidebar, compact panels, table headers and row hover; original filters, editor dialogs and management forms retained. No fake metrics or backend changes.

## 4E scoped checks
- Phase 4A baseline ZIP: 378 original files byte-identical, 13 modified (12 templates and phase4.css), none missing. All original form names, actions and checked Thymeleaf bindings retained by multiset comparison; new expressions checked against existing domain/controller usage. Java, SQL, authentication, config, business JS and Phase 3 story remain byte-identical.
- Offline browser fixture projection of 16 business templates at 1440×900, 390×844 and 320×640: 48/48 checks passed (visible main, horizontal overflow <=1 px, no captured page errors, image decode). 32 full-page screenshots included. Bootstrap 5.3.6 local preview substitute, not project-pinned 5.3.3. Reduced motion enabled for these screenshots. Fixtures approximate template data, do not execute Thymeleaf conditions, do not exercise all states or submit real transactions. Desktop overview visually reviewed. Phase 4A prior 7 checks retained, not rerun in this step.
- Reproduce: `python scripts/verify-motion-v2-phase4.py --bootstrap <local-bootstrap-5.3-css> --chromium <chromium-path>` (requires beautifulsoup4 and playwright). Output docs/motion-v2/phase4/browser-results.json and screenshots. Integrity evidence in integrity.json.

## Remaining / limitations
No Maven/dependency cache, Spring Boot, MySQL, Docker, real authenticated rendering, live regression or tunnel validation. No full keyboard/accessibility test or dialog interaction test. Shared error/status/modal styles build on existing components; no new global loading/Toast system or full G01–G22 audit. Member card uses light sweep, not full 3D tilt. Phase 4E full functional acceptance remains open and must be completed in Phase 6 (or before release). Phase 5 story polish not started. All original Phase 3 carryover kept in PHASE4_BACKLOG.md. No new photography generated; existing assets reused.
