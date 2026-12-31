# REPORT
PHASE/SLICE: P7 / P7-a, P7-c, P7-d, P7-e   OWNER: Manish
TASK: Complete Review Queue (`/`), Case Detail (`/cases/:caseId`), Method & Evidence (`/method`), and responsive verification at 360px / 768px / 1280px
STATUS: DONE
BRANCH: ui/P7-complete · PR: none (ready to open) · LAST COMMIT: 5e40a5a · PUSHED: yes (after report commit)

## 1. What I built (plain English, 10 lines or fewer)
I extended the typed frontend API client (`types.ts` and `client.ts`) with `getStats`, `listCases`, `getCase`, `updateCase`, `deleteDemoCase`, `listCaseAudit`, `downloadApplicationPdf`, `listSections`, and `getEvaluation`. I replaced the Review Queue (`/`) with a live dashboard (`SRC-23`, `ADD-07`) showing 4 KPI tiles, status filters, search, exact backend rank order, demo badges, demo-only delete confirmation, desktop table, mobile stacked cards, loading skeletons, error state, and barred-window empty state. I replaced Case Detail (`/cases/:caseId`) with an 8/4 desktop grid (`SRC-25`) featuring the `Edit Case Inputs` inline `PATCH` form, the `Download Draft Section 479(3) PDF` button (enabled for `OVERDUE`/`NEEDS_REVIEW`, disabled with reason for others), `EligibilityPanel` + `DetentionTimeline`, stored inputs, and an immutable `AuditLogPanel`. I replaced Method & Evidence (`/method`) with a BNSS Section 479 rules summary, live `GET /api/sections` table, and `EvaluationPanel` (`ADD-10`). I added 6 new Vitest tests (32 total passing), fixed a 360px `StatTile` wrap bug and a `CaseDetailPage` `"FIR FIR ..."` label bug spotted in visual inspection, captured all 13 screenshots in `evidence/P7/`, and marked `P7` DONE in `docs/progress.md` and `docs/SPEC_CHECKLIST.md`.

## 2. Files changed | Path | New/Modified | Why |
|---|---|---|
| `frontend/src/lib/api/types.ts` | Modified | Added `CaseRecord`, `CaseView`, `CaseListResponse`, `StatsResponse`, `PatchCaseRequest`, `AuditItem`, `AuditListResponse`, `SectionItem`, `EvaluationResponse` |
| `frontend/src/lib/api/client.ts` | Modified | Added `getStats`, `listCases`, `getCase`, `updateCase`, `deleteDemoCase`, `listCaseAudit`, `downloadApplicationPdf`, `listSections`, `getEvaluation` |
| `frontend/src/components/StatTile.tsx` | Modified | Allowed KPI tile header to wrap on 360px phone so `StatusPill` stays inside card border |
| `frontend/src/features/queue/QueueTable.tsx` | New | Responsive desktop table + mobile stacked cards preserving API rank order and demo-only delete confirmation |
| `frontend/src/features/queue/QueuePage.tsx` | Modified | Live Review Queue with 4 KPI tiles, status filter chips, debounced search, skeleton/error/empty states |
| `frontend/src/features/case/AuditLogPanel.tsx` | New | Append-only audit log panel with expandable JSON payload |
| `frontend/src/features/case/CaseEditForm.tsx` | New | Inline `PATCH /api/cases/{caseId}` editor for all case inputs and `reviewed` flag |
| `frontend/src/features/case/CaseDetailPage.tsx` | Modified | Live 8/4 Case Detail view, PDF draft download gating, inline editor, `EligibilityPanel`, `AuditLogPanel` |
| `frontend/src/features/method/EvaluationPanel.tsx` | New | Renders `GET /api/evaluation` empty state or live metric/ablation/failure tables |
| `frontend/src/features/method/MethodPage.tsx` | Modified | BNSS Section 479 rules summary, live `GET /api/sections` table, and `EvaluationPanel` |
| `frontend/src/features/queue/QueuePage.test.tsx` | New | 2 Vitest tests (KPI tiles, rank order, status filter, barred-window empty state) |
| `frontend/src/features/case/CaseDetailPage.test.tsx` | New | 2 Vitest tests (timeline/working/audit/PATCH recalculation, PDF disabled with reason for `NOT_ELIGIBLE`) |
| `frontend/src/features/method/MethodPage.test.tsx` | New | 2 Vitest tests (law rules, live sections, empty evaluation state, populated evaluation tables) |
| `frontend/src/app/AppShell.test.tsx` | Modified | Updated `stubHealthResponse` to route `/api/stats`, `/api/cases`, `/api/sections`, `/api/evaluation` cleanly |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `SRC-23`, `SRC-25`, `ADD-07`, `ADD-10`, `DSN-06` as `DONE` |
| `docs/progress.md` | Modified | Marked Phase `P7` as `DONE` (Demo Cut Line reached) and added changelog entry |
| `evidence/P7/*.png` | New | 10 new screenshots (`queue-{360,768,1280}.png`, `analyze-768.png`, `case-{360,768,1280}.png`, `method-{360,768,1280}.png`) |
| `reports/manish/P7-complete.md` | New | This slice report |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| `SRC-23` | DONE | `frontend/src/features/queue/QueuePage.tsx`, `QueueTable.tsx`, `QueuePage.test.tsx`, `evidence/P7/queue-1280.png` |
| `SRC-25` | DONE | `frontend/src/components/EligibilityPanel.tsx`, `AnalyzePage.tsx`, `CaseDetailPage.tsx`, `CaseDetailPage.test.tsx`, `evidence/P7/case-1280.png` |
| `ADD-07` | DONE | `backend/data/seed_cases.json`, `backend/app/main.py`, `frontend/src/app/TopBar.tsx`, `QueueTable.tsx`, `evidence/P7/queue-1280.png` |
| `ADD-10` | DONE | `frontend/src/features/method/MethodPage.tsx`, `EvaluationPanel.tsx`, `MethodPage.test.tsx`, `evidence/P7/method-1280.png` |
| `DSN-06` | DONE | All 12 screen/width captures (`360px`, `768px`, `1280px`) verified `scrollWidth <= innerWidth` (`noOverflow=true`) |

