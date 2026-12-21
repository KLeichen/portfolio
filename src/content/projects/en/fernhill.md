---
title: Garden center customer segments, and who gets the catalog
summary: A garden center with 3 stores sent the same email to every loyalty member and its spring catalog only to the biggest spenders. From three years of receipts I found seven kinds of customer, separated people between seasons from people truly lost, measured whether the 2026 catalog worked and built the 2027 list with a holdout.
lang: en
page: segmentos-vivero
date: 2026-11-26
cover: /projects/fernhill/cover-en.png
tools: [Python, pandas, scikit-learn, statsmodels, matplotlib, Jupyter, JavaScript]
embed: /projects/fernhill/guide.html?lang=en
embedHeight: 900
caseStudy: /projects/fernhill/case.html?lang=en
simulated: true
highlights:
  - { value: "7", label: "stable segments, plus 7 paper rules that agree with the model for 92% of members" }
  - { value: "748 of 1,465", label: "“inactive” members who are really gone; 484 are only between seasons" }
  - { value: "+$90–130", label: "extra spring sales per 2026 catalog, against $5.33 to cover its cost" }
---

## The problem
Fernhill Garden & Home runs 3 garden centers in Columbus, Ohio, with about 5,500 loyalty members. Everyone got the same email every two weeks, and the printed spring catalog went to the top 2,000 spenders. Three arguments were open: the owner said the 2026 catalog **"clearly worked"** because recipients spent five times more, he wanted a coupon for the **~1,500 members the POS flagged as inactive**, and the 2027 budget covered only **1,500 catalogs** at $2.40 each.

## What I did
- **One clean table, one row per real customer**: 137k receipts from two different POS systems (the new one restarted receipt numbers, so a receipt is only unique by store + date + number), 259 lost cards linked back to their owner by email or phone, and staff and landscapers found by their discount (30% and 15%) even where nobody had flagged them.
- **k-means segments** on what each member buys, in which season and how often. I chose seven groups for stability under resampling and because each one needs a different message; landscapers became a rule-based group.
- **Lost or seasonal**: I went back one year and trained a logistic regression on who actually came back (cross-validated AUC 0.85) to split today's inactive members into three bands.
- **Did the catalog work?** I rebuilt the cut-off for who got it ($993 a year) and compared customers just above and just below the line: a **regression discontinuity**, with the previous spring as a placebo.
- **2027 list**: chance of a spring visit (gradient boosting, AUC 0.93) × full-price spend in the catalog's departments, with 300 of the top 1,800 set aside at random as a holdout.

![Backtest and today's inactive members by segment](/projects/fernhill/lost-en.png)
*One year back, 89% of the people the model called "between seasons" came back; of the "gone", 16%.*

## Result
Seven groups that behave very differently: spring gardeners, backyard projects, trade pros, houseplant people, bargain hunters, new-this-fall members and the families who only come in for a Christmas tree. Of the 1,465 "inactive", **484 are just between seasons** (mostly Christmas-tree families) and **748 are gone**, most of them spring gardeners: a blanket coupon would have discounted Christmas trees for people coming back anyway.

The 2026 catalog did work, but not for the owner's reason: those customers already spent almost eight times more the spring before it arrived. Near the cut-off, recipients spent **$90 to $130 more** in spring, with the placebo at zero and a break-even of only $5.33. For 2027 I left the 1,500-name list, the profit as a range (**about +$3k cautious, +$23k middle, +$77k if 2026 repeats**) and the holdout that will say which one it was.

![The jump at the 2026 catalog cut-off](/projects/fernhill/catalog-en.png)

Below you can browse the member map group by group, sort a made-up member with the seven rules, see who a coupon is worth sending to and build the catalog list under other assumptions. The full case study walks through every step, from cleaning the receipts to the email plan per segment.
