# REPORT
PHASE/SLICE: P2 / P2-a   OWNER: Shreesha
TASK: schemas.py contract and DB models for cases, source_documents, audit_log.
STATUS: PARTIAL
BRANCH: db/P2-a · PR: none · LAST COMMIT: not committed by the agent · PUSHED: no (Shreesha commits and opens the PR)

## 1. What I built (plain English, 10 lines or fewer)
`backend/app/schemas.py` now holds the whole data contract from docs/architecture.md section 6: Act, Status, Threshold, ReasonCode, SectionRef, CaseInput, Reason, WorkingStep, EligibilityResult, CaseRecord, CaseView, EvidenceSpan, ExtractedField, ExtractionResult and `ENGINE_VERSION = "mukti-rules-1.0.0"`.
`CaseInput.sections` needs at least one section, and `delay_by_accused_days` must be 0 or more.
The future-start-date check is NOT in schemas.py. docs/schema.md section 3 puts it in the API as FUTURE_START_DATE.
`backend/app/db/models.py` has three SQLModel tables that mirror the DDL of docs/schema.md section 2: same table names, column names, CHECK constraints, UNIQUE columns, the foreign key, idx_cases_start and idx_audit_case.
`backend/app/db/session.py` builds the engine, makes a session for each request, creates the tables, and creates the two audit_log triggers (no UPDATE, no DELETE). It reads the URL only from `app.config.get_settings()`.
`config.py` offers `database_url` (env `DATABASE_URL`, default `sqlite:///./backend/data/mukti.db`), plus `app_env`, `log_level`, `cors_origins`, `demo_mode` and the AI/OCR settings. session.py uses only `database_url`, and tests pass their own URL.
`sqlmodel` is added to `backend/requirements.txt` in alphabetical order. Installed version: **sqlmodel 0.0.50** with **SQLAlchemy 2.1.10**.
20 new tests in `backend/tests/db`; the full backend suite is 48 passed, 1 skipped.
Ruff is clean. The generated SQLite DDL was compared with the doc (section 5).
I did not run git add, commit or push, and did not touch `.freebuff`.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| backend/app/schemas.py | New | The contract, docs/architecture.md section 6 |
| backend/app/db/__init__.py | New | Makes `app.db` a package |
| backend/app/db/models.py | New | SQLModel tables for the DDL of docs/schema.md section 2 |
| backend/app/db/session.py | New | Engine, `get_session()`, `init_db()`, audit triggers, FK pragma |
| backend/requirements.txt | Modified | Appended `sqlmodel` (alphabetical, one line) |
| backend/tests/db/conftest.py | New | Isolated temporary SQLite file per test |
| backend/tests/db/test_models.py | New | DB integrity tests (section 3 rules) |
| backend/tests/db/test_schemas.py | New | Pydantic boundary tests |

## 3. Requirement IDs
| ID | Status | Evidence (file:line, test name, screenshot) |
|---|---|---|
| none (enabling work) | N/A | docs/phases.md "P2-a — schemas.py contract and DB models": "Requirement IDs: none" |
| Task: names and types match docs/schema.md and docs/architecture.md | DONE | backend/app/schemas.py:1-143; DDL dump in section 5; the contract names and the 5 statuses and 8 reason codes match section 6 |
| Task: `pytest tests/db` passes | DONE | `20 passed` in section 5 |

## 4. SPEC GAPS (CAPITALS)
SPEC GAP: P2-a-CONTRACT-DUPLICATE — TWO DEFINITIONS OF `ExtractionResult` AND `ExtractedField` — `backend/app/extraction/pipeline.py:30` and `backend/app/extraction/regex_extract.py:74` define their own copies instead of importing `backend/app/schemas.py`, which docs/architecture.md section 6 names as the contract. Those files belong to Manish, so I did not edit them. Manish needs to import from `app.schemas` in P4/P5, or the contract will drift.

## 5. Commands run (RAW output, last ~30 lines each)

Install of the new dependency:

