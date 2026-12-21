---
title: Fuel card fraud detection for a courier fleet
summary: A Kansas City courier with 152 vehicles saw fuel spend climb from $80k to $108k a month and suspected its drivers. I matched a year of card swipes against telematics and fuel sensors, showed that the jump was business and price, and built a ranked review list that caught a card skimmer and six vehicles with a pattern.
lang: en
page: fraude-combustible
date: 2026-11-19
cover: /projects/bluestem/cover-en.png
tools: [Python, pandas, NumPy, SciPy, folium, Jupyter, JavaScript]
embed: /projects/bluestem/desk.html?lang=en
embedHeight: 900
caseStudy: /projects/bluestem/case.html?lang=en
simulated: true
highlights:
  - { value: "150 / 150", label: "transactions at the top of the review list confirmed as real by the client" }
  - { value: "< 4%", label: "of the $27.7k monthly jump was leakage: the rest was more miles, new vans and price" }
  - { value: "10 cards", label: "cloned at a single pump, $5.9k still claimable from the card issuer" }
---

## The problem
Bluestem Courier runs 152 vans, box trucks and pickups around Kansas City. Fuel spend went from **$80k in February to $108k in October**, and the owner wanted to know how much of it was drivers stealing. The fleet manager had a year of fleet card transactions, daily telematics, fuel-sensor events, dispatch, shop visits and the card-to-vehicle log, but nothing tied them together.

## What I did
- **Audited before accusing:** 269 rows repeated across downloads, 133 duplicate authorizations billed once, 67 voids, two date formats, telematics in UTC against cards in local time (5 or 6 hours apart depending on daylight saving), mistyped driver numbers and stations with flipped coordinates.
- **Linked every swipe to its context** with an as-of join (which vehicle held the card at that moment), the day's miles, the fuel sensor within −15/+60 minutes, the dispatched driver and shop visits.
- **Decomposed the jump** (LMDI) into more miles, 12 new vans, price, fuel economy and leakage. Leakage was under $1,000 a month.
- **16 rules measured against a control group** of 124 clean vehicles, so every rule has a false-alarm rate. Weak rules only count when a vehicle repeats them far more than chance (Poisson test). Alerts combine into a score: 1 − Π(1 − p).
- **Common point of purchase:** all 10 cards used in Oklahoma and Texas had swiped at the same truck stop in July: a skimmer.

![Change in fuel spend vs February, by cause](/projects/bluestem/spend-en.png)
*Almost all of the increase is business and price; leakage (red) peaks in July and August, when the cloned cards were used.*

## Result
The client checked the top 150 transactions on the list: **all 150 were real**. The year's loss is about **$21,600 (range $20.1k–23.2k), under 2% of $1.12M** in fuel: $7.9k from cloned cards (most of it claimable), ~$10.9k across six vehicle cases written up as leads to verify, and the rest premium fuel and shop items. I closed with card controls simulated on the year's data: a gallon cap, a state limit and cancelling cards on sale alone would have stopped 63% of the $16.6k in suspicious fills.

![The 10 cloned cards and the Oak Grove pump](/projects/bluestem/skim-en.png)
*Every compromised card went through Midway Travel Center #6 between 10 and 28 July. Four more cards that swiped there should be replaced.*

Below is the review desk: move the cut-off, switch rules off and open any transaction to see its receipt, what telematics and the sensor say and why it is on the list. The full case study walks through every step with interactive charts.
