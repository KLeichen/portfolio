---
title: Price elasticity and a 2027 rate plan for a self-storage chain
summary: A 12-facility storage chain set its rates by gut feel, and the founder was sure price didn't matter. I analysed two randomized experiments nobody had looked at, measured how price-sensitive each unit size is, and built a 2027 rate plan worth about $12.7k a month in its first year that keeps the bank's occupancy covenant.
lang: en
page: precios-storage
date: 2026-12-10
cover: /projects/tallpine/cover-en.png
tools: [Python, pandas, statsmodels, NumPy, matplotlib, Jupyter, JavaScript]
embed: /projects/tallpine/planner.html?lang=en
embedHeight: 960
caseStudy: /projects/tallpine/case.html?lang=en
simulated: true
highlights:
  - { value: "−2.1 / −0.7", label: "elasticity of small vs large units: +10% on a 5×5 loses 18% of move-ins, on a 10×30 only 6%" }
  - { value: "+$12.7k → +$29k", label: "extra profit a month in 2027, and once every tenant pays the new rates" }
  - { value: "86.1%", label: "lowest 12-month occupancy under the plan (the bank needs 85%)" }
---

## The problem
Tallpine Self Storage runs 12 facilities and about 5,400 units around Raleigh-Durham. Each manager set the **street rate** for new customers and the **rent increases** for existing tenants by feel. The founder's argument: *"Every April we raise rates and May is our best month. Raise everything 10%."* The operations director wasn't convinced and needed a 2027 plan in dollars for the budget meeting. The good news: in 2025 they had run two randomized tests (random street rates ±10-20%, and random increases of 0-18%) that nobody had analysed.

## What I did
- **Cleaned** a ledger that changed software mid-way: 166 double-imported rentals, three ways of writing a facility, 24 spellings of 6 unit sizes, two date formats, "1900-01-01" for "still renting" and a $1,560 typo. Check: 99.94% of first rents match the posted rate.
- **Tested the founder's theory.** May beats April because of the moving season: in 2025, the year with *no* April raise, May still jumped 25%, as much as in the years with one.
- **Measured price sensitivity** from the random test with Poisson fixed-effects regression, leaving out weeks when a unit size was full (a full building can't take extra customers, which hides the effect).
- **Measured what each increase costs** in move-outs against the 0% group, with survival curves and a piecewise hazard model: increases pull departures forward in the first 6 months.
- **Simulated** all 72 facility × size combinations month by month to turn elasticities into dollars, with the 95% cap per facility and the bank's 85% floor even under pessimistic assumptions.

![New move-ins per month in three years](/projects/tallpine/walt-en.png)
*2025 had no April raise and May still jumped 25%: it's the season, not the price.*

## Result
Cut 5×5s by 5%, hold 5×10s and 10×15s, raise 10×10s 7.5%, 10×20s 10% and 10×30s 15%, plus one standard 14% increase instead of the managers' 2-23% spread. About **+$12,700 a month in 2027**, growing to **+$29,000** once tenants turn over, with occupancy never below the bank's limit. The client signed off and took it into the 2027 budget, with a watch rule for the 10×30 raise.

![Extra profit per month by unit size](/projects/tallpine/plan-en.png)

Below you can build your own plan on the same simulator (try the founder's "+10% on everything" and watch the bank test). The full case study walks through every step with interactive charts.
