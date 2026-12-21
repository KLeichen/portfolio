---
title: Causal impact of an unlimited car wash club
summary: A chain of 22 car washes in Phoenix launched a monthly membership at 12 sites and had three different numbers on whether it worked (+21%, "it eats our sales", +16 points). With difference in differences I separated the club's effect from everything else that happened in 2026 and turned it into dollars for the rollout decision.
lang: en
page: club-lavado
date: 2026-12-03
cover: /projects/brightwater/cover-en.png
tools: [Python, pandas, NumPy, statsmodels, matplotlib, Jupyter, JavaScript]
embed: /projects/brightwater/club.html?lang=en
embedHeight: 960
caseStudy: /projects/brightwater/case.html?lang=en
simulated: true
highlights:
  - { value: "+$16k", label: "contribution per site per month once the club settles (range $13-19k)" }
  - { value: "+21% → +8%", label: "the growth the owner saw, against the part that is really the club" }
  - { value: "$554k", label: "made by November, after software and launch costs" }
---

## The problem
Brightwater runs 22 car washes in Phoenix. In 2026 it launched the **Unlimited Wash Club** ($24.99 or $39.99 a month, unlimited washes) at 7 sites in May and 5 more in August. The owner said club sites were **up 21%**, the site managers said the club **was eating single-wash sales**, and finance said it added **16 points** against the other sites. Before spending $6,000 per site plus $450 a month to take it to the last 10 sites, the VP of Operations needed to know what the club did, in dollars.

## What I did
- **One clean site × month table** joining the POS (two export formats, 180 duplicate rows, 31 days that never synced, one site with revenue in cents) with membership billing, which lived in another system with site names typed by hand. Member washes ring up at $0 in the POS: without joining the two, the club looks like a loss.
- **Fair comparisons:** I removed a site with road works out front for 10 months, one that closed for six weeks, two comparison sites that got a competitor next door, and one where the club and the competitor arrived almost together.
- **Imputation difference in differences** (Borusyak, Jaravel & Spiess, 2024): I learned from every month *without* the club how each site moves with the chain, and predicted each club month "as if it didn't have the club". Ranges from a site bootstrap, the effect month by month since launch, two placebos and eight model variants.
- **From revenue to contribution to a decision:** $1.40 per wash, payback of the launch cost and a first-year projection for each of the last 10 sites.

![May sites: actual vs what they would have sold without the club](/projects/brightwater/actual-en.png)
*Before launch the model fits almost perfectly; after it, the gap that belongs to the club opens up.*

## Result
All three numbers were correct arithmetic with the wrong comparison. The +21% mixed the price rise, the whole chain's growth and one site coming back from road works (+62% on its own); the club's part is **~8 points**. The club adds **+$15.4k revenue per site per month** on average (+6%) and **+$16k contribution** from the third month. The managers were right that single washes are lost, but for each one there are ~3.5 member washes and the fees more than make up for it. The launch pays for itself in two months.

![Club effect by months since launch](/projects/brightwater/effect-en.png)
*Zero before, a dip in the $1 promo month, then a ramp.*

I recommended **launching at the 6 express sites** (~$600k contribution in year one) and **staggering the 4 flex sites**, where the club has never been tried: break-even is just 0.6%, and holding two back keeps a comparison group. The client signed off with no changes.

Below you can explore each site, the effect over time, the three claims and a rollout calculator. The full case explains the method step by step with interactive charts.
