# Motion V1 — UI upgrade and Experience page

Source: the user-provided `Group8_Stage3-main.zip`, Git archive comment `4c24965cc450e35c8885d9f22a470cd32cef9eed`.

## What changed
- New public GET `/experience` with eight chapters. Native sticky + scroll position + requestAnimationFrame implement three room scenes and four reservation steps. The page is illustrative and never submits a booking or payment.
- Existing home page gains a larger hero, entrance animations, a magnetic CTA, links to Experience, room-card stagger and a final introduction CTA.
- Shared UI adds card lift, image scaling, pointer spotlight, form focus/press states, staff table/dialog transitions, membership shine and a visual estimate of hold time on the existing booking detail page. The backend still decides whether a hold is valid.
- `motion.css`, `motion.js` are separate same-origin assets in the existing permitted `/webjars/**` namespace. No external JS, React, GSAP or new dependencies.
- Smaller screens and reduced-motion preferences use natural stacked scenes. Non-JS content remains visible.
- Original booking, payment, membership, authentication, reminder logic, SQL migrations, sample data, and original JavaScript are unchanged. The only main Java changes are the new GET handler and its public route authorization.
- Original reminder policy is retained (mock mail, no automatic retry of ambiguous outcomes); no real payment is claimed.

## Preview
The separate offline preview archive contains Home and Experience HTML files. Extract both into the same directory and open Home or Experience in a browser. Images are embedded from the supplied source. System fallback fonts and minimal Bootstrap-equivalent rules are used in the preview; the full application uses its original fonts and Bootstrap. Account actions and real search/booking are not connected in these files.

## Real application
Extract to a NEW directory; do not overwrite the original or delete your MySQL data/volumes. Follow the original README for the Java 17 / Maven / MySQL setup and set the existing RESORT environment variables. Run `mvn -DskipTests package` and start the new jar with the existing configuration, then visit `/` and `/experience`. Never seed an existing database again. If using your existing Docker deployment, apply the changes to that checkout while preserving its Docker and `.env` files; rebuild the application image, leaving the database volume intact. The provided archive contains no Dockerfile or compose configuration; these are not added here.

## Verification and limits
- `node --check` passed for original site.js and new motion.js.
- Chromium/Playwright rendered the standalone home and Experience pages at 1440×900 and 390×844; zero horizontal overflow or uncaught JS errors observed. All 8 sections present. Desktop story state sequence 1→2→3 and 1→2→3→4 verified; reverse to first scene verified. Reduced motion disables pinning and shows all 7 scenes; mobile uses natural layout.
- Browser verification used injected HTML (`page.set_content`) because file/localhost navigation is blocked by this environment. Navigation to the real Spring Boot route and live database interaction have not been tested. Preview screenshots inspected visually.
- Existing 26 integration tests have not been rerun here. A new route/assets test was added, not executed. Maven is not installed in this runtime, and no MySQL integration environment was provided. Run the existing test command from the README with the dedicated test database before deploying.
- Prior test evidence remains historical; it is not evidence for Motion V1. No measured LCP/INP or FPS claim. No live SMTP or public tunnel test.
