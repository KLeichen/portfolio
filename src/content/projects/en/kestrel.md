---
title: Quality control and root cause in an injection molding plant
summary: A plastic cap plant went from 5 to 61 complaints a month from its biggest customer, who threatened to leave. With control charts and 223 complaints traced back to the run that made them, I found the three real causes, disproved four of the team's theories and built a plan that gets back to ~5 complaints a month.
lang: en
page: control-calidad-moldeo
date: 2026-12-17
cover: /projects/kestrel/cover-en.png
tools: [Python, pandas, statsmodels, SciPy, matplotlib, Jupyter, JavaScript]
embed: /projects/kestrel/board.html?lang=en
embedHeight: 1000
caseStudy: /projects/kestrel/case.html?lang=en
simulated: true
highlights:
  - { value: "61 → ~5", label: "complaints a month, today and with the plan (customer limit: 10)" }
  - { value: "~$90k", label: "saved a month, for $22,300 + $2,800/month" }
  - { value: "7 weeks", label: "earlier warning from the watch rule I left behind" }
---

## The problem
Kestrel makes about 10 million caps a month on 6 injection molding presses. Its biggest customer, a cosmetics brand buying $1.9M a year, started getting cracked caps and caps that won't seal: **from 5 complaints a month in spring to 61 in October**, and a formal warning that the business would move unless they got under 10 by March. Everyone had a theory: the humid summer, the night shift, a new operator. Purchasing swore the cheaper resin couldn't be it, since its certificates were in spec.

## What I did
- **One clean table per run** (4,727): inspection ids in two formats depending on the tablet, inspections saved twice, press 6 reading in Fahrenheit, complaints duplicated by phone and lot codes typed five ways. The night-shift code hides a trap: the inkjet prints the calendar date, so a cap made at 3 a.m. comes from the run that started the day before.
- **p-charts** per press, defect and week, to separate old, already-fixed signals from the ones still going on.
- **Root cause with a binomial regression** over every run, which tests each theory with the others held fixed, and **every complaint traced back to its run** to check whether final inspection was doing its job (it passed 97% of the runs that ended in a complaint).
- **A priced plan**: complaints grow with the square of the defect rate and arrive 9 to 45 days after production, so I projected month by month when the customer's number drops.

![Cracks by resin and dryer state, and each lot's moisture](/projects/kestrel/resin-en.png)
*The cheaper resin arrives 2.5 times wetter: it doubles cracks even with a good dryer.*

## Result
Three causes explain almost everything: **press 4's dryer, failing since August** (its alarm was silenced by raising the limit), **a worn mold** whose defects moved with it from press to press, and **the cheaper resin, which arrives wetter**. Humidity, the night shift and the new operator: no effect. The plan costs $22,300 plus $2,800 a month, saves about $90,000 a month and gets complaints down to ~5 in time for the deadline. I also left a daily rule that would have flagged the dryer seven weeks before the wave of complaints.

![Complaints per month, fix by fix](/projects/kestrel/plan-en.png)

Below you can browse the control charts for all 6 presses, trace any complaint back to its run, move the plan's dates and try other limits for the watch rule. The full case study is written as an 8D report, the standard problem-solving format in manufacturing.
