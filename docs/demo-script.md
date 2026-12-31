# demo-script.md — Timed Live Demo Script (Target: 4:00)

Owner: Manish. Fits SciX requirements `SRC-07` through `SRC-15` (3–5 minutes, real prototype shown live, at least one team member speaking/appearing).

> **Reminder:** All cases shown are fictional (`DEMO-`). Never claim legal advice or automatic filing.

## Pre-Recording Warm-Up Routine (2 Minutes Before Recording)

1. Open the live Render URL (or local Docker/uvicorn server) **2 minutes before** starting the recorder so the free-tier container wakes up.
2. Open `/api/health` in a separate tab and confirm truthful status (`engine: ok`, `ai`, `ocr`, `db: ok`, `demo_mode: true`).
3. Confirm the browser window is at `1280×720` or `1280×800`, notifications muted, and a fictional sample order (`.txt` or digital `.pdf`) is ready to paste or drop.

## Timed Script

| Time | Screen | Speaker / Action | Talking Points |
|---|---|---|---|
| **0:00 – 0:30** | Speaker on camera → `/` (Review Queue) | Open with the problem and show the real app landing page. | "Under Section 479 of the Bharatiya Nagarik Suraksha Sanhita, undertrials who serve one-half — or one-third for first-time offenders — of the maximum term qualify for bail consideration. Calculating this across paper orders is slow and error-prone. **Mukti** is a decision-support tool built on fictional data that reads an order, computes the date, shows its working, and leaves the decision to a human." |
| **0:30 – 1:10** | `/` (Review Queue) | Point out the yellow **Decision-support** banner, the **DEMO MODE** chip, the 4 KPI tiles, and footer health chips. Click **Needs review**, then **All**, and type a search term. | "Every number here is computed live at read time from the 12 fictional seeded cases — ranked by days overdue descending. Footer chips report the real state of Engine, AI, and OCR. Status pills always pair an icon with a label, and demo cases can be deleted with confirmation." |
| **1:10 – 2:10** | `/analyze` (New Analysis) | Click **New Analysis**. Paste the fictional court order (`BA-901-2026`, `IPC 379`, arrested `10/01/2025`, first-time offender). Click **Analyze order**. Click an extracted field to highlight its `<mark>` span in the source text. Click **Recalculate**, then **Save to Review Queue**. | "Extraction runs offline with deterministic regexes and optional Gemini structured JSON under a strict schema. Every field shows its confidence and source (`regex`, `llm`, `merged`, or `default`). Clicking a field highlights the exact character span inside the order text. I can review or edit any input before saving — a human stays in the loop." |
| **2:10 – 3:05** | `/cases/:caseId` (Case Detail) | Show the **DetentionTimeline** SVG ruler, KPI metrics, and numbered **Calculation Working** steps. Open **Edit Case Inputs**, change `delay_by_accused_days` to `15`, and click **Save & recalculate**. Scroll to the append-only **Audit log**. | "The timeline marks custody start, one-third, one-half, maximum term, today, and any hatched accused-delay segment. Below it are the exact numbered steps. When I update accused delay days, the dates, working steps, and immutable audit log update immediately — SQLite triggers block UPDATE and DELETE on `audit_log`. Applications are drafted for the Jail Superintendent under Section 479(3); Mukti never auto-files." |
| **3:05 – 3:40** | `/method` (Method & Evidence) | Navigate to **Method**. Show the Section 479 rules summary, the live `GET /api/sections` table (noting Verified vs Unverified badges), and the live **Evaluation results** panel. | "We document the law rules as implemented, our 365-day/30-day term convention, and an honest verification badge for every offence section. When an evaluation run is recorded, overall accuracy, ablation, and failure cases appear live here." |
| **3:40 – 4:00** | Speaker / `/` or `/method` | Wrap up with verification status and next steps. | "Today we have 162 passing backend tests including security tests, 32 frontend tests, a live headless-browser end-to-end test, and zero-vulnerability production npm dependencies. Next steps: primary-text law-student sign-off, completing the Section 479(3) PDF generator route, and publishing the synthetic evaluation run." |

## Post-Recording Checklist (`SRC-07` to `SRC-15`)
- [ ] Duration is between **3:00 and 5:00** minutes.
- [ ] Real prototype shown live (no slides-only segments).
- [ ] At least one team member appears or speaks.
- [ ] Uploaded to YouTube (Unlisted) or Google Drive ("Anyone with the link can view").
- [ ] Link opened and played in an **incognito** browser window.
