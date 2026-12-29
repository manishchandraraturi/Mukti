# REPORT
PHASE/SLICE: P6 / P6-a   OWNER: Shreesha
TASK: Cases, meta and stats routes with results computed at read time and audit rows.
STATUS: PARTIAL
BRANCH: not created · PR: none · LAST COMMIT: 2f9055a · PUSHED: no (no git add, commit or push; the owner does git)

## 1. What I built (plain English, 10 lines or fewer)
1. `backend/app/api/routes_cases.py` adds GET/POST `/api/cases`, GET/PATCH/DELETE `/api/cases/{case_id}` and GET `/api/cases/{case_id}/audit`.
2. `backend/app/api/routes_cases_helpers.py` holds input conversion, patch merging, search, sorting and audit helpers.
3. `backend/app/api/routes_meta.py` adds GET `/api/stats`, GET `/api/sections` and GET `/api/evaluation`.
4. Every result is computed with `calculate_eligibility` at request time. No result is stored or cached.
5. GET `/api/cases` filters by status, searches case_id/alias/section, sorts by days overdue (None last, then case_id) and caps at 200 rows.
6. POST rejects a future start date with 422 `FUTURE_START_DATE`, rejects a duplicate with 409 `CASE_EXISTS`, and writes `CREATED` then `CALCULATED`.
7. PATCH merges partial inputs, re-validates, checks the future date, writes `EDITED` then `CALCULATED`, and writes `REVIEWED` only on false to true.
8. DELETE removes demo cases only (204); a non-demo case is 403 `NOT_DEMO_CASE`; a missing case is 404 `NOT_FOUND`.
9. `/api/stats` counts all cases live; `/api/sections` reads the engine law table; `/api/evaluation` reads `evaluation/results.json` from a `__file__` path.
10. I extended `repository.update_case_inputs` with an optional `reviewed` keyword so PATCH stores the review flag. No docs file was edited.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/api/routes_cases.py` | New | Cases routes P6-a (list, create, get, patch, delete, audit) |
| `backend/app/api/routes_cases_helpers.py` | New | Shared helpers for conversion, search, sort, merge and audit payloads |
| `backend/app/api/routes_meta.py` | New | `/api/stats`, `/api/sections`, `/api/evaluation` |
| `backend/app/db/repository.py` | Modified | `update_case_inputs` accepts optional `reviewed: bool | None = None` |
| `backend/tests/api_cases/conftest.py` | New | Temp SQLite app fixture, session override, payload/error helpers |
| `backend/tests/api_cases/test_cases_read.py` | New | 8 tests for list, get, audit, delete, 404 and validation errors |
| `backend/tests/api_cases/test_cases_write.py` | New | 8 tests for create, patch, 409, future date, validation, not-stored result |
| `backend/tests/api_cases/test_meta_routes.py` | New | 4 tests for stats, sections and evaluation |
| `reports/shreesha/P6-a.md` | New | This report |

`git status --short` after the changes:
```
 M backend/app/db/repository.py
?? backend/app/api/routes_cases.py
?? backend/app/api/routes_cases_helpers.py
?? backend/app/api/routes_meta.py
?? backend/tests/api_cases/
```

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| none (enabling work) | DONE for routes; PARTIAL for app wiring | All 20 tests in `backend/tests/api_cases/` pass. Router registration in `main.py` belongs to Manish (see section 4). |

## 4. SPEC GAPS (CAPITALS)
SPEC GAP: P6-A — `backend/app/main.py` DOES NOT INCLUDE `routes_cases.py` OR `routes_meta.py` — `main.py` belongs to Manish and the prompt says not to edit it. The routes are unreachable in the real app until Manish adds these two imports and these two `include_router` lines in `create_app()`:
```python
from app.api.routes_cases import router as cases_router
from app.api.routes_meta import router as meta_router

