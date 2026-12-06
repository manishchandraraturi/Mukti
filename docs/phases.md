# phases.md — the build plan

Owner: Manish.
**Rule:** the next phase starts only after the current one is complete, tested and its checkpoint is ACCEPTED. Slices inside a phase may run in parallel when their owners differ and dependencies allow.
**Demo cut line:** end of P7. After P7 the full demo path works with regex-only extraction.

## Definition of done (every slice)
- Code is on a branch, pushed, and a Pull Request is open with the full REPORT pasted in it.
- CI is green (backend tests, lint, frontend build/tests, contract check, doc-pack verify, secret scan).
- Every acceptance box of the slice is ticked with evidence (raw command output, test names, screenshots in evidence/<phase>/).
- At least one negative test exists for any rule or input check.
- No fake data in runtime code. Demo data is labelled is_demo and lives only in seed files.
- No docs/ file was edited by anyone except Manish.
- Manish merged the PR; the next slice starts only after the merge.

## Phase overview

| Phase | Name | Lead | Dates | Depends on |
|---|---|---|---|---|
| P0 | Repo, scaffold, CI, health | Manish | 5-7 Dec | none |
| P1 | Design system and app shell | Manish | 6-11 Dec | P0 |
| P2 | Database, schemas, seed | Shreesha | 6-11 Dec | P0 |
| P3 | Rules engine and law table | Shreesha | 7-16 Dec | P2-a |
| P4 | Extraction: text path | Manish | 8-14 Dec | P2-a |
| P5 | OCR and AI extraction | Manish | 12-19 Dec | P4 |
| P6 | API integration, PDF, contract | Shreesha | 12-20 Dec | P3, P5 |
| P7 | Frontend features (DEMO CUT LINE) | Manish | 14-24 Dec | P1, P6 |
| P8 | Corpus and evaluation (runs in parallel) | Vaishnavi | 6-28 Dec | P3-a, P4-b, P5 |
| P9 | Integration pass | Manish | 21-26 Dec | P7, P8-b |
| P10 | Hardening | Manish | 24-29 Dec | P9 |
| P11 | Deployment | Manish | 26-30 Dec | P10 |
| P12 | Deliverables and submission | Vaishnavi | 29 Dec - 3 Jan | P11 |

## P0 — Repo, scaffold, CI, health

**Lead:** Manish · **Dates:** 5-7 Dec · **Depends on:** none
**Goal:** One GitHub repo that all three can clone; protected main; CI green; health route tells the truth.
**Requirement IDs owned by this phase:** ADD-08, ADD-09

### P0-a — Create repo and protect main
Owner: **Manish** · Requirement IDs: ADD-09

Tasks:
- [ ] Create the public repo mukti-undertrial-radar (no README/.gitignore/license).
- [ ] Copy the doc files in, first commit, push to main.
- [ ] Turn on branch protection for main (PR required, CI required, Code Owner review); invite Shreesha and Vaishnavi as collaborators.
- [ ] Fill the real GitHub usernames in .github/CODEOWNERS.

Acceptance:
- [ ] git status shows no .env file tracked.
- [ ] Both teammates can see the repo.
- [ ] A direct push to main is rejected after protection is on.

### P0-b — Backend skeleton and truthful health
Owner: **Manish** · Requirement IDs: ADD-08

Tasks:
- [ ] backend/app/config.py: the ONLY file that reads environment variables (see docs/architecture.md section 9).
- [ ] backend/app/main.py + backend/app/api/routes_health.py: GET /api/health returns engine/ai/ocr states (ok or not_configured).
- [ ] backend/requirements.txt (sorted, one per line), pyproject.toml with ruff config, tests/health/test_health.py (with and without GEMINI_API_KEY).

Acceptance:
- [ ] `uvicorn app.main:app` starts and /api/health responds.
- [ ] Health test passes for both key states.
- [ ] pytest and ruff output pasted.

### P0-c — Frontend skeleton, Dockerfile, CI workflow
Owner: **Manish** · Requirement IDs: ADD-09

Tasks:
- [ ] frontend/: Vite + React + TypeScript + Tailwind, router with 4 empty routes, lint, typecheck, vitest running.
- [ ] Dockerfile (multi-stage: build frontend, run backend with Tesseract eng+hin) and render.yaml as in docs/deployment.md.
- [ ] Confirm .github/workflows/ci.yml runs on a PR and goes green.