## 4. SPEC GAPS (CAPITALS)
- `SPEC GAP: ADD-06-SOURCE-URL — GET /api/sections omits source_url — backend/app/api/routes_meta.py returns {act, section, title, max_term_label, life_or_death_option, verified} without source_url; MethodPage displays "Not supplied by API" truthfully instead of inventing links.`
- `SPEC GAP: SRC-24 — GET /api/cases/{case_id}/application.pdf not yet mounted on main — CaseDetailPage wires downloadApplicationPdf(caseId) and surfaces ApiClientError honestly until Shreesha merges P6-c.`

## 5. Commands run (RAW output, last ~30 lines each)
### Hex check
`HEX_MATCH_COUNT=0` (checked across `frontend/src/components/*.tsx`, `frontend/src/features/**/*.tsx`, `frontend/src/app/*.tsx`).

### Lint, typecheck, test, build
```text
> mukti-frontend@0.1.0 lint
> eslint .


> mukti-frontend@0.1.0 typecheck
> tsc --noEmit


> mukti-frontend@0.1.0 test
> vitest run


 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/DetentionTimeline.test.tsx (4 tests) 452ms
   ✓ DetentionTimeline (4)
     ✓ renders standard OVERDUE timeline with delay segment and threshold labels 389ms
 ✓ src/features/method/MethodPage.test.tsx (2 tests) 598ms
   ✓ MethodPage (2)
     ✓ renders law rules, live sections table, and honest empty evaluation state 477ms
 ✓ src/components/Components.test.tsx (11 tests) 646ms
 ✓ src/app/App.test.tsx (5 tests) 774ms
   ✓ AppRoutes (5)
     ✓ renders Review Queue on / 436ms
 ✓ src/features/queue/QueuePage.test.tsx (2 tests) 1176ms
   ✓ QueuePage (2)
     ✓ renders KPI tiles, preserves API rank order, and filters by status 1056ms
 ✓ src/features/analyze/AnalyzePage.test.tsx (2 tests) 1186ms
   ✓ AnalyzePage (2)
     ✓ analyzes pasted text, highlights evidence, and recalculates via POST /api/calculate 1086ms
 ✓ src/features/case/CaseDetailPage.test.tsx (2 tests) 1248ms
   ✓ CaseDetailPage (2)
     ✓ renders timeline, working steps, audit log, enables PDF for OVERDUE, and recalculates on PATCH 1105ms
 ✓ src/app/AppShell.test.tsx (4 tests) 1270ms
   ✓ AppShell (4)
     ✓ renders landmarks, demo chip, banner, and live footer health chips 650ms
     ✓ navigates across Review Queue, New Analysis, Method, and 404 routes 310ms

 Test Files  8 passed (8)
      Tests  32 passed (32)
   Start at  16:36:17
   Duration  5.31s (environment 42%, tests 22%, setup 18%, import 14%, transform 4%, worker 1%)

> mukti-frontend@0.1.0 build
> vite build

vite v6.4.6 building for production...
transforming...
✓ 2276 modules transformed.
dist/assets/index-DiQ7wmN5.css                                      29.52 kB │ gzip:   6.32 kB
dist/assets/index-ia_fF4fG.js                                      348.82 kB │ gzip: 104.23 kB
✓ built in 12.88s
```

