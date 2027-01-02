# REPORT
PHASE/SLICE: P6 / P6-e   OWNER: Shreesha
TASK: Add source_url to GET /api/sections and restrict POST /api/cases case_id to ^[A-Za-z0-9._-]+$ (max 64).
STATUS: DONE
BRANCH: not created · PR: none · LAST COMMIT: (owner commits) · PUSHED: no (no git add, commit or push; the owner does git)

## 1. What I built (plain English, 10 lines or fewer)
1. `GET /api/sections` now returns `source_url` on every `SectionItem`, filled from `SectionRecord.source_url` in `backend/app/engine/sections.py`. The field name in the engine is the same: `source_url`.
2. `POST /api/cases` now rejects a `case_id` that is empty, longer than 64 characters, or contains a character outside letters, digits, dot, dash and underscore.
3. The rule uses the regex `^[A-Za-z0-9._-]+$` with `fullmatch` (so a trailing newline is also rejected), noted here because `$` also matches before a newline.
4. The check is in `case_id_error` in `routes_cases_helpers.py` and runs in `create_case` before the future-date check, before the duplicate check and before any write.
5. A bad id returns 422 with the standard error envelope and code `VALIDATION_ERROR`; no case row and no audit row are written.
6. `schemas.py`, `CaseInput`, `PATCH`, `POST /api/calculate` and `POST /api/analyze` are unchanged. Extraction drafts like `BA-900/2026` still pass `/api/calculate`.
7. The 12 seeded ids are unchanged and still load through `GET /api/cases` and `GET /api/cases/{id}`.
8. No existing test used a POST `case_id` outside the new rule, so no existing test id was changed.
9. I updated the existing `test_sections_shape_labels_search_and_act_filter` key set to include `source_url` and added `backend/tests/api_cases/test_case_id_validation.py` (11 tests).
10. `ruff check .` passes and the full backend suite passes: 185 passed, 1 skipped.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/api/routes_meta.py` | Modified | `SectionItem.source_url: str`; `list_sections` fills it from `record.source_url` |
| `backend/app/api/routes_cases_helpers.py` | Modified | `CASE_ID_PATTERN`, `CASE_ID_MAX_LENGTH = 64`, `case_id_error(case_id)` |
| `backend/app/api/routes_cases.py` | Modified | `create_case` calls `case_id_error` before any write and raises 422 `VALIDATION_ERROR` |
| `backend/tests/api_cases/test_meta_routes.py` | Modified | Sections shape test now expects `source_url` and checks it starts with `https://` |
| `backend/tests/api_cases/test_case_id_validation.py` | New | 11 tests: bad ids (6 params), valid id, 422 before 409, 12 seeded ids load, PATCH unchanged, `/api/calculate` accepts slash |
| `reports/shreesha/P6-e.md` | New | This report |

File lengths: `routes_cases.py` 240, `routes_cases_helpers.py` 164, `routes_meta.py` 136, `test_case_id_validation.py` 93, `test_meta_routes.py` 112 lines (all ≤ 300; new functions ≤ 50 lines).

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-24 (follow-up 4) | DONE | `routes_meta.py` `SectionItem.source_url`, `list_sections` fills `record.source_url`; `tests/api_cases/test_meta_routes.py::test_sections_shape_labels_search_and_act_filter` asserts `source_url` is a string and starts with `https://` |
| ADD-13 (follow-up 5) | DONE | `routes_cases_helpers.py::case_id_error`; `routes_cases.py::create_case`; tests `test_post_invalid_case_id_returns_422_and_writes_nothing[BA-900/2026, A B, "", 64+ x, <b>, a;b]`, `test_post_accepts_valid_case_id_with_dot_underscore_dash`, `test_post_invalid_id_is_rejected_before_duplicate_check`, `test_seeded_ids_still_load_via_list_and_get`, `test_patch_behaviour_is_unchanged`, `test_calculate_still_accepts_slashed_case_id` |

## 4. SPEC GAPS (CAPITALS)
- SPEC GAP: ANALYZE-SAVE-SLASH-ID — The Analyze Save flow posts the extracted case number as `case_id`, so extracted ids with a slash (for example `BA-900/2026`) now get 422 `VALIDATION_ERROR` from `POST /api/cases`; the UI needs a clear message and a way to edit the case number before saving — The case number comes from Manish-owned `routes_analyze.py` / `extraction/**` and `frontend/**`, which I cannot edit.
- SPEC GAP: DOCS-API-P6-E — `docs/api.md` section 4 still lists the old `GET /api/sections` fields (no `source_url`) and does not state the `POST /api/cases` `case_id` rule — I cannot edit `docs/` (Manish owns it).

## 5. Commands run (RAW output, last ~30 lines each)
From `backend/`:

`python -m ruff check .`
```
All checks passed!
RUFF_CHECK_EXIT=0
```

