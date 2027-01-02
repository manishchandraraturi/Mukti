# REPORT
PHASE/SLICE: P6 / P6-c   OWNER: Shreesha
TASK: Section 479(3) application PDF builder and GET /api/cases/{case_id}/application.pdf.
STATUS: DONE
BRANCH: not created · PR: none · LAST COMMIT: (owner commits) · PUSHED: no (no git add, commit or push; the owner does git)

## 1. What I built (plain English, 10 lines or fewer)
1. `backend/app/pdf/application.py` adds pure `build_application_pdf(case, result) -> bytes` with reportlab (A4, 20 mm margins).
2. It writes the court header, title, applicant, "In re" line, facts table, numbered working steps, prayer, signature block and a DRAFT footer on every page.
3. It is pure: no database, no network, no environment, and it does not change the input objects.
4. Unknown values (`None`) print as "Not known"; the missing court prints "[to be filled]". Dates print as ISO `YYYY-MM-DD`.
5. NEEDS_REVIEW adds a REVIEW REQUIRED banner with every reason code and message and says the dates are provisional.
6. All user text (alias, court, case id, sections, reason messages, working text) is escaped with `xml.sax.saxutils.escape` before it reaches a reportlab Paragraph.
7. The prayer asks the court to consider release under Section 479; it never says "must be released".
8. `build_application_pdf` refuses any status other than OVERDUE or NEEDS_REVIEW with `ApplicationNotAvailableError`.
9. `GET /api/cases/{case_id}/application.pdf` loads the case, recalculates the result at request time, builds the PDF, writes audit `APPLICATION_GENERATED`, and returns 409 `APPLICATION_NOT_AVAILABLE` for other statuses (404 for an unknown case).
10. `reportlab` was added to `backend/requirements.txt` (one line, alphabetical); installed version is 5.2.0. No other library was added. Tests read the PDF text with pypdf.

### Helpers reused (as asked before building)
- `record_to_input(record)` from `routes_cases_helpers.py` — converts the stored `CaseRecord` into a validated `CaseInput` (this is how a `CaseInput` is obtained from a `CaseRecord`).
- `build_case_view(record)` from `routes_cases_helpers.py` — recalculates `calculate_eligibility(record_to_input(record), today=today)` at request time; the route uses `.result` from it, so it also covers `current_today()` through the engine clock.
- `write_audit_event(session, "APPLICATION_GENERATED", record, record_to_input(record), result)` from `routes_cases_helpers.py` — writes the immutable audit row with engine version and `as_of_date`.
- `current_today()` — not called directly in the PDF route; `build_case_view` uses the engine's default clock (`term_math.today_in_kolkata`), the same clock as `current_today()`.
- New helper `application_filename(case_id)` in `routes_cases_helpers.py` — makes a header-safe `Content-Disposition` filename (replaces characters outside `[A-Za-z0-9._-]`).

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/pdf/__init__.py` | New | Marks the `app.pdf` package |
| `backend/app/pdf/application.py` | New | Pure `build_application_pdf` and `ApplicationNotAvailableError` (P6-c layout, escaping, banners) |
| `backend/app/api/routes_cases_helpers.py` | Modified | Added `application_filename` helper for the PDF download header |
| `backend/app/api/routes_cases.py` | Modified | Added `GET /api/cases/{case_id}/application.pdf` (409 refusal, audit `APPLICATION_GENERATED`) |
| `backend/requirements.txt` | Modified | Appended `reportlab` in alphabetical order (between `pytest` and `ruff`); nothing else changed |
| `backend/tests/pdf/test_application.py` | New | 6 pure tests: content, footer on every page, NEEDS_REVIEW banner and "Not known", NOT_ELIGIBLE/NOT_YET refusal, markup escaping |
| `backend/tests/api_cases/test_application_pdf.py` | New | 5 route tests: PDF with case number and eligible date, NEEDS_REVIEW banner, 409 for NOT_ELIGIBLE/NOT_YET, 404, escaping end-to-end, audit row |
| `reports/shreesha/P6-c.md` | New | This report |

`git diff requirements.txt`:
```diff
@@ -7,6 +7,7 @@ pypdfium2
 python-multipart
 pytesseract
 pytest
+reportlab
 ruff
 slowapi
 sqlmodel
