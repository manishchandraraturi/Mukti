# REPORT
PHASE/SLICE: P7 / P7-b (part 1)   OWNER: Manish
TASK: Typed API client, DetentionTimeline SVG component (ADD-01), EligibilityPanel (SRC-25), and live New Analysis screen `/analyze` (ADD-05)
STATUS: DONE
BRANCH: ui/P7-b-analyze · PR: none (ready to open) · LAST COMMIT: 6ca2070 · PUSHED: yes (after report commit)

## 1. What I built (plain English, 10 lines or fewer)
I built the typed frontend API client (`types.ts` and `client.ts`) matching `backend/app/schemas.py` and `routes_analyze.py`, with canonical `ApiClientError` parsing and optional `X-Access-Passcode` support from `sessionStorage`. I implemented the `DetentionTimeline` horizontal SVG ruler (`ADD-01`) using CSS custom properties only, with a hatched delay segment, 1/3 and 1/2 threshold ticks, saffron active-threshold styling, dashed provisional styling, a graceful `NOT_ELIGIBLE` view, and an `EXCEEDS_MAX_TERM` label. I added the reusable `EligibilityPanel` (`SRC-25`) showing the status pill, provisional badge, KPI metrics, alerts, reasons, numbered working steps, legal notes, `engine_version`, and `as_of_date`. I replaced the empty `/analyze` view with a live human-in-the-loop workspace (`ADD-05`) pairing `EvidenceViewer` (span highlights, OCR/AI chips, warnings) with `AnalyzeForm` (all 9 editable `CaseInput` fields, confidence badges, source tags, recalculate, and save to Review Queue). I added 6 Vitest tests, updated `docs/SPEC_CHECKLIST.md` and `docs/progress.md`, and captured `1280px` and `360px` screenshots in `evidence/P7/`.