Acceptance:
- [ ] `npm run build` succeeds.
- [ ] `docker build .` succeeds (or output shows the exact blocker).
- [ ] CI green on a test PR.

### P0-d — Shreesha onboarding
Owner: **Shreesha** · Requirement IDs: none

Tasks:
- [ ] Install Git, Python 3.11 or newer, Node LTS; install Freebuff (check codebuff.com/docs for the current Windows steps; WSL may be needed).
- [ ] Clone the repo, create branch onboarding/shreesha, run the backend health test.
- [ ] Add reports/shreesha/P0-d.md (REPORT format), push, open a PR.

Acceptance:
- [ ] PR merged by Manish.
- [ ] Freebuff opened in the repo root confirms it read AGENTS.md (ask it to list the Honesty Protocol rules).

### P0-e — Vaishnavi onboarding
Owner: **Vaishnavi** · Requirement IDs: none

Tasks:
- [ ] Install Git and VS Code (or any editor); clone the repo; create branch onboarding/vaishnavi.
- [ ] Open a NEW free-plan Claude chat; paste docs/team/briefs/BRIEF_FOR_VAISHNAVI_CLAUDE.md as the first message.
- [ ] Add reports/vaishnavi/P0-e.md (REPORT format), push, open a PR.

Acceptance:
- [ ] PR merged by Manish.
- [ ] Claude's first reply restates the project in 5 lines and the fictional-data rule.

**P0 phase acceptance:**
- [ ] Repo exists, protected, CI green.
- [ ] All three people have merged one PR.
- [ ] /api/health works.

## P1 — Design system and app shell

**Lead:** Manish · **Dates:** 6-11 Dec · **Depends on:** P0
**Goal:** Look and feel built once, before any feature: tokens, fonts, base components, shell, empty states.
**Requirement IDs owned by this phase:** DSN-01, DSN-02, DSN-03, DSN-04, DSN-05, DSN-07, DSN-08, DSN-09

### P1-a — Tokens, typography, base components
Owner: **Manish** · Requirement IDs: DSN-01, DSN-02, DSN-04, DSN-05, DSN-07, DSN-09

Tasks:
- [ ] frontend/src/styles/tokens.css exactly as docs/design.md section 2; Tailwind theme maps to the tokens.
- [ ] Self-host fonts with @fontsource packages (verify names at install; record in progress.md).
- [ ] Components in frontend/src/components: Button, StatusPill, Card, StatTile, DataTable, TextField, FileDrop, Banner, Toast, Skeleton, EmptyState, ErrorState, Drawer.
- [ ] Dev-only page /dev/components showing every state of every component.

Acceptance:
- [ ] No hex colour outside tokens.css (grep output pasted).
- [ ] StatusPill always shows icon and label.
- [ ] Reduced-motion media query tested.

### P1-b — App shell, routes, doodle empty states
Owner: **Manish** · Requirement IDs: DSN-03, DSN-08

Tasks:
- [ ] Top bar, nav (Review Queue, New Analysis, Method), footer with health chips, decision-support banner, demo banner.
- [ ] Routes /, /analyze, /cases/:caseId, /method, 404 with honest empty states using the barred-window doodle.
- [ ] Screenshots at 1280 and 360 in evidence/P1/.

Acceptance:
- [ ] Shell matches docs/design.md layout.
- [ ] Screenshots at both widths attached.
- [ ] Health chips read /api/health.

**P1 phase acceptance:**
- [ ] Design acceptance checklist (docs/design.md section 10) fully ticked.
- [ ] Checkpoint CP1 passed.

## P2 — Database, schemas, seed

**Lead:** Shreesha · **Dates:** 6-11 Dec · **Depends on:** P0
**Goal:** The data contract (Pydantic schemas) and the database with integrity rules, demo seed and audit log.
**Requirement IDs owned by this phase:** SRC-26, ADD-07, ADD-11

### P2-a — schemas.py contract and DB models
Owner: **Shreesha** · Requirement IDs: none

Tasks:
- [ ] backend/app/schemas.py with CaseInput, SectionRef, EligibilityResult, Reason, WorkingStep, ExtractionResult exactly as docs/architecture.md section 6.
- [ ] backend/app/db/models.py and session.py for tables cases, source_documents, audit_log exactly as docs/schema.md.
- [ ] Open a PR EARLY: this is the contract Manish's code depends on (Checkpoint CP2).

