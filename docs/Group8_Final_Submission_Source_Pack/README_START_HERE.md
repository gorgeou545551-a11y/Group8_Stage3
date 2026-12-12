# Group 8 Resort — Final Submission Source Pack

This pack gathers the available course requirements, the team's submitted Stage 1–3 reports, appendix templates, and Motion V3 design references for the final project preparation.

## Folder guide

- `00_Course_Requirements/` — official CS1530 group-project assignment. This is the controlling source for Stage 4 requirements, Q1–Q8, page/slide limits, and submission rules.
- `01_Previous_Stages/` — the team's submitted Stage 1 Requirements Specification, Stage 2 Design Specification, and Stage 3 Test Plan & Test Report. Treat these as historical submitted baselines; compare them with the current repository before describing the final implementation.
- `02_Appendix_Templates/` — Appendix 1–3 templates for requirements, object-oriented design, and test reporting. The official assignment PDF also contains Appendix 4, the Stage 4 Final Report template; it says the template must be followed and not trimmed.
- `03_Technical_Reference/` — external payment/email/database service options. This is advisory only; verify actual integrations from source code and configuration.
- `04_MotionV3_Design_Reference/` — previous Motion V3 frontend reference pack, extracted P1–P5 images, the historical frontend integration prompt, and one candidate Room 201 screenshot. P1–P4 are external design references; P5 is the team's Motion V3 navigation screenshot. The standalone Room 201 screenshot must be checked against the actual current app before using it as final evidence.
- `05_Codex_Working_Guidance/` — an evidence-audit prompt for read-only project inspection.

## Important factual cautions

1. The Stage 3 report records a historical test run of 49/49 automated methods passing, 98.25% domain line coverage, payment adapter 87.88%, mail adapter 100%, and separate Chrome/Edge and restart checks. These are Stage 3 report claims for the recorded build/environment, not automatic proof that the current repository/branch still passes. Re-run or verify against the exact current commit before presenting them as current results.
2. Stage 2 documents a baseline that excluded cancellation/change implementation and the 3-day reminder. Stage 4 Q8 asks for design revisions for CR1/CR2/CR3; it does not require implementing those change requests. Keep the distinction explicit.
3. Do not invent user-testing participants, feedback, screenshots, test results, deployment status, or service integrations. Mark missing evidence as missing or not verified.
4. The official assignment brief explicitly states that generative AI is not permitted. Obtain written instructor/TA authorization before using Codex or another generative-AI tool to draft, rewrite, or generate any submitted report or presentation. The included Codex prompt is restricted to internal evidence inventory and consistency auditing, not submission authoring.
5. Do not commit, push, merge, reset, or modify application source while performing the evidence audit.

## Where to extract

For Codex to read both the source code and these references in one workspace, place this folder at the repository root as `Group8_Final_Submission_Source_Pack/`. Add that folder and the ZIP itself to the local `.git/info/exclude` file so the reference pack is not accidentally committed.

## Recommended starting order

1. Read `00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf`.
2. Read Stage 1, Stage 2, and Stage 3 in order.
3. Inspect the current repository and identify the exact branch/commit.
4. Run the read-only evidence audit using `05_Codex_Working_Guidance/CODEX_READ_ONLY_EVIDENCE_AUDIT_PROMPT.md`.
5. Resolve missing evidence and confirm the permitted use of tools before preparing any submission materials.