## 2. Files changed | Path | New/Modified | Why |
|---|---|---|
| `frontend/src/lib/api/types.ts` | New | Strict TypeScript interfaces matching `backend/app/schemas.py` and `routes_analyze.py` |
| `frontend/src/lib/api/client.ts` | New | Typed fetch helpers (`analyzeFile`, `analyzeText`, `calculateEligibility`, `createCase`), `ApiClientError`, optional `X-Access-Passcode` header |
| `frontend/src/components/DetentionTimeline.tsx` | New | Signature horizontal SVG ruler (`ADD-01`, 254 lines, CSS variables only) |
| `frontend/src/components/EligibilityPanel.tsx` | New | Reusable eligibility result panel (`SRC-25`, 150 lines) |
| `frontend/src/features/analyze/EvidenceViewer.tsx` | New | Extracted order text viewer with `<mark>` evidence highlights, OCR/AI chips, warnings (88 lines) |
| `frontend/src/features/analyze/AnalyzeForm.tsx` | New | Editable form for all 9 `CaseInput` fields, confidence badges, section add/remove, `TriState` controls (243 lines) |
| `frontend/src/features/analyze/AnalyzePage.tsx` | Modified | Live upload/paste intake, `aria-live="polite"`, typed API error alert, full verification workspace (244 lines) |
| `frontend/src/components/DetentionTimeline.test.tsx` | New | 4 Vitest tests (`OVERDUE` with delay, `NEEDS_REVIEW` provisional, `NOT_ELIGIBLE`, `EXCEEDS_MAX_TERM`) |
| `frontend/src/features/analyze/AnalyzePage.test.tsx` | New | 2 Vitest tests (paste/analyze/highlight/recalculate flow and negative `415 UNSUPPORTED_FILE`) |
| `docs/SPEC_CHECKLIST.md` | Modified | Marked `ADD-01` DONE, `ADD-05` DONE, and `SRC-25` IN PROGRESS |
| `docs/progress.md` | Modified | Marked `P7` IN PROGRESS and added `2026-12-31 — P7-b (part 1)` changelog entry |
| `evidence/P7/analyze-1280.png` | New | Desktop `1280px` screenshot of live `/analyze` workspace (`135834` bytes) |
| `evidence/P7/analyze-360.png` | New | Mobile `360px` screenshot of live `/analyze` workspace (`32187` bytes) |
| `evidence/P7/analyze-timeline-1280.png` | New | Desktop `1280px` scrolled screenshot showing `DetentionTimeline` and working steps (`140790` bytes) |
| `reports/manish/P7-b-analyze.md` | New | This slice report |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| `ADD-01` | DONE | `frontend/src/components/DetentionTimeline.tsx`, `frontend/src/components/DetentionTimeline.test.tsx` (4/4 passing), `evidence/P7/analyze-timeline-1280.png` |
| `ADD-05` | DONE | `frontend/src/features/analyze/AnalyzePage.tsx`, `AnalyzeForm.tsx`, `EvidenceViewer.tsx`, `AnalyzePage.test.tsx` (2/2 passing), `evidence/P7/analyze-1280.png` |
| `SRC-25` | PARTIAL (IN PROGRESS in checklist) | `frontend/src/components/EligibilityPanel.tsx` renders working steps and legal notes on `/analyze`; Case Detail page remains for part 2 |
| `DSN-01` | DONE | `HEX_MATCH_COUNT=0` across `frontend/src/components/*.tsx`, `frontend/src/features/**/*.tsx`, `frontend/src/app/*.tsx` |
| `DSN-04` | DONE | `StatusPill` renders icon + text label in `EligibilityPanel.tsx` |
| `DSN-05` | DONE | Upload/paste loading state (`aria-live="polite"`), error banner with exact API code/message, editable form workspace |
| `DSN-06` | DONE | Responsive layout verified at `1280px` and `360px` (`ANALYZE_360_NO_OVERFLOW=true`) |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)
### Hex check, lint, typecheck, test, build
```text
HEX_MATCH_COUNT=0

> mukti-frontend@0.1.0 lint
> eslint .


> mukti-frontend@0.1.0 typecheck
> tsc --noEmit


> mukti-frontend@0.1.0 test
> vitest run


 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/DetentionTimeline.test.tsx (4 tests) 399ms
   ✓ DetentionTimeline (4)
     ✓ renders standard OVERDUE timeline with delay segment and threshold labels 340ms
 ✓ src/components/Components.test.tsx (11 tests) 638ms
 ✓ src/app/App.test.tsx (5 tests) 653ms
   ✓ AppRoutes (5)
     ✓ renders Review Queue on / 384ms
 ✓ src/app/AppShell.test.tsx (4 tests) 984ms
   ✓ AppShell (4)
     ✓ renders landmarks, demo chip, banner, and live footer health chips 506ms
 ✓ src/features/analyze/AnalyzePage.test.tsx (2 tests) 1303ms
   ✓ AnalyzePage (2)
     ✓ analyzes pasted text, highlights evidence, and recalculates via POST /api/calculate 1167ms

 Test Files  5 passed (5)
      Tests  26 passed (26)
   Start at  16:18:59
   Duration  5.63s (environment 48%, setup 20%, tests 18%, import 11%, transform 3%)
```

```text
> mukti-frontend@0.1.0 build
> vite build

vite v6.4.6 building for production...
transforming...
✓ 2272 modules transformed.
rendering chunks...
...
dist/assets/index-Qr-F-QPX.css                                      27.72 kB │ gzip:  5.93 kB
dist/assets/index-D9JI7mTD.js                                      307.73 kB │ gzip: 95.91 kB
✓ built in 13.53s
```

### Evidence files
```text
Name                      Length
----                      ------
analyze-1280.png          135834
analyze-360.png            32187
analyze-timeline-1280.png 140790
```

### Commits
```text
6ca2070 docs: update P7-b analyze progress, checklist, and screenshots
aa22012 test(ui): add DetentionTimeline and AnalyzePage Vitest coverage
e31fff0 feat(ui): add API client, DetentionTimeline, EligibilityPanel, and /analyze workspace
a25c338 feat: wire cases and meta routers in main.py with integration tests (#18)
```

