# progress.md — live status and memory

Owner: Manish only. Update after EVERY merged slice and every completed phase. Any AI session starts by reading this file.

## Current status
- Current phase: **P6 / P7** (P0, P1, P2, P4, P5 DONE)
- Last checkpoint accepted: CP2 (P2)
- Next slice: P6-a / P6-c (Shreesha) / P7-a (Manish)
- Demo cut line: end of P7 (24 Dec 2026)
- Submission target: 3 Jan 2027 (deadline 5 Jan 2027 11:59 pm)

## Phase status
| Phase | Status | Notes |
|---|---|---|
| P0 | DONE | P0-a, P0-b, P0-c DONE; P0-d PARTIAL (backend health test waits on P0-b merge) |
| P1 | DONE | P1-a, P1-b DONE (Ledger tokens, base components, AppShell, health chips) |
| P2 | DONE | P2-a, P2-b DONE (schemas, SQLModel DB tables, repository, 12 fictional seed cases, idempotent startup seeding) |
| P3 | IN PROGRESS | P3-a, P3-b, P3-c DONE; P3-d (law verification / law-student sign-off) pending |
| P4 | DONE | P4-a, P4-b DONE (regex extractors with spans, magic bytes, pypdf, offline pipeline) |
| P5 | DONE | P5-a, P5-b DONE (Tesseract + Gemini OCR, strict-schema LLM extraction, merge rules, SHA-256 cache) |
| P6 | IN PROGRESS | P6-b DONE (`POST /api/analyze`, `POST /api/calculate`, `slowapi` rate limiting, error mapping) |
| P7 | DONE | P7-a, P7-b, P7-c, P7-d, P7-e DONE (Queue, Analyze, Case Detail, Method & Evidence, 360/768/1280px screenshots — Demo Cut Line reached) |
| P8 | NOT STARTED | |
| P9 | NOT STARTED | |
| P10 | IN PROGRESS | Lead reassignment: Manish covered P10-a (`demo_path.spec.mjs` E2E), P10-b (`test_security.py` 9/10 + audits), P10-c (`ADD-17` a11y pass). Only P6-c PDF escaping test & live PDF download click remain. |
| P11 | IN PROGRESS | `Dockerfile` and `render.yaml` verified (`autoDeploy: true`, `REQUIRE_VERIFIED_SECTIONS=false` until `P3-d`); live Render URL (`DEL-07`) pending human Render setup |
| P12 | NOT STARTED | |

## Verified and unverified external facts
| Fact | Status | How to verify or where it came from |
|---|---|---|
| Antigravity reads a root AGENTS.md | VERIFIED (Dec 2026 search of Antigravity docs) | antigravity.google/docs/rules |
| Freebuff reads a root AGENTS.md (short file, links to docs) | VERIFIED (Codebuff docs search) | codebuff.com/docs/tips/knowledge-files |
| Render free web service: Docker supported, sleeps after 15 min idle, ephemeral disk | VERIFIED (render.com/free, Dec 2026 search) | render.com/free |
| google-genai is the Gemini SDK; AI Studio issues free keys; JSON response schema supported | VERIFIED (Dec 2026 search) | ai.google.dev/gemini-api/docs |
| BNSS Section 479 structure (one-half, one-third, exclusions, 479(2), 479(3)) | VERIFIED from secondary sources; primary text UNVERIFIED | docs/law-rules.md section 1; law student confirms |
| NCRB 75.8% undertrial figure; 951/334 MHA drive; Supreme Court direction | UNVERIFIED primary (press reports) | Vaishnavi checks the NCRB PDF and PIB in P8 |
| Exact package versions (React, Vite, FastAPI, SQLModel, reportlab, pytest, etc.) | VERIFIED (P0/P1 packages) | Recorded below from P0-b to P1-b reports (remaining backend DB/PDF packages recorded on install) |
| Gemini free-tier limits and current Flash model name | UNVERIFIED | Manish reads AI Studio; sets GEMINI_MODEL |
| @fontsource package names; openapi-typescript usage | PARTIAL | @fontsource packages verified in P1-a; openapi-typescript pending P6 |
| Freebuff on native Windows | UNVERIFIED | Shreesha checks codebuff.com/docs; Plan B exists |
| Render free memory limit (community note: 512 MB) | UNVERIFIED | Render dashboard |
| Kaggle free GPU quota | UNVERIFIED | notebook runs on CPU anyway |

## Installed versions (fill in P0)
| Tool or library | Version |
|---|---|
| Python | 3.11.9 (backend venv; Shreesha: 3.13.0) |
| Node | 24.15.0 (npm 11.12.1) |
| FastAPI | 0.167.0 |
| Pydantic | 2.14.4 |
| SQLModel | 0.0.50 |
| Uvicorn | 0.56.0 |
| Starlette | 1.10.0 |
| Pytest | 9.2.0 |
| Ruff | 0.17.7 |
| slowapi | 0.1.10 |
| tzdata | 2026.6 |
| pytesseract | 0.3.13 |
| pypdf | 7.3.1 |
| pypdfium2 | 5.15.2 |
| python-multipart | 0.0.34 |
| google-genai | 3.9.0 |
| React | 19.3.1 |
| React Router DOM | 7.18.7 |
| Vite | 6.4.6 |
| Vitest | 5.1.2 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 3.4.19 |
| lucide-react | 1.90.0 |
| @fontsource/source-serif-4 | 5.3.2 |
| @fontsource/ibm-plex-sans | 5.3.1 |
| @fontsource/ibm-plex-mono | 5.3.2 |

