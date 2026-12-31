# system-design.md — Mukti Technical System Design

Owner: Manish. This document describes the system **as implemented and verified** in the repository (commit baseline `07d573a`, `mukti-rules-1.0.0`).

> **Not legal advice.** Mukti is a decision-support tool. All sample data is fictional. A human reviews the court order and decides.

## 1. System Architecture

Mukti ships as a single Docker web service (`Dockerfile`) where FastAPI serves both the JSON API (`/api/*`) and the compiled React SPA (`frontend/dist`).

```mermaid
flowchart LR
    U["User Browser (React 19 + Tailwind)"] -->|"HTTP JSON / Multipart"| API["FastAPI (backend/app/main.py)"]
    API --> SEC["Middleware: Passcode, slowapi Rate Limit, Security Headers"]
    SEC --> EXT["Extraction Pipeline (backend/app/extraction/)"]
    EXT --> FD["file_detect.py (magic bytes + size cap)"]
    FD --> PDF["pdf_text.py (pypdf text layer)"]
    FD --> OCR["ocr.py (Tesseract eng+hin / Gemini Vision)"]
    PDF --> REG["regex_extract.py (spans + confidence)"]
    OCR --> REG
    REG --> LLM["llm_extract.py (Gemini strict JSON + SHA-256 cache)"]
    LLM --> MRG["merge.py (field-level conflict resolution)"]
    MRG --> ENG["Rules Engine (backend/app/engine/rules.py)"]
    API --> DB["SQLite via SQLModel (cases, source_documents, audit_log)"]
    ENG --> API
```

### Route Map
- `GET /api/health` — truthful status of `engine`, `ai`, `ocr`, `db`, and `demo_mode` (exempt from `X-Access-Passcode`).
- `POST /api/analyze` — accepts multipart file upload or JSON `{ "text": str }`, rate-limited at `10/minute`, returns `{ "extraction", "preview" }`.
- `POST /api/calculate` — stateless deterministic calculation from `CaseInput` JSON.
- `GET /api/stats` — live KPI counts (`total`, `overdue`, `due_soon`, `needs_review`, `not_yet`, `not_eligible`, `as_of_date`).
- `GET /api/cases`, `POST /api/cases`, `GET /api/cases/{case_id}`, `PATCH /api/cases/{case_id}`, `DELETE /api/cases/{case_id}` (demo cases only), `GET /api/cases/{case_id}/audit`.
- `GET /api/sections` — offence-section law table from `backend/data/sections.json`.
- `GET /api/evaluation` — serves `evaluation/results.json` or `{ "available": false }` when absent.
- `GET /{full_path:path}` — serves `frontend/dist` static files and SPA fallback (`index.html`), returning JSON `404` for unknown `/api/*` paths.

## 2. Data Model & Immutable Audit Log

Defined in `backend/app/db/models.py` (SQLModel + SQLite):

| Table | Purpose | Key Constraints |
|---|---|---|
| `source_documents` | Uploaded order text & extraction metadata | `UNIQUE(sha256)`, `CHECK(size_bytes > 0)` |
| `cases` | Editable case inputs only (`EligibilityResult` is never cached as truth) | `UNIQUE(case_id)`, `CHECK(first_time_offender IN (0, 1))`, `CHECK(delay_by_accused_days >= 0)`, `CHECK(other_cases_pending IN (0, 1))`, `CHECK(is_demo IN (0, 1))`, `CHECK(reviewed IN (0, 1))` |
| `audit_log` | Append-only snapshots of every calculation/edit | `CHECK(event IN ('CREATED','EDITED','CALCULATED','APPLICATION_GENERATED','REVIEWED'))`, SQLite triggers abort every `UPDATE` and `DELETE` |

Storage conventions: dates/timestamps are ISO text; booleans are stored as `0`/`1`/`NULL` (unknown). Every API read computes `EligibilityResult` live using today's date in `Asia/Kolkata`.

## 3. Deterministic Rules Engine (`mukti-rules-1.0.0`)

