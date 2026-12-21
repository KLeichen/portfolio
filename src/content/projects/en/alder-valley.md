---
title: Hospital nurse staffing, from costs to the schedule
summary: A community hospital doubled its agency nurse spend in a year and nobody knew why. I checked 45,000 shifts against the legal ratio, tested the team's four theories, worked out how many nurses to hire, and used optimisation to build a two-week schedule 20% cheaper than the unit manager's draft.
lang: en
page: staffing-enfermeria
date: 2026-11-05
cover: /projects/alder-valley/cover-en.png
tools: [Python, pandas, NumPy, matplotlib, PuLP, HiGHS, Jupyter, JavaScript]
embed: /projects/alder-valley/board.html?lang=en
embedHeight: 1320
caseStudy: /projects/alder-valley/case.html?lang=en
simulated: true
highlights:
  - { value: "16.8%", label: "of shifts below the legal ratio, while 17.8% were overstaffed" }
  - { value: "14 hires", label: "recommended: +$344k a year net of salary and benefits" }
  - { value: "−20%", label: "cost of the optimal 3N schedule vs the draft, with no rule broken" }
---

## The problem
Alder Valley is a community hospital with five inpatient units. State law sets a minimum number of nurses per patient on every shift, and when someone is missing the options are overtime, the float pool, an agency nurse or running below ratio. Agency spend went from **$1.29M in 2025 to a $3.0M pace in 2026**, and the finance committee asked the chief nursing officer to explain it. Everyone had a theory: the ICU can't hire, the 5th floor lost half its staff after a manager change, 3N got harder when it became step-down, people call out every weekend.

## What I did
- **One clean table per shift** (45,223, staff and agency): employee ids that lost their leading zeros, times in three formats and two UTC offsets, 11- and 13-hour nights on the clock-change dates, more than 40 spellings of unit names, and an agency that **billed 18 shifts twice ($31,466)**.
- **Ratio compliance shift by shift**, using each shift's peak census and 3N's move from 1:4 to 1:3 in April. One shift in six was short, but almost as many were overstaffed: 342 agency shifts were paid on shifts that were already covered.
- **The four theories, tested**: the ICU and the 5th floor explain most of the increase, 3N never got budget for the 8.4 new positions its ratio requires, and the weekend effect is small.
- **Hire or pay agency**: the full cost of a staff nurse (benefits, night differential, $12,000 orientation, months to fill) against an agency shift that costs $460-660 more. From that, how many hires each unit should get and how fast they pay back.
- **An optimal schedule** for 3N's next two weeks with integer programming (PuLP + HiGHS): 41 nurses, ratio met on every shift, rest rules, requested days off and hour limits, minimising overtime, float and agency.

![Agency spend by unit and month](/projects/alder-valley/spend-en.png)
*The jump starts in late 2025 in the ICU and on the 5th floor; from April 3N adds to it.*

## Result
The recommendation is **14 hires (7 ICU, 6 on 3N and 1 on Med-surg 4)**: $443,000 one-time, each pays back in 10 to 12 months, and the whole plan saves about $344,000 net a year. Hiring doesn't pay on the 5th floor or in pediatrics: the problem there is retention and seasonality. The model's schedule costs **$70,241 against $87,633 for the draft**, which also broke 11 rules and 18 requested days off; the model breaks none.

![Schedule cost: draft vs model](/projects/alder-valley/schedule-en.png)

Below you can explore the board: each unit's ratio month by month, the hire-or-agency math with your own assumptions, and the 3N schedule shift by shift, with every rule the draft broke. The full case study walks through the cleaning, each theory and the optimisation model.
