# Group 8 Resort — Phase 6.2.1 UI Polish Hotfix

Baseline: supplied Phase 6.2 ZIP, not the user's private locally modified copy. Six runtime files changed, no Java, SQL, deployment scripts, test classes or database schema changed.

- Headings: reveal uses backwards fill and an expanded safe clipping area; completed headings have no clip-path. Business heading line height adjusted, preserving the existing serif font.
- Facilities: small pill labels above and below the room photo. Known unambiguous facility lists split from staff-maintained text; arbitrary/ambiguous text stays intact as one chip; capacity uses a small circled exclamation. No extra facilities inferred. JavaScript-disabled version retains full original facility string.
- Experience search: conventional January 2027 month grid, 31 days with four leading blank cells, 7 columns, compact portrait-like panel. Search panel height tracks its calendar reveal. This is still a simulated calendar, not live availability.
- Collection: search panel fades completely by t=2.98 (timeline units); borderless selected-date text at upper right, no persistent card above photography. Reversible on reverse scroll. Gallery title reveal removes final clip.
- Existing Phase 6.1 variable autoplay and white review carousel preserved.

## Verification
- Node syntax checks on both JS files.
- Chromium: 16 story samples in each of 5 desktop viewports (80 samples), including reverse jump. No horizontal page overflow; calendar fit checks passed and fully visible search panels showed no content overflow in sampled states. Search panel opacity zero throughout sampled collection positions. Screenshots in docs/motion-v2/phase621.
- Offline template fixture projection: login and room-details, 1440x900, 390x844 and 320x640 (6 checks); zero JS errors, no horizontal overflow, no remaining heading clip-path, 3 separate sample amenities and correct capacity. Actual project fonts; local Bootstrap 5.1.1 substitute, not real Thymeleaf or server.
- Existing story regression 11/11, Phase 6 autoplay/reviews feature checks 9/9; no captured JS errors. Logs in phase621.
- Windows PowerShell script uses object-root manifest and validates scalar path before copying; hashes verified against actual Phase 6.2 ZIP and new files. Not executed on Windows/PowerShell 5.1 in this environment. Live Spring Boot/MySQL build and real browser navigation not rerun. Existing local test conflict remains outside this patch.

## Upgrade
Stop existing app. Apply `apply-phase621.ps1` from this patch with -ProjectRoot pointing at your already deployed Phase 6.2 project. The script performs all preflight checks, backs up source files, and rolls back copy failures. If local changes are detected, stop and review, do not bypass. Rebuild and start using existing scripts. No database reset.
