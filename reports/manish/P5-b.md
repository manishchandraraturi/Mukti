# REPORT
PHASE/SLICE: P5 / P5-b   OWNER: Manish
TASK: Gemini structured extraction (llm_extract.py), merge rules, untrusted-text safety, and P5 doc status update
STATUS: DONE
BRANCH: extraction/P5-b · PR: https://github.com/manishchandraraturi/Mukti/pull/new/extraction/P5-b · LAST COMMIT: 550230c (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I implemented `backend/app/extraction/llm_extract.py` exporting `llm_extract(text: str) -> LlmExtraction | None` using `google-genai` with `temperature=0.0`, `response_mime_type="application/json"`, strict Pydantic `LlmExtraction` (`extra="forbid"`), a 20-second HTTP timeout (`20_000` ms), one retry on HTTP 429 rate limits, an untrusted-data system instruction, and an in-process SHA-256 cache.
I implemented `backend/app/extraction/merge.py` with the exact field-by-field merge and confidence rules from `docs/architecture.md` Section 7 (`sections` equality/subset/disjoint handling, keyword-adjacent date priority, boolean/string fill and conflict warnings, and positive LLM delay override).
I wired `llm_extract` and `merge_extractions` into `pipeline.py`, added 6 tests in `backend/tests/extraction/test_llm_extract.py` (missing key, disabled AI, prompt injection, schema-invalid discard, merge rules, 429 retry + SHA-256 cache), and updated `docs/SPEC_CHECKLIST.md` (`ADD-16` DONE) and `docs/progress.md` (`P5` DONE).

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/extraction/llm_extract.py` | New | Strict-schema Gemini extraction, 20s timeout, 429 retry, SHA-256 cache |
| `backend/app/extraction/merge.py` | New | Field-by-field merge rules and confidence scoring (`0.95` / `0.6` / `0.4`) |
| `backend/app/extraction/regex_extract.py` | Modified | Allowed `"llm"` and `"merged"` in `ExtractedField.source` Literal |
| `backend/app/extraction/pipeline.py` | Modified | Integrated `llm_extract` and `merge_extractions` (`used`/`failed`/`disabled`/`not_configured`) |
| `backend/app/extraction/__init__.py` | Modified | Exported `LlmExtraction`, `LlmSectionRef`, `clear_llm_cache`, `llm_extract`, `merge_extractions` |
| `backend/tests/extraction/test_llm_extract.py` | New | Unit tests for AI disabled/unconfigured, prompt injection, invalid schema, merge, retry, cache |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `ADD-16` as `DONE` with evidence |
| `docs/progress.md` | Modified | Marked `P5` as `DONE` and added `P5` changelog entry |
| `reports/manish/P5-b.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-16 | DONE | `backend/app/extraction/llm_extract.py:29-48`, `backend/app/extraction/file_detect.py:22-54`, `test_prompt_injection_does_not_alter_fields`, `test_schema_invalid_ai_output_discarded_with_warning` |
| SRC-20 | DONE | `backend/app/extraction/pipeline.py:72-119`, `docs/progress.md:20` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`)
```
...................s.........                                            [100%]
28 passed, 1 skipped in 3.19s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest -q` across all health, regex, pipeline, OCR, and LLM extraction tests (28 passed; `test_corpus_orders_if_present` skipped until `corpus/orders` is merged on `main`).
- Screenshot paths: N/A (backend extraction slice).

## 7. Acceptance criteria from docs/phases.md
- [x] No key -> `ai.status == "not_configured"` and regex result returned (`test_missing_api_key_returns_not_configured`).
- [x] Prompt-injection fixture does not alter any field (`test_prompt_injection_does_not_alter_fields`).
- [x] Schema-invalid AI output is discarded and reported as a warning (`test_schema_invalid_ai_output_discarded_with_warning`).
- [x] Merge rules (`test_merge_agreement_disagreement_and_fill`), rate-limit retry, and SHA-256 caching (`test_rate_limit_retry_and_sha256_cache`) pass.
- [x] `docs/SPEC_CHECKLIST.md` (`ADD-16`) and `docs/progress.md` (`P5` DONE) updated accurately.
- [x] `ruff check . && pytest -q` passes with zero errors.

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- `GEMINI_API_KEY` and `GEMINI_MODEL` (optional; when unset, extraction runs offline via regex and reports `ai.status = "not_configured"`).

## 11. Known issues, risks, unsure points
- Live Gemini API calls were exercised with stubbed `genai.Client` responses in unit tests because no live `GEMINI_API_KEY` is configured in this environment.

## 12. Suggestions (not implemented)
- In `P7-b` (`routes_analyze.py`), wire `POST /api/analyze` to `pipeline.extract_case` and `engine.rules.calculate_eligibility` once Shreesha's `P2-a` / `P3` are merged.

## 13. Next suggested slice
`P7-a` / `P7-b` — `POST /api/analyze` route and Frontend Review Queue / New Analysis / Case Detail integration (Owner: Manish), once `P2`, `P3`, and `P6` are merged.
