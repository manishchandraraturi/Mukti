# REPORT
PHASE/SLICE: P2 / P2-a Contract Sync   OWNER: Manish
TASK: Reconcile extraction models with backend/app/schemas.py and record sqlmodel decision/status
STATUS: DONE
BRANCH: extraction/p2a-contract-sync · PR: https://github.com/manishchandraraturi/Mukti/pull/new/extraction/p2a-contract-sync · LAST COMMIT: acac6fb (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I removed the duplicate local definitions of `EvidenceSpan`, `ExtractedField`, and `ExtractionResult` from `backend/app/extraction/regex_extract.py` and `backend/app/extraction/pipeline.py`, and updated `regex_extract.py`, `merge.py`, `pipeline.py`, and `__init__.py` to import them directly from `app.schemas` (`SPEC GAP P2-a-CONTRACT-DUPLICATE` resolved).
I added `DEC-11` (`SQLModel 0.0.50`) to `docs/decisions.md`.
I updated `docs/progress.md` to record `SQLModel == 0.0.50` in Installed versions, set `P2` to `IN PROGRESS` (`P2-a` DONE; `P2-b` `seed_cases.json` pending), and added a `P2-a` changelog entry.
I marked `ADD-11` (immutable `audit_log` triggers) as `DONE` in `docs/SPEC_CHECKLIST.md` with exact file and test evidence from `backend/tests/db/test_models.py`.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/extraction/regex_extract.py` | Modified | Removed duplicate `EvidenceSpan`/`ExtractedField`; imported from `app.schemas` |
| `backend/app/extraction/merge.py` | Modified | Imported `ExtractedField` from `app.schemas` |
| `backend/app/extraction/pipeline.py` | Modified | Removed duplicate `ExtractionResult`; imported `ExtractedField` and `ExtractionResult` from `app.schemas` |
| `backend/app/extraction/__init__.py` | Modified | Re-exported `EvidenceSpan`, `ExtractedField`, `ExtractionResult` from `app.schemas` |
| `docs/decisions.md` | Modified | Added `DEC-11` for `SQLModel 0.0.50` |
| `docs/progress.md` | Modified | Recorded `SQLModel 0.0.50`, `P2` `IN PROGRESS`, and `P2-a` changelog entry |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `ADD-11` as `DONE` with `db/models.py`, `db/session.py`, `test_models.py` evidence |
| `reports/manish/p2a-contract-sync.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-11 | DONE | `backend/app/db/models.py`, `backend/app/db/session.py`, `test_audit_log_update_aborts`, `test_audit_log_delete_aborts` |
| P2-a Contract Sync | DONE | `backend/app/extraction/pipeline.py:13`, `backend/app/extraction/regex_extract.py:11`, `48 passed, 1 skipped` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`)
```
.......................................s.........                        [100%]
48 passed, 1 skipped in 3.26s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Installed `sqlmodel==0.0.50` (`SQLAlchemy-2.1.10`) from `backend/requirements.txt` and ran `ruff check .` and `pytest -q` across all DB, schema, health, regex, pipeline, OCR, and LLM tests (48 passed; `test_corpus_orders_if_present` skipped until `corpus/orders` is merged).
- Screenshot paths: N/A (backend contract sync slice).

## 7. Acceptance criteria from docs/phases.md
- [x] `backend/app/extraction/` imports `ExtractionResult`, `ExtractedField`, and `EvidenceSpan` from `app.schemas` with zero duplicate schema classes.
- [x] `docs/decisions.md` records `sqlmodel` (`0.0.50`) and `docs/progress.md` records the installed version.
- [x] `cd backend && ruff check . && pytest -q` passes with zero errors (`48 passed, 1 skipped`).

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- None.

## 11. Known issues, risks, unsure points
- `P2-b` (`backend/data/seed_cases.json` and `backend/app/db/seed.py`) is still pending from Shreesha, so `P2` remains `IN PROGRESS` in `docs/progress.md`.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
Shreesha's `P2-b` (seed data & repository) and `P3` (rules engine & law table), followed by Manish's `P7-a` / `P7-b`.
