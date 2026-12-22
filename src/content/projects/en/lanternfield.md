---
title: A book recommender for an independent bookshop's newsletter
summary: Five bookshops sent the same six books to 8,000 members. With almost three years of sales I built a recommender (EASE + series + authors), tested it fairly against what the shop already did, and delivered the January list with a reason for every book. In the test, 46 in 100 members bought one of their six books, against 4 with the staff picks.
lang: en
page: recomendaciones-libros
date: 2026-12-22
cover: /projects/lanternfield/cover-en.png
tools: [Python, pandas, NumPy, SciPy, matplotlib, Jupyter, JavaScript]
embed: /projects/lanternfield/desk.html?lang=en
embedHeight: 900
caseStudy: /projects/lanternfield/case.html?lang=en
simulated: true
highlights:
  - { value: "46 vs 4", label: "members in 100 who bought one of their 6 recommended books, vs the staff picks (Nov–Dec test)" }
  - { value: "+$4.6k", label: "estimated extra profit a month from the personalised email (range $1.9k–5.4k)" }
  - { value: "4,896", label: "January emails ready, with a printed reason and 0 broken rules" }
---

## The problem
Lanternfield Books runs five shops in Oregon and a web shop, with about 8,000 members on its discount card. Every month it sends them an email called *Picked for You*, but everyone got the same six staff picks: 38% opened it and 1 in 85 bought something. The marketing manager wanted a truly personal January email, and numbers to convince the owner, who thought it was enough to *"send more books by authors they already bought"*.

## What I did
- **Cleaning:** merged 3,491 ISBNs into 2,243 books (hardcover, paperback and audiobook of the same book, with titles and authors written differently), merged 158 members who signed up twice, dropped the house card cashiers used in 2024, and kept returns and gifts (with and without a receipt) out of the taste profile.
- **How members read:** the typical member reads 62% in one genre, and series are half of everything bought; 59% of people who buy book 1 go on to book 2.
- **A fair test:** recommend with what was known on 31 October, then check what each member bought from 1 November to 20 December. Settings were chosen earlier, on September–October.
- **Seven recommenders:** staff picks, bestsellers, the owner's rule (same authors), genre profile, item-kNN, **EASE** (a closed-form book→book model) and a **hybrid**: EASE + the next book of each series + favourite authors.
- **New members:** the genres they tick at signup triple the hit rate.
- **Value:** I used six months of the newsletter as a natural experiment (for some members a staff pick happened to fit perfectly) to measure how much people buy from the email depending on how well the book fits.

![Members in 100 who bought one of their six books](/projects/lanternfield/score-en.png)
*Fair test, November–December 2026: the hybrid finds a book for 46 in 100 members; the staff picks for 4.*

## Result
The January list covers 4,896 members, six books each with a printed reason (*"Next in the series…"*, *"More from this author…"*, *"Because you read…"*), with no books they own in any format, nothing out of print, at most two per author and no skipped series books. It's expected to sell about **550 books a month from the email** against ~40 with the staff picks: **+$4,600 profit a month** (range $1,900–5,400). Against the synthetic data's "truth", the list gets 12.5 times the staff picks' purchases and 86% of the best possible. I recommended confirming it with a 10% control group for two months.

![Purchases from the email by how well the book fits](/projects/lanternfield/curve-en.png)

Below you can open any test member's email, see what they bought next and compare the lists. The full case explains every step.
