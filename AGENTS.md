# AGENTS.md — rules for every coding agent (Antigravity, Freebuff, Claude, Gemini, anything else)

This is the single source of rules. `CLAUDE.md` and `GEMINI.md` only point here. Read it fully before every task. Keep it open. If a task prompt conflicts with this file or the docs, **the docs win**; report the conflict.

## 1. Read order (every task)
1. This file. 2. `docs/progress.md` (state). 3. `docs/phases.md`, only your slice. 4. The docs your prompt names (cite `file section`). 5. Your rows in `docs/SPEC_CHECKLIST.md`. 6. Your person file `docs/team/<NAME>.md`.
Project in one line: **Mukti** reads a court order, computes the BNSS Section 479 date, shows its working, ranks cases by days overdue, drafts the Section 479(3) application. A human decides. All data fictional.

## 2. Honesty protocol
- Never say something works without **raw command output** (last ~30 lines), test names, or a screenshot path.
- Banned words about finished work: `should`, `probably`, `mock`, `placeholder`, `for now`, `TODO`.
- No fake data in runtime code. Demo data lives only in seed files and is labelled `is_demo`.
- Failing tests are reported, never weakened, skipped or deleted.
- Unfinished work is reported in CAPITALS: `SPEC GAP: <ID> — <WHAT> — <WHY>`.
- Never invent a library, function, file, endpoint, law section or number. If unsure: read the official docs, or STOP and ask.
- Unknown values are `null`, `not_configured` or `NEEDS_REVIEW`, never guesses.

## 3. Spec fidelity
Build every requirement ID of your slice (see `docs/phases.md`). Use exact names from `docs/architecture.md` (statuses `OVERDUE DUE_SOON NOT_YET NEEDS_REVIEW NOT_ELIGIBLE`; tables `cases source_documents audit_log`; routes in section 12; env vars in section 9). UI comes only from `docs/design.md`.

## 4. Working method
Restate the task in 2 lines. Work in small vertical pieces. Test as you go. No unrelated refactors. One slice per prompt, about ten files or fewer. If anything is unclear: stop and ask.

## 5. Tech rules
Fixed stack (docs/architecture.md section 2). Adding a library needs a line in `docs/decisions.md` (ask Manish) and a version recorded in `docs/progress.md`.
**Forbidden:** other UI kits (Material UI, Bootstrap, Chakra, Ant, shadcn defaults), CDN-loaded fonts or scripts, TypeScript `any`, reading `process.env`/`os.environ` outside `config.py`, string-built SQL, calling third-party APIs from the browser, committing secrets, real prisoner data, auto-filing or contacting anyone, PyTorch/transformers in the deployed image, editing `contracts/openapi.json` by hand, creating `PRD.md`, `ARCHITECTURE.md`, `TASKS.md` or any doc outside the docs allow-list.

## 6. Code conventions
Python: ruff-clean, type hints, snake_case, Pydantic models for every boundary, files ≤ 300 lines, functions ≤ 50 lines. TypeScript: strict, PascalCase components, one component per file, files ≤ 300 lines. Comments explain **why**. Validate at every boundary. Return explicit results; never swallow exceptions.

## 7. Errors and UI rules
Read the whole error, find the root cause, fix it without breaking other things, add a test, log it properly. Error shape and codes: `docs/api.md` section 3.
UI: tokens only (no hex in components), every screen has loading, empty and error states, no dead buttons, accessibility rules in design.md section 9, screenshots into `evidence/<phase>/`.

## 8. Commands (paste raw output into the report)
```
cd backend && pip install -r requirements.txt && ruff check . && pytest -q
cd backend && python -m app.export_openapi
cd frontend && npm ci && npm run lint && npm run typecheck && npm test && npm run build
```
## 9. Mandatory REPORT format (save as `reports/<name>/<slice>.md` AND paste into the PR description)
```
# REPORT
PHASE/SLICE: <e.g. P3 / P3-b>   OWNER: <name>
TASK: <one line>
STATUS: DONE | PARTIAL | BLOCKED
BRANCH: <name> · PR: <url or none> · LAST COMMIT: <short hash> · PUSHED: yes|no (paste git push result)

## 1. What I built (plain English, 10 lines or fewer)
## 2. Files changed | Path | New/Modified | Why |
## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
## 4. SPEC GAPS (CAPITALS) — NONE only if truly none
## 5. Commands run (RAW output, last ~30 lines each)
## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
## 7. Acceptance criteria from docs/phases.md  [x]/[ ] each with evidence
## 8. Deviations from docs or prompt (or NONE)
## 9. Assumptions (or NONE)
## 10. Env vars, accounts or actions needed from a human (names only)
## 11. Known issues, risks, unsure points
## 12. Suggestions (not implemented)
## 13. Next suggested slice
```
Write `NONE` or `N/A` where a section does not apply. A report missing a section, or giving summaries instead of raw output, is rejected.

## 10. Folders and ownership
| Path | Owner | Everyone else |
|---|---|---|
| `docs/**`, `tools/**`, `contracts/**`, `.github/**`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `Dockerfile`, `render.yaml`, `backend/app/main.py`, `config.py`, `api/routes_health.py`, `api/routes_analyze.py`, `backend/app/extraction/**`, `frontend/**` | Manish | read only |
| `backend/app/schemas.py`, `engine/**`, `db/**`, `pdf/**`, `eval/**`, `api/routes_cases.py`, `api/routes_meta.py`, `backend/data/**`, tests for those | Shreesha | read only |
| `corpus/**`, `evaluation/results.md`, `kaggle/**` | Vaishnavi | read only |
| `reports/<name>/**`, `evidence/<phase>/**` | each person, own name only | never touch another person's folder |
| `backend/requirements.txt` | shared, append-only, alphabetical; on a merge conflict keep both lines | |
| `scratch/` | git-ignored; put every AI scratch file, draft doc or plan here | |
Allowed cross-owner edits are only those in `docs/team-workflow.md` section 4. **Nobody except Manish edits `docs/`.** If your AI wants to write a PRD, plan, notes or summary, it goes in `scratch/`.

## 11. Git rules (team)
Never push to `main`. One branch per slice named `<area>/<slice-id>` (for example `engine/P3-b`). Small commits with conventional messages (`feat:`, `fix:`, `test:`, `chore:`). `git pull` before you start. Push the branch and open a Pull Request with the REPORT in the description. CI must be green; Manish merges. Never force-push. Never create or change the remote. Stop if no remote is set. Never commit `.env`.

## 12. STOP conditions
Stop and write `BLOCKED: <what> — <need> — <done so far>` when: a key or account is missing, the docs are ambiguous or contradict each other, a vendor API differs from the docs, a change is destructive, you are asked to edit a folder you do not own, or two attempts to fix the same failure did not work.

## 13. Tool notes
- **Antigravity:** read `docs/design.md` and compare screenshots side by side; keep plans short; do not "improve" the design; stop hanging commands after 2 minutes; it loads this file automatically.
- **Freebuff:** it reads only this root file (up to about 64 KB) and opens the docs when you name them; name the exact file and section in your prompt. If a command cannot run in your shell, paste the exact error in REPORT section 5 and stop.
- **Claude (free chat) and Gemini chat:** they cannot see the repo. Paste only the files the task needs, ask them for complete files, then save the files yourself.
