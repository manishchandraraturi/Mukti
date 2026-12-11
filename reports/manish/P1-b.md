# REPORT
PHASE/SLICE: P1 / P1-b   OWNER: Manish
TASK: App shell, routes, live health footer chips, and doodle empty states
STATUS: DONE
BRANCH: ui/P1-b · PR: https://github.com/manishchandraraturi/Mukti/pull/new/ui/P1-b · LAST COMMIT: 12cdec3 (updated with report commit on push) · PUSHED: yes

## 1. What I built (plain English, 10 lines or fewer)
I built the Ledger app shell (`AppShell.tsx`, `TopBar.tsx`, `HealthFooter.tsx`) with semantic HTML landmarks (`header`, `nav`, `main`, `footer`), `Mukti` Source Serif 4 wordmark, primary navigation (`Review Queue`, `New Analysis`, `Method`), a 44px mobile menu toggle, a `Demo mode` chip driven by `/api/health`, and a session-dismissible decision-support `Banner`.
I added `frontend/src/lib/api/health.ts` reading only `import.meta.env.VITE_API_BASE_URL` to fetch `GET /api/health` and display truthful `Engine`, `AI`, and `OCR` status chips (`ok`, `not_configured`, `disabled`, or `unreachable` on network failure).
I updated `/`, `/analyze`, `/cases/:caseId`, `/method`, and `*` (`404`) with honest empty states using `doodle-window.svg`, added 4 Vitest tests in `AppShell.test.tsx`, and captured 1280px and 360px browser screenshots in `evidence/P1/`.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `frontend/src/lib/api/health.ts` | New | Typed `GET /api/health` client reading only `VITE_API_BASE_URL` |
| `frontend/src/app/TopBar.tsx` | New | 56px top bar, primary nav, demo mode chip, 44px mobile menu button |
| `frontend/src/app/HealthFooter.tsx` | New | 48px footer with `Engine`, `AI`, and `OCR` status chips + `v1.0` |
| `frontend/src/app/AppShell.tsx` | New | Layout shell with session-dismissible `Banner` and live `/api/health` fetch |
| `frontend/src/app/AppRoutes.tsx` | Modified | Wrapped core routes and `*` in `AppShell` |
| `frontend/src/app/NotFoundPage.tsx` | Modified | 404 screen with `EmptyState` (`doodle-window.svg`) and home action |
| `frontend/src/components/Banner.tsx` | Modified | Responsive `px-4 md:px-6` padding for 360px viewport |
| `frontend/src/features/queue/QueuePage.tsx` | Modified | Review Queue empty state with `doodle-window.svg` linking to `/analyze` |
| `frontend/src/features/analyze/AnalyzePage.tsx` | Modified | New Analysis intake card shell without dead controls |
| `frontend/src/features/case/CaseDetailPage.tsx` | Modified | Case Detail empty state with `doodle-window.svg` linking to `/` |
| `frontend/src/features/method/MethodPage.tsx` | Modified | Method & Evidence empty state with `doodle-window.svg` |
| `frontend/src/app/AppShell.test.tsx` | New | Vitest tests for landmarks, nav, banner dismissal, demo chip, health chips, doodle |
| `evidence/P1/queue-1280.png` | New | Live desktop (1280x800) screenshot of `/` |
| `evidence/P1/queue-360.png` | New | Live mobile (360x800) screenshot of `/` (`MOBILE_360_NO_OVERFLOW=true`) |
| `evidence/P1/404-1280.png` | New | Live desktop (1280x800) screenshot of 404 route |
| `reports/manish/P1-b.md` | New | Mandatory slice completion report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| DSN-03 | DONE | `frontend/src/app/AppShell.tsx:1-50`, `TopBar.tsx:1-97`, `HealthFooter.tsx:1-54`, `evidence/P1/queue-1280.png`, `evidence/P1/queue-360.png` |
| DSN-08 | DONE | `QueuePage.tsx:18-24`, `CaseDetailPage.tsx:20-26`, `MethodPage.tsx:20-26`, `NotFoundPage.tsx:16-22`, `evidence/P1/404-1280.png` |
| ADD-08 | DONE (frontend footer chips + backend `/api/health` from P0-b) | `HealthFooter.tsx:39-53`, `AppShell.test.tsx:32-76`, `evidence/P1/queue-1280.png` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)

