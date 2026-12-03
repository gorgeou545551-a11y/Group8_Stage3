# Motion V2 carryover / acceptance backlog

## Phase 4B–4E
- Reconstruct login/register and search/list/detail while retaining all forms, security and real data.
- Unified booking, hold, payment, confirmation layout; server remains source of truth; membership eligibility determined before hold.
- Membership, account and staff console; real status, permissions and efficient tables.
- Reusable error, loading, modal, status and input components; visual and functional review for all pages and user roles.
- Public navigation link is implemented in 4A; live hosted route smoke test still required. Old /experience retained.

## Phase 5 — retain all Phase 3 review findings
- Break repetitive two-column layouts, diversify composition and spatial rhythm. Refine three visual climaxes: full-width room gallery, central immersive Hold clock, central electronic receipt with payment-to-confirmation continuity.
- Preserve same guest, room, identity, booking and request throughout; improve shared-element transitions, use Flip/SplitText where beneficial and retain deterministic reversible state.
- Individually audit M01–M50 and G01–G22; M31, M38, M39, M42, M47, M50 only partially implemented; M48 SVG technical data-flow animation absent.
- Review actual text hierarchy, reading dwell, chapter pacing, rapid scroll, reverse scroll, intermediate frames, overlaps and transition curves. Opening/closing photography should echo each other; matching dusk image not yet available.
- Optimize repeated DOM queries, width/height mutations and layout recalculation; favor transform/opacity where appropriate; profile before changing deterministic renderer.
- Design a reduced mobile motion experience (currently static story fallback); preserve reduced-motion, native and no-JS modes. Check focus/reading order including featured room cards and keyboard operation.

## Phase 6
- Actual Java/MySQL business regression including existing 27-test baseline; verify availability, duplicate/expired holds, payment failure/retry, membership quote, permissions, account/staff workflow, mock mail semantics.
- Check hosted story and navigation in Spring Boot, exact Bootstrap 5.3.3 rendering, accessibility, font/image loading, intermediate frame clipping, FPS/memory and responsive performance.
- Docker rebuild, tunnel validation and final release evidence. No simulated success presented as real booking/payment/email.

## Phase 4 implementation update
4B–4D implemented; 4E offline layout and integrity checks completed (48 fixture checks). Live functional acceptance, exact dependency rendering, accessibility, dialog interaction and full loading/notification audit remain open. See phase4/REPORT.md. Phase 5/6 carryover above remains unchanged.

## Phase 5 first iteration update
Story composition and three climaxes revised. M31/M38/M39/M42/M47/M48/M50 receive first-pass implementations; Flip used for method indicator, SplitText for closing title. Shared geometry remains deterministic interpolation. Desktop DOM query caching and cached stage dimensions, guarded pose writes, and mobile unpinned entry effects added. 11 regression groups pass and 663 sampled forward positions had no detected page horizontal overflow or high-opacity panel vertical overflow beyond 2px. Full per-motion artistic audit (M/G), comprehensive intermediate overlap and accessibility checks, real browser performance profiling, full-site notifications/modal/loading/tilt, and matching dusk photography remain open. No real business/deployment validation performed in this environment; Phase 4 is assumed for development only. See phase5/REPORT.md.

## Phase 5B update
- User reports the locally deployed Phase 4 works normally. Local Codex deployment source and QA reports were not provided; do not overwrite its local scripts/config with the archived snapshot.
- Additional heading SplitText in collection/Hold/confirmation, chapter marker, Hold halo, narrow viewport fallback, membership tilt and real form/room editor feedback. The 72-item source inventory is recorded in phase5b/motion-audit.csv; I means source implementation, P means partial or alternative, not visual acceptance.
- Keep all 20 partial motion items open, plus full frame/performance/accessibility audit, more shared-element refinement as warranted, dusk photography, exact hosted regression of new edits, Docker/tunnel. Phase 6 remains open.
