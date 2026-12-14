# REPORT
PHASE/SLICE: P6 / P6-b   OWNER: Manish
TASK: Analyze and calculate API routes (routes_analyze.py), error mapping, rate limiting, and P3-a/P3-b doc updates
STATUS: DONE
BRANCH: api/P6-b · PR: https://github.com/manishchandraraturi/Mukti/pull/new/api/P6-b · LAST COMMIT: 5861259 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I implemented `backend/app/api/routes_analyze.py` with `POST /api/analyze` (rate-limited at `10/minute` via `slowapi`, accepting both `multipart/form-data` `file` uploads and `application/json` `{ "text": str }`, returning `{ "extraction": ExtractionResult, "preview": EligibilityResult | None }`) and `POST /api/calculate` (stateless `CaseInput -> EligibilityResult`, rejecting future `detention_start_date` against `Asia/Kolkata` today with HTTP 422 `FUTURE_START_DATE`).
I updated `backend/app/main.py` to wire `SlowAPIMiddleware` (`60/minute` default), centralized exception handlers for `ExtractionError` (413/415/503), `SectionNotFound` (422), `RateLimitExceeded` (429 `RATE_LIMITED`), and `FUTURE_START_DATE` (422), and registered `routes_analyze.router`.
I added `slowapi` and `python-multipart` to `backend/requirements.txt`, wrote 7 test functions covering all positive/negative/auth/rate-limit cases in `backend/tests/api_analyze/test_analyze_and_calculate.py`, and updated `docs/decisions.md` (`DEC-12`, `DEC-13`), `docs/architecture.md` (Section 8 step 1), `docs/progress.md`, and `docs/SPEC_CHECKLIST.md` (`SRC-22` DONE, `ADD-02`/`ADD-14` IN PROGRESS).

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/requirements.txt` | Modified | Added `slowapi` and `python-multipart` in alphabetical order |
| `backend/app/api/routes_analyze.py` | New | `POST /api/analyze` and `POST /api/calculate` with `slowapi` limiter |
| `backend/app/main.py` | Modified | `SlowAPIMiddleware`, centralized error handlers, and `analyze_router` registration |
| `backend/tests/api_analyze/test_analyze_and_calculate.py` | New | Tests for JSON/multipart analyze, preview null/non-null, calculate, 401/413/415/422/429 |
| `docs/decisions.md` | Modified | Added `DEC-12` (`tzdata`) and `DEC-13` (`python-multipart`) |
| `docs/architecture.md` | Modified | Aligned Section 8 step 1 unverified-section wording with `rules.py` |
| `docs/progress.md` | Modified | Recorded `slowapi`, `tzdata`, `python-multipart` versions; updated `P3` and `P6` status |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `SRC-22` DONE; marked `ADD-02` and `ADD-14` IN PROGRESS |
| `reports/manish/P6-b.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| P6-b (`POST /api/analyze`, `POST /api/calculate`) | DONE | `backend/app/api/routes_analyze.py:135-152`, `backend/tests/api_analyze/test_analyze_and_calculate.py` |
| SRC-22 | DONE | `docs/SPEC_CHECKLIST.md:27`, `backend/app/engine/rules.py`, `backend/tests/engine/test_core.py` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### Installed package versions
```
slowapi==0.1.10
tzdata==2026.6
python-multipart==0.0.34
```

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`)
```
........................................................................ [ 75%]
.............s.........                                                  [100%]
============================== warnings summary ===============================
tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\fastapi\telemetry\_api.py:251: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    return function(**arguments)

tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\starlette\_exception_handler.py:59: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    response = await handler(conn, exc)  # type: ignore[arg-type]

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
94 passed, 1 skipped, 2 warnings in 6.32s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest -q` across all 94 passing tests (engine, DB, health, extraction, and API analyze/calculate routes).
- Screenshot paths: N/A (backend API slice).

## 7. Acceptance criteria from docs/phases.md
- [x] Oversized (`> MAX_UPLOAD_MB`) and wrong-type (magic bytes) uploads are rejected with HTTP 413 `FILE_TOO_LARGE` and HTTP 415 `UNSUPPORTED_FILE` (`test_analyze_rejects_wrong_magic_bytes_and_oversized`).
- [x] `POST /api/analyze` accepts both multipart file (`test_analyze_multipart_txt_and_pdf`) and JSON `{ "text": ... }` (`test_analyze_json_text_with_preview`) and returns `{ "extraction": ..., "preview": ... }` (`preview: null` in `test_analyze_json_missing_date_returns_null_preview`).
- [x] `POST /api/calculate` returns `EligibilityResult` statelessly and rejects future start dates with HTTP 422 `FUTURE_START_DATE` (`test_calculate_valid_and_negative_cases`).
- [x] `docs/decisions.md` (`DEC-12`, `DEC-13`), `docs/architecture.md` Section 8 step 1, `docs/progress.md`, and `docs/SPEC_CHECKLIST.md` updated accurately.
- [x] `ruff check . && pytest -q` passes with zero errors (`94 passed, 1 skipped`).

## 8. Deviations from docs or prompt (or NONE)
- Added `python-multipart` (`0.0.34`) to `backend/requirements.txt` and recorded `DEC-13` in `docs/decisions.md` because FastAPI/Starlette requires `python-multipart` for `request.form()` multipart uploads.

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- None.

## 11. Known issues, risks, unsure points
- None.

## 12. Suggestions (not implemented)
- In `P6-a` / `P6-c` (Shreesha), implement `routes_cases.py`, `routes_meta.py`, `pdf/application.py`, and `export_openapi.py` so `contracts/openapi.json` can be generated.

## 13. Next suggested slice
Shreesha's `P3-c` / `P2-b` / `P6-a` / `P6-c`, then Manish's `P7-a` / `P7-b` frontend integration.
