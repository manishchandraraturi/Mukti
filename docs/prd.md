# prd.md — WHAT we build

**Project:** Mukti (Undertrial Release Radar) · **Team:** Manish, Shreesha, Vaishnavi · **Event:** SciX India Hackathon, Stage 2 · **Due:** 5 Jan 2027 11:59 pm (target 3 Jan) · **Status:** Phase P0 not started · **Owner of this file:** Manish only

## 0. Reading rules for agents
1. Every requirement has an ID (SRC, ADD, DSN, DEL). Build ALL IDs of your slice. Never drop, merge, rename or soften one.
2. If something cannot be done as written, report it in CAPITALS: `SPEC GAP: <ID> — <WHAT> — <WHY>` and propose the nearest honest alternative.
3. Never invent data, laws, sections, numbers, libraries or endpoints. Unknown means `null`, `not_configured` or `NEEDS_REVIEW`, never a guess.
4. This product helps people decide. It never decides, never files, never contacts anyone.
5. All data is fictional. No real prisoner, case or court record may enter the repo.

## 1. One-line pitch
Mukti reads a court order, works out the date on which the law says an undertrial prisoner must be considered for bail, shows its working, ranks cases by how overdue they are, and drafts the Section 479(3) application for a human to review.

## 2. The problem in plain English
- Many people in Indian jails have not been convicted. NCRB Prison Statistics 2022 reports 75.8% of prisoners are undertrials (**UNVERIFIED against the primary NCRB PDF; Vaishnavi checks in P8**).
- Section 479 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (in force 1 July 2024) says an undertrial who has served up to one-half of the maximum sentence for the offence shall be released on bail (one-third for a first-time offender, who has never been convicted of any offence), with exclusions. It also says the Jail Superintendent must apply in writing to the court when that period is complete (Section 479(3)).
- In practice identifying eligible prisoners is manual. In a national drive reported by the press, 951 prisoners were identified and 334 were released (press report; **UNVERIFIED primary source**). The Supreme Court has directed jails to identify eligible prisoners (press reports; **UNVERIFIED primary source**).
- Every wrongly extra day in jail costs a person income, family and dignity, and adds to overcrowding.

## 3. Vision and goals
- Vision: no one stays in jail past the date the law says their case must be considered, only because nobody had time to do the sums.
- Goals for this project: (a) a working, honest prototype of the whole flow; (b) real evidence of accuracy on a fictional corpus; (c) a reproducible evaluation; (d) a clean public repo and live demo; (e) a Stage 2 document and video that win.

## 4. Users and personas
| Persona | Who | Needs | Pain today | How Mukti helps |
|---|---|---|---|---|
| Superintendent Rao (fictional) | Jail superintendent / records clerk | Know which prisoners have crossed the date; a ready application | Thousands of files, dates buried in orders | Ranked queue, working shown, draft application |
| Paralegal Fatima (fictional) | District Legal Services Authority paralegal or lawyer | Find eligible clients fast; know when a case is legally unclear | Manual file reading; unclear rules | NEEDS_REVIEW flags with reasons; provisional dates |
| Evaluator (SciX judge) | Scientist or incubator leader | Understand in 60 seconds; see real evidence | Slide-only projects | Live demo, evaluation page, honest failures |

## 5. Product shape
- Web app (React frontend, FastAPI backend), one public URL, desktop first, usable at 360 px.
- Demo mode on by default: seeded fictional cases with a visible banner. Optional passcode gate (ACCESS_PASSCODE).
- No user accounts in v1 (**Assumption A-01**).

## 6. Principles (non-negotiable)
1. A human decides: no auto-filing, no auto-contact, wording is "eligible for consideration under Section 479", never "must be freed".
2. Show the working for every date (steps in plain English).
3. Never hide uncertainty: contested or unknown situations become NEEDS_REVIEW with reasons.
4. No fabricated results: no AI key means `not_configured`, not invented output.
5. Evidence over claims: every number on a slide traces to `evaluation/results.json`.
6. Fictional data only.