Focused tests (`python -m pytest tests/api_cases/test_case_id_validation.py tests/api_cases/test_meta_routes.py -v`, last lines):
```
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[BA-900/2026] PASSED [  6%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[A B] PASSED [ 13%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[] PASSED [ 20%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx] PASSED [ 26%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[<b>] PASSED [ 33%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_case_id_returns_422_and_writes_nothing[a;b] PASSED [ 40%]
tests/api_cases/test_case_id_validation.py::test_post_accepts_valid_case_id_with_dot_underscore_dash PASSED [ 46%]
tests/api_cases/test_case_id_validation.py::test_post_invalid_id_is_rejected_before_duplicate_check PASSED [ 53%]
tests/api_cases/test_case_id_validation.py::test_seeded_ids_still_load_via_list_and_get PASSED [ 60%]
tests/api_cases/test_case_id_validation.py::test_patch_behaviour_is_unchanged PASSED [ 66%]
tests/api_cases/test_case_id_validation.py::test_calculate_still_accepts_slashed_case_id PASSED [ 73%]
tests/api_cases/test_meta_routes.py::test_stats_counts_add_up_to_total_and_use_today PASSED [ 80%]
tests/api_cases/test_meta_routes.py::test_sections_shape_labels_search_and_act_filter PASSED [ 86%]
tests/api_cases/test_meta_routes.py::test_evaluation_available_false_when_file_missing PASSED [ 93%]
tests/api_cases/test_meta_routes.py::test_evaluation_returns_file_contents PASSED [100%]
======================= 15 passed, 25 warnings in 7.78s =======================
PYTEST_FOCUS_EXIT=0
```

Full backend suite (`python -m pytest -q`, last lines):
```
........................................................................ [ 38%]
........................................................................ [ 77%]
...........s..............................                               [100%]
...
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
185 passed, 1 skipped, 53 warnings in 38.54s
PYTEST_ALL_EXIT=0
```

The 1 skipped test and the warnings are pre-existing (anyio `CallSpec2`, Starlette 422/413 deprecation constants from installed packages and `main.py`).

## 6. Manual verification
- N/A (API-only slice; no UI in `frontend/`). Behaviour is checked by the raw test output above and the route tests.

## 7. Acceptance criteria from the prompt
- [x] `GET /api/sections` items contain `source_url` and it starts with `https://` — `test_sections_shape_labels_search_and_act_filter`.
- [x] POST ids `"BA-900/2026"`, `"A B"`, `""`, `"x"*65`, `"<b>"`, `"a;b"` each give 422 `VALIDATION_ERROR`, create no case and write no audit rows — `test_post_invalid_case_id_returns_422_and_writes_nothing` (parametrized, checks count stays 12 and audit table stays empty).
- [x] POST `"A.b_c-1"` gives 201 — `test_post_accepts_valid_case_id_with_dot_underscore_dash`.
- [x] Validation runs before duplicate check and before any write — `create_case` calls `case_id_error` first; `test_post_invalid_id_is_rejected_before_duplicate_check` returns 422 for `DEMO-0001/2026`.
- [x] 12 seeded ids still load via `GET /api/cases` — `test_seeded_ids_still_load_via_list_and_get`.
- [x] PATCH behaviour unchanged — `test_patch_behaviour_is_unchanged` plus all existing PATCH tests pass.
- [x] `/api/calculate` still accepts `"BA-900/2026"` — `test_calculate_still_accepts_slashed_case_id`.
- [x] No existing test id needed changing; no test was weakened, skipped or deleted.
- [x] `ruff check .` and `pytest -q` pass — raw output above.

## 8. Deviations from docs or prompt
- `case_id_error` uses `CASE_ID_PATTERN.fullmatch` with the prompt's regex `^[A-Za-z0-9._-]+$`; `fullmatch` is used because `$` also matches before a trailing newline, so `"a\n"` is rejected too.
- The 422 is raised with `HTTPException(status_code=422, detail=problem)`; the existing handler in `main.py` maps any 422 HTTPException to code `VALIDATION_ERROR` with the message as `detail`. `details` is `{}`.
- Prompt says "Update only the tests that check the old header text" — that was the previous slice; in this slice I updated only the sections-shape test key set in `test_meta_routes.py` (required by the new `source_url` field) and added a new test file. No other existing test was touched.

## 9. Assumptions
- The new `case_id` rule applies only to `POST /api/cases`; existing stored cases, `PATCH`, `/api/calculate` and `/api/analyze` are not re-validated (as the prompt asks).
- The engine field name is `SectionRecord.source_url` exactly as stated in the prompt; no field name differs.
- `source_url` is returned on every section row without filtering or rewriting.

## 10. Env vars, accounts or actions needed from a human
- Shreesha (owner): `git add`, commit, push a branch (for example `meta/P6-e`) and open the PR with this report.
- Manish: update `docs/api.md` section 4 (`GET /api/sections` fields and the `POST /api/cases` `case_id` rule) and any OpenAPI export/frontend types; check the Analyze Save flow for slashed case numbers; update `docs/SPEC_CHECKLIST.md` rows after merge.
- No new env vars.

## 11. Known issues, risks, unsure points
- The Analyze Save flow will now show 422 for extracted case numbers that contain `/` or spaces; the user must edit the `case_id` before saving. This is the required SPEC GAP above.
- `docs/api.md` and the generated OpenAPI contract do not yet show `source_url` or the new POST rule; Manish owns those files.
- Pre-existing: `backend/tests/health/test_router_wiring.py` is not ruff-formatted in the current tree (Manish-owned, not touched).

## 12. Suggestions (not implemented)
- Add a UI hint next to the case number field on Analyze that explains the allowed characters (letters, digits, dot, dash, underscore; max 64).
- Add the `case_id` pattern/length to the frontend type or validation once the contract is regenerated.

## 13. Next suggested slice
Manish: update `docs/api.md` section 4 and the OpenAPI export, and add the Analyze Save message for invalid `case_id` values.