```

`git status --short` (from `backend/`):
```
 M app/api/routes_cases.py
 M app/api/routes_cases_helpers.py
 M requirements.txt
?? app/pdf/
?? tests/api_cases/test_application_pdf.py
?? tests/pdf/
```

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-24 | DONE | `backend/app/pdf/application.py` `build_application_pdf`; route `GET /api/cases/{case_id}/application.pdf` in `backend/app/api/routes_cases.py`; `tests/api_cases/test_application_pdf.py::test_pdf_route_returns_pdf_with_case_number_and_eligible_date`; PDF text read with pypdf contains case number and eligible date; rendered sample in `scratch/p6c_sample_p1.png` (scratch, not committed) |
| ADD-13 | DONE | `application.py` header "Applicant: The Superintendent, <jail to be filled>", title "APPLICATION UNDER SECTION 479(3)...", DRAFT mark on top, DRAFT footer on every page, prayer asks the court to consider release; tests `test_overdue_pdf_contains_required_content`, `test_needs_review_banner_reasons_and_unknown_values`, `test_pdf_route_returns_pdf_with_case_number_and_eligible_date`; escaping test `test_markup_in_user_text_is_escaped` and `test_pdf_route_escapes_markup_in_alias_and_court` (payload `<b>x</b> & <script>`) |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

`python -m ruff check .` and `python -m pytest -q` (from `backend/`, after the header change to "Before: <court>"):
```
All checks passed!
RUFF_CHECK_EXIT=0
........................................................................ [ 41%]
........................................................................ [ 82%]
s.............................                                           [100%]
============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\fastapi\telemetry\_api.py:251: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    return function(**arguments)

tests/api_analyze/test_analyze_and_calculate.py: 1 warning
tests/api_cases/test_application_pdf.py: 1 warning
tests/api_cases/test_cases_read.py: 5 warnings
tests/api_cases/test_cases_write.py: 3 warnings
tests/health/test_router_wiring.py: 1 warning
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\starlette\_exception_handler.py:59: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    response = await handler(conn, exc)  # type: ignore[arg-type]

tests/api_cases/test_application_pdf.py::test_pdf_route_missing_case_returns_404
tests/api_cases/test_cases_read.py::test_list_status_filter_and_bad_status
tests/api_cases/test_cases_read.py::test_get_case_200_and_404
tests/api_cases/test_cases_read.py::test_audit_newest_first_and_unknown_case_404
tests/api_cases/test_cases_read.py::test_delete_demo_204_then_404
tests/api_cases/test_cases_read.py::test_delete_non_demo_403_and_missing_404
tests/api_cases/test_cases_write.py::test_patch_missing_case_404_and_invalid_patch_422
tests/health/test_router_wiring.py::test_cases_negative_validation_and_not_found
  C:\Users\shree\Documents\Mukti\backend\app\main.py:256: StarletteDeprecationWarning: 'HTTP_413_REQUEST_ENTITY_TOO_LARGE' is deprecated. Use 'HTTP_413_CONTENT_TOO_LARGE' instead.
    _http_status_to_code(exc.status_code),

tests/api_cases/test_application_pdf.py::test_pdf_route_missing_case_returns_404
tests/api_cases/test_cases_read.py::test_list_status_filter_and_bad_status
tests/api_cases/test_cases_read.py::test_get_case_200_and_404
tests/api_cases/test_cases_read.py::test_audit_newest_first_and_unknown_case_404
tests/api_cases/test_cases_read.py::test_delete_demo_204_then_404
tests/api_cases/test_cases_read.py::test_delete_non_demo_403_and_missing_404
tests/api_cases/test_cases_write.py::test_patch_missing_case_404_and_invalid_patch_422
tests/health/test_router_wiring.py::test_cases_negative_validation_and_not_found
  C:\Users\shree\Documents\Mukti\backend\app\main.py:256: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    _http_status_to_code(exc.status_code),

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
173 passed, 1 skipped, 29 warnings in 32.05s
PYTEST_ALL_EXIT=0
```

Function and file length check (AGENTS.md section 6: files ≤ 300 lines, functions ≤ 50 lines):
```
FUNCTION_LENGTH_CHECK_DONE
  298 app/pdf/application.py
    1 app/pdf/__init__.py
  236 app/api/routes_cases.py
  147 app/api/routes_cases_helpers.py
  186 tests/pdf/test_application.py
  114 tests/api_cases/test_application_pdf.py
  982 total