## 7. Core user journey (the demo path)
1. Open the Review Queue: see KPI tiles and cases ranked by days overdue (demo banner visible).
2. Click New Analysis, drop a court order (typed, scanned or Hindi) or paste text.
3. Watch progress (OCR, extraction), then see editable fields with confidence and evidence highlights.
4. Confirm the two legal facts that orders rarely state (first-time offender? other cases pending?) if unknown.
5. See the live result: status, eligible date, days overdue, working steps. Edit a field and watch it recalculate.
6. Save the case; open the Case page: detention timeline, working steps, source text with highlights, audit list.
7. Download the draft Section 479(3) application PDF. Nothing is filed.
8. Open Method & Evidence: the law as implemented, limits, and live evaluation numbers.

## 8. Scope and the demo cut line
All requirements ship. The **demo cut line** is the end of phase P7: after P7 the whole journey works end to end with regex-only extraction. P8 evidence runs in parallel. If time runs out, cut from the bottom of: ADD-17, ADD-04, DSN-06 (tablet only), Hindi scans (SRC-20 partial). A cut is never silent: it becomes a `SPEC GAP` row.

## 9. Requirements
<!-- REQ_TABLE_START -->
| ID | Group | Requirement | Phase | How it is verified |
|---|---|---|---|---|
| SRC-01 | SciX document | Submit ONE document, PDF or PPT, 6 to 10 slides (or 3 to 5 pages). | P12 | Open the final PDF; count pages; one file only. |
| SRC-02 | SciX document | Document has a 'What we built' part: prototype description with screenshots/diagrams, plus anything that changed since the idea submission and why. | P12 | Slide exists; changes list matches docs/decisions.md. |
| SRC-03 | SciX document | Document has a 'How it works' part: working principle and the software/tools actually used. | P12 | Slide exists; tools match docs/architecture.md. |
| SRC-04 | SciX document | Document has a 'Proof that it works' part: test results and comparisons; shows what worked AND what did not (Evidence = 30% of score). | P8 | evaluation/results.md exists with real numbers and 3 failure cases. |
| SRC-05 | SciX document | Document has a 'Cost and scale' part: actual build cost and how it could scale. | P12 | Slide exists; cost matches docs/startup-viability.md. |
| SRC-06 | SciX document | Document has a 'Challenges and next steps' part. | P12 | Slide exists. |
| SRC-07 | SciX video | ONE video of 3 to 5 minutes, on YouTube (unlisted is fine) or Google Drive set to 'anyone with the link can view'. | P12 | Open link in incognito; read the duration. |
| SRC-08 | SciX video | Video shows the prototype and explains its main parts. | P12 | Watch video; matches docs/demo-script.md. |
| SRC-09 | SciX video | Video contains a live demo of the software being used. | P12 | Watch video; real app on screen, not slides. |
| SRC-10 | SciX video | Video shows results: what we found and what it proves. | P12 | Watch video; numbers match evaluation/results.md. |
| SRC-11 | SciX video | Video wraps up with what is next for the project. | P12 | Watch video. |
| SRC-12 | SciX video | At least one team member appears or speaks in the video. | P12 | Watch video. |
| SRC-13 | SciX video | Video link tested in an incognito window; never private or broken. | P12 | Screenshot of the incognito test. |
| SRC-14 | SciX submission | Submit on SciX before 5 Jan 2027 11:59 pm (our target: 3 Jan 2027). | P12 | SciX confirmation screenshot with date. |
| SRC-15 | SciX video | No slides-only or animation-only video: the real prototype must be shown. | P12 | Watch video. |
| SRC-16 | SciX document | Every result we show is backed by evidence we can show (no unbacked numbers). | P8 | Each number in the document traces to evaluation/results.json. |
| SRC-17 | SciX submission | SciX form filled: idea title, response text, video link (required), up to 1 file. | P12 | Screenshot of the filled form before submit. |
| SRC-20 | Idea promise | Read a court order from a scanned image, PDF or typed text (English and Hindi) using OCR. | P5 | Tests with typed, scanned and Hindi fixtures. |
| SRC-21 | Idea promise | Extract offence sections, key dates and past-case information from the order (NLP). | P4 | Extraction unit tests + evaluation metrics. |
| SRC-22 | Idea promise | Calculate the BNSS Section 479 date: one-half, or one-third for first-time offenders; exclude death/life offences; exclude delay caused by the accused. | P3 | tests/engine: boundary, exclusion and delay tests. |
| SRC-23 | Idea promise | Dashboard ranks cases by days overdue. | P7 | E2E test: queue order matches engine output. |
| SRC-24 | Idea promise | Draft bail application PDF in one click. | P6 | API test returns a valid PDF; manual open. |
| SRC-25 | Idea promise | A human always decides: Mukti shows its working for every date and never auto-files anything. | P7 | Case page shows working steps; no file/submit action exists. |
| SRC-26 | Idea promise | Synthetic sample data only: no real prisoner data anywhere in the repo. | P2 | Seed and orders are labelled fictional; repo scan. |
| SRC-27 | Idea promise | Law rules checked by a law student before the demo. | P3 | Signed-off note recorded in docs/law-rules.md. |
| SRC-28 | Idea promise | Built with free/open-source tools; rough cost Rs 0 to 1,500. | P11 | docs/startup-viability.md cost table matches real spend. |
| ADD-01 | Addition | Detention timeline visual: start, one-third, one-half, maximum term, today marker, delay segment. | P7 | Component test + screenshot. |
| ADD-02 | Addition | NEEDS_REVIEW status for contested or unknown situations (multiple offences or cases under 479(2), unknown first-time flag, unknown other cases, unknown or unverified section) with provisional dates; never silently decided. | P3 | Engine tests for each reason code. |
| ADD-03 | Addition | Evaluation harness: field-level and end-to-end accuracy, split by order type, ablation (regex-only vs AI-assisted), timing, failure list. | P8 | python -m app.eval.run_eval writes evaluation/results.json. |
| ADD-04 | Addition | Reproducible Kaggle notebook and public synthetic dataset for the evaluation results. | P8 | Public Kaggle links in README. |
| ADD-05 | Addition | Human-in-the-loop extraction: editable fields with evidence highlights and per-field confidence. | P7 | E2E: edit a field and see the date recalculate. |
| ADD-06 | Addition | Offence-section law table in git with source URL and verified flag; release check fails if an evaluation order uses an unverified section. | P3 | manual check before the demo |
| ADD-07 | Addition | Labelled demo mode with seeded fictional cases and a visible banner. | P2 | Banner visible; every seed row is_demo = 1. |
| ADD-08 | Addition | Truthful health endpoint and footer chips: engine, AI and OCR each show ok or not_configured. | P0 | GET /api/health with and without keys. |
| ADD-09 | Addition | CI on every PR: backend tests, lint, frontend build/tests, contract check, doc-pack verify, secret scan. | P0 | Green check on a PR. |
| ADD-10 | Addition | Method & Evidence page: law as implemented, limits, live evaluation results. | P7 | Page renders results from /api/evaluation. |
| ADD-11 | Addition | Immutable audit log of every calculation (inputs, outputs, engine version, as-of date). | P2 | DB trigger test: UPDATE/DELETE on audit_log fails. |
| ADD-12 | Addition | Offline fallback: regex extraction works with no AI key and no network. | P4 | Test with AI disabled. |
| ADD-13 | Addition | Application draft follows Section 479(3): the Jail Superintendent applies to the court; PDF is marked DRAFT. | P6 | PDF text check. |
| ADD-14 | Addition | Maximum-term warning when custody exceeds the maximum term (third proviso). | P3 | Engine test EXCEEDS_MAX_TERM. |
| ADD-15 | Addition | API contract is the single source: OpenAPI exported and committed; frontend types generated from it. | P6 | CI contract check passes. |
| ADD-16 | Addition | Untrusted-text safety: strict JSON schema for AI output, escaped PDF text, upload type and size limits. | P5 | Security tests in docs/security.md. |
| ADD-17 | Addition | Accessibility pass: keyboard, contrast, aria-live progress. | P10 | docs/design.md checklist ticked with evidence. |
| ADD-18 | Addition | End-to-end browser test of the whole demo path. | P10 | Playwright test passes in CI or local run output. |
| DSN-01 | Design | Design tokens as CSS variables; components use tokens only (no hex in components). | P1 | grep for hex in frontend/src/components returns nothing. |
| DSN-02 | Design | Typography as specified: Source Serif 4, IBM Plex Sans, IBM Plex Mono. | P1 | Screenshot compare with docs/design.md. |
| DSN-03 | Design | App shell: top bar, nav, content width, footer health chips, decision-support banner. | P1 | Screenshot at 1280 and 360. |
| DSN-04 | Design | Status pill shows icon + label, never colour alone. | P1 | Component test. |
| DSN-05 | Design | Every component has hover, focus-visible, loading, empty, error, disabled states; no dead buttons. | P1 | Dev-only /dev/components page screenshots. |
| DSN-06 | Design | Responsive at 360, 768 and 1280 px. | P7 | Screenshots at three widths. |
| DSN-07 | Design | Distinct identity: paper, ink and saffron; no default UI-kit look; no purple gradients. | P1 | Design acceptance checklist. |
| DSN-08 | Design | Barred-window doodle used in empty states. | P1 | Screenshot of empty queue. |
| DSN-09 | Design | Motion rules and reduced-motion support. | P1 | Test with prefers-reduced-motion. |
| DEL-01 | Deliverable | README with install, run, test and deploy steps. | P12 | A teammate follows it on a clean PC. |
| DEL-02 | Deliverable | docs/system-design.md completed. | P12 | File has no placeholders. |
| DEL-03 | Deliverable | docs/demo-script.md timed to the video. | P12 | Video follows it. |
| DEL-04 | Deliverable | Stage 2 document PDF. | P12 | SRC-01 to SRC-06 satisfied. |
| DEL-05 | Deliverable | Video link. | P12 | SRC-07 to SRC-13 satisfied. |
| DEL-06 | Deliverable | Final spec audit: every row in SPEC_CHECKLIST is DONE or an honest SPEC GAP. | P12 | manual check before the demo |
| DEL-07 | Deliverable | Live public URL with demo data and a truthful health page. | P11 | Open the URL in incognito; /api/health ok. |
| DEL-08 | Deliverable | Public GitHub repo tagged v1.0 with the link in the document. | P12 | Tag visible on GitHub. |
<!-- REQ_TABLE_END -->