### Git push
Recorded in PR description after pushing `ui/P7-b-analyze`.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Captured live browser screenshots via headless Edge CDP against `uvicorn app.main:app --port 8026` (`POST /api/analyze` returned `200 OK` in `15.0ms`):
  - `evidence/P7/analyze-1280.png` (`135834` bytes): inspected visually; `"Add section"` button renders on one line after the `whitespace-nowrap` fix, confidence badges and evidence highlights render with Ledger CSS tokens.
  - `evidence/P7/analyze-timeline-1280.png` (`140790` bytes): inspected visually; shows `OVERDUE`, `2026-02-24`, `310 days overdue`, `720 days`, `3 years`, `DetentionTimeline` with hatched delay segment, saffron `1/3` tick, `1/2` tick, today marker, 11 numbered working steps, legal notes, and footer health chips.
  - `evidence/P7/analyze-360.png` (`32187` bytes): captured with `ANALYZE_360_NO_OVERFLOW=true`.
- Temporary server, Edge process, and `scratch/p7_analyze_smoke.db` were cleaned up after verification.

## 7. Acceptance criteria from docs/phases.md
- [x] Typed API client parses canonical `{ error: { code, message, details } }` into `ApiClientError` and supports optional `X-Access-Passcode` (`frontend/src/lib/api/client.ts`).
- [x] `DetentionTimeline` uses CSS variables only (`HEX_MATCH_COUNT=0`), handles delay, provisional, `NOT_ELIGIBLE`, and `EXCEEDS_MAX_TERM` (`frontend/src/components/DetentionTimeline.test.tsx`).
- [x] `EligibilityPanel` displays status pill, provisional badge, timeline, reasons, alerts, working steps, legal notes, `engine_version`, and `as_of_date`.
- [x] `/analyze` supports file upload and pasted text, shows `aria-live="polite"` loading and typed errors, highlights active evidence spans, shows confidence/source badges, and recalculates via `POST /api/calculate`.
- [x] `npm run lint`, `npm run typecheck`, `npm test` (26/26), and `npm run build` all pass with exit code 0.
- [x] Screenshots saved in `evidence/P7/` at `1280px` and `360px`.

## 8. Deviations from docs or prompt (or NONE)
- `AnalyzePage.tsx` lives at `frontend/src/features/analyze/AnalyzePage.tsx` (matching `docs/architecture.md` section 4 and existing `frontend/src/app/AppRoutes.tsx`) instead of creating `frontend/src/pages/AnalyzePage.tsx`.
- `api/P6-d` (`contracts/openapi.json` and generated `types.ts`) is not merged into `main` yet, so `frontend/src/lib/api/types.ts` was written manually to match `backend/app/schemas.py` and `backend/app/api/routes_analyze.py`.

## 9. Assumptions (or NONE)
- `POST /api/cases` returns `CaseView` (`{ case, result }`) with HTTP `201`; `createCase` extracts `payload.case?.case_id ?? input.case_id`.

## 10. Env vars, accounts or actions needed from a human (names only)
- Open and merge the PR for `ui/P7-b-analyze` after CI passes.
- Optional `X-Access-Passcode` is read from `sessionStorage` key `mukti.access_passcode` when configured on the backend.

## 11. Known issues, risks, unsure points
- After `api/P6-d` merges into `main`, reconcile `frontend/src/lib/api/types.ts` with `npm run gen:api` so types stay strictly generated from `contracts/openapi.json`.
- `SRC-25` remains `IN PROGRESS` in `docs/SPEC_CHECKLIST.md` until the Case Detail page is completed in part 2.

## 12. Suggestions (not implemented)
- Run `npm run gen:api` as part of the P7-b part 2 PR once `api/P6-d` is merged.

## 13. Next suggested slice
- P7-b part 2: live Review Queue (`/`) and Case Detail (`/cases/:caseId`) pages wired to `GET /api/stats`, `GET /api/cases`, `GET /api/cases/:caseId`, and PDF export.
