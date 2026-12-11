# REPORT
PHASE/SLICE: P4 / P4-b   OWNER: Manish
TASK: Input type detection, pypdf text layer, and offline pipeline.extract_case
STATUS: DONE
BRANCH: extraction/P4-b · PR: https://github.com/manishchandraraturi/Mukti/pull/new/extraction/P4-b · LAST COMMIT: 0cffca7 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I added magic-byte file type detection (`backend/app/extraction/file_detect.py`), `pypdf` digital PDF text-layer extraction (`backend/app/extraction/pdf_text.py`), typed extraction domain exceptions (`backend/app/extraction/errors.py`), and the offline `extract_case` pipeline (`backend/app/extraction/pipeline.py`).
`file_detect.py` classifies PDF, PNG, JPEG, and clean UTF-8 text strictly by magic bytes/content and enforces `MAX_UPLOAD_MB` from `config.py`, rejecting disguised executables, empty files, and binary blobs with `UnsupportedFileError` (415) or `FileTooLargeError` (413).
`pdf_text.py` extracts digital PDF text via `pypdf.PdfReader` and flags pages with `< 50` characters (`needs_ocr = True`), causing `pipeline.extract_case` to raise `OcrNotConfiguredError` (503) for scanned PDFs and images without fabricating text.
`pipeline.extract_case` runs `regex_extract` offline (`AI_EXTRACTION_ENABLED=false` or empty `GEMINI_API_KEY`) and returns a complete `ExtractionResult` across all 9 `CaseInput` keys.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/requirements.txt` | Modified | Added `pypdf` in strict alphabetical order |
| `backend/app/extraction/errors.py` | New | `UnsupportedFileError` (415), `FileTooLargeError` (413), `OcrNotConfiguredError` (503) |
| `backend/app/extraction/file_detect.py` | New | Magic-byte type detection and `MAX_UPLOAD_MB` size enforcement |
| `backend/app/extraction/pdf_text.py` | New | `pypdf.PdfReader` text extraction and `< 50` chars/page scan detection |
| `backend/app/extraction/pipeline.py` | New | `extract_case(data, filename, mime)` offline pipeline and `ExtractionResult` |
| `backend/app/extraction/__init__.py` | Modified | Exported new extraction classes, functions, and exceptions |
| `backend/tests/extraction/test_pipeline.py` | New | Offline, digital PDF, AI disabled/not_configured, and 4 negative validation tests |
| `reports/manish/P4-b.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-21 | DONE | `backend/app/extraction/pipeline.py:67-93`, `test_extract_case_offline_str_and_txt_bytes`, `test_extract_case_digital_pdf` |
| ADD-12 | DONE | `backend/app/extraction/pipeline.py:60-64`, `test_extract_case_offline_str_and_txt_bytes`, `test_extract_case_ai_not_configured` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### Installed `pypdf` version
```
pypdf==7.3.1
```

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`, with `PYTHONPATH=.`)
```
........s.........                                                       [100%]
============================== warnings summary ===============================
.venv\Lib\site-packages\fastapi\testclient.py:1
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\fastapi\testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
17 passed, 1 skipped, 1 warning in 1.06s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest -q` across all health, regex extraction, and pipeline tests (17 passed; `test_corpus_orders_if_present` skipped until `corpus/orders` is merged).
- Screenshot paths: N/A (backend extraction slice).

## 7. Acceptance criteria from docs/phases.md
- [x] Offline test passes with `AI_EXTRACTION_ENABLED=false` and no API key, returning a complete `ExtractionResult` (`test_extract_case_offline_str_and_txt_bytes`).
- [x] Missing fields are `null` (`None`) with `confidence: 0.0`, never guessed (`test_extract_case_ai_not_configured`).
- [x] Digital PDFs extract text via `pypdf` (`test_extract_case_digital_pdf`); scanned PDFs (`< 50` chars/page) and image magic bytes raise `OcrNotConfiguredError` (`test_negative_image_and_scanned_pdf_require_ocr`); wrong magic bytes (`test_negative_fake_pdf_exe_rejected`) and oversized files (`test_negative_oversized_file_rejected`) are rejected cleanly.
- [x] `ruff check . && pytest -q` passes with zero errors.

## 8. Deviations from docs or prompt (or NONE)
- `backend/app/schemas.py` is not yet merged on `main`, so `pipeline.py` defines `ExtractionResult` matching `docs/architecture.md` Section 6 identically.

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- Record `pypdf==7.3.1` in `docs/progress.md` at merge time.

## 11. Known issues, risks, unsure points
- None.

## 12. Suggestions (not implemented)
- In `P5-a` (`ocr.py`) and `P5-b` (`llm_extract.py`), replace the `OcrNotConfiguredError` stub in `pipeline.py` with `ocr_to_text` and add `llm_extract` + merge.

## 13. Next suggested slice
`P5-a` — OCR (`tesseract` + Gemini vision fallback) (Owner: Manish).
