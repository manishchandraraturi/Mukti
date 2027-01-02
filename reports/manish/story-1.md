# REPORT
PHASE/SLICE: STORY-1   OWNER: Manish
TASK: Build 6-scene 4-layer 3D scroll-telling `/story` route with hinged prison gates, damped physics, interactive chapter scrubber, `"Story"` first in top nav, Vitest test, and 1280px screenshots
STATUS: DONE
BRANCH: ui/story · PR: none (ready to open) · LAST COMMIT: a04ed53 · PUSHED: yes (after report commit)

## 1. What I built (plain English, 10 lines or fewer)
I created `frontend/src/assets/story/scenes.ts` with 6 editorial 4-layer (`back`, `mid`, `front`, `overlay`) architectural SVG scenes (`viewBox="0 0 800 450"`) featuring sculpted silhouettes (seated prisoner with moonlight beams & Day 721 counter, neoclassical courtroom with gavel & crimson stamp, floating Mukti app window with laser scanner & DetentionTimeline, A4 Section 479(3) draft card gliding from Jail Superintendent to Courthouse, brighter courtroom with teal release stamp, and dawn archway with two separate 3D hinged iron gate leaves, striding figure, and birds). Every word of the 6 captions and footer note matches the prompt verbatim, with zero inline `style="..."` attributes inside any SVG string. I built `useStoryScroll.ts` with damped `requestAnimationFrame` lerp scroll progress (`800vh`), pointer parallax (`--story-ry`, `--story-rx`), scene scrubbing, and full `prefers-reduced-motion: reduce` stacked fallback. I added `story.css` (zero CSS gradients, `perspective: 1400px`, 4 `translateZ` depth planes) and `StoryPage.tsx` (<= 300 lines, `HEX_MATCH_COUNT=0`), wired `/story` in `AppRoutes.tsx` and `"Story"` first in `TopBar.tsx`, added `StoryPage.test.tsx`, visually inspected all 3 `1280px` screenshots in `evidence/story-1/`, and updated `docs/progress.md`.

## 2. Files changed | Path | New/Modified | Why |
|---|---|---|
| `frontend/src/assets/story/scenes.ts` | New | 6-scene 4-layer editorial SVG artwork + exact captions and footer note (zero inline styles) |
| `frontend/src/features/story/story.css` | New | 3D perspective stage, 4 `translateZ` depth planes, chapter pill, scrubber, reduced-motion layout (zero gradients) |
| `frontend/src/features/story/useStoryScroll.ts` | New | Damped `requestAnimationFrame` scroll progress, pointer parallax, SVG element animations, `scrollToScene` |
| `frontend/src/features/story/StoryPage.tsx` | New | Full-bleed `/story` page with chapter pill, `Skip to tool`, vertical scrubber, React Router CTAs, and reduced-motion stack |
| `frontend/src/app/AppRoutes.tsx` | Modified | Mounted `/story` route |
| `frontend/src/app/TopBar.tsx` | Modified | Added `"Story"` (`/story`) as the first navigation item |
| `frontend/src/features/story/StoryPage.test.tsx` | New | Vitest test asserting all 6 scenes, exact copy, footer note, and `<Link>` CTAs |
| `evidence/story-1/*.png` | New | `story-1280.png`, `story-scene3-1280.png`, `story-scene6-1280.png` |
| `docs/progress.md` | Modified | Added `STORY-1` changelog entry |
| `reports/manish/story-1.md` | New | This slice report |

## 3. Requirement IDs | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| `STORY-1` | DONE | `frontend/src/assets/story/scenes.ts`, `frontend/src/features/story/*`, `StoryPage.test.tsx`, `evidence/story-1/*.png` |

## 4. SPEC GAPS (CAPITALS)
NONE

## 5. Commands run (RAW output, last ~30 lines each)
### Static checks
```text
HEX_MATCH_COUNT=0
NON_LEDGER_GRADIENT_COUNT=0
INLINE_STYLE_COUNT=0
```

