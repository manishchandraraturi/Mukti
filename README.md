# Mukti — BNSS Section 479 Undertrial Review

**Mukti** reads a court order (typed text, digital PDF, scanned PDF, JPG, or PNG), extracts key custody fields with character-level evidence spans, computes the **Bharatiya Nagarik Suraksha Sanhita (BNSS) Section 479** eligibility dates using a deterministic rules engine, shows its step-by-step working, ranks cases by days overdue, and prepares the case record for human review.

> **Decision-support tool, not legal advice.** All sample data in this repository is fictional (`is_demo`). Mukti never auto-files anything or contacts any court. A human always reads the court order and decides.

## Live Demo URL

- **Render deployment:** Pending initial Render setup (see [`render.yaml`](render.yaml) and [Render Deployment Steps](#deploy-on-render)).
- **Health endpoint:** `/api/health` returns truthful live status for `engine`, `ai`, `ocr`, `db`, and `demo_mode`.
- **Cold-start note:** Free Render services sleep after 15 minutes of inactivity and take 30–60 seconds to wake up. Open the URL 2 minutes before presenting.

## What Is Built

| Area | Route / Module | Summary |
|---|---|---|
| Review Queue | `/` (`frontend/src/features/queue/`) | Live KPI tiles (`Total`, `Overdue`, `Due soon`, `Needs review`), status filters, search, exact backend rank order, demo badges, demo-only delete confirmation, responsive table/cards |
| New Analysis | `/analyze` (`frontend/src/features/analyze/`) | Upload `.txt`/`.pdf`/`.jpg`/`.png` or paste text, view OCR/AI status and warnings, inspect `<mark>` evidence highlights, edit all 9 `CaseInput` fields with confidence/source badges, recalculate, and save to Review Queue |
| Case Detail | `/cases/:caseId` (`frontend/src/features/case/`) | 8/4 desktop grid, `DetentionTimeline` SVG ruler, numbered calculation working steps, inline `PATCH` editor, append-only audit log, and Section 479(3) PDF draft button (backend PDF endpoint pending `P6-c`) |
| Method & Evidence | `/method` (`frontend/src/features/method/`) | BNSS Section 479 rules summary, live offence-section table (`GET /api/sections`), and live evaluation panel (`GET /api/evaluation`) |
| Extraction Pipeline | `backend/app/extraction/` | Magic-byte validation, `pypdf` digital text extraction, Tesseract (`eng+hin`) + Gemini vision OCR, offline regex extractors with evidence spans, strict-schema Gemini extraction with SHA-256 cache, and deterministic merge rules |
| Rules Engine | `backend/app/engine/` | Deterministic BNSS Section 479 calculation (`mukti-rules-1.0.0`): one-half general, one-third first-time, death/life exclusion, accused-delay exclusion, `NEEDS_REVIEW` with provisional dates, and maximum-term warning |
| Database & Audit | `backend/app/db/` | SQLModel + SQLite with immutable `audit_log` triggers blocking `UPDATE` and `DELETE`; idempotent startup seeding of 12 fictional `DEMO-` cases |

## Architecture Overview

```text
Browser (React 19 + Vite + Tailwind, "The Ledger" CSS tokens)
   │  same-origin /api/*
   ▼
FastAPI (backend/app/main.py)
   ├── Middleware: optional X-Access-Passcode, slowapi rate limit, CSP/nosniff/no-referrer/no-store
   ├── Extraction: magic bytes → pypdf / Tesseract (eng+hin) / Gemini Vision → regex + Gemini JSON merge
   ├── Engine: calculate_eligibility (deterministic, read-time computation, never cached)
   ├── DB: SQLite via SQLModel (cases, source_documents, audit_log with immutable triggers)
   └── Static SPA: serves frontend/dist on /, /analyze, /cases/*, /method
```

See [`docs/system-design.md`](docs/system-design.md) for the full technical design, data model, failure modes, and installed versions.

## Local Development

### Prerequisites
- Python **3.11+**
- Node.js **22+** (verified on Node `24.15.0` / npm `11.12.1`)
- Optional: **Tesseract OCR** (`eng` and `hin` traineddata) for local image/scanned-PDF OCR
- Optional: **Gemini API key** (AI Studio) for AI-assisted extraction

### 1. Environment variables
Copy `.env.example` to `.env` (never commit `.env`):

| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` | `development` | Environment mode (`development` or `production`) |
| `DATABASE_URL` | `sqlite:///./backend/data/mukti.db` | SQLite database path |
| `LOG_LEVEL` | `INFO` | Structured log level |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed CORS origins (comma-separated) |
| `ACCESS_PASSCODE` | *(empty)* | Optional passcode required in `X-Access-Passcode` header on `/api/*` (except `/api/health`) |
| `MAX_UPLOAD_MB` | `10` | Maximum upload file size |
| `GEMINI_API_KEY` | *(empty)* | Optional Gemini API key (leave empty for offline regex mode) |
| `GEMINI_MODEL` | *(empty)* | Gemini model identifier (e.g., `gemini-2.5-flash`) |
| `AI_EXTRACTION_ENABLED` | `true` | Set `false` to disable AI calls completely |
| `OCR_BACKEND` | `auto` | `auto`, `tesseract`, `gemini`, or `off` |
| `TESSERACT_CMD` | *(empty)* | Custom path to `tesseract` binary when not on `PATH` |
| `DUE_SOON_DAYS` | `30` | Window before eligibility date tagged `DUE_SOON` |
| `REQUIRE_VERIFIED_SECTIONS` | `false` | When `true`, unverified sections emit `SECTION_UNVERIFIED` review flags |
| `DEMO_MODE` | `true` | Seeds 12 fictional `DEMO-` cases on startup and shows the Demo Mode badge |
| `VITE_API_BASE_URL` | *(empty)* | Frontend API base URL (empty uses same-origin `/api` proxy) |

### 2. Backend setup & run
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend setup & run
```bash
cd frontend
npm ci
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api/*` to `http://127.0.0.1:8000`.

## Running Tests & Checks

### Backend
```bash
cd backend
ruff check .
pytest -q
```
Includes unit, extraction, engine, DB trigger, API routing, and security tests (`backend/tests/security/test_security.py`).

### Frontend
```bash
cd frontend
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

### End-to-End Browser Test
Requires a built `frontend/dist` and a local Chromium/Edge binary:
```bash
cd frontend
npm run test:e2e
```
Drives `/` (Review Queue + keyboard row navigation), `/analyze` (paste, extract, recalculate, save), `/cases/:caseId` (inline `PATCH` edit + audit log), and `/method` against a live `uvicorn` process backed by a temporary SQLite database.

## Docker Build & Run

Multi-stage [`Dockerfile`](Dockerfile) builds `frontend/dist` with Node 22, installs `tesseract-ocr`, `tesseract-ocr-eng`, and `tesseract-ocr-hin` into `python:3.11-slim`, and serves both API and SPA from a single FastAPI container (no PyTorch in the image):

```bash
docker build -t mukti:local .
docker run --rm -p 8000:8000 \
  -e APP_ENV=production \
  -e DEMO_MODE=true \
  -e REQUIRE_VERIFIED_SECTIONS=false \
  -e AI_EXTRACTION_ENABLED=false \
  -e OCR_BACKEND=tesseract \
  mukti:local
```
Verify `http://localhost:8000/api/health` and `http://localhost:8000/`.

## Deploy on Render

1. Confirm CI is green on `main`.
2. In Render Dashboard: **New → Web Service → Blueprint / Docker** connected to this repository (`render.yaml` defines `mukti-undertrial-radar`, `runtime: docker`, `plan: free`, `autoDeploy: true`, `healthCheckPath: /api/health`).
3. Set secret environment variables (`sync: false` in `render.yaml`): `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGINS`, and optional `ACCESS_PASSCODE`.
4. Deploy and open `/api/health` to confirm truthful status chips before sharing the URL.

## Team & Ownership

- **Manish** — Project Lead, architecture, FastAPI entrypoint, extraction & OCR pipeline, frontend UI, CI/deployment, security/E2E verification, docs.
- **Shreesha** — Schemas, SQLModel database & repository, seed data, deterministic BNSS rules engine, cases/meta routes, PDF draft generator.
- **Vaishnavi** — Fictional court-order corpus, evaluation dataset, Kaggle notebook, and primary-source references.

## License & Legal Notice

Built with free/open-source software for SciX. All sample cases are fictional. This software provides decision-support only and does not constitute legal advice.