```

New tests verbose (`python -m pytest tests/pdf tests/api_cases/test_application_pdf.py -v`):
```
tests/pdf/test_application.py::test_overdue_pdf_contains_required_content PASSED [  9%]
tests/pdf/test_application.py::test_footer_appears_on_every_page PASSED  [ 18%]
tests/pdf/test_application.py::test_needs_review_banner_reasons_and_unknown_values PASSED [ 27%]
tests/pdf/test_application.py::test_not_eligible_result_is_refused PASSED [ 36%]
tests/pdf/test_application.py::test_not_yet_result_is_refused PASSED     [ 45%]
tests/pdf/test_application.py::test_markup_in_user_text_is_escaped PASSED [ 54%]
tests/api_cases/test_application_pdf.py::test_pdf_route_returns_pdf_with_case_number_and_eligible_date PASSED [ 63%]
tests/api_cases/test_application_pdf.py::test_pdf_route_needs_review_banner_and_reason_code PASSED [ 72%]
tests/api_cases/test_application_pdf.py::test_pdf_route_same_day_negative_and_other_statuses_refused PASSED [ 81%]
tests/api_cases/test_application_pdf.py::test_pdf_route_missing_case_returns_404 PASSED [ 90%]
tests/api_cases/test_application_pdf.py::test_pdf_route_escapes_markup_in_alias_and_court PASSED [100%]
======================= 11 passed, 4 warnings in 3.36s ========================
PYTEST_NEW_EXIT=0
```

Full backend suite (`python -m pytest -q`):
```
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
173 passed, 1 skipped, 29 warnings in 31.22s
PYTEST_ALL_EXIT=0
```

Installed reportlab version and sample PDF render:
```
reportlab 5.2.0
pdf_pages 1 bytes 3618 status OVERDUE
```
`scratch/p6c_sample_p1.png` was rendered from `scratch/p6c_sample.pdf` with pypdfium2 and viewed: DRAFT at top, court header, title, applicant, In re line, facts table (7 rows), 12 numbered calculation steps, prayer, signature block, and the DRAFT footer at the bottom. Sample is a fictional OVERDUE case (IPC 379, start 2020-01-01, today 2026-12-31, eligible 2020-12-31, 2191 days overdue).

The 1 skipped test and the warnings are pre-existing (anyio `CallSpec2`, Starlette 422/413 deprecation constants from installed packages and `main.py`).

## 6. Manual verification
- Built the PDF from a fictional CaseRecord through the pure builder and rendered page 1 to `scratch/p6c_sample_p1.png`; read the image and saw the full layout with no overlap or cut text.
- Used pypdf text extraction in all tests: the OVERDUE PDF contains the case number, eligible date, detention start, threshold, working steps, "consider the release", signature block and the exact footer; it does not contain "must be released".
- Multi-page PDF (80 long steps) has the footer on every page (`test_footer_appears_on_every_page`).
- NEEDS_REVIEW PDF has "REVIEW REQUIRED", every reason code, and text saying the dates are provisional; None court prints "[to be filled]"; None threshold/eligible date/days overdue print "Not known".
- Markup payload `<b>x</b> & <script>` in alias, court, reason message and working text comes out as literal characters in extracted text, with no `&lt;` or `&amp;` left in the output.
- Route: NOT_ELIGIBLE and NOT_YET return 409 `APPLICATION_NOT_AVAILABLE` in the error envelope and write no `APPLICATION_GENERATED` row; unknown case returns 404 `NOT_FOUND`; successful call writes newest audit row `APPLICATION_GENERATED`.
- No UI in this slice; no screenshot in `evidence/`.

## 7. Acceptance criteria from docs/phases.md
- [x] `backend/app/pdf/application.py`: `build_application_pdf(case, result) -> bytes` with reportlab. — Implemented pure; tests build PDFs and pypdf opens them.
- [x] Layout per docs/architecture.md section 10 (court header reads "Before: <court>" per Manish's instruction); DRAFT marking; all user text escaped. — Tests check each layout part, DRAFT mark, footer on every page, escaping.
- [x] `GET /api/cases/{case_id}/application.pdf`; test that the PDF text contains the case number and eligible date. — `test_pdf_route_returns_pdf_with_case_number_and_eligible_date` passes.
- [x] PDF opens and reads cleanly. — pypdf reads all test PDFs; page 1 rendered and viewed as an image.
- [x] A case that is NOT_ELIGIBLE refuses with a clear error (negative test). — 409 `APPLICATION_NOT_AVAILABLE` with message naming NOT_ELIGIBLE; test `test_pdf_route_same_day_negative_and_other_statuses_refused`; pure test `test_not_eligible_result_is_refused`.

## 8. Deviations from docs or prompt
- Manish's instruction changes the court header line to "Before: <court>" (deviation from docs/architecture.md section 10, which still says "IN THE COURT OF <court or [to be filled]>"). A missing court prints "Before: [to be filled]"; the court text stays escaped. The seed data is unchanged.
- The prompt says "Unknown values (None) print as 'Not known'". The missing court prints `[to be filled]` in "Before: [to be filled]". All other None values print "Not known".
- The PDF route checks the status by catching `ApplicationNotAvailableError` from the pure builder instead of duplicating the status check, so both layers refuse NOT_YET, DUE_SOON and NOT_ELIGIBLE with the same rule. The 409 error envelope has `details: {"status": "<status>"}` (docs/api.md only fixes the envelope keys).
- The footer font is 7 pt so the exact footer sentence fits on one line within the 20 mm margins (measured width 444.7 pt vs 481.9 pt available).
- The prayer uses "bail or, where the accused is a first-time offender, on bond" (architecture.md says "bail/bond") and avoids "must be released" per docs/law-rules.md section 5.
- `ruff format --check .` currently reports `backend/tests/health/test_router_wiring.py` (Manish-owned) as needing reformatting; I did not edit or format that file. All files I own pass `ruff format --check`.

## 9. Assumptions
- The facts table has exactly the seven rows named in architecture.md section 10: Sections, Detention start, Delay by accused (days), First-time offender, Threshold, Eligible date, Days overdue. Court and FIR number appear in the header/party lines, not the table.
- `days_overdue` prints as its integer value (for example `2191`); only `None` prints "Not known".
- Signature date is `result.as_of_date` (today in Asia/Kolkata), printed as ISO.
- The response filename is `application-<sanitised case_id>.pdf` with non `[A-Za-z0-9._-]` characters replaced by `_` (header-injection guard).
- Results are recalculated at request time through `build_case_view`; no result is stored.

## 10. Env vars, accounts or actions needed from a human
- Shreesha (owner): `git add`, commit, push a branch (for example `pdf/P6-c`) and open the PR with this report.
- Manish: update docs/SPEC_CHECKLIST.md rows SRC-24 and ADD-13 to DONE after merge; update docs/progress.md installed versions with reportlab 5.2.0; note docs/system-design.md section quoting P6-c as pending.
- No new env vars.

## 11. Known issues, risks, unsure points
- `run_eval` and the frontend PDF button are outside this slice; the route is already included by `main.py` (Manish added `cases_router`), so this route is reachable in the real app.
- A NEEDS_REVIEW case with `SECTION_UNVERIFIED` (all shipped sections are `verified: false` in production mode) produces a PDF with the REVIEW REQUIRED banner; this matches the "allowed for NEEDS_REVIEW" rule.
- Very long unbroken user strings (no spaces) could overflow a Paragraph line in reportlab; wrapped at word spaces only, same as any reportlab table cell. Not tested with pathological input.
- Pre-existing: `backend/tests/health/test_router_wiring.py` is not ruff-formatted in the current tree; not owned by me.

## 12. Suggestions (not implemented)
- Manish can add the live PDF download click to the Playwright test and mark docs/security.md section 9 item 5 as covered by `test_markup_in_user_text_is_escaped` and `test_pdf_route_escapes_markup_in_alias_and_court`.
- A UI button test can check the `Content-Disposition` filename.

## 13. Next suggested slice
Documentation updates by Manish (SPEC_CHECKLIST SRC-24, ADD-13; progress.md reportlab version) and the live PDF click in P10-a.
