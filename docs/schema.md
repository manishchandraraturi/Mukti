# schema.md — DATA

Owner: Manish. Implemented by Shreesha (backend/app/db). Names are canonical.

## 1. Conventions and principles
- SQLite. IDs are UUID4 strings. Dates are ISO `YYYY-MM-DD` text; timestamps are ISO 8601 UTC text. Booleans are integers 0/1; unknown boolean = NULL.
- **Results are never stored as truth.** `cases` stores inputs only. EligibilityResult is computed at read time with today's date (days overdue changes every day). `audit_log` stores immutable snapshots (inputs, outputs, engine version, as-of date).
- Single-tenant, no users (assumption A-01). `actor` in the audit log is the text `demo-user`.
- Table names: `cases`, `source_documents`, `audit_log`. Status values: `OVERDUE`, `DUE_SOON`, `NOT_YET`, `NEEDS_REVIEW`, `NOT_ELIGIBLE` (only appear in API output and audit snapshots, not as a column).

## 2. DDL
```sql
CREATE TABLE source_documents (
  id             TEXT PRIMARY KEY,
  filename       TEXT NOT NULL,
  mime           TEXT NOT NULL,
  sha256         TEXT NOT NULL UNIQUE,
  size_bytes     INTEGER NOT NULL CHECK (size_bytes > 0),
  extracted_text TEXT NOT NULL,
  extraction_json TEXT NOT NULL,           -- ExtractionResult without text
  ocr_backend    TEXT,
  llm_model      TEXT,
  created_at     TEXT NOT NULL
);

CREATE TABLE cases (
  id                     TEXT PRIMARY KEY,
  case_id                TEXT NOT NULL UNIQUE,      -- human case number, e.g. DEMO-0001
  accused_alias          TEXT NOT NULL,
  court                  TEXT,
  fir_number             TEXT,
  sections_json          TEXT NOT NULL,             -- JSON array of {act, section}, at least 1
  detention_start_date   TEXT NOT NULL,
  first_time_offender    INTEGER CHECK (first_time_offender IN (0,1)),
  delay_by_accused_days  INTEGER NOT NULL DEFAULT 0 CHECK (delay_by_accused_days >= 0),
  other_cases_pending    INTEGER CHECK (other_cases_pending IN (0,1)),
  is_demo                INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1)),
  source_document_id     TEXT REFERENCES source_documents(id),
  reviewed               INTEGER NOT NULL DEFAULT 0 CHECK (reviewed IN (0,1)),
  created_at             TEXT NOT NULL,
  updated_at             TEXT NOT NULL
);
CREATE INDEX idx_cases_start ON cases(detention_start_date);

CREATE TABLE audit_log (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  case_ref       TEXT NOT NULL,                      -- cases.id (kept even if the case is deleted)
  event          TEXT NOT NULL CHECK (event IN ('CREATED','EDITED','CALCULATED','APPLICATION_GENERATED','REVIEWED')),
  actor          TEXT NOT NULL DEFAULT 'demo-user',
  payload_json   TEXT NOT NULL,                      -- inputs and EligibilityResult snapshot
  engine_version TEXT NOT NULL,
  as_of_date     TEXT NOT NULL,
  created_at     TEXT NOT NULL
);
CREATE INDEX idx_audit_case ON audit_log(case_ref);

CREATE TRIGGER audit_log_no_update BEFORE UPDATE ON audit_log
BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END;
CREATE TRIGGER audit_log_no_delete BEFORE DELETE ON audit_log
BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END;
```

## 3. Integrity rules (each has a test requirement)
| Rule | Enforced in | Test |
|---|---|---|
| `case_id` unique | DB UNIQUE + API 409 `CASE_EXISTS` | duplicate insert fails |
| `delay_by_accused_days >= 0` | DB CHECK + Pydantic | negative rejected in both layers |
| Boolean columns only 0/1/NULL | DB CHECK | value 2 rejected |
| At least one section | Pydantic (min length 1) + API 422 | empty list rejected |
| `detention_start_date` not in the future | API validation (`FUTURE_START_DATE`) | future date rejected |
| `audit_log` immutable | DB triggers | UPDATE and DELETE abort |
| Source file stored once per hash | UNIQUE sha256 | same file twice returns the same id |
| Only demo cases deletable | API check on `is_demo` | deleting a non-demo case returns 403 `NOT_DEMO_CASE` |

## 4. Seed and demo data rules
- `backend/data/seed_cases.json`: exactly 12 fictional cases, every row `"is_demo": true`, case ids `DEMO-0001` to `DEMO-0012`, aliases like "Accused A (fictional)". Cover all five statuses at least once and each NEEDS_REVIEW reason at least once.
- Seed loads only when `DEMO_MODE = true` and the `cases` table is empty. Never mixed with real data (there is none).
- Because Render free storage is ephemeral, the app reseeds on every start.

## 5. Offence-section law table (`backend/data/sections.json`)
System of record for maximum punishments. Reviewed in git diffs.
```json
{
  "schema_version": 1,
  "sections": [
    {
      "act": "IPC",
      "section": "379",
      "title": "Theft",
      "max_term": { "years": 3, "months": 0, "days": 0 },
      "life_or_death_option": false,
      "source_url": "https://www.indiacode.nic.in/...",
      "verified": false,
      "verified_by": null,
      "verified_on": null,
      "notes": "starter value, MUST be verified against the official text"
    }
  ],
  "ipc_to_bns": { "379": "303(2)" }
}
```
Rules: `max_term` is required unless `life_or_death_option` is true. `life_or_death_option` is true when death or life imprisonment is one of the punishments the section allows. `source_url` is required. `verified` stays false until a human opens the official text and confirms the term (`verified_by`, `verified_on` filled). The loader fails loudly on any row that breaks these rules. Starter entries are written from memory by the first agent and **all start as `verified: false`**; no section may be used in the corpus or the demo until verified (`manual check before the demo` checks this).
Cross-check only: public datasets exist that map IPC to BNS and list IPC sections (for example the comparative-table datasets on Hugging Face and the IEEE DataPort transition mapping dataset; quality **UNVERIFIED**). Use them to spot mistakes, never as the source; the official text wins.
Note on BNS 303(2) (theft): the term differs for repeat offenders; use IPC 379 style single-term sections in the corpus first, and record such nuances in `notes`.

## 6. Corpus ground truth (`corpus/ground_truth.csv`)
Columns (exact, in this order): `file, order_type, holdout, case_id, accused_alias, sections, max_term_days, detention_start_date, first_time_offender, delay_by_accused_days, other_cases_pending, as_of_date, expected_status, expected_eligible_date`.
- `order_type`: `typed_en`, `hindi`, `scanned`. `holdout`: `true` or `false`. `sections`: semicolon-separated like `IPC 379;IPC 506`. Booleans: `true`, `false` or empty for unknown. `as_of_date` is fixed per corpus (2026-12-05) so results do not drift.
- Expected values are worked out by hand or in a spreadsheet, never by running Mukti.
- Every order file begins with the line `FICTIONAL SAMPLE`.