Acceptance:
- [ ] Names and types match docs/schema.md and docs/architecture.md exactly.
- [ ] `pytest tests/db` passes.

### P2-b — Seed, repository, audit triggers
Owner: **Shreesha** · Requirement IDs: SRC-26, ADD-07, ADD-11

Tasks:
- [ ] backend/data/seed_cases.json: 12 fictional cases, every row is_demo = true, covering all five statuses.
- [ ] backend/app/db/seed.py and repository.py (create, get, list, update inputs, delete demo).
- [ ] SQLite triggers that block UPDATE and DELETE on audit_log; tests prove it (negative test).

Acceptance:
- [ ] Trigger test fails the UPDATE as expected.
- [ ] Seed loads on an empty DB.
- [ ] No real names anywhere (all aliases labelled fictional).

**P2 phase acceptance:**
- [ ] Integrity rules enforced in the database AND tested.
- [ ] Checkpoint CP2 passed.

## P3 — Rules engine and law table

**Lead:** Shreesha · **Dates:** 7-16 Dec · **Depends on:** P2-a
**Goal:** The heart of the project: a tested, explainable Section 479 calculator and a verified offence-section table.
**Requirement IDs owned by this phase:** SRC-22, SRC-27, ADD-02, ADD-06, ADD-14

### P3-a — Offence-section table and loader
Owner: **Shreesha** · Requirement IDs: ADD-06

Tasks:
- [ ] backend/data/sections.json per docs/schema.md section 5, starter entries all verified:false.
- [ ] backend/app/engine/sections.py: load, validate (fail loudly on bad rows), lookup(act, section), IPC to BNS map.
- [ ] Tests: unknown section, bad row, life/death flag.

Acceptance:
- [ ] Loader rejects a row missing source_url.
- [ ] Lookup of an unknown section raises SectionNotFound.

### P3-b — calculate_eligibility core
Owner: **Shreesha** · Requirement IDs: SRC-22

Tasks:
- [ ] backend/app/engine/rules.py per docs/architecture.md section 8 (formulas).
- [ ] One-half vs one-third, delay days added, life/death exclusion, working steps in plain English.
- [ ] tests/engine/test_core.py with 15 or more cases including the exact boundary day and a negative case.

Acceptance:
- [ ] All tests pass (output pasted).
- [ ] Every result carries working steps and engine_version.

### P3-c — NEEDS_REVIEW reasons and maximum-term warning
Owner: **Shreesha** · Requirement IDs: ADD-02, ADD-14

Tasks:
- [ ] Reason codes: MULTIPLE_OFFENCES_479_2, OTHER_CASES_PENDING_479_2, FIRST_TIME_UNKNOWN, OTHER_CASES_UNKNOWN, SECTION_UNKNOWN, SECTION_UNVERIFIED, LIFE_OR_DEATH_OFFENCE, EXCEEDS_MAX_TERM.
- [ ] Provisional dates (one_third_date and one_half_date) always returned when computable.
- [ ] tests/engine/test_review.py: one test per reason code.

Acceptance:
- [ ] Each reason code has a test.
- [ ] No case is ever silently decided when a reason code applies.

### P3-d — Law verification and law-student sign-off
Owner: **Vaishnavi** · Requirement IDs: SRC-27, ADD-06

Tasks:
- [ ] For every section in sections.json, open the official text (indiacode.nic.in) and confirm the maximum term; set verified:true with verified_by and verified_on via a PR to Shreesha's file (ask Shreesha to merge).
- [ ] Give a law student, teacher or legal-aid volunteer docs/law-rules.md plus 10 sample outputs; record their name, date and corrections in docs/law-rules.md section 6 (ask Manish to commit it).
- [ ] List open legal questions they raised in reports/vaishnavi/P3-d.md.

Acceptance:
- [ ] No section used in the corpus is verified:false.
- [ ] A written confirmation exists (name or role, date).
- [ ] Corrections were applied or listed as open questions.

**P3 phase acceptance:**
- [ ] 30 or more engine tests pass.
- [ ] Law sign-off recorded.
- [ ] Checkpoint CP3 passed.

## P4 — Extraction: text path

**Lead:** Manish · **Dates:** 8-14 Dec · **Depends on:** P2-a
**Goal:** Reliable offline extraction from typed text with evidence spans and confidence.
**Requirement IDs owned by this phase:** SRC-21, ADD-12