```
Successfully installed SQLAlchemy-2.1.10 annotated-types-0.8.0 pydantic-2.14.4 pydantic-core-2.50.5 sqlmodel-0.0.50 typing-extensions-4.16.0 typing-inspection-0.4.5
--- version ---
0.0.50
```

`python -m ruff check .` and `python -m pytest tests/db -q`:

```
All checks passed!
RUFF_EXIT=0
20 passed, 1 warning in 0.84s
PYTEST_EXIT=0
```

`python -m pytest tests -q` (full backend suite):

```
48 passed, 1 skipped, 1 warning in 6.01s
PYTEST_EXIT=0
```

Generated SQLite schema, read from `sqlite_master` after `init_db()`:

```
CREATE TABLE cases (
	id TEXT NOT NULL,
	case_id TEXT NOT NULL,
	accused_alias TEXT NOT NULL,
	court TEXT,
	fir_number TEXT,
	sections_json TEXT NOT NULL,
	detention_start_date TEXT NOT NULL,
	first_time_offender INTEGER,
	delay_by_accused_days INTEGER DEFAULT 0 NOT NULL,
	other_cases_pending INTEGER,
	is_demo INTEGER DEFAULT 0 NOT NULL,
	source_document_id TEXT,
	reviewed INTEGER DEFAULT 0 NOT NULL,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL,
	PRIMARY KEY (id),
	CONSTRAINT ck_cases_first_time_offender_bool CHECK (first_time_offender IN (0, 1)),
	CONSTRAINT ck_cases_delay_by_accused_days_non_negative CHECK (delay_by_accused_days >= 0),
	CONSTRAINT ck_cases_other_cases_pending_bool CHECK (other_cases_pending IN (0, 1)),
	CONSTRAINT ck_cases_is_demo_bool CHECK (is_demo IN (0, 1)),
	CONSTRAINT ck_cases_reviewed_bool CHECK (reviewed IN (0, 1)),
	UNIQUE (case_id),
	FOREIGN KEY(source_document_id) REFERENCES source_documents (id)
)
CREATE TABLE audit_log (
	id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
	case_ref TEXT NOT NULL,
	event TEXT NOT NULL,
	actor TEXT DEFAULT 'demo-user' NOT NULL,
	payload_json TEXT NOT NULL,
	engine_version TEXT NOT NULL,
	as_of_date TEXT NOT NULL,
	created_at TEXT NOT NULL,
	CONSTRAINT ck_audit_log_event CHECK (event IN ('CREATED', 'EDITED', 'CALCULATED', 'APPLICATION_GENERATED', 'REVIEWED'))
)
CREATE TRIGGER audit_log_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END
CREATE TRIGGER audit_log_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is immutable'); END
CREATE INDEX idx_audit_case ON audit_log (case_ref)
CREATE INDEX idx_cases_start ON cases (detention_start_date)
```

Test names (`python -m pytest tests/db -v`, tail):

```
tests/db/test_models.py::test_duplicate_case_id_fails PASSED             [ 10%]
tests/db/test_models.py::test_negative_delay_rejected PASSED             [ 15%]
tests/db/test_models.py::test_boolean_column_rejects_value_two[first_time_offender] PASSED [ 20%]
tests/db/test_models.py::test_boolean_column_rejects_value_two[other_cases_pending] PASSED [ 25%]
tests/db/test_models.py::test_boolean_column_rejects_value_two[is_demo] PASSED [ 30%]
tests/db/test_models.py::test_boolean_column_accepts_null PASSED         [ 35%]
tests/db/test_models.py::test_same_sha256_twice_fails PASSED             [ 40%]
tests/db/test_models.py::test_zero_size_document_rejected PASSED         [ 45%]
tests/db/test_models.py::test_audit_log_update_aborts PASSED             [ 50%]
tests/db/test_models.py::test_audit_log_delete_aborts PASSED             [ 55%]
tests/db/test_models.py::test_audit_log_rejects_unknown_event PASSED     [ 60%]
tests/db/test_schemas.py::test_engine_version_constant PASSED            [ 65%]
tests/db/test_schemas.py::test_empty_sections_rejected PASSED            [ 70%]
tests/db/test_schemas.py::test_negative_delay_rejected PASSED            [ 75%]
tests/db/test_schemas.py::test_unknown_values_stay_null PASSED           [ 80%]
tests/db/test_schemas.py::test_unknown_act_rejected PASSED               [ 85%]
tests/db/test_schemas.py::test_future_start_date_is_allowed_here PASSED  [ 90%]
tests/db/test_schemas.py::test_case_record_defaults PASSED               [ 95%]
tests/db/test_schemas.py::test_extraction_result_missing_field_confidence_zero PASSED [100%]
```

