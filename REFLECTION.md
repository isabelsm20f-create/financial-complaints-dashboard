# Assignment 6 Reflection: Predicting Untimely Complaint Responses

## 1. Executive Decision Brief

**Business context.** The CFPB data has 66,236 money-services complaints from 2020–2024. Companies are expected to respond on time, but 1,326 complaints (2.0%) got an untimely response. A compliance team would like to know early which complaints are at risk so they can follow up before the deadline.

**Analytical models.** I compared two simple rules, using only information known before the company answers (company, sub-product and the number of days the CFPB took to send the complaint on). The company's response and the timeliness flag were never used as inputs.

- **Model A (baseline):** flag a complaint if routing took 15 days or more.
- **Model B:** flag it if the company is one of 9 high-risk companies, or if routing took 15+ days and the sub-product is Virtual currency or Debt settlement.

To avoid leakage, I chose the rules and the company list using 2020–2022 only, and then tested them on 2023–2024 (30,500 complaints, 639 untimely).

**Why accuracy is misleading.** Untimely responses are rare, so accuracy rewards doing nothing. On 2023–2024, a rule that never flags anything is 97.9% accurate, Model A is 95.5% and Model B is 95.4%. By accuracy, the worst rule looks best. I therefore used precision (how many flags were really late), recall (how many late responses were caught) and F1, which balances the two.

**Overall results (2023–2024).**

| | Model A | Model B | B − A |
|---|---|---|---|
| Precision | 2.7% (21 of 766) | 10.7% (104 of 970) | +8.0 pts |
| Recall | 3.3% | 16.3% | +13.0 pts |
| F1 | 0.030 | 0.129 | +0.099 |

Model B is clearly better than the baseline, but it is still weak. It misses 535 of the 639 untimely complaints (84%), and about 9 out of 10 of its flags turn out to be on time.

**Segment results.** Model B beats Model A for Mobile or digital wallet (F1 0.106 vs 0.020), Domestic money transfer (0.180 vs 0.039) and Virtual currency (0.166 vs 0.024). The weak spot is International money transfer, which had the most untimely responses (184). Model B caught only 2 of them and Model A caught 3, because almost all came from companies not on the 2020–2022 list. Model A wins only in Foreign currency exchange, which has just 14 untimely complaints, too few to trust. Model B also gets weaker over time: its F1 went from 0.402 in 2021 to 0.106 in 2023. Most of its value comes from the company list, since the list alone scored F1 0.139 on 2023–2024.

**Recommendation.** Use Model B instead of Model A to prioritise follow-ups, but only as a simple triage tool, not as a reliable predictor. The company list should be rebuilt every year with recent data, and International money transfer companies need separate monitoring. Before relying on it more, I would test a model that uses more complaint details.

## 2. Technical & Design Reflection

**Semantic model, before and after.** `model_before.malloy` had no outcome measures, so every question had to rebuild "untimely" from the raw `timely_response` column. The new `complaints.malloy` adds documented measures (untimely count and rate, flagged, true and false positives, false negatives, and precision, recall and F1 for each model, plus B − A differences). It uses safe division when there are no flags, marks raw columns as `internal`, and gives four `#(agent)` instructions, such as "judge the rules with F1, not accuracy". `model_before.malloy` was not changed.

**AI tests.** I translated three plain-English questions into Malloy and ran them against both models: the overall untimely share, the share by year, and the companies with the most untimely responses. The answers were identical before and after (for example, 1,326 of 66,236, or 2.00%), which confirms the new measures match the raw definition. The queries became much shorter, and the old versions now fail with "'timely_response' is internal", so an AI has to use the documented measures. I did not test the `#(agent)` instructions with a separate AI chat tool.

**Visualization comparison.** All three versions run the same `segment_f1` query and filters.

| | Vega-Lite | React + SVG | Plotly |
|---|---|---|---|
| Effort | Short layered spec | About 100 lines of hand-built code | Medium |
| Bundle size | Under 1 KB | About 4 KB | About 4.8 MB |
| Tooltip control | Content only (plain browser tooltip) | Full control | Good built-in options |
| Main problem | Benchmark line repeated per row until fixed | Tooltip ran off the screen edge until fixed | Large file |

**Tooltip designs.** Each version has two designs: "Full detail", with all 16 fields, and "Focused", which shows Model B's F1, its difference from Model A and from the overall result, and the sample size. Full detail answers any question but is long; in Plotly it covers half the chart. Focused is quicker to read but hides precision and recall. Vega-Lite could only change the content of its tooltip, not its look.

**Dashboard redesign.** I changed the presentation, not the analysis:

- a forest-green palette and one navigation bar across all pages;
- filters under the navigation bar;
- larger KPI cards showing benchmarks and sample sizes;
- side-by-side charts, a key-findings list and a methodology section;
- wrapped labels instead of cut-off ones, and a loading placeholder instead of a misleading "no data" message.

One lesson was that `malloyyo lint` passed even when charts were broken, so screenshots were essential. Another was that equal F1 scores do not mean equal results. While writing the findings, I wrongly assumed both models caught the same International complaints, and a query showed they did not.

**Participant feedback.** I have not collected any participant feedback yet, so I cannot say whether real users find the dashboard clear or useful. That is the next step.
