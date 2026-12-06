# testing.md — TESTING

Owner: Manish. Rule: **no phase is done without its tests and raw command output in the report.** Never delete, skip or weaken a test; report failures.

## 1. What we test and with what
| Layer | Tool | Where | Owner |
|---|---|---|---|
| Rules engine | pytest | backend/tests/engine | Shreesha |
| Database and integrity | pytest | backend/tests/db | Shreesha |
| PDF | pytest (extract text with pypdf) | backend/tests/pdf | Shreesha |
| Extraction (typed, scanned, Hindi, injection) | pytest | backend/tests/extraction | Manish |
| API routes | pytest + httpx TestClient | backend/tests/api_analyze (Manish), backend/tests/api_cases (Shreesha) | split |
| Security | pytest | backend/tests/security | Shreesha |
| Health | pytest | backend/tests/health | Manish |
| Evaluation harness | pytest smoke + the real run | backend/tests/eval, evaluation/ | Shreesha, Vaishnavi |
| Components and logic | vitest | frontend/src/**/*.test.tsx | Manish |
| Whole demo path | Playwright | frontend/e2e | Manish |
| Accessibility and bug bash | manual checklist + Issues | docs/design.md section 10 | Vaishnavi |

## 2. Commands (copy into every report)
```
cd backend && pip install -r requirements.txt && ruff check . && pytest -q
cd backend && python -m app.export_openapi
cd backend && python -m app.eval.run_eval --no-ai
cd frontend && npm ci && npm run lint && npm run typecheck && npm test && npm run build
cd frontend && npx playwright test
```
## 3. Engine tests (minimum list)
V1 to V5 from docs/architecture.md section 8; one-half vs one-third; delay days; life offence; each reason code; unknown section; unverified section with `REQUIRE_VERIFIED_SECTIONS=true`; future start date; leap-year span; custody exactly on the eligible date (OVERDUE, 0) and one day before (DUE_SOON, -1); `today` omitted uses today's date. 30 or more tests.

## 4. Negative tests (one per rule at least)
Wrong file type, oversized file, OCR off, AI off, AI returns invalid JSON, section missing act, duplicate case_id, deleting a non-demo case, PDF for NOT_ELIGIBLE, wrong passcode.

## 5. Corpus and evaluation
Fixtures come from `corpus/`. The 10 `holdout=true` orders are never used while writing regex rules. Evaluation numbers go in `evaluation/results.json` and only from a real run (`--no-ai` and with AI). Splits: typed_en, hindi, scanned, tuning, holdout.

## 6. Manual QA script (Vaishnavi, phase P10)
10 odd inputs: blank file, 20 MB file, `.exe` renamed `.pdf`, rotated scan, Hindi scan, order with two cases, order with no dates, order with future date, order with life-imprisonment section, pasted garbage. Each result recorded as pass or an Issue with steps.

## 7. Checklist before any phase is called complete
- [ ] All tests of the phase pass (raw output pasted).
- [ ] At least one negative test per new rule.
- [ ] CI green on the PR.
- [ ] Acceptance boxes of the slice ticked with evidence.
- [ ] Screenshots saved (UI slices).
- [ ] REPORT pasted in the PR and saved in `reports/<name>/<slice>.md`.
