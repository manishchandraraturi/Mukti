# REPORT
PHASE/SLICE: P4 / P4-a   OWNER: Manish
TASK: Regex extractors with evidence spans and confidence
STATUS: DONE
BRANCH: extraction/P4-a · PR: https://github.com/manishchandraraturi/Mukti/pull/new/extraction/P4-a · LAST COMMIT: ac44291 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I built deterministic offline regex extractors in `backend/app/extraction/` (`regex_extract.py`, `regex_dates.py`, `regex_sections.py`) returning structured per-field results (`value`, `confidence`, `source`, and exact character-offset `evidence` spans where `text[start:end] == evidence.text`).
The extractor handles `case_id`, `accused_alias`, `court`, `fir_number`, `sections` (BNS and IPC, comma/and-separated lists, deduplication, and `<= 0.4` confidence cap + warning when act is omitted), `detention_start_date` (Indian day-first numeric and month-name dates nearest custody keywords), `first_time_offender`, `other_cases_pending`, and summed `delay_by_accused_days` (defaulting to `0` at `0.5` confidence when absent).
It enforces the `200,000`-character input cap from `docs/security.md` Section 3 with `ValueError` and includes unit + negative tests in `backend/tests/extraction/test_regex_extract.py`.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/extraction/__init__.py` | New | Package exports for extraction module |
| `backend/app/extraction/regex_dates.py` | New | Indian day-first date parser and custody-keyword proximity matcher |
| `backend/app/extraction/regex_sections.py` | New | BNS/IPC section list parser, normalizer, and missing-act detector |
| `backend/app/extraction/regex_extract.py` | New | Deterministic `regex_extract` entrypoint and Pydantic output models |
| `backend/tests/extraction/test_regex_extract.py` | New | Fictional sample order tests, corpus hook, and 4 negative/edge tests |
| `reports/manish/P4-a.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-21 | PARTIAL (regex path DONE; PDF/text-type pipeline and merge belong to P4-b) | `backend/app/extraction/regex_extract.py:132-194`, `test_regex_extract_fictional_samples`, `test_missing_act_caps_section_confidence`, `test_missing_custody_keywords_returns_missing_date`, `test_no_delay_phrase_returns_default_zero`, `test_oversized_text_raises_value_error` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`, with `PYTHONPATH=.`)
```
.s....                                                                   [100%]
5 passed, 1 skipped in 0.47s
```

### `pytest tests\extraction -v` (in `backend/`, with `PYTHONPATH=.`)
```
============================= test session starts =============================
platform win32 -- Python 3.11.9, pytest-9.2.0, pluggy-1.7.0 -- E:\Projects\Mukti\backend\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: E:\Projects\Mukti\backend
plugins: anyio-4.16.0
collecting ... collected 6 items

tests/extraction/test_regex_extract.py::test_regex_extract_fictional_samples PASSED [ 16%]
tests/extraction/test_regex_extract.py::test_corpus_orders_if_present SKIPPED [ 33%]
tests/extraction/test_regex_extract.py::test_missing_act_caps_section_confidence PASSED [ 50%]
tests/extraction/test_regex_extract.py::test_missing_custody_keywords_returns_missing_date PASSED [ 66%]
tests/extraction/test_regex_extract.py::test_no_delay_phrase_returns_default_zero PASSED [ 83%]
tests/extraction/test_regex_extract.py::test_oversized_text_raises_value_error PASSED [100%]

======================== 5 passed, 1 skipped in 0.47s =========================
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest tests\extraction -v` against all 3 multi-paragraph fictional sample orders and 4 negative tests; all 5 active tests passed and `test_corpus_orders_if_present` skipped cleanly because `corpus/orders` is not yet merged on `main`.
- Screenshot paths: N/A (backend extraction slice).

## 7. Acceptance criteria from docs/phases.md
- [x] Extraction tests pass on 3 realistic multi-paragraph fictional sample orders (`corpus/orders` not yet merged on `main`).
- [x] Every extracted field has an evidence span whose character offsets slice the exact substring in the source text (`_assert_valid_evidence_spans`).
- [x] Negative tests pass for missing act (`confidence <= 0.4`), missing dates (`null`, `0.0`), default delay (`0`, `0.5`), and oversized text (`> 200,000` chars).
- [x] `ruff check . && pytest -q` passes with zero errors.

## 8. Deviations from docs or prompt (or NONE)
- `corpus/orders/order_01..10.txt` and `backend/app/schemas.py` are not yet merged on `main`, so `regex_extract.py` defines local Pydantic models (`EvidenceSpan`, `ExtractedField`, `RegexExtractionResult`) matching `docs/architecture.md` Section 6, and `test_corpus_orders_if_present` skips until `corpus/orders` is merged.

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- None.

## 11. Known issues, risks, unsure points
- Once Vaishnavi's `P8-a` (`corpus/orders`) is merged to `main`, `test_corpus_orders_if_present` will run against `order_01..10.txt` automatically.

## 12. Suggestions (not implemented)
- In `P4-b`, wire `regex_extract` into `pipeline.extract_case` using `backend/app/schemas.py` once `P2-a` is merged.

## 13. Next suggested slice
`P4-b` — Input type detection, `pypdf` text layer, and `pipeline.extract_case` (Owner: Manish).
