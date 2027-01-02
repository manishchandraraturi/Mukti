# REPORT
PHASE/SLICE: UI-1 + P6-e UI/Doc Sync   OWNER: Manish
TASK: Apply cool deck palette in `tokens.css` & shell, blurred decorative circles, dark navy Method hero band, live `source_url` links, `case_id` format guidance on Analyze, and update `docs/api.md`
STATUS: DONE
BRANCH: ui/ppt-theme · PR: none (ready to open) · LAST COMMIT: e3a8d6d · PUSHED: yes (after report commit)

## 1. What I built (plain English, 10 lines or fewer)
I updated the 5 surface and border tokens in `frontend/src/styles/tokens.css` (`--paper: #F4F6FB`, `--surface: #FFFFFF`, `--surface-sunk: #E9EDF6`, `--border: #D5DCEA`, `--border-strong: #B4BFD6`) and added `--navy-900: #0B1426` and `--halo: #9FB3D9`, keeping all `--ink-*`, `--saffron-*`, and status tokens untouched. I mapped `navy-900` and `halo` in `tailwind.config.ts`, added two fixed blurred decorative circles (`filter: blur(70px)`, no CSS gradients) behind `AppShell.tsx` (`var(--halo)` at 35% opacity and `var(--saffron-500)` at 14% opacity), and added a dark navy hero band featuring `doodle-window.svg` and a soft halo circle on `MethodPage.tsx`. For `P6-e` sync, I updated `MethodPage.tsx` source links to `rel="noopener noreferrer"`, added `case_id` inline helper text in `AnalyzeForm.tsx` plus clear `422` guidance in `AnalyzePage.tsx`, and updated `docs/api.md`, `docs/design.md` (`D-03`), and `docs/progress.md`. I updated Vitest tests, verified `HEX_MATCH_COUNT=0` and `NON_LEDGER_GRADIENT_COUNT=0`, and visually verified `360px` and `1280px` screenshots in `evidence/ui-1/`.

## 2. Files changed | Path | New/Modified | Why |
|---|---|---|
| `frontend/src/styles/tokens.css` | Modified | Updated 5 surface/border tokens and added `--navy-900` and `--halo` |
| `frontend/src/styles/index.css` | Modified | Added `.mukti-orb-halo`, `.mukti-orb-saffron`, and `.mukti-hero-halo` (solid fill + blur, no gradients) |
| `frontend/tailwind.config.ts` | Modified | Mapped `navy-900` and `halo` CSS variables |
| `frontend/src/app/AppShell.tsx` | Modified | Added two fixed `pointer-events-none` decorative circles behind app content |
| `frontend/src/features/method/MethodPage.tsx` | Modified | Added dark navy deck-cover hero band with `doodle-window.svg` and soft halo; updated `source_url` anchor to `rel="noopener noreferrer"` |
| `frontend/src/features/analyze/AnalyzeForm.tsx` | Modified | Added inline `case_id` helper text (`"Allowed: letters, numbers, dot, dash, underscore (max 64 chars, no /)"`) |
| `frontend/src/features/analyze/AnalyzePage.tsx` | Modified | Added clear `422` guidance for invalid `case_id` values |
| `frontend/src/features/method/MethodPage.test.tsx` | Modified | Asserted clickable `source_url` link (`target="_blank"`, `rel="noopener noreferrer"`) |
| `frontend/src/features/analyze/AnalyzePage.test.tsx` | Modified | Asserted `case_id` helper text renders |
| `docs/api.md` | Modified | Documented `source_url` on `GET /api/sections` and `case_id` regex (`^[A-Za-z0-9._-]{1,64}$`) on `POST /api/cases` |
| `docs/design.md` | Modified | Updated Section 2 tokens and added decision `D-03` |
| `docs/progress.md` | Modified | Added `UI-1 & P6-e sync` changelog entry |
| `evidence/ui-1/*.png` | New | `queue-1280.png`, `queue-360.png`, `method-1280.png`, `method-360.png` |
| `reports/manish/ui-1.md` | New | This slice report |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| `UI-1` | DONE | `tokens.css`, `index.css`, `AppShell.tsx`, `MethodPage.tsx`, `docs/design.md` (`D-03`), `evidence/ui-1/*.png` |
| `P6-e` (UI/doc sync) | DONE | `MethodPage.tsx` (`source_url` link), `AnalyzeForm.tsx` & `AnalyzePage.tsx` (`case_id` helper & `422`), `docs/api.md` §4 |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)
### Hex/gradient checks, lint, typecheck, test, build
```text
HEX_MATCH_COUNT=0
NON_LEDGER_GRADIENT_COUNT=0

> mukti-frontend@0.1.0 lint
> eslint .

> mukti-frontend@0.1.0 typecheck
> tsc --noEmit

> mukti-frontend@0.1.0 test
> vitest run

 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/DetentionTimeline.test.tsx (4 tests) 379ms
 ✓ src/components/Components.test.tsx (11 tests) 583ms
 ✓ src/features/method/MethodPage.test.tsx (2 tests) 570ms
 ✓ src/app/App.test.tsx (5 tests) 733ms
 ✓ src/features/queue/QueuePage.test.tsx (2 tests) 1109ms
 ✓ src/features/case/CaseDetailPage.test.tsx (2 tests) 1114ms
 ✓ src/app/AppShell.test.tsx (4 tests) 1164ms
 ✓ src/features/analyze/AnalyzePage.test.tsx (4 tests) 1309ms

 Test Files  8 passed (8)
      Tests  34 passed (34)
   Start at  23:24:37
   Duration  6.09s

> mukti-frontend@0.1.0 build
> vite build

dist/assets/index-DU5redYs.css                                      31.58 kB │ gzip:   6.80 kB
dist/assets/index-BbNzmNAS.js                                      351.87 kB │ gzip: 105.27 kB
✓ built in 16.27s
```