Implemented in `backend/app/engine/rules.py` and `backend/app/engine/sections.py`:
1. Rejects future `detention_start_date` with HTTP `422` (`FUTURE_START_DATE`).
2. Looks up every charged `(act, section)` in `backend/data/sections.json`.
3. Any death/life offence yields `NOT_ELIGIBLE` (`LIFE_OR_DEATH_OFFENCE`).
4. Uses longest maximum term across listed sections (`365` days/year, `30` days/month).
5. Computes `one_third_date` and `one_half_date`, adding `delay_by_accused_days` to every milestone date.
6. Selects `ONE_THIRD` when `first_time_offender is True`, `ONE_HALF` when `False`.
7. Flags `NEEDS_REVIEW` with `provisional=True` when any contested or unknown condition applies (`MULTIPLE_OFFENCES_479_2`, `OTHER_CASES_PENDING_479_2`, `FIRST_TIME_UNKNOWN`, `OTHER_CASES_UNKNOWN`, `SECTION_UNKNOWN`, `SECTION_UNVERIFIED`).
8. Adds `EXCEEDS_MAX_TERM` alert if custody passes `max_term_end_date`.
9. Emits numbered plain-English `working` steps and `legal_notes` so a human sees the exact calculation.

## 4. Two-Tier Extraction Pipeline

Implemented in `backend/app/extraction/`:
1. **Input validation (`file_detect.py`):** magic-byte inspection only (`%PDF-`, PNG header, JPEG header, clean UTF-8 text). Wrong type returns HTTP `415` (`UNSUPPORTED_FILE`); size over `MAX_UPLOAD_MB` returns HTTP `413` (`FILE_TOO_LARGE`); text is capped at `200,000` characters.
2. **Digital PDF (`pdf_text.py`):** `pypdf.PdfReader` extracts text per page; pages with `< 50` chars mark `needs_ocr = True`.
3. **OCR (`ocr.py`):** honors `OCR_BACKEND` (`auto`, `tesseract`, `gemini`, `off`). Tesseract runs `lang="eng+hin"` (fallback `eng` with warning if Hindi traineddata is absent locally). Gemini Vision uses `google-genai` with an explicit verbatim-transcription untrusted-content prompt. Unavailable OCR raises HTTP `503` (`OCR_NOT_CONFIGURED`) without fabricating text.
4. **Offline regex (`regex_extract.py`):** deterministic extractors for all 9 `CaseInput` fields returning `{ value, confidence, source, evidence: { start, end, text } }`. Missing act on a section caps confidence at `<= 0.4`.
5. **Structured LLM (`llm_extract.py`):** optional `google-genai` call with `temperature=0`, strict Pydantic `LlmExtraction` (`extra="forbid"`, data fields only — never status or dates), `20s` timeout, one retry on HTTP 429, and SHA-256 in-process cache. Schema-invalid output is discarded with a warning in `ExtractionResult.warnings`.
6. **Field-level merge (`merge.py`):** prefers exact regex matches with evidence spans; marks agreements as `merged` (`0.95`); flags disagreements in `warnings` and lowers confidence.

## 5. Security Controls

Verified by `backend/tests/security/test_security.py` (9/10 executable tests passing; item 5 awaits `P6-c` PDF route):
- **Secrets:** only `backend/app/config.py` reads environment variables; `.env` is git-ignored and verified untracked.
- **Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, strict same-origin `Content-Security-Policy` (`default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`), and `Cache-Control: no-store` on `/api/*`.
- **Rate limiting:** `slowapi` (`60/minute` global default, `10/minute` on `POST /api/analyze`), returning canonical HTTP `429` (`RATE_LIMITED`).
- **Passcode gate:** optional `X-Access-Passcode` compared via `hmac.compare_digest` on all `/api/*` routes except `/api/health`.
- **SQL injection:** ORM/bound parameters only; verified against `' OR 1=1; DROP TABLE cases; --`.
- **Prompt injection:** order text is untrusted data; engine computes status independently of LLM output.
- **UI XSS prevention:** extracted text renders as escaped React text nodes with `<mark>` spans sliced by character offsets.
- **Dependency audits:** `npm audit --omit=dev` reports `0 vulnerabilities`; `pip-audit --ignore-vuln CVE-2026-137940` tracks Pillow (`DEC-09`) until an upstream patch exists.

