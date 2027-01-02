# design.md — LOOK and FEEL

Owner: Manish. Agents copy this file exactly. If something is not specified here, ask; do not improvise. No reference images were given, so this is an original direction.

**Direction: "The Ledger".** Mukti is a tool for people who read court papers all day. It should feel like a calm, trustworthy legal register that has been redesigned with modern clarity: warm paper, deep ink, one saffron accent, serif headlines, monospaced dates and numbers. Nothing glossy, nothing purple, no gradients, no glass, no emoji, no stock photos. One signature element: the **Detention Timeline**, a horizontal ruler that shows how far a person has come toward the date the law set.

## 1. Product UI vs mockup
Everything in this file is product UI and must be built. The Stage 1 deck's doodle (barred window with a bird) is used as an illustration in empty states and on the Method page; it is an SVG in `frontend/src/assets/doodle-window.svg` drawn with rough ink strokes. The deck's dark navy slides are not a template for the app (the app is light, paper-toned).

## 2. Tokens (CSS variables in frontend/src/styles/tokens.css; components use tokens only)
```css
:root {
  /* surfaces */
  --paper: #F4F6FB;          --surface: #FFFFFF;        --surface-sunk: #E9EDF6;
  --border: #D5DCEA;         --border-strong: #B4BFD6;
  /* deck theme */
  --navy-900: #0B1426;       --halo: #9FB3D9;
  /* text */
  --ink-900: #1B2A41;        --ink-700: #34465F;        --ink-500: #5B6B82;
  --ink-on-accent: #1B2A41;  --ink-inverse: #FFFFFF;
  /* brand accent (saffron) */
  --saffron-500: #FCA311;    --saffron-600: #E08E00;    --saffron-100: #FFF1D6;
  /* status roles: text color on tint background */
  --overdue-fg: #B3202E;     --overdue-bg: #FBE6E8;
  --duesoon-fg: #7A4F00;     --duesoon-bg: #FFF1D6;
  --notyet-fg: #1B6F66;      --notyet-bg: #E2F3F0;
  --review-fg: #2B4590;      --review-bg: #E6ECFA;
  --noteligible-fg: #565D69; --noteligible-bg: #ECEDEF;
  /* feedback */
  --success-fg: #1B6F66;     --warning-fg: #7A4F00;     --error-fg: #B3202E;
  --focus-ring: #FCA311;     --link: #2B4590;
  /* shadows */
  --shadow-1: 0 1px 2px rgba(27,42,65,.08);
  --shadow-2: 0 4px 14px rgba(27,42,65,.10);
  /* radii */
  --radius-sm: 6px;  --radius-md: 10px;  --radius-pill: 999px;
  /* spacing (4px base) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  /* layout */
  --topbar-h: 56px; --content-max: 1200px; --gutter: 24px;
  /* motion */
  --dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 600ms; --ease: cubic-bezier(.2,.7,.2,1);
}
```
Contrast (checked by calculation): ink-900 on paper 13.1:1, ink-700 on paper 8.7:1, ink-500 on paper 4.9:1 (use for secondary text only), ink-900 on saffron-500 7.1:1, every status foreground on its tint 5.2:1 or higher, white on ink-900 14.4:1. Any new colour pair must be ≥ 4.5:1 for text.
No dark mode in v1 (declared deviation D-01).

## 3. Typography
Fonts (self-hosted via @fontsource packages; verify names at install): **Source Serif 4** (display), **IBM Plex Sans** (UI), **IBM Plex Mono** (case numbers, dates, numbers). Fallbacks: `Georgia, serif`; `system-ui, sans-serif`; `ui-monospace, monospace`. Font choices are single tokens (`--font-display`, `--font-ui`, `--font-mono`) so they can be swapped.
| Role | Font | Size / line-height | Weight | Colour | Used for |
|---|---|---|---|---|---|
| Display | Source Serif 4 | 40 / 48 | 600 | ink-900 | page hero on Method |
| H1 | Source Serif 4 | 30 / 38 | 600 | ink-900 | page titles |
| H2 | Source Serif 4 | 22 / 30 | 600 | ink-900 | section titles |
| H3 | IBM Plex Sans | 16 / 24 | 600 | ink-900 | card titles |
| Body | IBM Plex Sans | 15 / 24 | 400 | ink-700 | paragraphs |
| Small | IBM Plex Sans | 13 / 20 | 400 | ink-500 | helper text |
| Label | IBM Plex Sans | 12 / 16, uppercase, letter-spacing .06em | 600 | ink-500 | table headers, field labels |
| Data | IBM Plex Mono | 14 / 20, tabular figures | 500 | ink-900 | dates, counts, case ids |
Number format: Indian digit grouping (1,00,000) for counts above 9,999; dates shown as `12 Mar 2026` with the ISO date in a tooltip; negative days overdue shown as "in 23 days".

