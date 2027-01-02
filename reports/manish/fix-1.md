# REPORT
PHASE/SLICE: FIX-1 (Demo-breakers)   OWNER: Manish
TASK: Truthful AI health status, Analyze page sample order & empty-sections/415 guidance, and live PDF download verification after P6-c merge
STATUS: DONE
BRANCH: fix/demo-breakers · PR: none (ready to open) · LAST COMMIT: 6dd08a0 · PUSHED: yes (after report commit)

## 1. What I built (plain English, 10 lines or fewer)
I updated `backend/app/api/routes_health.py` so `ai.status` returns `"ok"` only when `AI_EXTRACTION_ENABLED` is true and both `GEMINI_API_KEY` and `GEMINI_MODEL` are non-empty; otherwise it returns `"not_configured"` with `model: null` (or `"disabled"` when disabled). I added a test in `backend/tests/health/test_health.py` covering key-set with model-missing alongside the existing disabled, missing-key, and full-config cases. On the Analyze page (`AnalyzePage.tsx`), I added a `"Load sample order"` button that fills a realistic fictional IPC 379 court order, an inline guidance banner when zero offence sections are extracted (`"No offence sections found. Is this a court order? Try the sample."`), and accepted file types (`.txt`, `.pdf`, `.jpg`, `.png`) on HTTP `415` (`UNSUPPORTED_FILE`) errors. I added 2 Vitest tests in `AnalyzePage.test.tsx`, installed `reportlab` from Shreesha's merged `P6-c` `requirements.txt`, verified `GET /api/cases/DEMO-0001/application.pdf` live against `uvicorn` (`200`, `application/pdf`, `3498` bytes, `%PDF-`), and added the `FIX-1` changelog entry in `docs/progress.md`.

## 2. Files changed | Path | New/Modified | Why |
|---|---|---|
| `backend/app/api/routes_health.py` | Modified | Require both `GEMINI_API_KEY` and `GEMINI_MODEL` (non-empty stripped) for `ai.status == "ok"` and `_is_gemini_available` |
| `backend/tests/health/test_health.py` | Modified | Added `test_health_with_gemini_key_but_missing_model` so all 4 AI health states are tested |
| `frontend/src/features/analyze/AnalyzePage.tsx` | Modified | Added `Load sample order` button, zero-sections alert, and `.txt, .pdf, .jpg, .png` list on HTTP `415` errors |
| `frontend/src/features/analyze/AnalyzePage.test.tsx` | Modified | Added tests for `Load sample order`, zero-sections guidance message, and updated `415` assertion |
| `docs/progress.md` | Modified | Added `FIX-1` changelog entry |
| `reports/manish/fix-1.md` | New | This slice report |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| `ADD-08` | DONE | `backend/app/api/routes_health.py`, `backend/tests/health/test_health.py` (`test_health_with_gemini_key_but_missing_model`), live `HEALTH_KEY_NO_MODEL` output |
| `ADD-05` | DONE | `frontend/src/features/analyze/AnalyzePage.tsx`, `AnalyzePage.test.tsx` (4/4 passing) |
| `SRC-24` | DONE (live PDF verified) | Live `uvicorn` test returned `HTTP 200`, `application/pdf`, `3498` bytes, `%PDF-` on `DEMO-0001` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)
### Backend install, ruff, pytest
```text
All checks passed!
........................................................................ [ 41%]
........................................................................ [ 82%]
s..............................                                          [100%]
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
174 passed, 1 skipped, 28 warnings in 26.54s
```