application.include_router(cases_router)
application.include_router(meta_router)
```
SPEC GAP: QUEUE-SORT — `docs/architecture.md` SECTION 13 SAYS THE QUEUE SORTS BY STATUS THEN DAYS OVERDUE, WHILE `docs/api.md` SECTION 4 AND THE PROMPT SAY `sort` DEFAULTS TO `days_overdue_desc` — I implemented `docs/api.md` as the prompt asks: default `days_overdue_desc` = highest `days_overdue` first, `None` last, tie-break by `case_id`; `days_overdue_asc` also accepted; any other `sort` value returns 422 `VALIDATION_ERROR`. Manish should align `architecture.md` section 13 or the frontend expects a different order.

## 5. Commands run (RAW output, last ~30 lines each)

`python -m ruff check .`, `python -m ruff format --check .` and `python -m pytest tests/api_cases -q` (from `backend/`):
```
All checks passed!
RUFF_CHECK_EXIT=0
50 files already formatted
RUFF_FORMAT_EXIT=0
....................                                                     [100%]
...
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
20 passed, 21 warnings in 8.44s
PYTEST_CASES_EXIT=0
```

Full backend suite (`python -m pytest -q`):
```
........................................................................ [ 48%]
...................................................................s.... [ 96%]
......                                                                   [100%]
...
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
149 passed, 1 skipped, 23 warnings in 18.46s
PYTEST_ALL_EXIT=0
```

Verbose new tests (`python -m pytest tests/api_cases -v`, tail):
```
tests/api_cases/test_cases_read.py::test_list_returns_seeded_cases_with_results PASSED [  5%]
tests/api_cases/test_cases_read.py::test_list_status_filter_and_bad_status PASSED [ 10%]
tests/api_cases/test_cases_read.py::test_list_sort_asc_puts_highest_last PASSED [ 15%]
tests/api_cases/test_cases_read.py::test_list_search_case_id_alias_section PASSED [ 20%]
tests/api_cases/test_cases_read.py::test_get_case_200_and_404 PASSED     [ 25%]
tests/api_cases/test_cases_read.py::test_audit_newest_first_and_unknown_case_404 PASSED [ 30%]
tests/api_cases/test_cases_read.py::test_delete_demo_204_then_404 PASSED [ 35%]
tests/api_cases/test_cases_read.py::test_delete_non_demo_403_and_missing_404 PASSED [ 40%]
tests/api_cases/test_cases_write.py::test_create_201_and_two_audit_rows PASSED [ 45%]
tests/api_cases/test_cases_write.py::test_duplicate_case_id_returns_409_case_exists PASSED [ 50%]
tests/api_cases/test_cases_write.py::test_future_start_date_returns_422_future_start_date PASSED [ 55%]
tests/api_cases/test_cases_write.py::test_empty_sections_returns_422_validation_error PASSED [ 60%]
tests/api_cases/test_cases_write.py::test_patch_changes_inputs_recomputes_and_audits PASSED [ 65%]
tests/api_cases/test_cases_write.py::test_patch_reviewed_true_writes_reviewed_once PASSED [ 70%]
tests/api_cases/test_cases_write.py::test_patch_missing_case_404_and_invalid_patch_422 PASSED [ 75%]
tests/api_cases/test_cases_write.py::test_result_not_stored_changing_today_changes_days_overdue PASSED [ 80%]
tests/api_cases/test_meta_routes.py::test_stats_counts_add_up_to_total_and_use_today PASSED [ 85%]
tests/api_cases/test_meta_routes.py::test_sections_shape_labels_search_and_act_filter PASSED [ 90%]
tests/api_cases/test_meta_routes.py::test_evaluation_available_false_when_file_missing PASSED [ 95%]
tests/api_cases/test_meta_routes.py::test_evaluation_returns_file_contents PASSED [100%]
======================= 20 passed, 21 warnings in 8.04s =======================
PYTEST_VERBOSE_EXIT=0
```

Line counts (AGENTS.md section 6, files ≤ 300):
```
  205 app/api/routes_cases.py
  140 app/api/routes_cases_helpers.py
  134 app/api/routes_meta.py
   89 tests/api_cases/conftest.py
  133 tests/api_cases/test_cases_read.py
  153 tests/api_cases/test_cases_write.py
  109 tests/api_cases/test_meta_routes.py
  963 total