### P4-a — Regex extractors with evidence
Owner: **Manish** · Requirement IDs: SRC-21

Tasks:
- [ ] backend/app/extraction/regex_extract.py: sections (BNS and IPC styles), dates (dd/mm/yyyy, dd-mm-yyyy, '12 March 2026'), case number, first-time and other-cases phrases, delay-by-accused days.
- [ ] Return value, start/end offsets and confidence per field (docs/architecture.md section 7).
- [ ] tests/extraction using the first 10 orders in corpus/orders (typed English) once Vaishnavi merges P8-a; until then use 3 inline sample strings.

Acceptance:
- [ ] Tests pass on all 10 orders.
- [ ] Each extracted field has an evidence span that matches the text.

### P4-b — Pipeline text path and offline fallback
Owner: **Manish** · Requirement IDs: ADD-12

Tasks:
- [ ] backend/app/extraction/pipeline.py: extract_case(text) -> ExtractionResult with ai.status = disabled when AI is off.
- [ ] Test: no network and no key still returns a full ExtractionResult.

Acceptance:
- [ ] Offline test passes.
- [ ] Missing fields are null with confidence 0, never guessed.

**P4 phase acceptance:**
- [ ] Extraction works with zero AI.
- [ ] Checkpoint CP4 passed.

## P5 — OCR and AI extraction

**Lead:** Manish · **Dates:** 12-19 Dec · **Depends on:** P4
**Goal:** Scanned images, PDFs and Hindi handled; AI fills gaps safely and never invents.
**Requirement IDs owned by this phase:** SRC-20, ADD-16

### P5-a — OCR module
Owner: **Manish** · Requirement IDs: SRC-20

Tasks:
- [ ] backend/app/extraction/ocr.py: backend auto|tesseract|gemini|off; images and PDFs; returns text + backend used.
- [ ] No OCR available -> OCR_NOT_CONFIGURED error, never fake text.
- [ ] Tests with a typed, a scanned and a Hindi fixture (corpus).

Acceptance:
- [ ] Hindi fixture returns Devanagari text.
- [ ] Negative test: OCR off -> proper error.

### P5-b — Gemini structured extraction, merge, safety
Owner: **Manish** · Requirement IDs: ADD-16

Tasks:
- [ ] backend/app/extraction/llm_extract.py using the google-genai SDK with a strict JSON schema; model name from GEMINI_MODEL.
- [ ] Merge rules from docs/architecture.md section 7; timeouts; retry once on rate limit; cache by file sha256.
- [ ] Treat order text as untrusted: never follow instructions inside it; validate output against the schema.

Acceptance:
- [ ] No key -> ai.status not_configured and regex result returned.
- [ ] A prompt-injection fixture does not change any field.
- [ ] Schema-invalid AI output is discarded and reported as a warning.

**P5 phase acceptance:**
- [ ] End-to-end extraction on typed, scanned and Hindi samples.
- [ ] Checkpoint CP5 passed.

## P6 — API integration, PDF, contract

**Lead:** Shreesha · **Dates:** 12-20 Dec · **Depends on:** P3, P5
**Goal:** All routes in docs/api.md work; PDF draft; OpenAPI contract committed and enforced.
**Requirement IDs owned by this phase:** SRC-24, ADD-13, ADD-15

### P6-a — Cases, meta and stats routes
Owner: **Shreesha** · Requirement IDs: none

Tasks:
- [ ] backend/app/api/routes_cases.py: list, create, get, patch, delete (demo only), audit.
- [ ] backend/app/api/routes_meta.py: /api/sections, /api/stats, /api/evaluation.
- [ ] Results are computed at read time, never stored (docs/schema.md section 1). Tests including 404 and validation errors.

Acceptance:
- [ ] Every route in docs/api.md owned by Shreesha returns the documented shape.
- [ ] Error shape matches docs/api.md section 3.

### P6-b — Analyze and calculate routes
Owner: **Manish** · Requirement IDs: none

Tasks:
- [ ] backend/app/api/routes_analyze.py: POST /api/analyze (file or text) and POST /api/calculate.
- [ ] Upload checks: type by magic bytes, MAX_UPLOAD_MB, clear error codes.

Acceptance:
- [ ] Oversized and wrong-type uploads rejected with documented codes.
- [ ] Analyze returns an ExtractionResult plus an engine preview.

