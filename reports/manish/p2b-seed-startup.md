# REPORT
PHASE/SLICE: P2 / P2-b Startup Seed   OWNER: Manish
TASK: Wire load_seed into FastAPI startup in main.py and update docs for P2-b and P3-c
STATUS: DONE
BRANCH: api/p2b-seed-startup · PR: https://github.com/manishchandraraturi/Mukti/pull/new/api/p2b-seed-startup · LAST COMMIT: ce85a51 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I added a FastAPI `lifespan` async context manager in `backend/app/main.py` that initializes the SQLite schema/triggers (`get_engine()`) and runs `load_seed(session)` idempotently on startup, disposing the engine cleanly on shutdown.
I added `backend/tests/health/test_startup_seed.py` verifying that entering `TestClient(app)` against an isolated temporary SQLite database seeds all 12 fictional `DEMO-` cases (`is_demo == True`) on first startup and leaves the exact count at 12 on a second startup.
I updated `docs/progress.md` (`P2` DONE, `CP2` accepted, `P3` IN PROGRESS pending `P3-d` law-student sign-off, and changelog) and `docs/SPEC_CHECKLIST.md` (`SRC-26`, `ADD-02`, `ADD-14` DONE; `ADD-07` IN PROGRESS pending the frontend demo banner in `P7`).

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/main.py` | Modified | Added `lifespan` context manager calling `get_engine()` + `load_seed(session)` |
| `backend/tests/health/test_startup_seed.py` | New | Verified 12 seeded `DEMO-` cases on first start and idempotency on second start |
| `docs/progress.md` | Modified | Marked `P2` DONE, updated `P3` notes, and added `P3-c`/`P2-b`/startup changelog |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `SRC-26`, `ADD-02`, `ADD-14` DONE; `ADD-07` IN PROGRESS |
| `reports/manish/p2b-seed-startup.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-07 | IN PROGRESS (backend seed + startup hook DONE; frontend demo banner pending P7) | `backend/app/main.py:292-298`, `test_startup_seeds_12_demo_cases_idempotently` |
| SRC-26 | DONE | `docs/SPEC_CHECKLIST.md:31`, `backend/data/seed_cases.json`, `backend/tests/db/test_seed.py` |
| ADD-02 | DONE | `docs/SPEC_CHECKLIST.md:35`, `backend/app/engine/rules.py`, `backend/tests/engine/test_review.py` |
| ADD-14 | DONE | `docs/SPEC_CHECKLIST.md:47`, `backend/app/engine/rules.py:212-223`, `backend/tests/engine/test_review.py` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### `ruff check .` (in `backend/`)
```
All checks passed!
```

### `pytest -q` (in `backend/`)
```
........................................................................ [ 55%]
...............................................s..........               [100%]
============================== warnings summary ===============================
tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\fastapi\telemetry\_api.py:251: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    return function(**arguments)

tests/api_analyze/test_analyze_and_calculate.py::test_calculate_valid_and_negative_cases
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\starlette\_exception_handler.py:59: StarletteDeprecationWarning: 'HTTP_422_UNPROCESSABLE_ENTITY' is deprecated. Use 'HTTP_422_UNPROCESSABLE_CONTENT' instead.
    response = await handler(conn, exc)  # type: ignore[arg-type]

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
129 passed, 1 skipped, 2 warnings in 15.41s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Ran `ruff check .` and `pytest -q` across all 129 passing backend tests, including `test_startup_seeds_12_demo_cases_idempotently`.
- Screenshot paths: N/A (backend startup hook slice).

## 7. Acceptance criteria from docs/phases.md
- [x] FastAPI `lifespan` in `backend/app/main.py` initializes the DB and runs `load_seed` idempotently on startup.
- [x] New startup seed test verifies 12 seeded cases on first start and still 12 on second start (`test_startup_seeds_12_demo_cases_idempotently`).
- [x] `docs/progress.md` and `docs/SPEC_CHECKLIST.md` updated accurately.
- [x] `ruff check . && pytest -q` passes with zero errors (`129 passed, 1 skipped`).

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- None.

## 11. Known issues, risks, unsure points
- None.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
Shreesha's `P6-a` / `P6-c` (cases/meta/PDF routes & `export_openapi.py`), then Manish's `P7-a` / `P7-b` frontend integration.
