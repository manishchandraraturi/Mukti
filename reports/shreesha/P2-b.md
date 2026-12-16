# REPORT
PHASE/SLICE: P2 / P2-b   OWNER: Shreesha
TASK: Seed data, repository module and audit-trigger tests for cases, source documents and audit_log.
STATUS: PARTIAL
BRANCH: not created · PR: none · LAST COMMIT: 2f9055a · PUSHED: no (no git add, commit or push; the owner does git)

## 1. What I built (plain English, 10 lines or fewer)
1. `backend/data/seed_cases.json` has exactly 12 fictional cases, `DEMO-0001` to `DEMO-0012`, every row `is_demo` true and every alias has "(fictional)".
2. `backend/app/db/repository.py` exposes the 8 functions of `docs/architecture.md` section 5, each taking a Session first.
3. It converts DB 0/1/NULL booleans to Python bool/None and `sections_json` to `list[SectionRef]`, and returns `CaseRecord`.
4. It adds `CaseExistsError`, `CaseNotFoundError` and `NotDemoCaseError` for duplicate case_id, missing case and non-demo delete.
5. `save_source_document` returns the existing row when the same sha256 is saved twice.
6. `add_audit` writes actor `demo-user`, JSON payload and ISO as_of_date; `list_audit` returns newest first.
7. `backend/app/db/seed.py` loads the 12 rows only when `get_settings().demo_mode` is true and the cases table is empty.
8. The seed covers all 5 statuses and all 8 reason codes with today fixed at **2026-12-15** in a test.
9. The audit_log triggers already existed from P2-a; the two negative tests also already existed, so I added no duplicate trigger tests.
10. No result columns were added and no docs/ file was edited.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/data/seed_cases.json` | New | 12 fictional demo cases (SRC-26, ADD-07) |
| `backend/app/db/repository.py` | New | CRUD, audit and source-document repository (P2-b, ADD-11) |
| `backend/app/db/seed.py` | New | Demo seed loader guarded by settings.demo_mode and empty table |
| `backend/tests/db/test_repository.py` | New | 13 repository tests (CRUD, errors, sha256, audit order) |
| `backend/tests/db/test_seed.py` | New | 6 seed tests including the fixed-date coverage test |
| `reports/shreesha/P2-b.md` | New | This report |

No existing file was modified. `git status --short` after the changes:
```
?? backend/app/db/repository.py
?? backend/app/db/seed.py
?? backend/data/seed_cases.json
?? backend/tests/db/test_repository.py
?? backend/tests/db/test_seed.py
```

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-26 | DONE (seed and seed tests) | `backend/data/seed_cases.json` (12 rows, all `"is_demo": true`, all aliases contain "fictional"); tests `test_seed_file_has_twelve_labelled_fictional_cases`, `test_seed_sections_exist_except_one_unknown_for_section_unknown` |
| ADD-07 | PARTIAL | Seed loader and settings guard: `backend/app/db/seed.py:41-56`, tests `test_seed_loads_on_empty_db`, `test_seed_does_not_load_when_demo_mode_is_false`, `test_seed_does_not_load_when_cases_table_is_not_empty`, `test_seed_covers_all_statuses_and_reason_codes`. The startup call is missing (see section 4). The visible demo banner is frontend code owned by Manish. |
| ADD-11 | DONE | Immutable triggers: `backend/app/db/session.py:23-30`; existing tests `tests/db/test_models.py::test_audit_log_update_aborts`, `::test_audit_log_delete_aborts`. Repository writes: `repository.py` `add_audit` and `list_audit`; tests `test_add_audit_writes_demo_user_and_payload`, `test_list_audit_returns_newest_first_for_one_case`. |

Trigger tests that already covered the rules (not duplicated):
- `backend/tests/db/test_models.py::test_audit_log_update_aborts` — proves the BEFORE UPDATE trigger aborts with "audit_log is immutable" (the required negative UPDATE test).
- `backend/tests/db/test_models.py::test_audit_log_delete_aborts` — proves the BEFORE DELETE trigger aborts with "audit_log is immutable" (the negative DELETE test).
- `backend/tests/db/test_models.py::test_audit_log_rejects_unknown_event` — proves the CHECK constraint on `event`.

## 4. SPEC GAPS (CAPITALS)
SPEC GAP: ADD-07 — NO STARTUP CALL TO `load_seed` EXISTS IN `backend/app/main.py` — `main.py` belongs to Manish and the prompt says not to edit it. The app does not seed on start until Manish adds this call inside `create_app()` (or a startup hook):
```python
from sqlmodel import Session
from app.db.seed import load_seed
from app.db.session import get_engine

