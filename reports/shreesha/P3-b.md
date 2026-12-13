# REPORT
PHASE/SLICE: P3 / P3-b   OWNER: Shreesha
TASK: Build the calculate_eligibility core (SRC-22) with one-third/one-half, delay days, life/death exclusion and plain-English working.
STATUS: DONE
BRANCH: engine/P3-b · PR: none · LAST COMMIT: 9c2ab02 · PUSHED: no (git add, commit and push were not run, per the task rules)

## 1. What I built (plain English, 10 lines or fewer)
- `calculate_eligibility(case, today=None)` computes the BNSS Section 479 result and every date.
- It looks up each offence section, takes the longest maximum term, and converts years to 365 days and months to 30 days.
- It computes one-third and one-half with integer ceiling division, then adds the delay days caused by the accused.
- A first-time offender gets the one-third date; any other undertrial gets the one-half date; an unknown flag gives NEEDS_REVIEW with the earlier one-third date.
- An offence that can carry death or life imprisonment returns NOT_ELIGIBLE with only the days in custody.
- It returns OVERDUE, DUE_SOON or NOT_YET from the days overdue, and NEEDS_REVIEW when a human must decide.
- It adds EXCEEDS_MAX_TERM when custody is longer than the maximum term.
- Every result has numbered working steps in plain English, the three legal notes, and engine version `mukti-rules-1.0.0`.
- The function is pure: it reads the law table and config only, and never the database or the network.
- The engine tests use a small fixed test table, so V1 to V5 have the exact terms named in the docs.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/engine/rules.py` | New | The calculator: section resolution, review reasons, threshold, status, result. |
| `backend/app/engine/term_math.py` | New | Constants, integer ceiling, day conversion, the three dates, Asia/Kolkata date. |
| `backend/app/engine/explain.py` | New | All plain-English working sentences and the legal notes; keeps `rules.py` under 300 lines. |
| `backend/tests/engine/test_core.py` | New | 20 tests: V1 to V5, boundary, delay, life/death, unknown, negative, leap year, no today, review basics. |
| `backend/requirements.txt` | Modified | Added `tzdata` (alphabetical, after `sqlmodel`); `ZoneInfo("Asia/Kolkata")` needs it on Windows. |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-22 | DONE | `backend/app/engine/rules.py:43` (`calculate_eligibility`), `rules.py:187-224` (threshold, status, max term), `backend/app/engine/term_math.py:80` (`compute_term`), `backend/tests/engine/test_core.py:82-247` (V1 to V5, boundary, delay, life/death, negative). |
| ADD-14 | PARTIAL | Engine side done: reason `EXCEEDS_MAX_TERM` at `rules.py:212`, test `test_v4_exceeds_max_term_keeps_overdue` and `test_max_term_not_warned_at_exact_limit`. The display in the API, queue and PDF is a later slice (P6/P7). |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)
```
$ cd backend && python -m ruff check .
All checks passed!
ruff-exit=0
$ python -m ruff format --check .
35 files already formatted
fmt-exit=0
$ python -m pytest tests/engine -q
.......................................                                  [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
39 passed, 1 warning in 0.33s
pytest-engine-exit=0
$ python -m pytest tests -q
........................................................................ [ 81%]
......s.........                                                         [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
87 passed, 1 skipped, 1 warning in 7.67s
pytest-all-exit=0
```
The 1 skipped test and the `CallSpec2` warning were already present before this slice (P2-a); they are not from this code.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
I ran a one-off script (`scratch/check_p3b.py`, git-ignored) that calls `calculate_eligibility` for V1 with a fixed 3-year test row. Raw output:
```
status: OVERDUE
threshold: ONE_THIRD
eligible_date: 2027-01-10
days_overdue: 22
engine_version: mukti-rules-1.0.0
working:
  1. Today is 2027-02-01 and detention started on 2026-01-10: 387 days in custody.
  2. Sections found in the law table: IPC 379. Not yet verified against the official text: IPC 379.
  3. No section found in the law table carries death or life imprisonment as a possible punishment, so Section 479(1) applies.
  4. The longest maximum term is 3 years, which is 1095 days using 365 days per year and 30 days per month.
  5. One-third is rounded up to 365 days and one-half to 548 days.
  6. Delay by the accused of 0 days is added to every date.
  7. One-third date: start 2026-01-10 + 365 days + 0 delay days = 2027-01-10.
  8. One-half date: start 2026-01-10 + 548 days + 0 delay days = 2027-07-12.
  9. Maximum term end: start 2026-01-10 + 1095 days + 0 delay days = 2029-01-09.
  10. The person is a first-time offender, so the one-third date applies: eligible on 2027-01-10.
  11. The threshold date has passed. Days overdue: 22.
```
Screenshots: N/A (backend slice, no UI).

## 7. Acceptance criteria from docs/phases.md
- [x] All tests pass (output pasted): 39 passed in `tests/engine`, 87 passed and 1 pre-existing skipped in the full suite; see section 5.
- [x] Every result carries working steps and engine_version: `test_every_result_has_working_and_engine_version` checks OVERDUE, NOT_ELIGIBLE and NEEDS_REVIEW results; every result is built with `engine_version=ENGINE_VERSION` at `rules.py:108`, `rules.py:252`, `rules.py:277`.
- [x] `tests/engine/test_core.py` has 15 or more cases: 20 test functions.
- [x] Exact boundary day: `test_v5_exact_boundary_day_is_overdue` (`days_overdue == 0` → OVERDUE).
- [x] Negative case: `test_start_after_today_computes_normally` (start after today gives a negative custody count; the engine still computes).

## 8. Deviations from docs or prompt (or NONE)
- `rules.py` is split into three files (`rules.py`, `term_math.py`, `explain.py`) to keep every file under 300 lines and every function under 50 lines. The required signature is unchanged in `rules.py`.
- `NOT_ELIGIBLE` returns only `LIFE_OR_DEATH_OFFENCE` in `reasons`; docs/architecture.md section 8 step 2 says "compute days_in_custody only, stop", so case-level review reasons are not added there.
- For `NOT_ELIGIBLE` and for a case with no known term, `max_punishment_label` and `max_punishment_days` are `null`, not a guess.
- `EXCEEDS_MAX_TERM` is added after the status is set. V4 in the docs expects `OVERDUE` plus this reason, so the reason does not change the status or `provisional`.
- `FUTURE_START_DATE` is not checked in the engine (as instructed); a future start date gives a negative custody count and a working note.
- `tzdata` was added to `backend/requirements.txt` because `ZoneInfo("Asia/Kolkata")` needs it on Windows; this machine already had version 2026.3 installed.

## 9. Assumptions (or NONE)
- When no listed section has a known maximum term, the result is `NEEDS_REVIEW` with `threshold = null` and all dates `null`; a threshold label without a date would mislead.
- Unknown and life/death sections are still counted as distinct sections for `MULTIPLE_OFFENCES_479_2` (the order lists more than one offence).
- Legal notes always contain the three notes from docs/architecture.md section 8 step 11; the life/death note is added for `NOT_ELIGIBLE`.

## 10. Env vars, accounts or actions needed from a human (names only)
- `DUE_SOON_DAYS` (default 30)
- `REQUIRE_VERIFIED_SECTIONS` (default false; true in production)

No accounts or keys are needed for this slice.

## 11. Known issues, risks, unsure points
- The whole shipped law table is `verified: false`, so in production (`REQUIRE_VERIFIED_SECTIONS=true`) every case becomes `NEEDS_REVIEW` with `SECTION_UNVERIFIED`. This is the intended behaviour and the P3-a verification job is still open.
- Term arithmetic uses 365-day years and 30-day months (assumption A-05). The law student must confirm this (SRC-27 / docs/law-rules.md section 4). A leap-year span is covered by `test_leap_year_span_uses_365_day_years`.
- The `ADD-06` release check from P3-a (fail if an evaluation order uses an unverified section) is still open and belongs to Manish (CI/tools).
- `test_review.py` for every review reason code (ADD-02) is P3-c and is not in this slice.

## 12. Suggestions (not implemented)
- P3-c: one test per reason code (`MULTIPLE_OFFENCES_479_2`, `OTHER_CASES_PENDING_479_2`, `OTHER_CASES_UNKNOWN`, `FIRST_TIME_UNKNOWN`, `SECTION_UNKNOWN`, `SECTION_UNVERIFIED`, `LIFE_OR_DEATH_OFFENCE`, `EXCEEDS_MAX_TERM`) plus combined-reason cases.
- P6/P7: show the `EXCEEDS_MAX_TERM` warning on the case page and in the PDF.
- Ask the law student whether the calculator should use calendar arithmetic instead of 365/30 days.

## 13. Next suggested slice
P3-c — dedicated review-reason tests (`tests/engine/test_review.py`) for ADD-02, then P3-d for the law-student sign-off (SRC-27).
