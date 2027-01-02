# REPORT
PHASE/SLICE: P2 / P2-c   OWNER: Shreesha
TASK: Store seed dates as `detention_days_ago` so demo statuses stay stable on every start.
STATUS: DONE
BRANCH: db/P2-c · PR: none · LAST COMMIT: 00cad5a · PUSHED: no (no git add/commit/push run by agent)

## 1. What I built (plain English, 10 lines or fewer)
- `backend/data/seed_cases.json` now has an integer `detention_days_ago` on every row instead of a fixed `detention_start_date`.
- The 12 rows, ids `DEMO-0001`..`DEMO-0012`, `is_demo: true`, fictional aliases and all other fields are unchanged.
- `load_seed(session, today=None)` computes each row's start date as `today - detention_days_ago`.
- `today` defaults to `term_math.today_in_kolkata()` through `term_math.resolve_today`.
- A new `SeedCase` row model holds `detention_days_ago`; `CaseInput` and `schemas.py` are unchanged.
- A negative `detention_days_ago` raises `ValueError` before any insert.
- The seed still loads only in demo mode and only on an empty `cases` table.
- Tests cover three frozen dates, the start-date formula, negative rejection and the omitted `today` default.
- All proposed `days_ago` values were checked with the engine and all are correct (see section 6).

## 2. Files changed | Path | New/Modified | Why |
| `backend/data/seed_cases.json` | Modified | Replace `detention_start_date` with `detention_days_ago` on all 12 rows. |
| `backend/app/db/seed.py` | Modified | `SeedCase` row model, `today` argument, start-date calculation, negative check. |
| `backend/tests/db/test_seed.py` | Modified | Coverage test for 3 frozen dates; new tests for formula, negative value, default today. |
| `reports/shreesha/P2-c.md` | New | This report. |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
| ADD-07 | DONE | `backend/data/seed_cases.json:1-148`, `backend/app/db/seed.py:31-93`, tests `test_seed_loads_on_empty_db`, `test_seed_does_not_load_when_demo_mode_is_false`, `test_seed_does_not_load_when_cases_table_is_not_empty`, `test_seed_covers_all_statuses_and_reason_codes[today0..2]` |
| SRC-26 | DONE | `backend/data/seed_cases.json` (12 fictional rows, all `is_demo: true`), `test_seed_file_has_twelve_labelled_fictional_cases`, `test_seed_rows_use_non_negative_days_ago_not_fixed_dates` |
| P2-c prompt: start date = today - days_ago | DONE | `backend/app/db/seed.py:47-51`, `test_seed_start_date_is_today_minus_days_ago` |
| P2-c prompt: negative days_ago rejected loudly | DONE | `backend/app/db/seed.py:61-65`, `test_seed_rejects_negative_days_ago` |
| P2-c prompt: coverage at 3 frozen dates | DONE | `backend/tests/db/test_seed.py:189-216`, tests `test_seed_covers_all_statuses_and_reason_codes[today0]`, `[today1]`, `[today2]` |

## 4. SPEC GAPS (CAPITALS) — NONE only if truly none
- SPEC GAP: DOCS-SEED-DAYS-AGO — `docs/schema.md` section 4 does not yet say that `seed_cases.json` rows use `detention_days_ago` instead of `detention_start_date` — `docs/` is Manish-owned and read-only for Shreesha; Manish should add one line to section 4 at merge.
- No Manish-owned test failed. No SPEC GAP needed for tests.

## 5. Commands run (RAW output, last ~30 lines each)
From `backend/`:

`python -m ruff check .`
```
All checks passed!
RUFF_EXIT=0
```

`python -m pytest tests/db/test_seed.py -v`
```
tests/db/test_seed.py::test_seed_file_has_twelve_labelled_fictional_cases PASSED [  8%]
tests/db/test_seed.py::test_seed_rows_use_non_negative_days_ago_not_fixed_dates PASSED [ 16%]
tests/db/test_seed.py::test_seed_sections_exist_except_one_unknown_for_section_unknown PASSED [ 25%]
tests/db/test_seed.py::test_seed_loads_on_empty_db PASSED                [ 33%]
tests/db/test_seed.py::test_seed_start_date_is_today_minus_days_ago PASSED [ 41%]
tests/db/test_seed.py::test_seed_with_today_omitted_uses_today_in_kolkata PASSED [ 50%]
tests/db/test_seed.py::test_seed_rejects_negative_days_ago PASSED        [ 58%]
tests/db/test_seed.py::test_seed_does_not_load_when_demo_mode_is_false PASSED [ 66%]
tests/db/test_seed.py::test_seed_does_not_load_when_cases_table_is_not_empty PASSED [ 75%]
tests/db/test_seed.py::test_seed_covers_all_statuses_and_reason_codes[today0] PASSED [ 83%]
tests/db/test_seed.py::test_seed_covers_all_statuses_and_reason_codes[today1] PASSED [ 91%]
tests/db/test_seed.py::test_seed_covers_all_statuses_and_reason_codes[today2] PASSED [100%]
...
======================== 12 passed, 1 warning in 1.34s ========================
EXIT=0
```

