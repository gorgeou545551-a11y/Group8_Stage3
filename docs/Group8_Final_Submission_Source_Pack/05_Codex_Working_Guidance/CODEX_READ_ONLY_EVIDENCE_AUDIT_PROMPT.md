# Codex Prompt — Group 8 Stage 4 Evidence Audit (Read-Only)

You are helping the Group 8 Holiday Resort Booking System team prepare for its CS1530 Software Engineering Stage 4 final submission.

The source pack is located at `<repository-root>/Group8_Final_Submission_Source_Pack/`. Treat that directory as `SOURCE_PACK`; all source-pack paths below are relative to it.

## Compliance boundary — read before doing anything

The official course assignment in `Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf` explicitly states: **“The use of generative AI is not permitted.”** Therefore, do not draft, rewrite, paraphrase, or generate any text intended to be submitted as the final report or presentation; do not create slides or a submission-ready report. This task is limited to internal, factual, read-only evidence inventory and consistency checking. The team must obtain written instructor/TA authorization before using Codex for any submission-authoring activity.

## 1. Safety and repository handling

1. Confirm the repository root, current branch, current commit hash, and `git status`.
2. Do not switch branches, reset, clean, stash, rebase, merge, commit, push, or modify application source, tests, migrations, assets, or configuration.
3. Do not expose secrets. Never print `.env` contents, passwords, SMTP credentials, API keys, session tokens, or private user data. Report only whether required variables appear to be configured, not their values.
4. Do not run destructive database commands, schema resets, live payment calls, or real SMTP sends.
5. If tests are safe and non-destructive, you may run existing build/test commands without changing source. Record exact commands, commit hash, environment, counts, and log paths. If not safe, mark NOT RUN and explain why.
6. Write audit outputs only under a new folder such as `docs/submission-preparation-audit/`. Do not overwrite existing files.

## 2. Read the source pack in this order

- `Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf`
- `Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage1.pdf`
- `Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage2.pdf`
- `Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage3.pdf`
- `Group8_Final_Submission_Source_Pack/02_Appendix_Templates/Appendix1_SRS_Template.pdf`
- `Group8_Final_Submission_Source_Pack/02_Appendix_Templates/Appendix2_OOD_Template.pdf`
- `Group8_Final_Submission_Source_Pack/02_Appendix_Templates/Appendix3_Test_Report_Template.pdf`
- `Group8_Final_Submission_Source_Pack/03_Technical_Reference/External_Service_Options_Payment_Email_Database.pdf`
- `Group8_Final_Submission_Source_Pack/04_MotionV3_Design_Reference/Frontend_Reference_README.md`
- `Group8_Final_Submission_Source_Pack/04_MotionV3_Design_Reference/CODEX_FRONTEND_INTEGRATION_PROMPT_Historical.md`
- `Group8_Final_Submission_Source_Pack/04_MotionV3_Design_Reference/Reference_Pack_Extracted/` images P1–P5
- `Group8_Final_Submission_Source_Pack/04_MotionV3_Design_Reference/Room201_Deluxe_Detail_Candidate_Screenshot.webp`

The course brief is authoritative. Templates 1–3 are references for earlier stages. Appendix 4 is embedded in the official brief and is the required Stage 4 Final Report template; the assignment says it must be followed and not trimmed.

## 3. Extract the Stage 4 requirements into an internal checklist

Record the exact requirements and constraints from the official brief, including:

- Final Report: maximum 18 pages.
- Final Presentation: maximum 12 slides.
- Use 11-point font as instructed.
- Follow Appendix 4 without trimming it.
- Address Q1–Q8 and include updates/changes to the previous RS, DS, and TR.

Create an internal checklist for:

- Q1: complete high-level object-oriented design; class attributes and method signatures; relevant diagrams.
- Q2: design principles, specific examples, rationale, trade-offs, and possible future improvements.
- Q3: finalized UI design and implementation evidence for Room Search and Booking, Payment Processing, Room Booking Management, and Member Registration; screenshots with meaningful details; identify prototyping tools and evaluate them.
- Q4: interface design principles applied to each relevant UI page, with concrete examples and usability/inclusion implications.
- Q5: positive and negative/boundary tests for implemented functions, screenshots, observed failures, and corresponding fixes.
- Q6: exact Payment class contract from the brief; verify amount mismatch and invalid payment method exceptions, plus test cases. Do not change the fixed constructor or other supplied signatures.
- Q7: user-testing process, actual participant/session evidence if available, actual feedback, problems, proposed/improved solutions, and screenshots. Do not invent users or feedback.
- Q8: design-only revision for CR1 cancellation, CR2 reservation changes (dates/duration/number of rooms/room types), and CR3 3-day/1-day email reminders. No implementation is required by the assignment; verify consistency across high-level design, detailed design, states, data model, interfaces, and tests.