with Session(get_engine()) as session:
    load_seed(session)
```
`get_engine()` creates the tables and triggers on first use, so this one block covers schema creation and the 12 demo rows. `load_seed` returns 0 when `DEMO_MODE` is false or the cases table already has a row.

SPEC GAP: ADD-07 — THE VISIBLE DEMO BANNER IS FRONTEND CODE — `frontend/**` belongs to Manish. This slice provides the labelled seed data (`is_demo` true on every row) and `/api/health` already reports `demo_mode`; the banner itself is not built here.

## 5. Commands run (RAW output, last ~30 lines each)

`python -m ruff check .`, `python -m ruff format --check .`, `pip install -r requirements.txt -q` and the full suite:
```
All checks passed!
RUFF_CHECK_EXIT=0
42 files already formatted
RUFF_FORMAT_EXIT=0
PIP_EXIT=0
........................................................................ [ 55%]
...............................................s.........                [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\fastapi\telemetry\_api.py:251: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    return function(**arguments)

tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\starlette\_exception_handler.py:59: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    response = await handler(conn, exc)  # type: ignore[arg-type]

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
128 passed, 1 skipped, 3 warnings in 7.51s
PYTEST_ALL_EXIT=0
```
`pip install` was needed because `slowapi` (from merged P6-b) was not installed in this environment; `PIP_EXIT=0`. The 1 skipped test and 3 warnings are not from this code.

Database tests only (`python -m pytest tests/db -q`):
```
.......................................                                  [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
39 passed, 1 warning in 2.44s
PYTEST_DB_EXIT=0
```

Verbose test names (`python -m pytest tests/db/test_repository.py tests/db/test_seed.py tests/db/test_models.py -v`, tail):
```
tests/db/test_repository.py::test_create_and_get_case_round_trips PASSED [  3%]
tests/db/test_repository.py::test_unknown_bool_flags_round_trip_as_none PASSED [  6%]
tests/db/test_repository.py::test_get_missing_case_returns_none PASSED   [  9%]
tests/db/test_repository.py::test_list_cases_returns_all_records PASSED  [ 12%]
tests/db/test_repository.py::test_update_case_inputs_changes_fields PASSED [ 16%]
tests/db/test_repository.py::test_update_missing_case_raises PASSED      [ 19%]
tests/db/test_repository.py::test_duplicate_case_id_raises_and_keeps_one_row PASSED [ 22%]
tests/db/test_repository.py::test_delete_demo_case_removes_it PASSED     [ 25%]
tests/db/test_repository.py::test_delete_non_demo_case_refused PASSED    [ 29%]
tests/db/test_repository.py::test_delete_missing_case_raises PASSED      [ 32%]
tests/db/test_repository.py::test_save_source_document_same_sha256_returns_existing PASSED [ 35%]
tests/db/test_repository.py::test_add_audit_writes_demo_user_and_payload PASSED [ 38%]
tests/db/test_repository.py::test_list_audit_returns_newest_first_for_one_case PASSED [ 41%]
tests/db/test_seed.py::test_seed_file_has_twelve_labelled_fictional_cases PASSED [ 45%]
tests/db/test_seed.py::test_seed_sections_exist_except_one_unknown_for_section_unknown PASSED [ 48%]
tests/db/test_seed.py::test_seed_loads_on_empty_db PASSED                [ 51%]
tests/db/test_seed.py::test_seed_does_not_load_when_demo_mode_is_false PASSED [ 54%]
tests/db/test_seed.py::test_seed_does_not_load_when_cases_table_is_not_empty PASSED [ 58%]
tests/db/test_seed.py::test_seed_covers_all_statuses_and_reason_codes PASSED [ 61%]
tests/db/test_models.py::test_audit_log_update_aborts PASSED             [ 93%]
tests/db/test_models.py::test_audit_log_delete_aborts PASSED             [ 96%]
tests/db/test_models.py::test_audit_log_rejects_unknown_event PASSED     [100%]
31 passed, 1 warning in 2.91s
PYTEST_VERBOSE_EXIT=0
```

Line counts (AGENTS.md section 6, files ≤ 300):
```
  236 app/db/repository.py
   56 app/db/seed.py
  152 data/seed_cases.json
  219 tests/db/test_repository.py
  151 tests/db/test_seed.py
  814 total
```

## 6. Manual verification
I ran `scratch/check_p2b.py` (git-ignored, not committed) on an empty temporary SQLite database with the real `backend/data/sections.json`. It loads the seed and runs the real engine with today fixed at **2026-12-15**:
```
inserted=12
DEMO-0001 status=OVERDUE reasons=[]
DEMO-0002 status=DUE_SOON reasons=[]
DEMO-0003 status=NOT_YET reasons=[]
DEMO-0004 status=NOT_ELIGIBLE reasons=['LIFE_OR_DEATH_OFFENCE']
DEMO-0005 status=NEEDS_REVIEW reasons=['MULTIPLE_OFFENCES_479_2']
DEMO-0006 status=NEEDS_REVIEW reasons=['OTHER_CASES_PENDING_479_2']
DEMO-0007 status=NEEDS_REVIEW reasons=['FIRST_TIME_UNKNOWN']
DEMO-0008 status=NEEDS_REVIEW reasons=['OTHER_CASES_UNKNOWN']
DEMO-0009 status=NEEDS_REVIEW reasons=['SECTION_UNKNOWN']
DEMO-0010 status=OVERDUE reasons=[]
DEMO-0011 status=OVERDUE reasons=['EXCEEDS_MAX_TERM']
DEMO-0012 status=NEEDS_REVIEW reasons=['MULTIPLE_OFFENCES_479_2', 'OTHER_CASES_UNKNOWN', 'FIRST_TIME_UNKNOWN']
DEMO-0010 require_verified=true status=NEEDS_REVIEW reasons=['SECTION_UNVERIFIED']
MANUAL_EXIT=0
```
Notes for the reviewer:
- Fixed date used: **2026-12-15**. `DEMO-0002` is DUE_SOON because its one-third date is 2026-12-30 (15 days to go, inside the 30-day window).
- `SECTION_UNVERIFIED` needs `REQUIRE_VERIFIED_SECTIONS=true`; the coverage test switches that setting on only for `DEMO-0010` (same monkeypatch of `rules.get_settings` as `test_review.py`), then asserts all 8 reason codes and all 5 statuses.
- `SECTION_UNKNOWN` uses **IPC 999**, a section that is not in `backend/data/sections.json`. All other seed sections exist in `sections.json`.
- `DEMO-0011` uses IPC 341 (1 month = 30 days) with a 2026-10-01 start: custody 75 days is longer than 30, so EXCEEDS_MAX_TERM appears and the case stays OVERDUE.

No screenshots: this slice has no UI.

## 7. Acceptance criteria from docs/phases.md
- [x] Trigger test fails the UPDATE as expected. — Existing `tests/db/test_models.py::test_audit_log_update_aborts` PASSED; DELETE also covered by `test_audit_log_delete_aborts`. No new trigger test was needed.
- [x] Seed loads on an empty DB. — `test_seed_loads_on_empty_db` PASSED (inserts 12) and manual run printed `inserted=12`.
- [x] No real names anywhere (all aliases labelled fictional). — `test_seed_file_has_twelve_labelled_fictional_cases` checks every alias contains "fictional"; all court and FIR values are also marked (fictional).
- [x] `backend/data/seed_cases.json`: 12 fictional cases, every row `is_demo = true`, covering all five statuses. — `test_seed_file_has_twelve_labelled_fictional_cases` and `test_seed_covers_all_statuses_and_reason_codes`.
- [x] `backend/app/db/seed.py` and `repository.py` (create, get, list, update inputs, delete demo). — All 8 functions exist in `repository.py`; CRUD tests PASSED.
- [x] SQLite triggers that block UPDATE and DELETE on audit_log; tests prove it. — Existing triggers in `session.py` and existing negative tests PASSED; not duplicated.

## 8. Deviations from docs or prompt
- `status` is PARTIAL, not DONE, only because the startup seed call in `main.py` and the frontend banner belong to Manish (section 4).
- `repository.get_case`, `update_case_inputs` and `delete_demo_case` look up a case by its human `case_id` (e.g. `DEMO-0001`), matching the API route `/api/cases/{case_id}`. `list_audit` takes `case_ref`, which is `cases.id` per `docs/schema.md` section 2, so callers pass `record.id`.
- `add_audit` returns the inserted `AuditLog` SQLModel row and `list_audit` returns `list[AuditLog]`, because `docs/architecture.md` section 6 defines no audit schema model; the API route formats them into the shape in `docs/api.md` section 4.
- `save_source_document` takes the column fields as keyword arguments and returns the `SourceDocument` row; there is no source-document schema model in `schemas.py`.
- `create_case` defaults `is_demo` to false and takes `is_demo=True` and `source_document_id` as keyword-only arguments, so the seed can insert demo rows; the results are never stored.

## 9. Assumptions
- Seed rows use only fields of `CaseInput` plus `is_demo`; `reviewed` defaults to false and `source_document_id` to null.
- Priorities for `update_case_inputs`: the case's `case_id` is its unique key and is not changed; all other CaseInput fields are replaced.
- Audit ordering uses `created_at DESC, id DESC` because timestamps have one-second resolution and two audit rows can share a second.
- `list_cases` orders by `case_id`; the API layer does the status/day ordering at read time.

## 10. Env vars, accounts or actions needed from a human
- Manish: add the startup `load_seed` call in `backend/app/main.py` (code in section 4).
- Manish: build the visible demo banner in the frontend (ADD-07).
- `DEMO_MODE` defaults to true; no new env var was added.
- Shreesha commits, pushes and opens the PR.

## 11. Known issues, risks, unsure points
- Until Manish adds the startup call, the demo rows do not appear on app start even though the loader works.
- All shipped sections are still `verified=false`. With the default `REQUIRE_VERIFIED_SECTIONS=false` the seed statuses are as listed in section 6; in production (`APP_ENV=production` defaults the flag to true) cases with known sections become NEEDS_REVIEW/SECTION_UNVERIFIED, and `DEMO-0009` also reports `SECTION_UNKNOWN`.
- The seed loader commits one case per call; a failure halfway would leave earlier rows inserted. All rows are validated before the first insert, so bad JSON or `is_demo` values stop before any insert.

## 12. Suggestions (not implemented)
- Manish can also write audit rows for seeded cases if the demo needs them; this slice leaves seed inserts without audit rows.
- The API routes in P6-a can map `CaseExistsError` to 409 `CASE_EXISTS`, `CaseNotFoundError` to 404 `NOT_FOUND` and `NotDemoCaseError` to 403 `NOT_DEMO_CASE`.

## 13. Next suggested slice
P6-a — cases, meta and stats routes (Shreesha), which will use `repository.py` and `seed.py`; plus the missing startup seed call in `main.py` by Manish.