## 10. Detailed behaviour per module
### 10.1 Extraction
- Input: typed text, .txt, image (jpg, png), PDF. Output: ExtractionResult (docs/architecture.md section 6 and 7).
- Fields: case_id, accused_alias, court, fir_number, sections (list of act + section), detention_start_date, first_time_offender (true/false/null), delay_by_accused_days, other_cases_pending (true/false/null).
- Missing = null, confidence 0. Never guessed. AI can fill gaps but regex evidence wins on conflict.
### 10.2 Rules engine
- Implements docs/law-rules.md exactly; algorithm in docs/architecture.md section 8.
- Statuses: `OVERDUE`, `DUE_SOON`, `NOT_YET`, `NEEDS_REVIEW`, `NOT_ELIGIBLE`. Reason codes listed in section 8.
- Results are computed at read time and never stored as truth; the audit log keeps snapshots.
### 10.3 Review Queue
- KPI tiles: total, overdue, due soon, needs review. Table columns: case id, accused alias, offence(s), eligible date, days overdue, status. Default sort: days overdue descending, empty last, then case id; `days_overdue_asc` also supported.
- Empty, loading and error states are required.
### 10.4 Analyze flow
- Drop or paste, progress with aria-live text, editable field list, live recalculation, Save.
- Unknown legal facts force an explicit human choice (Yes / No / Unknown).
### 10.5 Case page
- Result card, DetentionTimeline, numbered working steps, source viewer with highlights, audit list, application PDF button. No submit or file action exists.
### 10.6 Application PDF
- Section 479(3) application by the Jail Superintendent, marked DRAFT; refuses for NOT_ELIGIBLE; all text escaped.
### 10.7 Method & Evidence
- Law as implemented, limits, and live tables from /api/evaluation. Honest empty state if no run exists.

