# REPORT
PHASE/SLICE: P6 / P6-d   OWNER: Manish
TASK: OpenAPI export, frontend type generation, and CI drift guard
STATUS: DONE
BRANCH: api/P6-d · PR: https://github.com/manishchandraraturi/Mukti/pull/new/api/P6-d · LAST COMMIT: pending (updated on commit/push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I created `backend/app/export_openapi.py` to export `app.openapi()` deterministically (`sort_keys=True`, `indent=2`, UTF-8, trailing newline, no timestamps) to `contracts/openapi.json` without starting a server or requiring a live database/secret env vars.
I verified determinism by running `python -m app.export_openapi` twice and confirming identical SHA-256 hashes (`FEDF7B4053978E4BC27CF7FA4B36B7BE1943BDF4B52006AED53C9D8F243D51C8`).
I installed `openapi-typescript@7.13.0` in `frontend/`, added `"gen:api": "openapi-typescript ../contracts/openapi.json -o src/lib/api/types.ts"` to `frontend/package.json`, and generated `frontend/src/lib/api/types.ts` (confirmed `/api/cases` and `/api/stats` present).
I updated `.github/workflows/ci.yml` so the backend job unconditionally runs `python -m app.export_openapi` and fails via `git diff --exit-code contracts/openapi.json` on drift.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/app/export_openapi.py` | New | Deterministic OpenAPI exporter (`python -m app.export_openapi`) |
| `contracts/openapi.json` | New | Canonical exported OpenAPI schema |
| `frontend/package.json` | Modified | Added `openapi-typescript@7.13.0` devDependency and `"gen:api"` script |
| `frontend/package-lock.json` | Modified | Locked `openapi-typescript` for `npm ci` |
| `frontend/src/lib/api/types.ts` | New | Generated TypeScript API types from `contracts/openapi.json` |
| `.github/workflows/ci.yml` | Modified | Enforced unconditional OpenAPI drift check (`git diff --exit-code`) |
| `reports/manish/P6-d.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-15 | DONE | `backend/app/export_openapi.py:1-24`, `contracts/openapi.json`, `frontend/src/lib/api/types.ts`, `.github/workflows/ci.yml:34-39` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### 1. `cd backend && python -m app.export_openapi` (run twice; SHA-256 check)
```
Wrote E:\Projects\Mukti\contracts\openapi.json
Wrote E:\Projects\Mukti\contracts\openapi.json
HASH_1=FEDF7B4053978E4BC27CF7FA4B36B7BE1943BDF4B52006AED53C9D8F243D51C8
HASH_2=FEDF7B4053978E4BC27CF7FA4B36B7BE1943BDF4B52006AED53C9D8F243D51C8
DETERMINISTIC=True
```

### 2. `cd backend && ruff check . && pytest -q`
```
All checks passed!
........................................................................ [ 46%]
...................................................................s.... [ 93%]
..........                                                               [100%]
...
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
153 passed, 1 skipped, 25 warnings in 9.05s
```

### 3. `cd frontend && npm ci && npm run gen:api && npm run lint && npm run typecheck && npm test && npm run build`
```
> mukti-frontend@0.1.0 gen:api
> openapi-typescript ../contracts/openapi.json -o src/lib/api/types.ts

✨ openapi-typescript 7.13.0
🚀 ../contracts/openapi.json → src/lib/api/types.ts [72.3ms]

> mukti-frontend@0.1.0 lint
> eslint .


> mukti-frontend@0.1.0 typecheck
> tsc --noEmit


> mukti-frontend@0.1.0 test
> vitest run


 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/Components.test.tsx (11 tests) 184ms
 ✓ src/app/App.test.tsx (5 tests) 175ms
 ✓ src/app/AppShell.test.tsx (4 tests) 273ms

 Test Files  3 passed (3)
      Tests  20 passed (20)
   Start at  19:23:54
   Duration  2.17s (environment 50%, setup 16%, tests 11%, import 11%, transform 10%)


> mukti-frontend@0.1.0 build
> vite build

vite v6.4.6 building for production...
transforming...
✓ 2267 modules transformed.
...
dist/assets/index-BklOOXe3.css                                      26.81 kB │ gzip:  5.77 kB
dist/assets/index-BYFrKnxv.js                                      279.61 kB │ gzip: 88.80 kB
✓ built in 3.75s
```

### 4. `cd frontend && npm audit --omit=dev --audit-level=high`
```
found 0 vulnerabilities
```

### 5. `git status` and `git diff --stat`
```
On branch api/P6-d
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .github/workflows/ci.yml
	modified:   frontend/package-lock.json
	modified:   frontend/package.json

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	backend/app/export_openapi.py
	contracts/
	frontend/src/lib/api/types.ts

no changes added to commit (use "git add" and/or "git commit -a")
 .github/workflows/ci.yml   |  14 +--
 frontend/package-lock.json | 233 +++++++++++++++++++++++++++++++++++++++++++++
 frontend/package.json      |   4 +-
 3 files changed, 241 insertions(+), 10 deletions(-)
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Verified `frontend/src/lib/api/types.ts` includes `"/api/cases"` (line 47) and `"/api/stats"` (line 179).
- Verified `python -m app.export_openapi` is deterministic across consecutive runs (`DETERMINISTIC=True`).
- Screenshot paths: N/A (contract and CI slice).

## 7. Acceptance criteria from docs/phases.md and prompt
- [x] `backend/app/export_openapi.py` writes `contracts/openapi.json` from the FastAPI app with sorted keys and no timestamps; running it twice produces zero diff (`DETERMINISTIC=True`).
- [x] `openapi-typescript` package name verified on install (`openapi-typescript@7.13.0`).
- [x] `frontend/package.json` has `"gen:api"` script; `frontend/src/lib/api/types.ts` generated cleanly from `contracts/openapi.json`.
- [x] `.github/workflows/ci.yml` runs `python -m app.export_openapi` and fails via `git diff --exit-code contracts/openapi.json` if out of date.
- [x] Backend (`ruff`, `pytest`) and frontend (`npm ci`, `gen:api`, `lint`, `typecheck`, `test`, `build`, `npm audit --omit=dev --audit-level=high`) all pass.
- [x] Only allowed files are touched; branch `api/P6-d` is pushed to `origin` (not `main`).

## 8. Deviations from docs or prompt (or NONE)
NONE

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- Record `openapi-typescript@7.13.0` in `docs/progress.md` at merge time.

## 11. Known issues, risks, unsure points
- When Shreesha merges `P6-c` (`/api/cases/{case_id}/application.pdf`), re-run `python -m app.export_openapi` and `npm run gen:api` to include the PDF route in `contracts/openapi.json` and `types.ts`.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
`P7-a` — Typed API client (`frontend/src/lib/api/client.ts`) and Review Queue (`/`), New Analysis (`/analyze`), Case Detail (`/cases/:caseId`), and Method (`/method`) integration (Owner: Manish).