## 4. Surface recipe ("paper cards")
Page background `--paper`. Cards: `--surface` fill, 1px `--border`, `--radius-md`, `--shadow-1`; no blur, no transparency. Table rows separated by 1px `--border` hairlines like ledger rules. Sunk areas (source text viewer) use `--surface-sunk`. A faint ledger-rule texture is allowed only on the empty-state panels (repeating horizontal 1px lines at 8% opacity).

## 5. Layout grid (desktop 1280)
```
┌───────────────────────────────────────────────────────────────┐ 56px topbar
│ Mukti ▏Review Queue  New Analysis  Method          [demo chip]│ ink-900 text on paper, bottom border
├───────────────────────────────────────────────────────────────┤
│ banner (decision-support, 40px, saffron-100)                   │ dismissible per session
├───────────────────────────────────────────────────────────────┤
│  content max 1200, gutter 24                                   │
│  ┌ KPI x4 ──────────────────────────────────────────────────┐ │
│  ├ filters ─────────────────────────────────────────────────┤ │
│  └ table ───────────────────────────────────────────────────┘ │
├───────────────────────────────────────────────────────────────┤
│ footer: Engine ● ok · AI ● not_configured · OCR ● ok · v1.0   │ 48px
└───────────────────────────────────────────────────────────────┘
Case page: two columns 8/4 (result + timeline + working | source viewer + audit). Below 1024px stack.
```

## 6. Components
All components live in `frontend/src/components`. Each has hover, active, focus-visible, disabled, loading and error states where relevant.
| Component | Structure and rules |
|---|---|
| Button | Heights 40 (default) and 32 (small). Primary: saffron-500 fill, ink-on-accent text, hover saffron-600. Secondary: surface fill, 1px border-strong, ink-900 text. Ghost: no border. Focus: 2px focus-ring with 2px paper offset. Loading shows a spinner and keeps width. Disabled: 50% opacity, `aria-disabled`, tooltip explaining why. |
| StatusPill | Icon (16px, outline) + uppercase label (12px, 600) on status tint, `--radius-pill`. Icons: OVERDUE alarm-clock, DUE_SOON hourglass, NOT_YET calendar, NEEDS_REVIEW eye, NOT_ELIGIBLE ban. **Never colour alone.** Labels shown to users: Overdue, Due soon, Not yet, Needs review, Not eligible. |
| StatTile | Label (Label style), value (Display 32 serif tabular), optional StatusPill, click filters the queue. |
| DataTable | Sticky header, row height 52, mono data columns right-aligned, hover tint surface-sunk, whole row is a link (keyboard focusable, Enter opens), sortable headers with aria-sort. Empty, loading skeleton (6 rows) and error states. |
| TextField / SelectField / TriState | Label above, helper below, error text with icon. TriState = Yes / No / Unknown segmented control (used for first-time offender and other cases pending). |
| FileDrop | Dashed 2px border-strong on paper, 160px tall. States: idle, dragover (saffron-100 fill, saffron border), uploading (progress text in aria-live), error (error-fg text), disabled. Accepts txt, pdf, jpg, png; shows limits. |
| FieldRow | Label, editable value, ConfidenceChip (High ≥ 0.85, Medium 0.5–0.84, Low < 0.5, shown with text), "Show evidence" opens Drawer scrolled to the highlighted span. |
| DetentionTimeline (signature) | SVG, full content width, 72px tall. Ruler from start (0) to max_term_end_date. Ticks and labels at ONE_THIRD and ONE_HALF dates; the applicable threshold tick is saffron-500 and larger. Filled bar (ink-900) from start to today. Delay days shown as a hatched segment after the start. Today marker: vertical line with a label. If custody exceeds the maximum term the ruler end turns overdue-fg with the label "Past maximum term". Text equivalent beneath: "Day 387 of 1,095. One-third on 10 Jan 2027, one-half on 12 Jul 2027." On first load the bar animates in over `--dur-slow` (skipped for reduced motion). |
| WorkingList | Numbered steps in serif numerals on ledger rules; each step plain English with the real numbers; copy button. |
| ResultCard | Large status wording, eligible date (Data style, 28px), "days overdue" or "in N days", provisional badge, reasons list, legal notes. |
| SourceViewer | Mono 13px on surface-sunk, line numbers, `<mark>` highlights (saffron-100 with 2px saffron underline) for evidence spans. |
| Banner | Slim, saffron-100 fill, ink-900 text, info icon; text "Decision-support tool. Fictional sample data. A human decides." |
| Toast, Drawer, Modal | Paper surface, shadow-2, focus trapped, Esc closes, aria-live for toasts. |
| Skeleton | surface-sunk blocks with a 1.4 s shimmer (disabled for reduced motion). |
| EmptyState | The doodle SVG (160px), H3, one sentence, one primary action. Never lorem. |
| ErrorState | error-fg icon, plain message, "Try again" button, request id in small text. |
Icons: lucide-react, 1.5px stroke, 16 and 20px only.

