# Group 8 Resort · Motion V2 / Phase 3

**Status: Phase 3 story implementation and scoped browser QA passed.** This is a development milestone, not final website release or full business acceptance.

## 1. Input and integrity

Input: `Group8_Stage3_Motion_V2_Phase2 (2).zip` (user-supplied). 347 regular files were compared byte-for-byte; all unchanged. The four vendored GSAP 3.13.0 files (Core, ScrollTrigger, Flip, SplitText) match their respective SHA-256 values in the supplied vendor manifest. No prior `phase1-gsap-test.log` or `phase2-gsap-test.log` found in this ZIP; fresh browser checks were run instead.

No Java, SQL, Thymeleaf business template, payment, authentication, email, or deployment configuration changed. New story is separate from the earlier Phase 2 and original `/experience` page. No data migration or network publication performed.

## 2. Implementation

New static source entry: `src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.html`. New scripts and styles: `story-full.js`, `story-full.css`. The existing Phase 1 lifecycle and Phase 2 first-half layout are reused. The first five scenes remain intact in the new 11-scene timeline, with the user identity preserved across the remaining scenes. GSAP Timeline + ScrollTrigger drives the shared deterministic pose renderer, with progress-based reversible states. Native CSS Sticky/JavaScript and readable static fallback remain available. The scroll budget is 22 viewport heights plus the final viewport and footer; tune in Phase 5.

| Scene | Implementation | Related motion tasks |
|---|---|---|
| 06 Make It Yours | Same Deluxe photo moves from full-screen to order summary; guest details fill; request and booking summary remain consistent; eligibility explanation before hold | M28–M31 (request text continues; explicit cross-screen chip later) |
| 07 A Moment to Reserve | Dark scene, drawn SVG timer, example countdown; the same timer shrinks and moves towards payment | M32–M35 |
| 08 Membership & Payment | Member card perspective rotation and light sweep; before-hold quote comparison; Alipay/Wechat examples; fixed quote and simulated submission | M36–M40 (comparison static amounts, not animated repricing) |
| 09 You're Confirmed | Processing ring transitions to checkmark; receipt and line items reveal; same receipt moves into history | M41–M44 (opacity/geometry rather than final bespoke mask) |
| 10 Before You Arrive | Mock reminder and example request; same booking ID in phone/staff panel; request chip travels and both statuses change | M45–M47; M48 technical view is text-only, animated data-flow path deferred |
| 11 Your Journey Begins | Reuse the opening image for visual closure, closing title and CTA; final footer links to real rooms/replay | M49–M50 (final typography refinement deferred) |

All 11 story chapters are implemented; the listed motion coverage is preliminary, not a claim that all M01–M50 or G01–G22 tasks have passed individual acceptance. The standalone preview does not connect to the actual booking system. The `Flip` and `SplitText` plugins load and register, but the current shared geometry/text renderer does not yet directly use them for all planned effects; those refinements remain Phase 5.

## 3. Semantic constraints

- Alex Morgan / alex@example.test, Deluxe 201, 15–17 Jan 2027, two guests and two nights, ¥420/night; main ordinary booking stays ¥840.00. The active-member example is ¥756.00; the ¥99 one-time fee is separate. Membership eligibility is determined before hold creation. No change to a locked quote.
- DEMO-201 is an illustrative ID, not a real booking ID. Timer is tied to scroll, not a real countdown. Simulated success, Alipay and Wechat method labels, receipt and timestamps are examples only.
- Request starts PENDING and becomes ACKNOWLEDGED in both illustrative views; acknowledgement does not guarantee fulfillment.
- Day-before reminder shown as MOCK, no actual email sent. Existing ReminderService retries definite failure at most three times after initial attempt; ambiguous delivery is recorded for review without automatic resend. No change to actual retry policy.
- The opening photography is reused for closure; a new verified matching dusk image was not generated. Desktop standalone uses system fallback fonts; project source uses existing local fonts.

## 4. Actual QA

Python Playwright with system Chromium, using self-contained HTML loaded with `set_content` (file:// was blocked by this environment's browser policy). No Maven/MySQL/Docker service needed for this visual test. `scripts/verify-motion-v2-phase3.py` produces `docs/motion-v2/phase3/browser-results.json`. All 11 check groups passed, zero captured page errors:

1. Phase 1 actual GSAP lifecycle, single trigger, repeat/reverse geometry, shared photo identity, resize, destroy and remount.
2. Phase 2 same actual GSAP checks on original upper story.
3–5. Phase 3 1440×900, 1366×768 and 1920×1080: all scene samples, forward/reverse jumps, deterministic room geometry, shared nodes, status synchronization, stable timer/method after reversing, one trigger, no horizontal overflow or overflow in sampled visible new panels; chapter button navigation. At 1440×900 also checked resize, destroy, remount.
6–8. Static fallback at 390×844, 320×640, 844×390: 11 chapters readable in flow, no horizontal overflow or pinned animation.
9. Reduced-motion fallback at 1440×900.
10. Forced native fallback forward/reverse progress.
11. Disabled JavaScript static fallback.

Desktop screenshots of 13 key timeline positions at 1440×900 stored in `docs/motion-v2/phase3/`. Visual review identified and corrected overlap in confirmation/history and adjusted transaction panel heights. The test samples do not prove all intermediate frame layouts, performance or accessibility; remaining polish and manual visual acceptance are required.

## 5. Reproduction

From project root with Python 3:

```powershell
python -X utf8 .\scripts\export-motion-v2-phase3.py phase3-preview.html
Start-Process .\phase3-preview.html
```

The GSAP libraries are bundled by default in the standalone HTML. No Node.js install needed for preview. For the original native fallback export, append `--native`. Full project URL after starting existing Spring Boot service (adjust host/port): `http://127.0.0.1:8080/webjars/group8-resort/motion-v2/story-full.html`. Existing security configuration allows `/webjars/**`; actual Spring-hosted route still needs a deployment smoke test. The existing navigation and `/experience` have not been switched to the new story; that is planned in Phase 4.

Optional reproducible Python browser checks with Playwright and Chromium installed:

```powershell
python -m pip install playwright
python -m playwright install chromium
python -X utf8 .\scripts\verify-motion-v2-phase3.py phase3-preview.html
```

## 6. Remaining work

Phase 4 all-site reconstruction and public navigation integration. Phase 5 individual M/G motion audit, Flip/SplitText refinement, transitions, readability, full intermediate-frame review. Phase 6 browser performance, accessibility and live Java/MySQL/27-test regression, Docker rebuild and Tunnel validation. No actual performance or real SMTP testing performed, no final submission claim.