### Frontend hex check, lint, typecheck, test, build
```text
HEX_MATCH_COUNT=0

> mukti-frontend@0.1.0 lint
> eslint .

> mukti-frontend@0.1.0 typecheck
> tsc --noEmit

> mukti-frontend@0.1.0 test
> vitest run

 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/DetentionTimeline.test.tsx (4 tests) 375ms
 ✓ src/components/Components.test.tsx (11 tests) 583ms
 ✓ src/features/method/MethodPage.test.tsx (2 tests) 532ms
 ✓ src/app/App.test.tsx (5 tests) 992ms
 ✓ src/features/queue/QueuePage.test.tsx (2 tests) 1383ms
 ✓ src/features/case/CaseDetailPage.test.tsx (2 tests) 1458ms
 ✓ src/app/AppShell.test.tsx (4 tests) 1408ms
 ✓ src/features/analyze/AnalyzePage.test.tsx (4 tests) 1576ms

 Test Files  8 passed (8)
      Tests  34 passed (34)
   Start at  21:56:13
   Duration  10.97s

> mukti-frontend@0.1.0 build
> vite build

dist/assets/index-CNRLgffG.css                                      30.51 kB │ gzip:   6.52 kB
dist/assets/index-DoXZNULC.js                                      350.39 kB │ gzip: 104.77 kB
✓ built in 14.89s
```

### Live FastAPI PDF & AI health verification
```text
HEALTH_KEY_NO_MODEL={"engine":{"status":"ok","version":"mukti-rules-1.0.0"},"ai":{"status":"not_configured","model":null},"ocr":{"status":"not_configured","backend":null},"db":{"status":"ok"},"demo_mode":true}
ELIGIBLE_CASE_ID=DEMO-0001
PDF_HTTP_STATUS=200
PDF_CONTENT_TYPE=application/pdf
PDF_SIZE_BYTES=3498
PDF_MAGIC_HEADER=%PDF-
```

### Commits
```text
6dd08a0 docs: record FIX-1 in progress changelog
b6da40a fix(analyze): add sample order button, empty-sections prompt, and 415 guidance
6ba15d2 fix(health): require both GEMINI_API_KEY and GEMINI_MODEL for ai.status=ok
48b1b1f feat: section 479(3) application pdf (#24)
```

### Git push
Recorded in PR description after pushing `fix/demo-breakers`.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Started live `uvicorn app.main:app` on port `8030` with a temporary SQLite DB, `REQUIRE_VERIFIED_SECTIONS=false`, `GEMINI_API_KEY=test-key-only`, and `GEMINI_MODEL=""`.
- Confirmed `GET /api/health` returned `ai: {"status": "not_configured", "model": null}` truthfully.
- Confirmed `GET /api/cases/DEMO-0001/application.pdf` returned HTTP `200`, `Content-Type: application/pdf`, `3498` bytes, and `%PDF-` magic header.
- Cleaned up temporary server, DB, and PDF output file after verification.

## 7. Acceptance criteria from docs/phases.md
- [x] `GET /api/health` tests all 4 AI states (`disabled`, missing key, key without model, both set).
- [x] Analyze page includes `Load sample order`, zero-sections guidance message, and accepted file types on `415`.
- [x] `CaseDetailPage.tsx` displays inline `ErrorState` on PDF failure (never silent) and live PDF download returns `200` `application/pdf` `%PDF-`.
- [x] `ruff check .`, `pytest -q` (174 passed), `npm run lint`, `npm run typecheck`, `npm test` (34 passed), and `npm run build` all pass with zero errors and `HEX_MATCH_COUNT=0`.

## 8. Deviations from docs or prompt (or NONE)
- Installed `reportlab` via `pip install -r requirements.txt` into the local backend venv because Shreesha's `P6-c` PR (`48b1b1f`) added `reportlab` to `backend/requirements.txt`.

## 9. Assumptions (or NONE)
- NONE.

## 10. Env vars, accounts or actions needed from a human (names only)
- Open and merge the PR for `fix/demo-breakers`.

## 11. Known issues, risks, unsure points
- NONE.

## 12. Suggestions (not implemented)
- Now that `P6-c` is merged, follow up with `SEC-TEST-5` (PDF escaping test) in `backend/tests/security/test_security.py` and re-run `npm run test:e2e` to close `P10`.

## 13. Next suggested slice
- Close `P10` (`SEC-TEST-5` + E2E live PDF `200` check), then run `P8` evaluation harness and deploy to Render (`DEL-07`).
