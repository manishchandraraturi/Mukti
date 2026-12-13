# REPORT
PHASE/SLICE: P3 / P3-a   OWNER: Shreesha
TASK: Offence-section table (`backend/data/sections.json`) and the loader/lookup in `backend/app/engine/sections.py`.
STATUS: DONE
BRANCH: engine/P3-a · PR: none · LAST COMMIT: 239290f · PUSHED: no (not committed and not pushed; the owner commits and opens the PR)

## 1. What I built (plain English, 10 lines or fewer)
1. `backend/data/sections.json` holds 15 starter IPC offence rows, each with a title, maximum term or a life/death flag, a source URL, `verified: false` and a note that a human must check it.
2. It also holds the `ipc_to_bns` map for those 15 sections.
3. `backend/app/engine/sections.py` reads that file, checks every rule of docs/schema.md section 5, and stops with a clear error when a row is bad.
4. `lookup(SectionRef) -> SectionRecord` follows the signature in docs/architecture.md section 5 and raises `SectionNotFound` for an unknown section.
5. `bns_section_for(ipc_section)` returns the BNS number from the map.
6. The file path is built from the module location. The module never reads `os.environ`.
7. 19 tests in `backend/tests/engine/test_sections.py` cover the acceptance criteria and the bad-row rules.

## 2. Files changed
| Path | New/Modified | Why |
|---|---|---|
| `backend/data/sections.json` | New | The law table, docs/schema.md section 5 (ADD-06) |
| `backend/app/engine/__init__.py` | New | Makes `app.engine` a package |
| `backend/app/engine/sections.py` | New | Load, validate, lookup, IPC to BNS map |
| `backend/tests/engine/test_sections.py` | New | 19 tests for the loader and lookup |
| `reports/shreesha/P3-a.md` | New | This report |

## 3. Requirement IDs
| ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
|---|---|---|
| ADD-06 (P3-a part: law table in git with source URL and verified flag) | DONE for the table and the loader; PARTIAL for the full row (the release check is not built yet) | `backend/data/sections.json:1`, `backend/app/engine/sections.py:148` (`load_table`), `backend/app/engine/sections.py:173` (`lookup`), tests `test_every_shipped_row_is_unverified_and_has_a_source`, `test_shipped_table_loads_from_the_module_path` |

## 4. SPEC GAPS (CAPITALS)
SPEC GAP: ADD-06-RELEASE-CHECK — NO RELEASE CHECK EXISTS THAT FAILS WHEN AN EVALUATION ORDER USES AN UNVERIFIED SECTION — ADD-06 SAYS "release check fails if an evaluation order uses an unverified section", docs/prd.md says "manual check before the demo"; no release-check script is owned by this slice and no such step exists in `.github/workflows/ci.yml`. Owned by Manish (CI, tools).

## 5. Commands run (RAW output, last ~30 lines each)
```
$ cd backend && python -m ruff check . ; echo "RUFF_EXIT=$?"
All checks passed!
RUFF_EXIT=0

$ cd backend && python -m pytest tests/engine -q ; echo "PYTEST_EXIT=$?"
...................                                                      [100%]
=============================== warnings summary ===============================
..\..\..\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14
  C:\Users\shree\AppData\Local\Programs\Python\Python313\Lib\site-packages\anyio\pytest_plugin.py:14: PytestRemovedIn10Warning: _pytest.python.CallSpec2 has been renamed to CallSpec.
  The CallSpec2 alias will be removed in pytest 10.
  Update imports to use CallSpec instead.
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
19 passed, 1 warning in 0.58s
PYTEST_EXIT=0

$ cd backend && python -m ruff format --check . ; echo "FMT_EXIT=$?"
31 files already formatted
FMT_EXIT=0

$ cd backend && python -m pytest tests -q 2>&1 | tail -5 ; echo "FULL_EXIT=${PIPESTATUS[0]}"
  See https://docs.pytest.org/en/stable/deprecations.html#callspec2-renamed
    from _pytest.python import CallSpec2

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
67 passed, 1 skipped, 1 warning in 8.74s
FULL_EXIT=0

$ cd backend && python -c "from app.engine import sections; t=sections.get_table(); ..."
rows 15
acts ['IPC']
life ['302', '307']
verified {False}
map {'302': '103(1)', '307': '109(1)', '323': '115(2)', '324': '118(1)', '325': '117(2)', '341': '126(2)', '342': '126(3)', '352': '131', '379': '303(2)', '406': '316(2)', '420': '318(4)', '447': '329(3)', '498A': '85', '504': '352', '506': '351(2)'}

$ cd .. && git status --short ; git branch --show-current ; git log --oneline -3
?? backend/app/engine/
?? backend/data/
?? backend/tests/engine/
engine/P3-a
239290f Extraction/p2a contract sync (#9)
30e6170 feat: schemas and db models (#8)
88b319c Extraction/p5 b (#7)
```