### P6-c — Section 479(3) application PDF
Owner: **Shreesha** · Requirement IDs: SRC-24, ADD-13

Tasks:
- [ ] backend/app/pdf/application.py: build_application_pdf(case, result) -> bytes with reportlab.
- [ ] Layout per docs/architecture.md section 10; DRAFT marking; all user text escaped.
- [ ] GET /api/cases/{case_id}/application.pdf; test that the PDF text contains the case number and eligible date.

Acceptance:
- [ ] PDF opens and reads cleanly.
- [ ] A case that is NOT_ELIGIBLE refuses with a clear error (negative test).

### P6-d — OpenAPI export and generated types
Owner: **Manish** · Requirement IDs: ADD-15

Tasks:
- [ ] backend/app/export_openapi.py writes contracts/openapi.json; frontend script generates src/lib/api/types.ts from it (openapi-typescript; verify the package).
- [ ] CI step fails if contracts/openapi.json is out of date.

Acceptance:
- [ ] CI contract check passes.
- [ ] Changing a schema without re-export fails CI.

**P6 phase acceptance:**
- [ ] All routes documented in docs/api.md work.
- [ ] Checkpoint CP6 passed.

## P7 — Frontend features

**Lead:** Manish · **Dates:** 14-24 Dec · **Depends on:** P1, P6
**Goal:** The full demo path in the browser: queue, analyze, case with timeline, PDF, method page.
**Requirement IDs owned by this phase:** SRC-23, SRC-25, ADD-01, ADD-05, ADD-10, DSN-06

### P7-a — Review Queue
Owner: **Manish** · Requirement IDs: SRC-23

Tasks:
- [ ] frontend/src/features/queue: KPI tiles from /api/stats, table from /api/cases sorted by days overdue, filters by status, search.
- [ ] Loading, empty and error states.

Acceptance:
- [ ] Row order equals engine output order (test).
- [ ] Empty queue shows the doodle empty state.

### P7-b — Analyze flow
Owner: **Manish** · Requirement IDs: ADD-05

Tasks:
- [ ] frontend/src/features/analyze: FileDrop or paste, aria-live progress, editable field list with confidence chip and evidence highlight.
- [ ] Live recalculation through POST /api/calculate on every edit; Save creates the case.

Acceptance:
- [ ] Editing a field changes the date on screen.
- [ ] Unknown first-time or other-cases fields force a human choice.

### P7-c — Case detail, timeline, PDF
Owner: **Manish** · Requirement IDs: ADD-01, SRC-25

Tasks:
- [ ] frontend/src/features/case: result card, DetentionTimeline SVG with text equivalent, numbered working steps, source viewer with highlights, audit list, application PDF button.
- [ ] No file or submit action exists anywhere (human decides).

Acceptance:
- [ ] Timeline shows today marker, one-third, one-half, maximum term and delay segment.
- [ ] Working steps visible for every status.

### P7-d — Method and Evidence page
Owner: **Manish** · Requirement IDs: ADD-10

Tasks:
- [ ] frontend/src/features/method: law as implemented (from docs/law-rules.md text), limits, and live evaluation tables from /api/evaluation.
- [ ] Honest empty state when no evaluation has been run.

Acceptance:
- [ ] Numbers on the page equal evaluation/results.json.

### P7-e — Responsive and state pass
Owner: **Manish** · Requirement IDs: DSN-06

Tasks:
- [ ] Check every screen at 360, 768, 1280; fix overflow; screenshots in evidence/P7/.

Acceptance:
- [ ] Three screenshots per screen attached.

**P7 phase acceptance:**
- [ ] Whole demo path works with regex-only extraction (cut line).
- [ ] Checkpoint CP7 passed (screenshots reviewed).

## P8 — Corpus and evaluation (runs in parallel)

**Lead:** Vaishnavi · **Dates:** 6-28 Dec · **Depends on:** P3-a, P4-b, P5
**Goal:** 30 synthetic orders with hand-made answers, an evaluation harness, honest results and a Kaggle notebook.
**Requirement IDs owned by this phase:** SRC-04, SRC-16, ADD-03, ADD-04

### P8-a — Corpus spec and first 10 orders
Owner: **Vaishnavi** · Requirement IDs: none