## 6. Frontend Design & Accessibility

- **Design system ("The Ledger"):** CSS custom properties in `frontend/src/styles/tokens.css` mapped in `tailwind.config.ts`; zero hardcoded hex literals in TSX (`HEX_MATCH_COUNT=0`).
- **Self-hosted typography:** `@fontsource/source-serif-4` (`5.3.2`), `@fontsource/ibm-plex-sans` (`5.3.1`), `@fontsource/ibm-plex-mono` (`5.3.2`). No CDN fonts or scripts.
- **Icons:** `lucide-react` (`1.90.0`) outline icons paired with text labels (`StatusPill` never conveys status by color alone).
- **Responsive:** verified at `360px`, `768px`, and `1280px` with zero horizontal overflow (`evidence/P7/*.png`).
- **Accessibility (`ADD-17`):** `<html lang="en">`, skip-to-content link (`#main-content`), semantic landmarks (`header`, `nav`, `main`, `footer`), single `<h1>` per page, keyboard `Enter` navigation on queue rows, `aria-live="polite"` progress states, `DetentionTimeline` text equivalent, and global `prefers-reduced-motion: reduce`.

## 7. Failure Modes & Deployment Resilience

| Failure Mode | System Behavior |
|---|---|
| Render ephemeral disk wiped on restart/sleep | FastAPI `lifespan` creates tables and idempotently seeds 12 fictional `DEMO-` cases on startup (`load_seed`) |
| Render free-tier cold start (30–60s) | `healthCheckPath: /api/health` detects readiness; warm-up 2 minutes before live demos |
| Missing `GEMINI_API_KEY` or API timeout/429 | Gracefully degrades to offline regex extraction; `/api/health` truthfully reports `ai.status: "not_configured"` or `"disabled"` |
| Missing Tesseract binary | `/api/health` reports `ocr.status: "not_configured"` (or falls back to Gemini in `auto` mode); uploads return HTTP `503` (`OCR_NOT_CONFIGURED`) |
| Unmerged `P6-c` PDF endpoint | Case Detail button calls `/api/cases/{case_id}/application.pdf` and surfaces `ApiClientError` honestly without crashing |
| `case_id` containing `/` | Known issue logged in `reports/manish/P10.md`: FastAPI route `/api/cases/{case_id}` requires `{case_id:path}` or slash normalization |

## 8. Verified Stack Versions

Recorded in `docs/progress.md`:
- **Backend:** Python `3.11.9`, FastAPI `0.167.0`, Pydantic `2.14.4`, SQLModel `0.0.50`, Uvicorn `0.56.0`, Starlette `1.10.0`, slowapi `0.1.10`, tzdata `2026.6`, pytesseract `0.3.13`, pypdf `7.3.1`, pypdfium2 `5.15.2`, python-multipart `0.0.34`, google-genai `3.9.0`, Pytest `9.2.0`, Ruff `0.17.7`.
- **Frontend:** Node `24.15.0` (npm `11.12.1`), React `19.3.1`, React Router DOM `7.18.7`, Vite `6.4.6`, Vitest `5.1.2`, TypeScript `5.9.3`, Tailwind CSS `3.4.19`, lucide-react `1.90.0`.
- **Container:** Multi-stage `node:22-slim` → `python:3.11-slim` with `tesseract-ocr`, `tesseract-ocr-eng`, and `tesseract-ocr-hin` (no PyTorch).

## 9. Known Open Items (Honest Status)

1. `P6-c` (`GET /api/cases/{case_id}/application.pdf`): pending merge (`SPEC GAP: SRC-24`, `SPEC GAP: SEC-TEST-5`).
2. `P3-d` (primary-text law student sign-off in `docs/law-rules.md` §6): pending; `render.yaml` sets `REQUIRE_VERIFIED_SECTIONS=false` until verified.
3. `P8` (synthetic corpus evaluation run writing `evaluation/results.json`): pending; `/method` displays an honest empty state until generated.
4. `ADD-06-SOURCE-URL`: `GET /api/sections` omits `source_url`; `/method` displays `"Not supplied by API"`.