Line counts (AGENTS.md section 6, files ≤ 300):

```
143 app/schemas.py
  1 app/db/__init__.py
120 app/db/models.py
 88 app/db/session.py
 28 tests/db/conftest.py
167 tests/db/test_models.py
102 tests/db/test_schemas.py
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
I ran the DDL dump above on a temporary database made by `init_db()`. I saw three tables, two indexes and two triggers. The column names, CHECK constraints, UNIQUE columns and indexes match docs/schema.md section 2.
`PRAGMA foreign_keys=ON` is set on every SQLite connection in `make_engine()`, so the `source_document_id` foreign key is enforced.
No UI applies to this slice, so no screenshots.

## 7. Acceptance criteria from docs/phases.md
- [x] Names and types match docs/schema.md and docs/architecture.md exactly. — The DDL dump in section 5 matches section 2 line by line, except `cases.id` which is `TEXT NOT NULL` instead of `TEXT` (stricter, see section 8). The models in `schemas.py` match section 6 name for name.
- [x] `pytest tests/db` passes. — `20 passed` with raw output in section 5.
- [ ] Open a PR EARLY (Checkpoint CP2). — Not done. Shreesha asked for no commit and no push; he opens the PR.

## 8. Deviations from docs or prompt
`cases.id` is declared `TEXT NOT NULL` where the doc says `id TEXT PRIMARY KEY`. SQLModel always marks a primary key NOT NULL. The table behaves the same, and every id is always set.
The 0/1 boolean columns are typed `int | None` in models.py, not `bool`, because docs/schema.md section 2 says INTEGER. The bool conversion belongs to the repository in P2-b.
`extraction_json` is a plain TEXT column as the DDL says. The doc comment "ExtractionResult without text" is a rule for the writer in P2-b, not a column change.
`sections_json` is TEXT, not a separate table, as the DDL says.

## 9. Assumptions
`pytest` and `ruff` were not installed on this machine, so I ran `pip install -r backend/requirements.txt` to get them. That also upgraded fastapi and starlette. pip printed one dependency conflict warning about the global `streamlit` package, which this project does not use.
Tests use a temporary file database per test (not `:memory:`), so each connection sees the same schema and triggers.
`init_db()` is safe to call more than once: tables use `create_all` and triggers use `IF NOT EXISTS`.

## 10. Env vars, accounts or actions needed from a human (names only)
None. `DATABASE_URL` has a working default. Shreesha commits and opens the PR; Manish merges.

## 11. Known issues, risks, unsure points
The duplicate contract in `backend/app/extraction` (section 4) is the main risk. Until Manish imports `app.schemas`, the extraction output is not checked against this contract.
`sqlmodel 0.0.50` is new in `requirements.txt`. AGENTS.md section 5 wants a line in docs/decisions.md for a new library. That file belongs to Manish, so I did not edit it.
`pytest tests/db` prints one `PytestRemovedIn10Warning` from the anyio plugin. It is not from this code.
The full suite has 1 skipped test. It is not mine and was already skipped.

## 12. Suggestions (not implemented)
Manish adds a decision entry for sqlmodel and records version 0.0.50 in docs/progress.md.
Manish changes `backend/app/extraction/*` to import `ExtractionResult` and `ExtractedField` from `app.schemas` and delete the local copies.

## 13. Next suggested slice
P2-b: `backend/data/seed_cases.json` (12 fictional cases, `is_demo: true`, all five statuses), `backend/app/db/seed.py`, `backend/app/db/repository.py` with the bool/JSON conversion, and the trigger tests that already exist here.