## 11. Bonus
- Kaggle public dataset and notebook that reproduces the evaluation (ADD-04). We use Kaggle for reproducible evidence, not for training. Kaggle free GPU limits are **UNVERIFIED**; the notebook must run on CPU. We found no verified Indian statute dataset on Kaggle itself; the IPC-to-BNS reference datasets we found are on Hugging Face and IEEE DataPort (cross-check only, see docs/schema.md section 5).

## 12. Out of scope
Real prisoner data, user accounts and roles, filing with any court, e-Prisons or eCourts integration, bail eligibility under any section other than 479 BNSS, payments, SMS or email, mobile app, any claim that Mukti gives legal advice.

## 13. Success criteria (measurable)
- Demo path works on the public URL (DEL-07) and in the video.
- Engine: 30 or more tests pass, 100% on the hand-checked corpus dates when inputs are correct.
- Extraction and end-to-end accuracy reported honestly for typed, Hindi, scanned, tuning and holdout sets.
- Time per case: Mukti seconds vs by-hand minutes, measured.
- Zero SPEC GAP rows that were not reported.

## 14. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Legal interpretation errors | Wrong dates, loss of trust | Verified section table; law-student sign-off; NEEDS_REVIEW for contested cases |
| Section 479(2) ("more than one offence or multiple cases") is contested in courts | Wrong exclusion | Never decide: NEEDS_REVIEW with provisional dates |
| Self-made corpus inflates accuracy | Judges distrust results | Holdout set, hard cases, report failures, split by type |
| AI free-tier limits or outage | Demo breaks | Regex fallback; cache; demo seed |
| OCR on Hindi or poor scans | Low accuracy | Report honestly; human edit step |
| Free hosting sleeps after 15 min idle and loses local files | Slow first load, lost data | Warm-up routine; seed on start; no reliance on stored data |
| Three people on different AI tools drift | Inconsistent code | AGENTS.md, contract-first, folder ownership, CI |
| Team capacity | Missed deadline | Cut line at P7; weekly checkpoints |

## 15. Similar products and difference
- Manual identification drives by prison departments and legal-aid clinics (the status quo).
- Prison and court record systems (e-Prisons, eCourts): they hold records; **UNVERIFIED** whether any computes Section 479 eligibility. Do not claim "first". Claim only: "in our search (Nov 2026) we found no tool that reads orders and computes Section 479 dates".
- General chatbots can summarise an order but give no rules engine, no audit trail, no queue, no verified law table.

## 16. Assumptions (confirm with Manish)
- A-01 No accounts in v1; optional passcode gate.
- A-02 Render free web service for hosting (limits in docs/deployment.md).
- A-03 Gemini free API key available to Manish; model name set via GEMINI_MODEL.
- A-04 Detention start date = date of arrest or custody in this case, as stated in the order.
- A-05 Year length for term arithmetic is 365 days and month length is 30 days (convention shown in every working step).
- A-06 Both IPC (older offences) and BNS sections appear in orders; Section 479 BNSS is applied to both (the Centre told the Supreme Court it applies retrospectively; **UNVERIFIED primary source**).
- A-07 Hindi support means typed or scanned Hindi order text is read and mapped to the same fields.