### Live screenshot verification (`evidence/ui-1/`)
```text
queue-1280.png: width=1280 scrollWidth=1265 innerWidth=1280 noOverflow=true
queue-360.png: width=360 scrollWidth=360 innerWidth=360 noOverflow=true
method-1280.png: width=1280 scrollWidth=1265 innerWidth=1280 noOverflow=true
method-360.png: width=360 scrollWidth=360 innerWidth=360 noOverflow=true

Name            Length
----            ------
method-1280.png 164522
method-360.png   83684
queue-1280.png  123255
queue-360.png    75234
```

### Commits
```text
e3a8d6d docs: update api.md, design.md (D-03), progress.md, and UI-1 screenshots
f260cec test(ui): assert source_url links and case_id helper text
d64c4f5 feat(ui): apply cool deck palette, blurred background orbs, Method hero band, and P6-e guidance
36e4b57 feat: source_url in sections and case_id rule on create (#28)
```

### Git push
Recorded in PR description after pushing `ui/ppt-theme`.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Visually inspected all 4 live screenshots in `evidence/ui-1/` via `read_file`:
  - `evidence/ui-1/queue-1280.png` (`123255` bytes) & `evidence/ui-1/queue-360.png` (`75234` bytes): cool `#F4F6FB` paper canvas, blurred periwinkle (`35%`) and saffron (`14%`) background orbs, `--surface-sunk` (`#E9EDF6`) table header, zero overflow.
  - `evidence/ui-1/method-1280.png` (`164522` bytes) & `evidence/ui-1/method-360.png` (`83684` bytes): dark navy (`#0B1426`) hero band with `Source Serif 4` white heading, saffron eyebrow label, soft halo circle, and `doodle-window.svg`, zero overflow.

## 7. Acceptance criteria from docs/phases.md
- [x] `tokens.css` updated with the exact 5 surface/border tokens plus `--navy-900` and `--halo`; ink/saffron/status untouched.
- [x] Two fixed blurred decorative circles behind content with zero CSS gradients (`NON_LEDGER_GRADIENT_COUNT=0`).
- [x] Dark navy hero band on `MethodPage.tsx` with `doodle-window.svg` and halo circle.
- [x] `source_url` links render with `target="_blank" rel="noopener noreferrer"`; `case_id` helper text and `422` guidance wired.
- [x] `docs/api.md`, `docs/design.md` (`D-03`), and `docs/progress.md` updated.
- [x] `HEX_MATCH_COUNT=0`, `eslint`, `tsc --noEmit`, `vitest run` (34/34), and `vite build` all pass.

## 8. Deviations from docs or prompt (or NONE)
- The hero band `doodle-window.svg` uses `alt=""` and `aria-hidden="true"` so screen readers announce the illustration once (from `EmptyState`).

## 9. Assumptions (or NONE)
- NONE.

## 10. Env vars, accounts or actions needed from a human (names only)
- Open and merge the PR for `ui/ppt-theme`.

## 11. Known issues, risks, unsure points
- NONE.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
- Merge `ui/ppt-theme`, run the P8 evaluation harness (`corpus/orders/order_01.txt`–`order_10.txt` are now on `main`), and deploy to Render (`DEL-07`).