### Responsive live screenshot verification (`capture_p7_complete.mjs` against `uvicorn` port 8027)
```text
SEEDED_CASES_COUNT=12 FIRST_CASE_ID=DEMO-0001
queue-1280.png: width=1280 scrollWidth=1265 innerWidth=1280 noOverflow=true textLen=1545
queue-768.png: width=768 scrollWidth=753 innerWidth=768 noOverflow=true textLen=1545
queue-360.png: width=360 scrollWidth=360 innerWidth=360 noOverflow=true textLen=1786
analyze-768.png: width=768 scrollWidth=768 innerWidth=768 noOverflow=true textLen=468
case-1280.png: width=1280 scrollWidth=1265 innerWidth=1280 noOverflow=true textLen=2234
case-768.png: width=768 scrollWidth=753 innerWidth=768 noOverflow=true textLen=2234
case-360.png: width=360 scrollWidth=360 innerWidth=360 noOverflow=true textLen=2201
method-1280.png: width=1280 scrollWidth=1265 innerWidth=1280 noOverflow=true textLen=3465
method-768.png: width=768 scrollWidth=753 innerWidth=768 noOverflow=true textLen=3465
method-360.png: width=360 scrollWidth=360 innerWidth=360 noOverflow=true textLen=3432
```

### Commits
```text
5e40a5a docs: mark P7 DONE with 360/768/1280px responsive screenshots
8d4edc2 test(ui): add Queue, CaseDetail, and Method Vitest coverage
716fb7c feat(ui): complete Review Queue, Case Detail, and Method & Evidence screens
6aeca11 UI/p7 b analyze (#19)
```

### Git push
Recorded in PR description after pushing `ui/P7-complete`.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Visually inspected `evidence/P7/queue-1280.png`, `evidence/P7/queue-360.png`, `evidence/P7/case-1280.png`, and `evidence/P7/method-1280.png` via `read_file`:
  - First pass caught `StatusPill` overflowing inside 2-column `StatTile` on `queue-360.png` (`scrollWidth=372`), plus `"FIR FIR 0001/2025"` duplication and cramped action buttons in `case-1280.png`.
  - Fixed both in `StatTile.tsx` and `CaseDetailPage.tsx`, rebuilt, re-captured, and visually confirmed `queue-360.png` (`scrollWidth=360`) and `case-1280.png` render cleanly with zero overflow and single-line action buttons.
- Complete screenshot set in `evidence/P7/`:
  - `queue-360.png`, `queue-768.png`, `queue-1280.png`
  - `analyze-360.png`, `analyze-768.png`, `analyze-1280.png`, `analyze-timeline-1280.png`
  - `case-360.png`, `case-768.png`, `case-1280.png`
  - `method-360.png`, `method-768.png`, `method-1280.png`
- Temporary `uvicorn` server, headless Edge process, and `scratch/p7_complete_smoke*.db` were cleaned up after verification.

## 7. Acceptance criteria from docs/phases.md
- [x] Zero hardcoded hex colors in TSX (`HEX_MATCH_COUNT=0`).
- [x] All 4 screens (`/`, `/analyze`, `/cases/:caseId`, `/method`) work live against FastAPI with 12 seeded demo cases (`SEEDED_CASES_COUNT=12`).
- [x] 3 screenshots per screen (`360px`, `768px`, `1280px`) saved in `evidence/P7/` with zero horizontal overflow (`noOverflow=true` on every capture).
- [x] `npm run lint`, `npm run typecheck`, `npm test` (32/32), and `npm run build` pass with exit code 0.
- [x] `docs/SPEC_CHECKLIST.md` and `docs/progress.md` updated accurately.

## 8. Deviations from docs or prompt (or NONE)
- `contracts/openapi.json` and `npm run gen:api` are not yet merged onto `main` (`api/P6-d` pending), so `frontend/src/lib/api/types.ts` was extended manually to match `backend/app/schemas.py`, `routes_cases.py`, and `routes_meta.py`.

## 9. Assumptions (or NONE)
- NONE.

## 10. Env vars, accounts or actions needed from a human (names only)
- Open and merge PR for `ui/P7-complete` after CI passes.
- Merge `api/P6-d` and `P6-c` (PDF route) when ready so `npm run gen:api` and live PDF download can be verified end to end.

## 11. Known issues, risks, unsure points
- `GET /api/sections` omits `source_url` (logged as `SPEC GAP: ADD-06-SOURCE-URL`).
- `GET /api/cases/{case_id}/application.pdf` is pending `P6-c` (logged as `SPEC GAP: SRC-24`).

## 12. Suggestions (not implemented)
- Add `source_url` to `SectionItem` in `backend/app/api/routes_meta.py` during P3-d/P6 cleanup so `MethodPage` renders clickable official statute links.

## 13. Next suggested slice
- P6-c (Shreesha: PDF application draft route) and P8 (evaluation harness & `evaluation/results.json`), followed by P10 end-to-end verification.