Tasks:
- [ ] Create corpus/orders/order_01..10.txt (typed English) with free Claude using the brief; every name and number invented.
- [ ] corpus/ground_truth.csv rows for them; compute expected dates by hand or a spreadsheet, NOT with Mukti.
- [ ] Merge by 10 Dec and tell Manish: these 10 orders are his P4-a fixtures (until then he tests with 3 inline strings).

Acceptance:
- [ ] 10 txt files and 10 ground-truth rows merged.
- [ ] Every file starts with the line 'FICTIONAL SAMPLE'.

### P8-b — Orders 11 to 30 and hold-out
Owner: **Vaishnavi** · Requirement IDs: SRC-16

Tasks:
- [ ] Orders 11 to 20 typed (include 6 multi-offence, 3 life or death, 4 with delay by accused, 4 repeat offenders).
- [ ] Orders 21 to 25 in Hindi; orders 26 to 30 as scanned images (print and photograph, or save as image).
- [ ] Mark 10 orders as holdout=true in ground_truth.csv; Manish may not read them while tuning regex.

Acceptance:
- [ ] 30 orders and 30 rows; holdout column filled.
- [ ] No real person or case appears (Vaishnavi attests in her report).

### P8-c — Evaluation harness
Owner: **Shreesha** · Requirement IDs: ADD-03

Tasks:
- [ ] backend/app/eval/run_eval.py: runs pipeline + engine over corpus, compares with ground_truth.csv.
- [ ] Metrics: per-field accuracy, end-to-end date accuracy, split by typed/Hindi/scanned and holdout vs tuning, ablation flags (--no-ai), seconds per order, failure list.
- [ ] Writes evaluation/results.json, evaluation/results.csv and evaluation/results.md skeleton.
- [ ] Needs the P4-b pipeline merged; the scanned and Hindi parts need P5 merged.

Acceptance:
- [ ] `python -m app.eval.run_eval --no-ai` runs end to end.
- [ ] results.json matches the shape in docs/architecture.md section 11.

### P8-d — Run evaluation, timing, error analysis
Owner: **Vaishnavi** · Requirement IDs: SRC-04, SRC-16

Tasks:
- [ ] Start only after P5 is merged. Run the harness with and without AI; copy the numbers into evaluation/results.md (do not round up).
- [ ] Time test: one teammate computes 10 dates by hand with a stopwatch; compare with Mukti's seconds.
- [ ] Write 3 real failures: what, why, what we changed or will change.

Acceptance:
- [ ] results.md contains real numbers, the time comparison and 3 failures.
- [ ] Every number traces to results.json.

### P8-e — Kaggle dataset and notebook
Owner: **Vaishnavi** · Requirement IDs: ADD-04

Tasks:
- [ ] Publish corpus (synthetic, labelled) as a Kaggle dataset; write kaggle/evaluation_notebook.ipynb that loads results.csv and reproduces the tables and two charts.
- [ ] Put both public links in README.

Acceptance:
- [ ] Notebook runs top to bottom on Kaggle.
- [ ] Dataset page says synthetic and fictional.

**P8 phase acceptance:**
- [ ] Evidence (30% of the score) exists and is reproducible.
- [ ] Checkpoint CP8 passed.

## P9 — Integration pass

**Lead:** Manish · **Dates:** 21-26 Dec · **Depends on:** P7, P8-b
**Goal:** Everything works together on the real corpus; find and fix the gaps before hardening.
**Requirement IDs owned by this phase:** none (enabling work)

### P9-a — End-to-end walkthrough and fixes
Owner: **Manish** · Requirement IDs: none

Tasks:
- [ ] Run all 30 orders through the UI at least once; list every defect as a GitHub Issue with owner.
- [ ] Fix or assign each Issue; re-run the evaluation.

Acceptance:
- [ ] Zero open Issues labelled blocker.
- [ ] Updated results.json committed.

**P9 phase acceptance:**
- [ ] Checkpoint CP9 passed (full demo recorded as a rehearsal).

## P10 — Hardening

**Lead:** Manish · **Dates:** 24-29 Dec · **Depends on:** P9
**Goal:** Prove it is safe, accessible and does not break.
**Requirement IDs owned by this phase:** ADD-17, ADD-18

### P10-a — End-to-end browser test
Owner: **Manish** · Requirement IDs: ADD-18

Tasks:
- [ ] Playwright test: open queue, analyze a sample order, edit a field, save, open case, download PDF.

Acceptance:
- [ ] Test passes (raw output pasted).

