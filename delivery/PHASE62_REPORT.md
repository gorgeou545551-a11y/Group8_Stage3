# Group 8 Resort — Phase 6.2 / Booking Flow Refinement

## Delivery status
All five planned workstreams have source changes in this integrated version. This is a development handoff, not final production acceptance. Baseline: original Phase 6 archive plus Phase 6.1's CSS/JS. The locally deployed Codex variant is not available here. No database migration, schema change, payment service rewrite, authorization change, or edits to existing test files. Existing demo comments, autoplay schedule and Experience entry remain intact.

## 6.2A — Shared motion
- Added progressive CSS entrance animations for business headings, photos, room cards, checkout panels and account/history, with capped stagger delays.
- Browser-supported cross-document View Transitions opt-in and matching photo names for room list, detail and new reservation; ordinary navigation is the fallback. This is implemented but has not been exercised against a running Spring server.
- Reduced-motion styles, keyboard focus, and duplicate POST submission guard. Existing server validation and form payloads remain authoritative.
- Confirmation checkmark only animates after a successful payment redirect (flash attribute). Existing confirmed bookings render the static checkmark.

## 6.2B — Availability and room detail
- New read-only `RoomOffer` and batched SQL `offers` projection; distinguishes confirmed overlap, unexpired hold, manual maintenance/unavailability, and available. Date intervals retain the half-open overlap rule. Manual restrictions take precedence. Capacity/type constraints still filter the list. Existing `findAvailable` and transaction checks unchanged.
- `/rooms` now displays all matching rooms by default, including unavailable ones; explicit Available only filter preserves availability-only browsing. Added price/capacity ordering, counts, gray photography, status text, estimated standard total and reset link. Details remain accessible but reservation action is restricted.
- Detail page uses full-stay overlaps, not just first day; title facts (actual maintained facility text, capacity, stay length), estimate, date recheck, filter context and mobile fixed booking action. No invented facilities or photos.
- Remaining: exact scroll-position restoration across navigation, structured amenities/icons, member pricing for list view, expanded image galleries.

## 6.2C — Booking/payment/receipt
- Estimated subtotal, savings and total are displayed server-side, and updated as dates change via client JS. Active membership is checked before hold; final locked amount remains calculated by BookingService, with original transaction/overlap rules.
- Account name/contact prefill; character counter and date constraints; recovery link on booking validation failure.
- Server deadline + server clock snapshot with monotonic elapsed estimate, SVG ring, warning under two minutes and disabled payment action on estimated expiry. Server rechecks validity; snapshot may lag network time. No polling endpoint added.
- Payment method tiles synchronize the existing native select and preserve original values Alipay/Wechat; native select remains as accessible fallback. Existing payment errors and retry path retained.
- Room photograph on payment and confirmation, confirmed-step indicator, fresh check animation, print/save via browser print dialog. No fake success. Some cross-page shared-element transitions and bespoke receipt masking remain partial.

## 6.2D — Accounts, membership, staff
- Real customer name, booking count, next confirmed stay, valid pending payment shortcut; history photos, client-side status filter and action links. Expired holds are distinguished even before the scheduler updates the record.
- Membership status on card, illustrative break-even, membership success message. Membership charges and previously locked quote remain unchanged.
- Staff dashboard reads real per-date availability/holds/occupancy and pending requests; room-state grid and existing inventory/table retained. Save/update/remove/request success feedback; pending requests have emphasis. No fabricated statistics.
- Remaining: dedicated pagination, expandable long texts, more complete staff mobile workflow and request filter, structured per-field server errors.

## 6.2E — Responsive/accessibility and recovery
- Branded favicon, 403/404 views, existing problem page with recovery links, password show/hide and current rule checklist, date limits, mobile fixed booking bar, print stylesheet, keyboard focus and reduced-motion rules.
- Existing role enforcement/CSRF unchanged. Registration to login to saved booking, expired sessions, actual server error dispatch, assistive technology, exact time formatting and full performance remain to be checked live. Native UTC deadline is deliberately retained as a fallback.

## Final checks (not intermediate gate testing)
`node --check` on new JS passed. Offline Chromium template fixture projection (not actual Thymeleaf, not connected to a database), five key pages x 2 sizes: 10/10 had zero page-level JS errors and zero horizontal overflow at 1440×900 / 390×844. Verified grayscale filter, sample member estimate CNY 504.00 for two nights at CNY 280/night, synchronized Wechat selection and sample 8:00 timer. Screenshots/results under `docs/motion-v2/phase62/visual`. Fixtures approximate template branches and are illustrative only; Bootstrap 5.3.6 was used for these visual checks, actual dependency 5.3.3. Reduced motion was enabled for screenshot stability, so dynamic transitions themselves were not validated in this run. Maven/MySQL integration, full browser smoke, Docker and Windows patch execution were not run in this environment. Historical tests are not new Phase 6.2 results.

## Deployment
Use `delivery/phase62-runtime-patch/apply-phase62.ps1` against the already deployed project. The manifest accepts Phase 6 / 6.1 hashes and permits known new files, verifies everything before copying, backs up existing changed files and attempts rollback on copy failure. Does not replace `src/test` or any deployment scripts. If local sources differ, stop and merge instead of forcing replacement. Compile only after stopping old Java server; `mvn clean -DskipTests package`, then existing start script. See START_PHASE62.md.

## Remaining acceptance
Run the real Java/MySQL suite with a separate test schema and existing test setup (local test file may differ from packaged Phase 6). Confirm grey state across multi-night overlap, expired holds, concurrent reservation protection, member pricing, security and CSRF; full browser navigation and checkout transitions; test 320px, 1920px and keyboard/mobile/reduced-motion; measure real frame rates. Scope extensions such as cancellations or actual payment are not introduced.
