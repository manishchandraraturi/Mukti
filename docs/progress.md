# progress.md — live status and memory

Owner: Manish only. Update after EVERY merged slice and every completed phase. Any AI session starts by reading this file.

## Current status
- Current phase: **P0** (not started)
- Last checkpoint accepted: none
- Next slice: P0-a
- Demo cut line: end of P7 (24 Dec 2026)
- Submission target: 3 Jan 2027 (deadline 5 Jan 2027 11:59 pm)

## Phase status
| Phase | Status | Notes |
|---|---|---|
| P0 | NOT STARTED | |
| P1 | NOT STARTED | |
| P2 | NOT STARTED | |
| P3 | NOT STARTED | |
| P4 | NOT STARTED | |
| P5 | NOT STARTED | |
| P6 | NOT STARTED | |
| P7 | NOT STARTED | |
| P8 | NOT STARTED | |
| P9 | NOT STARTED | |
| P10 | NOT STARTED | |
| P11 | NOT STARTED | |
| P12 | NOT STARTED | |

## Verified and unverified external facts
| Fact | Status | How to verify or where it came from |
|---|---|---|
| Antigravity reads a root AGENTS.md | VERIFIED (Dec 2026 search of Antigravity docs) | antigravity.google/docs/rules |
| Freebuff reads a root AGENTS.md (short file, links to docs) | VERIFIED (Codebuff docs search) | codebuff.com/docs/tips/knowledge-files |
| Render free web service: Docker supported, sleeps after 15 min idle, ephemeral disk | VERIFIED (render.com/free, Dec 2026 search) | render.com/free |
| google-genai is the Gemini SDK; AI Studio issues free keys; JSON response schema supported | VERIFIED (Dec 2026 search) | ai.google.dev/gemini-api/docs |
| BNSS Section 479 structure (one-half, one-third, exclusions, 479(2), 479(3)) | VERIFIED from secondary sources; primary text UNVERIFIED | docs/law-rules.md section 1; law student confirms |
| NCRB 75.8% undertrial figure; 951/334 MHA drive; Supreme Court direction | UNVERIFIED primary (press reports) | Vaishnavi checks the NCRB PDF and PIB in P8 |
| Exact package versions (React, Vite, FastAPI, SQLModel, reportlab, pytest, etc.) | UNVERIFIED | agent records the installed versions here in P0 |
| Gemini free-tier limits and current Flash model name | UNVERIFIED | Manish reads AI Studio; sets GEMINI_MODEL |
| @fontsource package names; openapi-typescript usage | UNVERIFIED | agent checks on install and records |
| Freebuff on native Windows | UNVERIFIED | Shreesha checks codebuff.com/docs; Plan B exists |
| Render free memory limit (community note: 512 MB) | UNVERIFIED | Render dashboard |
| Kaggle free GPU quota | UNVERIFIED | notebook runs on CPU anyway |

## Installed versions (fill in P0)
| Tool or library | Version |
|---|---|
| Python | <fill in> |
| Node | <fill in> |
| FastAPI | <fill in> |
| React | <fill in> |

## Important decisions
See docs/decisions.md (DEC-01 to DEC-08).

## Known bugs and issues
None yet.

## Change log after each phase
Format: `YYYY-MM-DD — Pn — what changed — evidence link`.
- (nothing yet)

## Rule
This file must be updated every time a slice is merged and every time a phase is completed, so the next AI session does not repeat work or get confused. If this file disagrees with the code, fix this file in the same PR.
