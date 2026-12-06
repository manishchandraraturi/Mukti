# law-rules.md — the law as Mukti implements it

Owner: Manish. Reviewed by: a law student or legal-aid volunteer (sign-off in section 6). **This is not legal advice.** Mukti is a decision-support tool; a human reads the order and decides.

## 1. What Section 479 BNSS says (sources checked Dec 2026)
Section 479 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (in force 1 July 2024) is titled "Maximum period for which undertrial prisoner can be detained". It carries forward Section 436A CrPC with changes.
1. **Sub-section (1):** an undertrial who is accused of an offence (not one for which death or life imprisonment is specified as one of the punishments) and who has undergone detention for a period extending up to **one-half of the maximum period of imprisonment** specified for that offence shall be released by the court on bail.
2. **First proviso:** a **first-time offender** (a person who has never been convicted of any offence in the past) is released on bond after **one-third** of the maximum period.
3. **Second proviso:** the court may, after hearing the Public Prosecutor and for reasons recorded in writing, order continued detention beyond that period (or release on bail instead of a bond).
4. **Third proviso:** no person may be detained during investigation, inquiry or trial for more than the **maximum period of imprisonment** provided for the offence.
5. **Explanation:** in computing the period, detention passed due to delay in proceedings **caused by the accused is excluded**.
6. **Sub-section (2):** where investigation, inquiry or trial in **more than one offence or in multiple cases** is pending against a person, he shall not be released on bail under this section.
7. **Sub-section (3):** the **Jail Superintendent** must apply in writing to the court for release once the one-half or one-third period is complete.
Sources (open in a browser and read): Indian Kanoon text https://future.indiankanoon.org/doc/87702491/ · MHA press release https://pib.gov.in/PressReleseDetailm.aspx?PRID=2117796 · Bar & Bench analysis https://barandbench.com/columns/analysing-the-remedy-of-bail-under-section-479-of-bnss · iPleaders summary https://blog.ipleaders.in/maximum-detention-of-an-undertrial-and-release-section-479-bnss/ · LiveLaw on 479(2) https://livelaw.in/articles/when-exceptions-swallow-rule-problem-section-479-bnss-307288 · Karnataka High Court applying 479(2) https://www.verdictum.in/court-updates/high-courts/karnataka-mr-k-ramakrishna-vs-the-assistant-director-no-bail-under-section-479-bnss-in-multiple-cases-1559297
**UNVERIFIED primary text:** exact sub-section wording above is summarised from these secondary sources. The law student confirms it against the official text (indiacode.nic.in) in section 6.

## 2. How Mukti implements it
| Law | Mukti rule | Where |
|---|---|---|
| One-half / one-third | threshold `ONE_HALF` or `ONE_THIRD` from `first_time_offender` | architecture.md section 8 steps 4 to 6 |
| Excludes death or life offences | `NOT_ELIGIBLE` with `LIFE_OR_DEATH_OFFENCE` | step 2 |
| Delay by accused excluded | delay days are added to every date | step 5 |
| Maximum term | `max_term_end_date` and `EXCEEDS_MAX_TERM` | steps 5 and 10 |
| 479(2) multiple offences or cases | `NEEDS_REVIEW` with `MULTIPLE_OFFENCES_479_2` or `OTHER_CASES_PENDING_479_2` | step 8 |
| 479(3) duty | application drafted for the Jail Superintendent | architecture.md section 10 |
| Second proviso | `legal_notes`: eligibility is not automatic release | step 11 |

## 3. Statuses and reason codes
| Status | Meaning | Plain wording in the UI |
|---|---|---|
| `OVERDUE` | threshold date has passed, no review reason | "Eligible for consideration since <date>" |
| `DUE_SOON` | threshold within `DUE_SOON_DAYS` | "Eligible in <n> days" |
| `NOT_YET` | threshold further away | "Not yet eligible. Date: <date>" |
| `NEEDS_REVIEW` | a human must decide something first | "Needs review: <reasons>" |
| `NOT_ELIGIBLE` | offence carries death or life | "Not covered by Section 479(1)" |
Reason codes: `MULTIPLE_OFFENCES_479_2`, `OTHER_CASES_PENDING_479_2`, `FIRST_TIME_UNKNOWN`, `OTHER_CASES_UNKNOWN`, `SECTION_UNKNOWN`, `SECTION_UNVERIFIED`, `LIFE_OR_DEATH_OFFENCE`, `EXCEEDS_MAX_TERM`.

## 4. Open legal questions (Mukti does not decide these)
1. **What counts as "more than one offence"?** Commentators note a single FIR with several sections could trigger 479(2); courts have differed; the Karnataka High Court has applied it strictly in a PMLA matter. Mukti flags such cases `NEEDS_REVIEW` and shows provisional dates.
2. **Which maximum applies when several sections are charged?** Mukti uses the longest maximum for the provisional date and says so.
3. **Retrospective application:** the Centre has told the Supreme Court that Section 479 applies to cases pending before 1 July 2024 (**UNVERIFIED primary source**). Mukti applies it to both IPC and BNS offences.
4. **Term arithmetic:** Mukti converts years to 365 days and months to 30 days (assumption A-05). The law student says whether to switch to calendar arithmetic.
5. **BNS 303(2) theft** has a higher term for repeat convictions; the corpus avoids it until the student decides how to treat it.

## 5. What Mukti never does
Never files anything, never says "must be released", never replaces a lawyer or judge, never uses real prisoner data.

## 6. Sign-off record (fill in P3-d)
| Reviewer (name or role) | Date | What they checked | Corrections |
|---|---|---|---|
| <fill in> | <fill in> | <fill in> | <fill in> |
