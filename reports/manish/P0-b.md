# REPORT
PHASE/SLICE: P0 / P0-b   OWNER: Manish
TASK: Backend skeleton and truthful health endpoint
STATUS: DONE
BRANCH: backend/P0-b · PR: none · LAST COMMIT: 1e020b3 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I built the FastAPI backend skeleton and truthful `GET /api/health` endpoint for Mukti on branch `backend/P0-b`.
`backend/app/config.py` is the only module reading `os.environ` and loads all 14 backend environment variables from `docs/architecture.md` Section 9 and `.env.example`.
`backend/app/main.py` initializes the FastAPI app with CORS, structured request logging (without secrets or document text), optional `X-Access-Passcode` enforcement (exempting `/api/health`), security response headers from `docs/security.md` Section 5, and centralized exception handlers returning the canonical `{ "error": { "code", "message", "details" } }` envelope.
`backend/app/api/routes_health.py` implements `GET /api/health` reporting live runtime states for `engine`, `ai`, `ocr`, `db`, and `demo_mode`.
`backend/requirements.txt`, `backend/pyproject.toml`, and `backend/tests/health/test_health.py` complete the slice.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/__init__.py` | New | Package marker for `app` |
| `backend/app/api/__init__.py` | New | Package marker for `app.api` |
| `backend/app/config.py` | New | Sole module reading `os.environ` for all 14 backend env vars |
| `backend/app/main.py` | New | FastAPI app, CORS, logging, passcode auth, security headers, error handlers |
| `backend/app/api/routes_health.py` | New | Truthful `GET /api/health` endpoint |
| `backend/requirements.txt` | New | Alphabetically sorted dependencies for P0-b |
| `backend/pyproject.toml` | New | Ruff (Python 3.11+, line-length 100) and pytest configuration |
| `backend/tests/health/test_health.py` | New | Tests for health states, OCR states, security headers, and passcode exemption |
| `reports/manish/P0-b.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-08 | PARTIAL (backend `GET /api/health` DONE; frontend footer chips belong to P1-b) | `backend/app/api/routes_health.py:114-123`, `test_health_without_gemini_key`, `test_health_with_gemini_key`, `test_health_when_ai_disabled`, `test_health_ocr_off_and_unconfigured_gemini` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### `python --version`
```
Python 3.11.9
```

### `ruff check .`
```
All checks passed!
```

### `pytest -q`
```
.....                                                                    [100%]
============================== warnings summary ===============================
.venv\Lib\site-packages\fastapi\testclient.py:1
  E:\Projects\Mukti\backend\.venv\Lib\site-packages\fastapi\testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
5 passed, 1 warning in 1.02s
```

### `pip list` (in `backend/.venv`)
```
Package           Version
----------------- ----------
annotated-doc     0.0.7
annotated-types   0.8.0
anyio             4.16.0
certifi           2026.11.20
click             8.5.1
colorama          0.4.6
fastapi           0.167.0
h11               0.16.0
httpcore          1.0.9
httpx             0.29.0
idna              3.22
iniconfig         2.3.1
opentelemetry-api 1.46.1
packaging         26.4
pillow            13.0.0
pip               24.0
pluggy            1.7.0
pydantic          2.14.4
pydantic_core     2.50.5
Pygments          2.21.0
pytesseract       0.3.13
pytest            9.2.0
ruff              0.17.7
setuptools        65.5.0
starlette         1.10.0
typing_extensions 4.16.0
typing-inspection 0.4.5
uvicorn           0.56.0
```

### `git status -u` (before commit)
```
On branch backend/P0-b
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	backend/app/__init__.py
	backend/app/api/__init__.py
	backend/app/api/routes_health.py
	backend/app/config.py
	backend/app/main.py
	backend/pyproject.toml
	backend/requirements.txt
	backend/tests/health/test_health.py

nothing added to commit but untracked files present (use "git add" to track)
```

### Live `GET /api/health` checks (`uvicorn app.main:app`)
```
INFO:     Started server process [27028]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8011 (Press CTRL+C to quit)
=== LIVE HEALTH (GEMINI_API_KEY empty) ===
2026-12-11 12:24:19,054 level=INFO logger=mukti.api request_id=c2fefcd46213 method=GET path=/api/health status=200 duration_ms=16.0
INFO:     127.0.0.1:53394 - "GET /api/health HTTP/1.1" 200 OK
{"engine":{"status":"ok","version":"mukti-rules-1.0.0"},"ai":{"status":"not_configured","model":null},"ocr":{"status":"not_configured","backend":null},"db":{"status":"ok"},"demo_mode":true}
INFO:     Started server process [23020]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8012 (Press CTRL+C to quit)
=== LIVE HEALTH (GEMINI_API_KEY dummy) ===
2026-12-11 12:24:22,170 level=INFO logger=mukti.api request_id=c58f9158fc93 method=GET path=/api/health status=200 duration_ms=31.0
INFO:     127.0.0.1:60780 - "GET /api/health HTTP/1.1" 200 OK
{"engine":{"status":"ok","version":"mukti-rules-1.0.0"},"ai":{"status":"ok","model":"gemini-2.5-flash"},"ocr":{"status":"ok","backend":"gemini"},"db":{"status":"ok"},"demo_mode":true}
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
Started `uvicorn app.main:app` twice on localhost and queried `GET /api/health`:
- With `GEMINI_API_KEY` empty: received HTTP 200 with `ai.status = "not_configured"`, `ocr.status = "not_configured"`, `db.status = "ok"`, `demo_mode = true`.
- With `GEMINI_API_KEY` set to a dummy value and `GEMINI_MODEL=gemini-2.5-flash`: received HTTP 200 with `ai.status = "ok"`, `ai.model = "gemini-2.5-flash"`, `ocr.status = "ok"`, `ocr.backend = "gemini"`, `db.status = "ok"`, `demo_mode = true`.
- No UI in this slice; screenshot paths: N/A.

## 7. Acceptance criteria from docs/phases.md
- [x] `uvicorn app.main:app` starts and `/api/health` responds (live `uvicorn` checks on ports 8011 and 8012 returned HTTP 200 with exact JSON schema).
- [x] `backend/app/config.py` is the only file reading environment variables (`Select-String` across `backend/app/` matched only `backend/app/config.py`).
- [x] Health test passes for both key states (`5 passed` in `backend/tests/health/test_health.py`).
- [x] `pytest` and `ruff` output pasted (see Section 5).

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- `GEMINI_API_KEY` (optional; AI extraction and Gemini OCR report `not_configured` when unset)
- `GEMINI_MODEL` (optional; set to active Flash model name when `GEMINI_API_KEY` is configured)
- `TESSERACT_CMD` (optional; needed only if `tesseract` binary is installed outside `PATH`)

## 11. Known issues, risks, unsure points
- `starlette` 1.10.0 emits a `StarletteDeprecationWarning` when `TestClient` uses `httpx` (`install httpx2 instead`), while `httpx` 0.29.0 is installed. All 5 tests pass.
- `tesseract` binary is not installed in this Windows environment, so `OCR_BACKEND=auto` falls back to `gemini` when `GEMINI_API_KEY` is set and reports `not_configured` otherwise.

## 12. Suggestions (not implemented)
- Record the installed Python (`3.11.9`) and FastAPI (`0.167.0`) versions in `docs/progress.md` when merging `P0-b` to `main`.

## 13. Next suggested slice
`P0-c` — Frontend skeleton, Dockerfile, and CI workflow (Owner: Manish).
