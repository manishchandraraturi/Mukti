# decisions.md — DECISIONS

Owner: Manish. Add a row for every new library, stack change or product decision. Format: ID, date, decision, why, source.
| ID | Date | Decision | Why | Source |
|---|---|---|---|---|
| DEC-01 | 2026-12-05 | React + Vite + FastAPI instead of Streamlit | Distinct, controllable design; real web app; typed contract | Team choice after Stage 1 deck |
| DEC-02 | 2026-12-05 | Contested or unknown legal situations return NEEDS_REVIEW, not NOT_ELIGIBLE | Section 479(2) wording ("more than one offence or multiple cases") is read differently by courts and commentators | docs/law-rules.md section 4 (LiveLaw, Bar & Bench, Karnataka HC report) |
| DEC-03 | 2026-12-05 | The generated application is a Section 479(3) application by the Jail Superintendent | The law places that duty on the Superintendent | docs/law-rules.md section 1 |
| DEC-04 | 2026-12-05 | OCR = Tesseract (eng+hin) with Gemini vision fallback; no EasyOCR/PyTorch | Free-host memory limits; Tesseract works offline | docs/deployment.md |
| DEC-05 | 2026-12-05 | Results computed at read time; audit_log stores immutable snapshots | Days overdue change daily; auditability | docs/schema.md section 1 |
| DEC-06 | 2026-12-05 | SQLite with reseed on start | Free hosting has an ephemeral filesystem | Render free-tier docs |
| DEC-07 | 2026-12-05 | docs/ is owned by Manish; each person reports in reports/<name>/; AI scratch files go in scratch/ (git-ignored) | Three people with identical AI doc templates would collide | docs/team-workflow.md |
| DEC-08 | 2026-12-05 | Analysis runs in one request; split into upload and poll only if the host times out | Simpler; typical run under 20 s | docs/architecture.md section 14 |
| DEC-09 | 2026-12-11 | Add slowapi for FastAPI rate limiting | Protect public endpoints (especially /api/analyze) from abuse on free-tier hosting | docs/architecture.md section 2, docs/security.md |
| DEC-10 | 2026-12-11 | Add pypdfium2 to render scanned PDF pages for Tesseract OCR | Pure Python wheel with no external poppler binary dependency on Windows or Linux Docker | docs/architecture.md section 7, docs/deployment.md |
| DEC-11 | 2026-12-13 | SQLModel 0.0.50 added to backend/requirements.txt | Selected in docs/architecture.md section 2 as the SQLite ORM + Pydantic boundary layer for cases, source_documents, and audit_log | docs/architecture.md section 2 & PR #8 |
| DEC-12 | 2026-12-14 | tzdata added to backend/requirements.txt | Required by Python ZoneInfo("Asia/Kolkata") on Windows hosts for IST date calculations | docs/architecture.md section 8 & PR #11 |
| DEC-13 | 2026-12-14 | python-multipart added to backend/requirements.txt | Required by FastAPI/Starlette for multipart/form-data file uploads on POST /api/analyze | docs/api.md section 4 & P6-b |
| DEC-14 | 2026-12-30 | Temporary --ignore-vuln CVE-2026-137940 added to pip-audit in .github/workflows/ci.yml | Pillow 13.0.0 (pulled in via pytesseract) has CVE-2026-137940 with no fix version available; must be rechecked before release | pip-audit output & .github/workflows/ci.yml |
| DEC-15 | 2026-12-30 | Frontend CI audit runs npm audit --omit=dev --audit-level=high | parse5 alerts come through jsdom, which is test-only (devDependencies) and does not ship to production | .github/workflows/ci.yml & frontend/package.json |

## What changed since the idea submission (copy into the Stage 2 document)
- Streamlit dashboard became a React web app (DEC-01).
- "Pending cases means not eligible" became a NEEDS_REVIEW flag (DEC-02).
- "Draft bail application" became a Section 479(3) application by the Jail Superintendent (DEC-03).
- Tesseract and Gemini vision replaced EasyOCR (DEC-04).