`python -m pytest -q` (full suite, includes api_cases, health/test_startup_seed.py, security, router wiring)
```
.... [ 39%]
.... [ 79%]
......s.... [100%]
...
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
180 passed, 1 skipped, 29 warnings in 33.98s
PYTEST_EXIT=0
```

Git status (read-only, no git write commands run):
```
db/P2-c
00cad5a Fix/demo breakers (#26)
48b1b1f feat: section 479(3) application pdf (#24)
be4a838 Deploy/p11 and docs (#23)
 M backend/app/db/seed.py
 M backend/data/seed_cases.json
 M backend/tests/db/test_seed.py
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Verified the proposed `detention_days_ago` values with the engine at all three frozen dates (2026-12-15, 2027-06-01, 2028-02-29). **No proposed value was wrong.** Results:
  - DEMO-0001 IPC 379, first-time, 500 days: one-third = 365 days, days_overdue +135, status OVERDUE. Correct.
  - DEMO-0002 IPC 379, first-time, 345 days: 345 - 365 = -20, within 30-day window, status DUE_SOON. Correct.
  - DEMO-0003 IPC 420, not first-time, 400 days: one-half = 1278 days, days_overdue -878, status NOT_YET. Correct.
  - DEMO-0004 IPC 302 (life/death), 800 days: status NOT_ELIGIBLE, reason LIFE_OR_DEATH_OFFENCE. Correct.
  - DEMO-0005 IPC 379 + 504, 500 days: NEEDS_REVIEW, MULTIPLE_OFFENCES_479_2. Correct.
  - DEMO-0006 IPC 379, other cases pending true, 500 days: NEEDS_REVIEW, OTHER_CASES_PENDING_479_2. Correct.
  - DEMO-0007 IPC 379, first-time unknown, 500 days: NEEDS_REVIEW, FIRST_TIME_UNKNOWN. Correct.
  - DEMO-0008 IPC 379, other cases unknown, 500 days: NEEDS_REVIEW, OTHER_CASES_UNKNOWN. Correct.
  - DEMO-0009 IPC 999 unknown section, 500 days: NEEDS_REVIEW, SECTION_UNKNOWN. Correct.
  - DEMO-0010 IPC 379, 500 days: OVERDUE with `require_verified_sections=false`; NEEDS_REVIEW plus SECTION_UNVERIFIED with `require_verified_sections=true`. Correct.
  - DEMO-0011 IPC 341 (max 1 month = 30 days), not first-time, 60 days: custody 60 > 30, reason EXCEEDS_MAX_TERM. Correct.
  - DEMO-0012 IPC 323 + 506, first-time and other-cases unknown, 500 days: NEEDS_REVIEW, MULTIPLE_OFFENCES_479_2, FIRST_TIME_UNKNOWN, OTHER_CASES_UNKNOWN. Correct.
- Because start date is `today - days_ago`, the status and reason sets depend only on `days_ago`; the coverage test still asserts all five statuses and all eight reason codes at each of the three dates.
- Screenshots: N/A (backend only).

## 7. Acceptance criteria from docs/phases.md  [x]/[ ] each with evidence
- [x] Seed loads on an empty DB: `test_seed_loads_on_empty_db`, `test_seed_start_date_is_today_minus_days_ago`.
- [x] No real names anywhere (all aliases labelled fictional): `test_seed_file_has_twelve_labelled_fictional_cases`.
- [x] Negative test exists for the new rule: `test_seed_rejects_negative_days_ago`.
- [x] `pytest tests/db` passes (full suite 180 passed, 1 skipped).
- [x] Demo mode and empty-table rules kept: `test_seed_does_not_load_when_demo_mode_is_false`, `test_seed_does_not_load_when_cases_table_is_not_empty`.
- [x] No `docs/`, `main.py`, `schemas.py` or `frontend/` file edited: git status shows only the three owned files.

## 8. Deviations from docs or prompt (or NONE)
- NONE. `SeedCase` has `extra="forbid"`, so an old `detention_start_date` key in the seed file now fails loudly instead of being ignored.
- `seed.py` uses `term_math.resolve_today(today)`, which returns `today` or `term_math.today_in_kolkata()` when omitted, matching the prompt.

## 9. Assumptions (or NONE)
- A `detention_days_ago` of 0 is allowed (start date is today); only negative values are rejected.

## 10. Env vars, accounts or actions needed from a human (names only)
- None for code. Manish: add the `detention_days_ago` note to `docs/schema.md` section 4, then merge the branch.

## 11. Known issues, risks, unsure points
- Frontend E2E `frontend/e2e/demo_path.spec.mjs` (Manish-owned) was not run here. Demo statuses should still hold because days_ago values keep the same statuses, but the E2E check is Manish's to run.
- `test_seed.py` has 12 tests because the coverage test is parametrized over 3 dates.
- The pre-existing 1 skipped test and warnings are unchanged.

## 12. Suggestions (not implemented)
- Add `detention_days_ago` to `docs/schema.md` section 4 (Manish-owned).
- If a future demo needs a case whose start date is in the future, note that API `FUTURE_START_DATE` validation does not apply to seed inserts; current values are all 60 days or more in the past.

## 13. Next suggested slice
- Wait for Manish's review and merge; no further P2-c edits requested.