### Hex literal check
```
HEX_MATCH_COUNT=0
```

### Screenshot listing (`evidence/P1/`) and 360px overflow check
```
Name           Length LastWriteTime        
----           ------ -------------        
404-1280.png    34593 11-12-2026 1.00.58 PM
queue-1280.png  47794 11-12-2026 1.00.54 PM
queue-360.png   36859 11-12-2026 1.01.53 PM

MOBILE_360_NO_OVERFLOW=true
```

### `npm run lint && npm run typecheck && npm test && npm run build`
```
> mukti-frontend@0.1.0 lint
> eslint .


> mukti-frontend@0.1.0 typecheck
> tsc --noEmit


> mukti-frontend@0.1.0 test
> vitest run


 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/Components.test.tsx (11 tests) 614ms
 ✓ src/app/App.test.tsx (5 tests) 759ms
   ✓ AppRoutes (5)
     ✓ renders Review Queue on / 382ms
 ✓ src/app/AppShell.test.tsx (4 tests) 1065ms
   ✓ AppShell (4)
     ✓ renders landmarks, demo chip, banner, and live footer health chips 489ms

 Test Files  3 passed (3)
      Tests  20 passed (20)
   Start at  13:02:29
   Duration  5.28s (environment 35%, setup 23%, tests 18%, import 17%, transform 5%)


> mukti-frontend@0.1.0 build
> vite build

vite v6.4.6 building for production...
transforming...
✓ 2267 modules transformed.
...
dist/assets/source-serif-4-latin-600-normal-DeJomR3S.woff           25.72 kB
dist/assets/index-ChYI_Nc1.css                                      26.79 kB │ gzip:  5.76 kB
dist/assets/index-aDok-1gk.js                                      279.61 kB │ gzip: 88.80 kB
✓ built in 16.12s
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Started live FastAPI server (`uvicorn app.main:app --port 8021`) serving `frontend/dist` and `/api/health`, opened `/` at `1280x800` (`evidence/P1/queue-1280.png`), `/` at `360x800` (`evidence/P1/queue-360.png`), and `/nonexistent-route` at `1280x800` (`evidence/P1/404-1280.png`) in headless Edge, and visually inspected all three PNGs.
- Confirmed `Engine: ok`, `AI: not_configured`, `OCR: not_configured`, `DEMO MODE` pill, `Decision-support tool. Fictional sample data. A human decides.` banner, barred-window doodle, and zero horizontal overflow at 360px (`MOBILE_360_NO_OVERFLOW=true`).

## 7. Acceptance criteria from docs/phases.md
- [x] Shell matches `docs/design.md` Section 5 layout (verified in `evidence/P1/queue-1280.png` and `evidence/P1/queue-360.png`).
- [x] Screenshots at 1280 and 360 attached (`evidence/P1/queue-1280.png`, `evidence/P1/queue-360.png`, `evidence/P1/404-1280.png`).
- [x] Health chips read `/api/health` (verified both in Vitest `AppShell.test.tsx` and live Edge render against FastAPI).

## 8. Deviations from docs or prompt (or NONE)
- `ui/P1-b` was branched from `main` and fast-forwarded with `ui/P1-a` (`4f41af2`, which includes `P0-b` and `P0-c`) because `P0-b`, `P0-c`, and `P1-a` are not yet merged into `main`.

## 9. Assumptions (or NONE)
NONE

## 10. Env vars, accounts or actions needed from a human (names only)
- Merge `backend/P0-b`, `infra/P0-c`, `ui/P1-a`, and `ui/P1-b` PRs to `main` and record CP1 checkpoint in `docs/progress.md`.

## 11. Known issues, risks, unsure points
- None.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
`P4-a` — Text extraction: magic bytes, pypdf, and regex extractor (Owner: Manish), or Shreesha's `P2-a` / `P2-b` database & schema slices.