## 7. Screens
| Route | Main content |
|---|---|
| `/` Review Queue | StatTiles, status filter chips, search, DataTable sorted by days overdue |
| `/analyze` New Analysis | FileDrop + paste box → progress → FieldRows → live ResultCard → Save |
| `/cases/:caseId` Case | ResultCard, DetentionTimeline, WorkingList, SourceViewer, audit list, Download application |
| `/method` Method & Evidence | Display headline, the law as implemented, limits, evaluation tables, doodle |
| `/dev/components` (development only) | every component in every state |
| `*` 404 | doodle empty state with a link home |

## 8. States
Hover: surface-sunk tint or one shade darker. Active: 1px translate-down. `:focus-visible`: 2px saffron ring + 2px paper offset (never removed). Loading: Skeleton or spinner. Empty and error: dedicated components. Disabled: dimmed with a reason. **No dead buttons:** every control works, is hidden, or is disabled with an honest tooltip. Motion: 120–200 ms ease for UI, 600 ms for the timeline fill; `prefers-reduced-motion` disables all but opacity changes.

## 9. Responsive and accessibility
Breakpoints: 360 (phone), 768 (tablet), 1024, 1280 (desktop). Phone: top bar becomes a menu button; table becomes stacked cards (alias, status, eligible date); timeline shows a compact vertical variant; FileDrop full width. Accessibility: contrast ≥ 4.5:1; full keyboard use; visible focus; status never by colour alone; labels for every input; `aria-live="polite"` for analysis progress; timeline has a text equivalent; touch targets ≥ 44px on phone; semantic landmarks (header, nav, main, footer); language attribute set; Hindi text (when shown from an order) has `lang="hi"`.

## 10. Design acceptance checklist (agent ticks each box with a screenshot or command output)
- [ ] Tokens exist exactly as section 2; `grep -rn "#[0-9A-Fa-f]\{6\}" frontend/src/components` returns nothing.
- [ ] Fonts load from the app (no CDN); fallbacks verified by disabling fonts.
- [ ] Shell matches section 5 at 1280 and 360.
- [ ] StatusPill shows icon and label for all five statuses.
- [ ] Every component has all states on /dev/components.
- [ ] Queue, Analyze, Case and Method screens match section 7.
- [ ] Timeline shows start, one-third, one-half, maximum term, today, delay segment, and the text equivalent.
- [ ] Reduced motion tested (animation off).
- [ ] Keyboard-only run of the demo path works; focus ring always visible.
- [ ] Contrast check on every text/background pair used.
- [ ] No purple, no gradients, no emoji, no stock photos.
- [ ] Empty queue shows the doodle empty state.
- [ ] Screenshots at 360, 768 and 1280 saved in `evidence/<phase>/`.

## 11. Declared deviations
- D-01 No dark mode in v1. Revert: add a `[data-theme=dark]` token set.
- D-02 Tablet (768) uses the desktop table with horizontal scroll if needed. Revert: build a card layout.
- D-03 Cool deck palette (`--paper: #F4F6FB`, `--surface-sunk: #E9EDF6`, `--border: #D5DCEA`, `--border-strong: #B4BFD6`, `--navy-900: #0B1426`, `--halo: #9FB3D9`) replaces the warm paper tone, with two blurred decorative background circles (no CSS gradients) and a dark navy hero band on `/method`. Revert: restore warm paper tokens from git history.