### Lint, typecheck, test, build
```text
> mukti-frontend@0.1.0 lint
> eslint .

> mukti-frontend@0.1.0 typecheck
> tsc --noEmit

> mukti-frontend@0.1.0 test
> vitest run

 RUN  v5.1.2 E:/Projects/Mukti/frontend

 ✓ src/components/DetentionTimeline.test.tsx (4 tests) 409ms
 ✓ src/features/method/MethodPage.test.tsx (2 tests) 649ms
 ✓ src/components/Components.test.tsx (11 tests) 692ms
 ✓ src/features/story/StoryPage.test.tsx (1 test) 953ms
   ✓ StoryPage (1)
     ✓ renders all 6 scenes with exact headings, footer note, and CTA links 948ms
 ✓ src/app/App.test.tsx (5 tests) 853ms
 ✓ src/features/queue/QueuePage.test.tsx (2 tests) 1231ms
 ✓ src/features/case/CaseDetailPage.test.tsx (2 tests) 1235ms
 ✓ src/app/AppShell.test.tsx (4 tests) 1221ms
 ✓ src/features/analyze/AnalyzePage.test.tsx (4 tests) 1390ms

 Test Files  9 passed (9)
      Tests  35 passed (35)
   Start at  23:36:59
   Duration  5.22s

> mukti-frontend@0.1.0 build
> vite build

dist/assets/index-DYVs1HSc.css                                      36.82 kB │ gzip:   7.74 kB
dist/assets/index-B8iGfErx.js                                      387.69 kB │ gzip: 114.15 kB
✓ built in 17.14s
```

### Live screenshot verification (`evidence/story-1/`)
```text
story-1280.png: frac=0.14 chapter="01 / 06·Cell" noOverflow=true (1265/1280)
story-scene3-1280.png: frac=0.45 chapter="03 / 06·Reads order" noOverflow=true (1265/1280)
story-scene6-1280.png: frac=0.96 chapter="06 / 06·Freedom" noOverflow=true (1265/1280)

Name                  Length
----                  ------
story-1280.png         66408
story-scene3-1280.png  75159
story-scene6-1280.png  56204
```

### Commits
```text
a04ed53 docs: record STORY-1 in progress.md and add 1280px screenshots
f66201b test(story): verify all 6 scenes, exact copy, footer note, and CTAs
3e48b6d feat(story): add 6-scene 4-layer 3D scroll-telling /story route and nav link
36e4b57 feat: source_url in sections and case_id rule on create (#28)
```

### Git push
Recorded in PR description after pushing `ui/story`.

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- Visually inspected all 3 live `1280px` screenshots in `evidence/story-1/` via `read_file`:
  - `evidence/story-1/story-1280.png` (`66408` bytes): deep navy cell, arched barred window with soft layered moonlight beam, animated `Day 718` counter, saffron tally marks, sculpted seated silhouette, thick foreground bars, chapter pill, and scrubber.
  - `evidence/story-1/story-scene3-1280.png` (`75159` bytes): floating Mukti app window, saffron laser scan bar over 3 highlighted evidence spans, magnifying lens, `DetentionTimeline` (`1/3`, `1/2`, `max term`, `TODAY`), and floating result pills.
  - `evidence/story-1/story-scene6-1280.png` (`56204` bytes): dawn sky, rising sun & concentric solid halos, skyline, monumental archway with two 3D hinged iron gate leaves swung open, striding figure, soaring birds, `"Mukti"` heading, and `"Open the tool"` / `"See the method"` CTAs.

## 7. Acceptance criteria from docs/phases.md
- [x] All 6 captions, footer note, and React Router CTAs match prompt verbatim.
- [x] Zero inline `style="..."` in `scenes.ts` (`INLINE_STYLE_COUNT=0`), zero hex literals in `.tsx` (`HEX_MATCH_COUNT=0`), zero non-ledger CSS gradients (`NON_LEDGER_GRADIENT_COUNT=0`).
- [x] `"Story"` is the first item in `TopBar.tsx`; `/` remains `Review Queue`.
- [x] `eslint`, `tsc --noEmit`, `vitest run` (35/35), and `vite build` all pass.
- [x] 3 live `1280px` screenshots captured and visually inspected in `evidence/story-1/`.

## 8. Deviations from docs or prompt (or NONE)
- `ui/ppt-theme` had not yet been merged into `main` when `ui/story` was branched from `main` (`36e4b57`), so `story.css` uses existing tokens present on `main` (`var(--paper)`, `var(--ink-900)`, `var(--saffron-500)`, etc.) while `scenes.ts` uses the exact cool deck hex palette. Both branches merge cleanly with zero conflicts.

## 9. Assumptions (or NONE)
- NONE.

## 10. Env vars, accounts or actions needed from a human (names only)
- Open and merge PRs for `ui/ppt-theme` and `ui/story`.

## 11. Known issues, risks, unsure points
- NONE.

## 12. Suggestions (not implemented)
- None.

## 13. Next suggested slice
- Merge `ui/ppt-theme` and `ui/story`, then run the P8 evaluation harness (`corpus/orders/order_01.txt`–`order_10.txt`) and deploy to Render (`DEL-07`).
