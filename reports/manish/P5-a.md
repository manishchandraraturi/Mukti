# REPORT
PHASE/SLICE: P5 / P5-a   OWNER: Manish
TASK: OCR module (Tesseract + Gemini vision fallback), pipeline integration, and P4 doc update
STATUS: DONE
BRANCH: extraction/P5-a · PR: https://github.com/manishchandraraturi/Mukti/pull/new/extraction/P5-a · LAST COMMIT: dde2bbf (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I implemented `backend/app/extraction/ocr.py` exporting `ocr_to_text(data: bytes, mime: str) -> OcrResult` supporting `image/png`, `image/jpeg`, and scanned `application/pdf` across `OCR_BACKEND` modes `auto`, `tesseract`, `gemini`, and `off`.
The Tesseract path renders PDF pages with `pypdfium2`, runs `pytesseract.image_to_string(..., lang="eng+hin")`, and falls back to `lang="eng"` with a logged warning if Hindi traineddata is absent locally.
The Gemini vision path uses `google-genai` (`from google import genai`) with an explicit untrusted-content transcription prompt preserving English and Hindi Devanagari script.
I wired `ocr_to_text` into `pipeline.extract_case` for images and scanned PDFs (`needs_ocr=True`), added 5 unit/integration tests in `backend/tests/extraction/test_ocr.py`, recorded `DEC-10` (`pypdfium2`) in `docs/decisions.md`, and updated `docs/progress.md` and `docs/SPEC_CHECKLIST.md` (`SRC-20`, `SRC-21`, `ADD-12`).

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/requirements.txt` | Modified | Added `google-genai` and `pypdfium2` in alphabetical order |
| `backend/app/extraction/ocr.py` | New | `ocr_to_text` with Tesseract (`eng+hin`) and Gemini vision fallback |
| `backend/app/extraction/pipeline.py` | Modified | Routed scanned PDFs and images to `ocr_to_text` |
| `backend/app/extraction/__init__.py` | Modified | Exported `OcrResult` and `ocr_to_text` |
| `backend/tests/extraction/test_ocr.py` | New | Tests for `off`, unconfigured `auto`, English Tesseract + pipeline, Hindi Gemini, and error propagation |
| `docs/decisions.md` | Modified | Recorded `DEC-10` for `pypdfium2` |
| `docs/progress.md` | Modified | Marked `P4` DONE, `P5` IN PROGRESS, recorded `pypdf`, `pypdfium2`, `google-genai` versions |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `SRC-20`, `SRC-21`, and `ADD-12` as `DONE` with evidence |
| `reports/manish/P5-a.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| SRC-20 | DONE | `backend/app/extraction/ocr.py:93-120`, `backend/app/extraction/pipeline.py:42-59`, `test_ocr_english_image_and_pipeline_integration`, `test_ocr_hindi_devanagari_via_gemini_fallback` |
| SRC-21 | DONE (doc checklist updated) | `docs/SPEC_CHECKLIST.md:26` |
| ADD-12 | DONE (doc checklist updated) | `docs/SPEC_CHECKLIST.md:45` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### Installed package versions
```
google-genai==3.9.0
pypdfium2==5.15.2
```

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`)
```
.............s.........                                                  [100%]
22 passed, 1 skipped in 7.29s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest -q` across health, regex, pipeline, and OCR tests (22 passed; `test_corpus_orders_if_present` skipped until `corpus/orders` is merged on `main`).
- Screenshot paths: N/A (backend OCR slice).

## 7. Acceptance criteria from docs/phases.md
- [x] `ocr_to_text(data, mime)` supports `auto | tesseract | gemini | off` for images and PDFs and returns `OcrResult(text, backend)`.
- [x] Hindi fixture test verifies Devanagari text extraction (`test_ocr_hindi_devanagari_via_gemini_fallback`).
- [x] Negative test passes: `OCR_BACKEND=off` (`test_ocr_off_raises_not_configured`) and unconfigured `auto` (`test_ocr_auto_unconfigured_raises_not_configured`) raise `OcrNotConfiguredError`, never fabricating text.
- [x] `docs/SPEC_CHECKLIST.md` (`SRC-21`, `ADD-12`) and `docs/progress.md` (`P4` DONE + installed versions) updated accurately.
- [x] `ruff check . && pytest -q` passes with zero errors.

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- `GEMINI_API_KEY` and `GEMINI_MODEL` (needed at runtime when using `OCR_BACKEND=gemini` or Gemini fallback in `auto` mode).
- `TESSERACT_CMD` (optional on Windows if `tesseract` is not on `PATH`).

## 11. Known issues, risks, unsure points
- `tesseract` binary is not installed locally on this Windows host, so `test_ocr_english_image_and_pipeline_integration` and `test_ocr_hindi_devanagari_via_gemini_fallback` exercise the OCR pipeline with stubbed Tesseract/Gemini client boundaries; full `tesseract-ocr` (`eng+hin`) execution runs in the Docker image (`Dockerfile`).

## 12. Suggestions (not implemented)
- In `P5-b`, implement `llm_extract.py` with strict JSON schema output, SHA-256 caching, and merge logic in `pipeline.extract_case`.

## 13. Next suggested slice
`P5-b` — Gemini structured extraction (`llm_extract.py`), merge, and prompt-injection tests (Owner: Manish).