## Important decisions
See docs/decisions.md (DEC-01 to DEC-13).

## Known bugs and issues
None yet.

## Change log after each phase
Format: `YYYY-MM-DD — Pn — what changed — evidence link`.
- 2026-12-11 — P0 — Repo structure, backend skeleton + `/api/health`, frontend Vite+React+Tailwind scaffold, `Dockerfile`, `render.yaml`, CI workflow — `reports/manish/P0-b.md`, `reports/manish/P0-c.md`, `reports/shreesha/P0-d.md`
- 2026-12-11 — P1 — The Ledger design tokens, `@fontsource` typography, 14 base components, `AppShell`, live health footer chips, doodle empty states — `reports/manish/P1-a.md`, `reports/manish/P1-b.md`
- 2026-12-11 — P4 — Deterministic offline regex extractors with evidence spans, magic-byte file detection, pypdf text-layer extraction, and offline extract_case pipeline — `reports/manish/P4-a.md`, `reports/manish/P4-b.md`
- 2026-12-11 — P5 — Tesseract (`eng+hin`) + Gemini vision OCR, strict-schema Gemini `llm_extract` with SHA-256 cache, field-by-field merge, and untrusted-text safety tests — `reports/manish/P5-a.md`, `reports/manish/P5-b.md`
- 2026-12-13 — P2-a — Canonical `schemas.py`, SQLModel DB tables + immutable `audit_log` triggers, and extraction contract sync — `reports/shreesha/P2-a.md`, `reports/manish/p2a-contract-sync.md`
- 2026-12-14 — P3-a / P3-b & P6-b — Offence-section law table (`sections.json`), `calculate_eligibility` core, `POST /api/analyze` & `POST /api/calculate`, `slowapi` rate limiting, and centralized error mapping — `reports/shreesha/P3-a.md`, `reports/shreesha/P3-b.md`, `reports/manish/P6-b.md`
- 2026-12-16 — P3-c, P2-b & Startup Seed — `NEEDS_REVIEW`/provisional/max-term review tests (`test_review.py`), 12 fictional demo seed cases (`seed_cases.json`), repository (`repository.py`), and idempotent FastAPI startup `lifespan` seeding — `reports/shreesha/P3-c.md`, `reports/shreesha/P2-b.md`, `reports/manish/p2b-seed-startup.md`
- 2026-12-31 — P7-b (part 1) — Typed API client, `DetentionTimeline` SVG (`ADD-01`), `EligibilityPanel` (`SRC-25`), and human-in-the-loop `/analyze` workspace (`ADD-05`) — `reports/manish/P7-b-analyze.md`
- 2026-12-31 — P7 — Completed Review Queue (`/`), Case Detail (`/cases/:caseId`), Method & Evidence (`/method`), and responsive verification at 360/768/1280px (`SRC-23`, `SRC-25`, `ADD-07`, `ADD-10`, `DSN-06`) — `reports/manish/P7-complete.md`
- 2026-12-31 — P10 — Lead reassignment: Manish completed security test suite (9/10 executable, item 5 blocked by P6-c), `npm audit --omit=dev` (0 vulns), `pip-audit` report, skip-to-content a11y fix (`ADD-17`), and live headless Edge E2E demo path (`ADD-18`) — `reports/manish/P10.md`
- 2026-12-31 — P11 & P12 docs — Finalized `render.yaml`, verified `Dockerfile` + production-mode SPA smoke test, completed `README.md` (`DEL-01`), `docs/system-design.md` (`DEL-02`), and `docs/demo-script.md` (`DEL-03`) — `reports/manish/P11-docs.md`
- 2027-01-02 — FIX-1 — Truthful `ai.status` requiring both key and model in `/api/health`, `Load sample order` button + zero-sections and `415` guidance on `/analyze`, and live `GET /api/cases/{case_id}/application.pdf` verification after `P6-c` merge — `reports/manish/fix-1.md`
- 2027-01-02 — STORY-1 — Built 6-scene 4-layer 3D scroll-telling `/story` route with hinged prison gates, damped `requestAnimationFrame` physics, reduced-motion fallback, and `"Story"` first in top nav — `reports/manish/story-1.md`
- 2027-01-02 — UI-1 & P6-e sync — Cool deck palette in `tokens.css`, blurred decorative circles (no gradients), dark navy Method hero band, live `source_url` links, `case_id` format helper & `422` guidance, and `docs/api.md` / `docs/design.md` (`D-03`) sync — `reports/manish/ui-1.md`

## Rule
This file must be updated every time a slice is merged and every time a phase is completed, so the next AI session does not repeat work or get confused. If this file disagrees with the code, fix this file in the same PR.