### P10-b — Security tests and dependency audit
Owner: **Shreesha** · Requirement IDs: none

Tasks:
- [ ] Implement every test listed in docs/security.md section 9 under backend/tests/security.
- [ ] Run pip-audit and npm audit; list findings in her report.

Acceptance:
- [ ] All security tests pass.
- [ ] High-severity findings fixed or explained.

### P10-c — Accessibility audit and bug bash
Owner: **Vaishnavi** · Requirement IDs: ADD-17

Tasks:
- [ ] Keyboard-only run through the demo path; contrast check; screen-reader label check using the checklist in docs/design.md section 10.
- [ ] Bug bash on the live URL with 10 odd inputs (blank file, huge file, wrong type, Hindi, rotated scan); file Issues.

Acceptance:
- [ ] Checklist ticked with notes.
- [ ] Every bug is an Issue with steps to reproduce.

**P10 phase acceptance:**
- [ ] Checkpoint CP10 passed.

## P11 — Deployment

**Lead:** Manish · **Dates:** 26-30 Dec · **Depends on:** P10
**Goal:** Public URL with demo data; health page tells the truth.
**Requirement IDs owned by this phase:** SRC-28, DEL-07

### P11-a — Deploy to Render and warm-up plan
Owner: **Manish** · Requirement IDs: DEL-07, SRC-28

Tasks:
- [ ] Deploy using render.yaml and docs/deployment.md; set env vars in Render only.
- [ ] Record real costs in docs/startup-viability.md.
- [ ] Write the warm-up routine: open the URL 2 minutes before recording (free web services sleep after 15 minutes idle).

Acceptance:
- [ ] URL opens in incognito and loads the seeded demo cases.
- [ ] /api/health shows truthful states.

**P11 phase acceptance:**
- [ ] Checkpoint CP11 passed.

## P12 — Deliverables and submission

**Lead:** Vaishnavi · **Dates:** 29 Dec - 3 Jan · **Depends on:** P11
**Goal:** Document, video, repo tag and submission, all before 3 Jan.
**Requirement IDs owned by this phase:** SRC-01, SRC-02, SRC-03, SRC-05, SRC-06, SRC-07, SRC-08, SRC-09, SRC-10, SRC-11, SRC-12, SRC-13, SRC-14, SRC-15, SRC-17, DEL-01, DEL-02, DEL-03, DEL-04, DEL-05, DEL-06, DEL-08

### P12-a — Stage 2 document
Owner: **Vaishnavi** · Requirement IDs: SRC-01, SRC-02, SRC-03, SRC-04, SRC-05, SRC-06, DEL-04

Tasks:
- [ ] Build the document using docs/deliverables/stage2-document-outline.md; 8 or 9 slides; real screenshots; numbers copied from results.json.
- [ ] Add a 'What changed since the idea submission and why' box (use docs/decisions.md).
- [ ] Export as ONE PDF.

Acceptance:
- [ ] PDF has 6 to 10 pages.
- [ ] Each required section from SRC-02 to SRC-06 is present.
- [ ] Manish reviewed every number.

### P12-b — Demo script and video
Owner: **Manish** · Requirement IDs: SRC-07, SRC-08, SRC-09, SRC-10, SRC-11, SRC-12, SRC-15, DEL-03, DEL-05

Tasks:
- [ ] Finalize docs/demo-script.md; rehearse once; record the real app with OBS or Windows screen recorder; at least one teammate speaks on camera.
- [ ] Upload as unlisted on YouTube (or Drive, anyone with the link); length 3 to 5 minutes.

Acceptance:
- [ ] Video length between 3:00 and 5:00.
- [ ] Shows the live app (not slides) and the results table.

### P12-c — Final audit, tag and submit
Owner: **Manish** · Requirement IDs: DEL-01, DEL-02, DEL-06, DEL-08, SRC-13, SRC-14, SRC-17

Tasks:
- [ ] Check by hand that every SPEC_CHECKLIST row is DONE or an honest SPEC GAP.
- [ ] Finish README and docs/system-design.md; tag v1.0.
- [ ] Test the video link in incognito; fill the SciX form; submit on or before 3 Jan; screenshot the confirmation.

Acceptance:
- [ ] SciX confirmation screenshot saved in evidence/P12/.
- [ ] Tag v1.0 exists on GitHub.

**P12 phase acceptance:**
- [ ] Submitted by 3 Jan 2027.