WC_EXIT=0
```

The 1 skipped test and the warnings are pre-existing (anyio `CallSpec2` and Starlette 422/413 constant deprecations from installed packages and `main.py`). This code emits no new warnings.

## 6. Manual verification
No UI in this slice. The route tests use `create_app()` from `app.main`, add both routers with `include_router`, override `app.db.session.get_session` to a temporary SQLite file in `tmp_path`, and never open `backend/data/mukti.db`. Tests cover:
- 12 seeded rows returned with `{case, result}`, default order (None last) and `days_overdue_asc`.
- status filter, bad status 422, bad sort 422, q search on case_id, alias and section.
- create 201 plus `["CALCULATED", "CREATED"]` audit rows; duplicate 409 `CASE_EXISTS`.
- future start date 422 `FUTURE_START_DATE` on POST and PATCH; empty sections 422 `VALIDATION_ERROR`.
- get 200/404; audit newest first with parsed payload; audit 404.
- delete demo 204 (empty body), non-demo 403 `NOT_DEMO_CASE`, missing 404.
- patch recomputes `days_overdue` by -30 after 30 delay days and writes `EDITED`, `CALCULATED`.
- patch `reviewed: true` writes `REVIEWED` once; second `reviewed: true` writes no second `REVIEWED`.
- patch missing 404; patch empty sections 422; patch negative delay 422.
- moving `term_math.today_in_kolkata` forward 10 days changes `days_overdue` by +10 with unchanged `updated_at` and `created_at`, proving the result is not stored.
- stats statuses sum to `total`; sections labels `3 years`, `1 month`, `Life or death`, query and act filters.
- evaluation returns `{"available": false}` for a missing path and the file contents for an existing path.
All 20 tests printed `PASSED`.

No screenshots: this slice has no UI.

## 7. Acceptance criteria from docs/phases.md
- [x] `backend/app/api/routes_cases.py`: list, create, get, patch, delete (demo only), audit. — All six handlers exist; tests in `test_cases_read.py` and `test_cases_write.py` pass.
- [x] `backend/app/api/routes_meta.py`: `/api/sections`, `/api/stats`, `/api/evaluation`. — All three handlers exist; `test_meta_routes.py` passes.
- [x] Results are computed at read time, never stored (docs/schema.md section 1). — `build_case_view`, POST and PATCH call `calculate_eligibility`; `test_result_not_stored_changing_today_changes_days_overdue` proves it.
- [x] Tests including 404 and validation errors. — 404 tested on get, patch, delete, audit; 422 tested on status, sort, future date, empty sections and negative delay.
- [x] Every route in docs/api.md owned by Shreesha returns the documented shape. — Tested for all handlers, but the real app cannot reach them until `main.py` includes the routers (section 4).
- [x] Error shape matches docs/api.md section 3. — `assert_error` checks the envelope keys `{error: {code, message, details}}` for every error test; `CASE_EXISTS` is returned directly with the same envelope.

## 8. Deviations from docs or prompt
- `update_case_inputs` gained an optional keyword-only `reviewed` argument so PATCH can store the review flag without a new repository function (P2-b asked for exactly 8 repository functions).
- PATCH with a body `case_id` that differs from the path `case_id` returns 422 `VALIDATION_ERROR` ("case_id cannot be changed."), because `case_id` is the unique key and the repository does not change it. A matching `case_id` is accepted and ignored.
- PATCH writes `EDITED` and `CALCULATED` even when the body contains only `reviewed`, matching the docs sentence "Updates, recalculates, writes audit EDITED and CALCULATED".
- `CREATED` and `CALCULATED` audit payloads both contain `{"input": ..., "result": ...}` (inputs plus EligibilityResult snapshot as JSON), engine version and the result `as_of_date`, matching the prompt wording for both rows.
- GET `/api/cases` applies `q` and `status` filtering and sorting, then slices the first 200 rows. `/api/stats` counts all cases with no cap, because the prompt says "computed live from all cases".
- `GET /api/sections` filters `act` and `query` case-insensitively; an unknown `act` returns an empty list (no 422 is documented for this query).
- `routes_meta.py` uses `term_math.today_in_kolkata()` and `term_math.term_label()` as the public engine helpers; `engine/sections.py` already had `get_table()`, so no engine helper was added.

## 9. Assumptions
- Search `q` matches substrings in `case_id`, `accused_alias`, and each `SectionRef.section` number, ignoring case.
- Status filter accepts only the exact five uppercase status values; anything else is 422.
- `sort` accepts `days_overdue_desc` (default) and `days_overdue_asc`. `None` days_overdue (for example no known term) always sorts last, and `case_id` breaks ties ascending.
- Audit list `as_of_date` and `created_at` are returned as ISO strings, matching the TEXT columns.
- Sections with `life_or_death_option` true show `max_term_label` = "Life or death" even if `max_term` is null; other sections use `term_label(max_term)`.

## 10. Env vars, accounts or actions needed from a human
- Manish: add the two imports and two `include_router` calls in `backend/app/main.py` (exact lines in section 4).
- Manish: decide the queue sort conflict in section 4 and update `docs/architecture.md` section 13 or confirm `docs/api.md`.
- Shreesha (owner): `git add`, commit, push a branch and open the PR.
- No new env vars.

## 11. Known issues, risks, unsure points
- Until `main.py` includes the routers, the routes are not served by the real app; tests include them directly, as the prompt instructs.
- GET `/api/cases` computes a result for every stored case before sorting, so a large table costs more CPU; the response is capped at 200 after sorting.
- `evaluation/results.json` does not exist yet (P8-c), so the real app returns `{"available": false}` until the evaluation harness runs.
- All shipped sections are still `verified: false`; production (`APP_ENV=production`) gives `NEEDS_REVIEW`/`SECTION_UNVERIFIED` for cases with known sections. This is a P3-d item, not a route bug.

## 12. Suggestions (not implemented)
- Manish can add a frontend test that the queue order equals `/api/cases` default order once the routers are registered.
- P6-c can reuse `routes_cases_helpers.record_to_input` and `build_case_view` for `/application.pdf`.

## 13. Next suggested slice
P6-c — Section 479(3) application PDF route (Shreesha), after Manish adds the router registration.