## 4. Compare prior-stage reports against the current repository

For every claim, classify it as one of:

- `CURRENTLY VERIFIED` — confirmed in the current checked-out code or freshly executed test evidence.
- `HISTORICAL STAGE REPORT` — stated in Stage 1/2/3 but not re-verified against the current repository.
- `PARTIAL` — only some paths, browsers, configurations, or conditions are covered.
- `NOT VERIFIED` — evidence is absent or cannot safely be checked.
- `CONFLICT` — current code and a prior report disagree.

Do not treat a Stage 3 result as a current result unless the current commit/build is demonstrably the same or the tests are rerun.

Stage 3 records (historical, verify before reuse) include 49/49 automated methods passing, zero failures/errors/skips, 98.25% domain line coverage, payment adapter 87.88%, mail adapter 100%, and separate Chrome/Edge journey and packaged restart checks. It also records outstanding limits involving the specified Java 17 / 8 GB environment, complete keyboard review, second-laptop verification, and live SMTP delivery. Check the actual report text and evidence paths before summarizing.

Stage 2 describes the original baseline and explicitly excludes implementation of cancellation/change and a 3-day reminder. Do not confuse the original implementation scope with the Stage 4 Q8 design changes.

## 5. Build an evidence map for each question

Inspect source files, templates, controllers, services, domain classes, repositories, SQL migrations, test files, test reports, screenshots, and documentation. Produce a table with:

`Question | Required evidence | Existing source/file/path | Current status | Gap | Safe next verification`

For UI evidence, identify actual routes/pages and the best existing screenshots for Q3/Q4. If screenshots are missing, list the exact route and state that needs a fresh capture; do not fabricate screenshots.

For Q5/Q6, identify test names, assertions, positive/negative/boundary cases, current results, and the exact log/report location. Separate unit, integration, browser, performance, and external-service tests.

For Q7, look for real user-test records, participant counts, tasks, feedback, observed problems, and follow-up changes. If none are present, say so clearly and do not create fictional feedback.

For Q8, make a consistency matrix covering CR1/CR2/CR3 across requirements, classes/method signatures, sequence diagrams, state diagrams, persistence/schema, transaction boundaries, reminder scheduling, authorization, and verification scenarios. The changes are design-only unless the team has a separate approved implementation scope.

## 6. Verify the final report and presentation constraints

Create a checklist for the required Appendix 4 Q1–Q8 structure, the “updates or changes upon previous RS, DS, and TR” section, page limit, slide limit, and font size. Identify content that can be supported by current evidence versus content that is missing.

For the presentation, create an internal slide-planning matrix only:

`Slide number | Purpose | Evidence/screenshot needed | Source path | Missing item`

Do not generate actual slide text, speaker notes, or a PowerPoint file.

## 7. Output only internal audit artefacts

Create these files under `docs/submission-preparation-audit/`:

1. `00_REPOSITORY_SNAPSHOT.md` — repo root, branch, commit, clean/dirty status, safe test commands run.
2. `01_STAGE4_REQUIREMENTS_CHECKLIST.md` — official Q1–Q8 and submission constraints.
3. `02_PRIOR_STAGE_TO_CURRENT_REPO_MATRIX.md` — RS/DS/TR claims versus current implementation, with status labels.
4. `03_Q1_Q8_EVIDENCE_MAP.md` — evidence table and gaps for every question.
5. `04_UI_SCREENSHOT_INVENTORY.md` — actual routes, states, existing screenshots, and missing captures.
6. `05_TEST_EVIDENCE_INVENTORY.md` — test names/results/log paths, exact environment and commit; separate historical from current results.
7. `06_Q8_CHANGE_REQUEST_CONSISTENCY_MATRIX.md` — CR1/CR2/CR3 design consistency checks.
8. `07_PRESENTATION_SLIDE_PLANNING_MATRIX.md` — internal outline only, maximum 12 slides.
9. `08_OPEN_GAPS_AND_OWNER_ACTIONS.md` — missing evidence, contradictions, safe verification steps, and suggested owner actions.

## 8. Final response

Summarize the repository branch/commit, what evidence was found, what was verified now, what is only historical, the most important gaps, and the exact audit files created. Explicitly state that no final report, slide deck, or application-source changes were made. Do not claim any test passed unless it was actually run in this audit or clearly label it as a historical Stage 3 report result.
