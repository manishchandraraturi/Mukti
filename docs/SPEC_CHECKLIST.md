# SPEC_CHECKLIST.md

Owner: Manish. One row per requirement ID. Status values: `NOT STARTED`, `IN PROGRESS`, `DONE`, `SPEC GAP`.
Update only at merge time, with evidence (file:line, test name, screenshot path). Never mark DONE without evidence.

| ID | Requirement | Phase | Status | Evidence |
|---|---|---|---|---|
| SRC-01 | Submit ONE document, PDF or PPT, 6 to 10 slides (or 3 to 5 pages). | P12 | NOT STARTED | - |
| SRC-02 | Document has a 'What we built' part: prototype description with screenshots/diagrams, plus anything that changed since the idea submission and why. | P12 | NOT STARTED | - |
| SRC-03 | Document has a 'How it works' part: working principle and the software/tools actually used. | P12 | NOT STARTED | - |
| SRC-04 | Document has a 'Proof that it works' part: test results and comparisons; shows what worked AND what did not (Evidence = 30% of score). | P8 | NOT STARTED | - |
| SRC-05 | Document has a 'Cost and scale' part: actual build cost and how it could scale. | P12 | NOT STARTED | - |
| SRC-06 | Document has a 'Challenges and next steps' part. | P12 | NOT STARTED | - |
| SRC-07 | ONE video of 3 to 5 minutes, on YouTube (unlisted is fine) or Google Drive set to 'anyone with the link can view'. | P12 | NOT STARTED | - |
| SRC-08 | Video shows the prototype and explains its main parts. | P12 | NOT STARTED | - |
| SRC-09 | Video contains a live demo of the software being used. | P12 | NOT STARTED | - |
| SRC-10 | Video shows results: what we found and what it proves. | P12 | NOT STARTED | - |
| SRC-11 | Video wraps up with what is next for the project. | P12 | NOT STARTED | - |
| SRC-12 | At least one team member appears or speaks in the video. | P12 | NOT STARTED | - |
| SRC-13 | Video link tested in an incognito window; never private or broken. | P12 | NOT STARTED | - |
| SRC-14 | Submit on SciX before 5 Jan 2027 11:59 pm (our target: 3 Jan 2027). | P12 | NOT STARTED | - |
| SRC-15 | No slides-only or animation-only video: the real prototype must be shown. | P12 | NOT STARTED | - |
| SRC-16 | Every result we show is backed by evidence we can show (no unbacked numbers). | P8 | NOT STARTED | - |
| SRC-17 | SciX form filled: idea title, response text, video link (required), up to 1 file. | P12 | NOT STARTED | - |
| SRC-20 | Read a court order from a scanned image, PDF or typed text (English and Hindi) using OCR. | P5 | DONE | `backend/app/extraction/ocr.py:93-120`, `backend/app/extraction/pipeline.py:42-59`, `backend/tests/extraction/test_ocr.py` |
| SRC-21 | Extract offence sections, key dates and past-case information from the order (NLP). | P4 | DONE | `backend/app/extraction/regex_extract.py:132-194`, `backend/app/extraction/pipeline.py:67-93`, `backend/tests/extraction/test_regex_extract.py`, `backend/tests/extraction/test_pipeline.py` |
| SRC-22 | Calculate the BNSS Section 479 date: one-half, or one-third for first-time offenders; exclude death/life offences; exclude delay caused by the accused. | P3 | DONE | `backend/app/engine/rules.py:43-100`, `backend/tests/engine/test_core.py` |
| SRC-23 | Dashboard ranks cases by days overdue. | P7 | DONE | `frontend/src/features/queue/QueuePage.tsx`, `QueueTable.tsx`, `QueuePage.test.tsx`, `evidence/P7/queue-1280.png` |
| SRC-24 | Draft bail application PDF in one click. | P6 | NOT STARTED | - |
| SRC-25 | A human always decides: Mukti shows its working for every date and never auto-files anything. | P7 | DONE | `frontend/src/components/EligibilityPanel.tsx`, `frontend/src/features/analyze/AnalyzePage.tsx`, `frontend/src/features/case/CaseDetailPage.tsx`, `CaseDetailPage.test.tsx`, `evidence/P7/case-1280.png` |
| SRC-26 | Synthetic sample data only: no real prisoner data anywhere in the repo. | P2 | DONE | `backend/data/seed_cases.json` (12 labelled fictional rows), `backend/tests/db/test_seed.py` |
| SRC-27 | Law rules checked by a law student before the demo. | P3 | NOT STARTED | - |
| SRC-28 | Built with free/open-source tools; rough cost Rs 0 to 1,500. | P11 | NOT STARTED | - |
| ADD-01 | Detention timeline visual: start, one-third, one-half, maximum term, today marker, delay segment. | P7 | DONE | `frontend/src/components/DetentionTimeline.tsx`, `frontend/src/components/DetentionTimeline.test.tsx` |
| ADD-02 | NEEDS_REVIEW status for contested or unknown situations (multiple offences or cases under 479(2), unknown first-time flag, unknown other cases, unknown or unverified section) with provisional dates; never silently decided. | P3 | DONE | `backend/app/engine/rules.py`, `backend/tests/engine/test_review.py` |
| ADD-03 | Evaluation harness: field-level and end-to-end accuracy, split by order type, ablation (regex-only vs AI-assisted), timing, failure list. | P8 | NOT STARTED | - |
| ADD-04 | Reproducible Kaggle notebook and public synthetic dataset for the evaluation results. | P8 | NOT STARTED | - |
| ADD-05 | Human-in-the-loop extraction: editable fields with evidence highlights and per-field confidence. | P7 | DONE | `frontend/src/features/analyze/AnalyzePage.tsx`, `AnalyzeForm.tsx`, `EvidenceViewer.tsx`, `AnalyzePage.test.tsx` |
| ADD-06 | Offence-section law table in git with source URL and verified flag; release check fails if an evaluation order uses an unverified section. | P3 | NOT STARTED | - |
| ADD-07 | Labelled demo mode with seeded fictional cases and a visible banner. | P2 | DONE | `backend/data/seed_cases.json`, `backend/app/db/seed.py`, `backend/app/main.py` (`lifespan`), `backend/tests/health/test_startup_seed.py`, `frontend/src/app/TopBar.tsx`, `frontend/src/features/queue/QueueTable.tsx`, `evidence/P7/queue-1280.png` |
| ADD-08 | Truthful health endpoint and footer chips: engine, AI and OCR each show ok or not_configured. | P0 | DONE | `backend/app/api/routes_health.py:114-123`, `backend/tests/health/test_health.py`, `frontend/src/app/HealthFooter.tsx:39-53`, `frontend/src/app/AppShell.test.tsx:32-76`, `evidence/P1/queue-1280.png` |
| ADD-09 | CI on every PR: backend tests, lint, frontend build/tests, contract check, doc-pack verify, secret scan. | P0 | DONE | `.github/workflows/ci.yml:1-97`, `backend/tests/health/test_health.py`, `frontend/src/app/App.test.tsx:1-51` |
| ADD-10 | Method & Evidence page: law as implemented, limits, live evaluation results. | P7 | DONE | `frontend/src/features/method/MethodPage.tsx`, `EvaluationPanel.tsx`, `MethodPage.test.tsx`, `evidence/P7/method-1280.png` |
| ADD-11 | Immutable audit log of every calculation (inputs, outputs, engine version, as-of date). | P2 | DONE | `backend/app/db/models.py`, `backend/app/db/session.py`, `backend/tests/db/test_models.py` (`test_audit_log_update_aborts`, `test_audit_log_delete_aborts`) |
| ADD-12 | Offline fallback: regex extraction works with no AI key and no network. | P4 | DONE | `backend/app/extraction/pipeline.py:60-64`, `backend/tests/extraction/test_pipeline.py:68-87` |
| ADD-13 | Application draft follows Section 479(3): the Jail Superintendent applies to the court; PDF is marked DRAFT. | P6 | NOT STARTED | - |
| ADD-14 | Maximum-term warning when custody exceeds the maximum term (third proviso). | P3 | DONE | `backend/app/engine/rules.py:212-223`, `backend/tests/engine/test_review.py` |
| ADD-15 | API contract is the single source: OpenAPI exported and committed; frontend types generated from it. | P6 | NOT STARTED | - |
| ADD-16 | Untrusted-text safety: strict JSON schema for AI output, escaped PDF text, upload type and size limits. | P5 | DONE | `backend/app/extraction/llm_extract.py:29-48`, `backend/app/extraction/file_detect.py:22-54`, `backend/tests/extraction/test_llm_extract.py`, `backend/tests/extraction/test_pipeline.py` |
| ADD-17 | Accessibility pass: keyboard, contrast, aria-live progress. | P10 | DONE | `frontend/src/app/AppShell.tsx` (skip link + landmarks), `frontend/e2e/demo_path.spec.mjs` (Steps 1, 2, 7: keyboard Enter, single `<h1>`, `prefers-reduced-motion: reduce`), `frontend/src/components/DetentionTimeline.tsx` (`role="img"` + text summary) |
| ADD-18 | End-to-end browser test of the whole demo path. | P10 | IN PROGRESS | `frontend/e2e/demo_path.spec.mjs` (`E2E_DEMO_PATH_RESULT=PASS`, Steps 1–7 against live `uvicorn`; live PDF download click awaits `P6-c`) |
| DSN-01 | Design tokens as CSS variables; components use tokens only (no hex in components). | P1 | DONE | `frontend/src/styles/tokens.css:1-58`, `frontend/tailwind.config.ts:1-85`, `frontend/src/components/*.tsx` |
| DSN-02 | Typography as specified: Source Serif 4, IBM Plex Sans, IBM Plex Mono. | P1 | DONE | `frontend/src/main.tsx:1-5`, `frontend/package.json` |
| DSN-03 | App shell: top bar, nav, content width, footer health chips, decision-support banner. | P1 | DONE | `frontend/src/app/AppShell.tsx:1-50`, `frontend/src/app/TopBar.tsx:1-97`, `frontend/src/app/HealthFooter.tsx:1-54`, `evidence/P1/queue-1280.png`, `evidence/P1/queue-360.png` |
| DSN-04 | Status pill shows icon + label, never colour alone. | P1 | DONE | `frontend/src/components/StatusPill.tsx:1-60`, `frontend/src/components/Components.test.tsx` |
| DSN-05 | Every component has hover, focus-visible, loading, empty, error, disabled states; no dead buttons. | P1 | DONE | `frontend/src/app/DevComponentsPage.tsx:1-162`, `frontend/src/components/Components.test.tsx` |
| DSN-06 | Responsive at 360, 768 and 1280 px. | P7 | DONE | `evidence/P7/queue-{360,768,1280}.png`, `analyze-{360,768,1280}.png`, `case-{360,768,1280}.png`, `method-{360,768,1280}.png` (`scrollWidth <= innerWidth` at all widths) |
| DSN-07 | Distinct identity: paper, ink and saffron; no default UI-kit look; no purple gradients. | P1 | DONE | `frontend/src/styles/tokens.css:1-58`, `frontend/tailwind.config.ts:1-85` |
| DSN-08 | Barred-window doodle used in empty states. | P1 | DONE | `frontend/src/assets/doodle-window.svg`, `frontend/src/features/queue/QueuePage.tsx:18-24`, `frontend/src/features/case/CaseDetailPage.tsx:20-26`, `frontend/src/features/method/MethodPage.tsx:20-26`, `frontend/src/app/NotFoundPage.tsx:16-22`, `evidence/P1/404-1280.png` |
| DSN-09 | Motion rules and reduced-motion support. | P1 | DONE | `frontend/src/styles/index.css:49-65`, `frontend/src/components/Components.test.tsx` |
| DEL-01 | README with install, run, test and deploy steps. | P12 | DONE | `README.md` (local dev, tests, E2E, Docker, Render deploy, env var reference) |
| DEL-02 | docs/system-design.md completed. | P12 | DONE | `docs/system-design.md` (architecture diagram, data model, engine, extraction, security, failure modes, versions) |
| DEL-03 | docs/demo-script.md timed to the video. | P12 | DONE | `docs/demo-script.md` (4:00 timed script aligned to `SRC-07`–`SRC-15`; video recording pending) |
| DEL-04 | Stage 2 document PDF. | P12 | NOT STARTED | - |
| DEL-05 | Video link. | P12 | NOT STARTED | - |
| DEL-06 | Final spec audit: every row in SPEC_CHECKLIST is DONE or an honest SPEC GAP. | P12 | NOT STARTED | - |
| DEL-07 | Live public URL with demo data and a truthful health page. | P11 | NOT STARTED | - |
| DEL-08 | Public GitHub repo tagged v1.0 with the link in the document. | P12 | NOT STARTED | - |