## 6. Manual verification (what I ran or clicked and saw) + screenshot paths
- I loaded the shipped table in a Python one-liner and read its summary (section 5, last block): 15 rows, all `IPC`, life/death rows 302 and 307, every row `verified: false`.
- I did not open indiacode.nic.in, so no maximum term in the file is confirmed. That is P3-d's job.
- No screenshots: this slice has no user interface.

## 7. Acceptance criteria from docs/phases.md
- [x] `backend/data/sections.json` per docs/schema.md section 5, starter entries all `verified: false`. Evidence: `backend/data/sections.json`, test `test_every_shipped_row_is_unverified_and_has_a_source`.
- [x] `backend/app/engine/sections.py`: load, validate (fail loudly on bad rows), `lookup(SectionRef)`, IPC to BNS map. Evidence: `sections.py:115` `parse_table`, `sections.py:148` `load_table`, `sections.py:173` `lookup`, `sections.py:178` `bns_section_for`.
- [x] Loader rejects a row missing `source_url`. Evidence: test `test_row_missing_source_url_is_rejected` (`SectionLoadError: a section row is missing source_url; source_url is required`), plus `test_blank_source_url_is_rejected` and `test_source_url_from_other_site_is_rejected`.
- [x] Lookup of an unknown section raises `SectionNotFound`. Evidence: tests `test_unknown_section_raises_section_not_found`, `test_unknown_act_section_pair_raises_section_not_found`.
- [x] Tests for unknown section, bad row, life/death flag. Evidence: `test_life_or_death_row_may_omit_max_term`, `test_missing_max_term_without_life_or_death_is_rejected`, `test_duplicate_section_is_rejected`, `test_wrong_schema_version_is_rejected`, `test_broken_json_is_rejected`.

## 8. Deviations from docs or prompt
1. `source_url` for every row is `https://www.indiacode.nic.in/` (the site root), not a deep link to the section page. I did not want to invent a section anchor or a handle number that I have not opened. Each `notes` field says to open the Indian Penal Code, 1860 there and verify the section. P3-d should replace these with the exact page links while it verifies.
2. The prompt says "about 10 to 15 rows"; I shipped 15. All are IPC. No BNS rows are shipped, as the prompt asked, and the IPC 379 notes record the BNS 303(2) repeat-offender nuance.
3. The loader also rejects a `source_url` that does not start with `https://www.indiacode.nic.in` and a missing `ipc_to_bns` entry for a listed IPC section. The prompt asked for both as data rules; failing loudly is consistent with docs/schema.md section 5.
4. `verified_on` is typed `str | None` in `SectionRecord`. docs/schema.md section 5 does not say if it is a date or a text stamp.

## 9. Assumptions
1. `max_term` is calendar parts (`years`, `months`, `days`) and the engine converts them to days later with the A-05 rule (years × 365, months × 30). This slice does the conversion nowhere.
2. A section with `life_or_death_option: true` may still carry a `max_term` (the loader allows it); the shipped life/death rows leave it `null`.
3. Sections are identified by the exact pair `(act, section)`, and the section string keeps its order-style form (`"303(2)"`, `"379"`).
4. The default path `backend/data/sections.json` is resolved from `__file__`, so it works from any working directory.

## 10. Env vars, accounts or actions needed from a human (names only)
- `verified_by`, `verified_on` in `backend/data/sections.json` (set during P3-d by the law reviewer, via a PR to this file).
- Manish: a `docs/progress.md` line for P3-a and an `docs/decisions.md` entry only if a new library is added (none was added in this slice).

## 11. Known issues, risks, unsure points
- **No term is verified.** All 15 rows are written from memory and marked `verified: false` on purpose.
- Rows I am least sure about, in order: **IPC 506** (the 2-year part applies only to the first kind of criminal intimidation; a threat of death or grievous hurt is up to 7 years, so a case with that threat would get too short a maximum), **IPC 324** (3 years, but hurt by a dangerous weapon can also attract other sections), **IPC 498A** (3 years, and it is a relationship-specific offence rarely used in this demo), **IPC 307** (life only where hurt is caused; otherwise up to 10 years, so the single "life option" flag hides a two-part term), **IPC 325** (7 years) and **IPC 420** (7 years).
- Every BNS number in `ipc_to_bns` is also from memory and each row's notes say it must be verified.
- IPC 302 and 307 keep `max_term: null`. P3-b must read `life_or_death_option` first and return `NOT_ELIGIBLE` / `LIFE_OR_DEATH_OFFENCE`, never a computed date.
- The loader raises one error at a time (first bad row wins). That is enough for a small hand-checked file.
- Reading the file on every process start is cached with `lru_cache`; a test that rewrites the shipped file in place would need a cache clear. No test does that.

## 12. Suggestions (not implemented)
1. Add a tiny `approved` report or CI script that fails when `sections.json` has `verified: false` for a section named in `corpus/ground_truth.csv` (the ADD-06 release check).
2. Add a second test file that asserts the BNS map is symmetric once BNS rows exist.

## 13. Next suggested slice
P3-b — `calculate_eligibility` core in `backend/app/engine/rules.py` (SRC-22), which consumes `lookup()` from this slice.
