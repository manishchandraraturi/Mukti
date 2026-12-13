# REPORT
PHASE/SLICE: P3 / P3-c   OWNER: Shreesha
TASK: NEEDS_REVIEW reason codes and the maximum-term warning, with one engine test per reason code.
STATUS: DONE
BRANCH: engine/P3-c · PR: none · LAST COMMIT: 586458e · PUSHED: no (branch not created or pushed; the owner does git)

## 1. What I built (plain English, 10 lines or fewer)
1. I read `rules.py`, `explain.py` and `term_math.py` first, as the prompt said.
2. All 8 reason codes were already produced in `rules.py` from P3-b. None was missing or wrong against `docs/architecture.md` section 8 steps 1, 2, 8 and 10.
3. I changed no engine code, because no reason code was missing or wrong.
4. I added `tests/engine/test_review.py` with 15 tests: one test for each of the 8 codes, plus 7 tests of the rules that stop a silent decision.
5. The new tests cover provisional dates, days overdue in NEEDS_REVIEW, several reasons at once, the unverified note, EXCEEDS_MAX_TERM on an overdue case, and the duplicate-section edge case.
6. I did not edit `test_core.py`. All 39 earlier engine tests still pass.
7. I ran one manual check on the real `sections.json` and read the output.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/tests/engine/test_review.py` | New | One test per reason code (ADD-02) and the maximum-term warning test (ADD-14) |
| `reports/shreesha/P3-c.md` | New | This report |

No engine file changed. `git status --short` shows only `?? backend/tests/engine/test_review.py` before the report was written.

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-02 | DONE (engine side) | Codes at `backend/app/engine/rules.py:126` (SECTION_UNKNOWN), `:140` (SECTION_UNVERIFIED), `:156` (MULTIPLE_OFFENCES_479_2), `:166` (OTHER_CASES_PENDING_479_2), `:173` (OTHER_CASES_UNKNOWN), `:180` (FIRST_TIME_UNKNOWN), `:230` (LIFE_OR_DEATH_OFFENCE). Tests: `test_multiple_offences_reason` (`test_review.py:92`), `test_other_cases_pending_reason` (`:107`), `test_other_cases_unknown_reason` (`:117`), `test_first_time_unknown_reason` (`:127`), `test_section_unknown_reason` (`:137`), `test_section_unverified_reason` (`:148`), `test_life_or_death_reason` (`:156`). Provisional dates: `test_review_keeps_provisional_dates` (`:178`), `test_review_fills_days_overdue_from_provisional_date` (`:189`). |
| ADD-14 | DONE (engine side, display later) | Code at `rules.py:212-224`; tests `test_exceeds_max_term_reason` (`:167`) and `test_exceeds_max_term_does_not_hide_overdue_status` (`:225`). The API, queue and PDF display of the warning is P6/P7. |

All 8 reason codes in `backend/app/schemas.py:17-26` have at least one test.

## 4. SPEC GAPS
SPEC GAP: ADD-02 — `docs/architecture.md` section 8 step 1 asks the working note to say "section not yet verified" when `REQUIRE_VERIFIED_SECTIONS` is false, but the P3-b wording is "Not yet verified against the official text: IPC 379." — only the capital letter and the extra words differ; I did not change the wording because the existing test `test_unverified_section_adds_working_note_not_review` asserts the capital "Not yet verified", and the prompt forbids editing `test_core.py`.

## 5. Commands run (raw output)
```
$ cd backend && python -m ruff check . ; python -m ruff format --check . ; python -m pytest tests/engine -q ; python -m pytest tests -q
All checks passed!
RUFF_CHECK_EXIT=0
36 files already formatted
RUFF_FORMAT_EXIT=0
......................................................                   [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
54 passed, 1 warning in 0.44s
PYTEST_ENGINE_EXIT=0
........................................................................ [ 69%]
.....................s.........                                          [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
102 passed, 1 skipped, 1 warning in 9.03s
PYTEST_ALL_EXIT=0
```
The 1 skipped test and the 1 warning are not from this code (they were there in P3-b).

```
$ cd backend && wc -l tests/engine/test_review.py app/engine/rules.py app/engine/explain.py
  247 tests/engine/test_review.py
  279 app/engine/rules.py
  134 app/engine/explain.py
  660 total
```
All three files are under the 300-line rule.

```
$ cd backend && PYTHONPATH=. python ../scratch/check_p3c.py
--- multiple offences, both unverified
status=NEEDS_REVIEW provisional=True threshold=ONE_THIRD
one_third=2028-05-11 one_half=2029-07-11 eligible=2028-05-11 days_overdue=-465
reasons=['MULTIPLE_OFFENCES_479_2']
working_steps=11 engine=mukti-rules-1.0.0
--- duplicate same section twice
status=OVERDUE provisional=False threshold=ONE_THIRD
one_third=2027-01-10 one_half=2027-07-12 eligible=2027-01-10 days_overdue=22
reasons=[]
working_steps=11 engine=mukti-rules-1.0.0
--- unknown section
status=NEEDS_REVIEW provisional=True threshold=None
one_third=None one_half=None eligible=None days_overdue=None
reasons=['SECTION_UNKNOWN']
working_steps=3 engine=mukti-rules-1.0.0
--- other cases unknown and first-time unknown
status=NEEDS_REVIEW provisional=True threshold=None
one_third=2027-01-10 one_half=2027-07-12 eligible=2027-01-10 days_overdue=22
reasons=['OTHER_CASES_UNKNOWN', 'FIRST_TIME_UNKNOWN']
working_steps=11 engine=mukti-rules-1.0.0
--- life or death offence
status=NOT_ELIGIBLE provisional=False threshold=None
one_third=None one_half=None eligible=None days_overdue=None
reasons=['LIFE_OR_DEATH_OFFENCE']
working_steps=3 engine=mukti-rules-1.0.0
MANUAL_EXIT=0
```

## 6. Manual verification
I ran the script above (`scratch/check_p3c.py`, not committed) against the real `backend/data/sections.json` and read the printed values:

- Two different sections (IPC 379 and 420) gave `NEEDS_REVIEW`, `provisional=True`, reason `MULTIPLE_OFFENCES_479_2`, and both provisional dates filled. Threshold stayed `ONE_THIRD` because `first_time_offender` was true.
- The same section listed twice gave `OVERDUE`, no reasons, and the same dates as one section. This is the edge case the prompt asked about: duplicates count as ONE distinct section.
- IPC 999 gave `NEEDS_REVIEW`, `SECTION_UNKNOWN`, and all dates `None`.
- Unknown other cases and unknown first-time status gave two reasons together and `days_overdue=22` from the provisional one-third date.
- IPC 302 gave `NOT_ELIGIBLE`, `provisional=False`, and only `LIFE_OR_DEATH_OFFENCE`.

Every result had working steps and `engine_version=mukti-rules-1.0.0`.

No screenshots: this slice has no UI.

## 7. Acceptance criteria from docs/phases.md
- [x] Reason codes: MULTIPLE_OFFENCES_479_2, OTHER_CASES_PENDING_479_2, FIRST_TIME_UNKNOWN, OTHER_CASES_UNKNOWN, SECTION_UNKNOWN, SECTION_UNVERIFIED, LIFE_OR_DEATH_OFFENCE, EXCEEDS_MAX_TERM — all present in `rules.py`, see section 3.
- [x] Provisional dates (one_third_date and one_half_date) always returned when computable — `test_review_keeps_provisional_dates`, `test_review_fills_days_overdue_from_provisional_date`, and the manual run.
- [x] `tests/engine/test_review.py`: one test per reason code — 8 code tests plus 7 more, `pytest tests/engine -q` → 54 passed.
- [x] Each reason code has a test — section 3 lists each test.
- [x] No case is ever silently decided when a reason code applies — `test_every_review_result_has_working_and_version` and every `NEEDS_REVIEW` assertion; only `EXCEEDS_MAX_TERM` alone keeps `OVERDUE`, as `docs/architecture.md` step 10 and V4 require.

## 8. Deviations from docs or prompt
- No engine change was needed. The prompt allowed a change only when a reason code was missing or wrong.
- `test_unverified_note_when_require_flag_is_false` checks the note with `step.text.lower()`, because the P3-b wording starts with a capital "Not". See section 4.
- The prompt said the branch is `engine/P3-c`, but I did not create or push a branch; `git log` shows the work sits on the current branch after `586458e`.

## 9. Assumptions
- A duplicate `SectionRef` (same act and number twice) is one distinct section for step 8, per `docs/law-rules.md` section 4 question 1.
- `EXCEEDS_MAX_TERM` is not a reason to make an `OVERDUE` case `NEEDS_REVIEW`; `docs/architecture.md` step 10 adds it after the status is set.
- When no section is found, the case has no term, so all dates stay `None` and `days_overdue` stays `None` (`test_section_unknown_reason`).

## 10. Env vars, accounts or actions needed from a human
- None for this slice. `DUE_SOON_DAYS` and `REQUIRE_VERIFIED_SECTIONS` are read through `app/config.py` as before.

## 11. Known issues, risks, unsure points
- If the same unverified section is listed twice and `REQUIRE_VERIFIED_SECTIONS` is true, the result has two identical `SECTION_UNVERIFIED` reasons. No test covers this; the prompt did not ask for a change.
- All shipped law rows are still `verified=false`, so a production run (`REQUIRE_VERIFIED_SECTIONS=true`) gives `NEEDS_REVIEW` for every case until P3-d.
- Term arithmetic still uses 365/30 days (assumption A-05) and waits for the law-student sign-off (SRC-27).
- Displaying the reasons and the `EXCEEDS_MAX_TERM` warning in the queue, API and PDF is still to come in P6/P7.

## 12. Suggestions (not implemented)
- Add one test for the duplicate-unverified case if the team wants one reason per section label.
- Make `explain.text_sections` use the exact words of `docs/architecture.md` step 1 once `test_core.py` may be edited.

## 13. Next suggested slice
P3-d — law verification and law-student sign-off (SRC-27, ADD-06), owned by Vaishnavi, plus the ADD-06 release check that Manish still has to add.
