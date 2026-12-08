# Assignment 6 – Notes for the reflection

These are working notes: the actual model results and what happened while building the dashboards. All numbers come from Malloy queries against `index.malloy` / the dashboard files (run on 2026-12-08). No human feedback has been collected yet; see the last section.

## 1. Data and set-up

- 66,236 CFPB complaints (2020–2024), all with product "Money transfer, virtual currency, or money service".
- Outcome: untimely response (`timely_response = false`) — 1,326 complaints, **2.0%**.
- Design years 2020–2022 (35,736 complaints, 687 untimely = 1.9%); held-out evaluation years 2023–2024 (30,500 complaints, 639 untimely = 2.1%).
- Leakage controls: the rules use only company, sub-product and routing delay (days from CFPB receipt to sending it to the company; never missing or negative, range 0–396). `company_response_to_consumer`, `company_public_response` and `timely_response` are `internal` and not used as predictors. The high-risk company list was built only from 2020–2022.
- Judgement call to mention: routing delay (`date_sent_to_company`) is treated as known before the company responds.

## 2. The two rules

- **Model A (baseline):** flag if routing delay ≥ 15 days.
- **Model B (improved):** flag if the company is one of 9 high-risk companies (≥ 20 complaints and ≥ 10% untimely in 2020–2022), or routing delay ≥ 15 days and the sub-product is Virtual currency or Debt settlement.

How the rules were chosen (F1 on 2020–2022 only, then checked on 2023–2024):

| Candidate rule | F1 2020–22 | F1 2023–24 |
|---|---|---|
| Routing delay ≥ 4 days | 0.085 | 0.038 |
| Routing delay ≥ 15 days (**Model A**) | 0.091 | 0.030 |
| Sub-product = Virtual currency | 0.052 | 0.061 |
| High-risk company list only | 0.353 | 0.139 |
| Company OR delay ≥ 4 days | 0.144 | 0.087 |
| Company OR (delay ≥ 15 AND risky sub-product) (**Model B**) | 0.316 | 0.129 |

## 3. Overall results

| Period | Complaints | Untimely | Rule | Flagged | TP | FP | FN | Precision | Recall | F1 |
|---|---|---|---|---|---|---|---|---|---|---|
| 2020–22 | 35,736 | 687 | A | 1,492 | 99 | 1,393 | 588 | 6.6% | 14.4% | 0.091 |
| | | | B | 834 | 240 | 594 | 447 | 28.8% | 34.9% | 0.316 |
| **2023–24** | **30,500** | **639** | **A** | 766 | 21 | 745 | 618 | **2.7%** | **3.3%** | **0.030** |
| | | | **B** | 970 | 104 | 866 | 535 | **10.7%** | **16.3%** | **0.129** |

Differences in 2023–2024 (B − A): precision **+8.0 pts**, recall **+13.0 pts**, F1 **+0.099**. These are the default KPI cards on the Model Evaluation dashboard.

## 4. Results by year (`yearly_comparison`)

| Year | Period | Complaints | Untimely | A precision | A recall | A F1 | B precision | B recall | B F1 | B − A |
|---|---|---|---|---|---|---|---|---|---|---|
| 2020 | Design | 8,306 | 134 | 5.3% | 5.2% | 0.053 | 30.4% | 30.6% | 0.305 | +0.252 |
| 2021 | Design | 13,896 | 335 | 9.1% | 16.7% | 0.118 | 37.2% | 43.6% | 0.402 | +0.284 |
| 2022 | Design | 13,534 | 218 | 4.8% | 16.5% | 0.075 | 17.3% | 24.3% | 0.202 | +0.127 |
| 2023 | Evaluation | 13,749 | 253 | 2.2% | 5.1% | 0.031 | 9.4% | 12.3% | 0.106 | +0.075 |
| 2024 | Evaluation | 16,751 | 386 | 4.5% | 2.1% | 0.028 | 11.4% | 18.9% | 0.142 | +0.114 |

Model B's F1 falls from 0.402 (2021) to 0.106 (2023). The decline starts in 2022, which is still a design year, so a company list built from past years loses value as companies change.

## 5. Results by sub-product, 2023–2024 (`segment_comparison`, the key view)

Only sub-products with ≥ 10 untimely responses are shown. Benchmark = Model B F1 over all 2023–2024 complaints (0.129).

| Sub-product | Complaints | Untimely | A F1 | B F1 | B − A | B vs overall |
|---|---|---|---|---|---|---|
| Mobile or digital wallet | 11,063 | 126 | 0.020 | 0.106 | +0.086 | −0.023 |
| Domestic (US) money transfer | 8,206 | 97 | 0.039 | 0.180 | +0.141 | +0.051 |
| Virtual currency | 4,870 | 169 | 0.024 | 0.166 | +0.142 | +0.037 |
| International money transfer | 3,770 | 184 | 0.020 | 0.020 | +0.000 | −0.109 |
| Money order, traveler's check or cashier's check | 904 | 25 | 0.000 | 0.074 | +0.074 | −0.055 |
| Check cashing service | 671 | 12 | 0.118 | 0.133 | +0.016 | +0.004 |
| Foreign currency exchange | 410 | 14 | 0.154 | 0.000 | −0.154 | −0.129 |

- International money transfer has the most untimely responses (184) but Model B catches 2 of them: the late companies there were not on the 2020–2022 list.
- Foreign currency exchange is the only segment where Model A beats B, but it rests on 14 untimely complaints (Model B flagged 2).

Other segment results (from Assignment 6 part 1): Fraud or scam B F1 0.105 vs A 0.037; Other complaints 0.139 vs 0.026; Web 0.134 vs 0.030; Phone 0.067 vs 0.034.

Example filter check done in the browser: Channel = Phone, 2023–2024 → 1,970 complaints, 49 untimely; B precision 7.3% (3 of 41 flags), A 2.3% (3 of 129); recall 6.1% for both; F1 0.067 vs 0.034. The dashboard now shows a small-sample note when fewer than 30 untimely complaints match the filters.

## 6. Dashboards built

| File | What it is |
|---|---|
| `dashboards/model_evaluation.malloy` + `.jsx` | Main dashboard: KPI cards (precision, recall, F1 for both models, B − A, sample sizes), segment dumbbell chart, yearly trend chart, 4 filters |
| `dashboards/eval_vega.malloy` + `.jsx` | Key view in Vega-Lite (`<VegaChart>`) |
| `dashboards/eval_react.malloy` + `.jsx` | Key view in plain React + SVG |
| `dashboards/eval_plotly.malloy` + `.jsx` | Key view in Plotly (`plotly.js-dist-min`, installed with npm) |
| `dashboards/lib/evalShared.jsx` | Shared filters, formatters, tooltip field lists, Vega specs |
| `dashboards/lib/AppShell.jsx` | Site-wide design (added in the redesign, section 11): palette, navigation bar, filter bar, cards, loading states |
| `dashboards/overview.jsx` | Assignment 5 overview drawn in the site design; runs the unchanged `overview` query |
| `dashboards/index.jsx` | Landing page: opens Model Evaluation |

- All three key-view versions (and the main dashboard) run the same `segment_f1` query, `complaints_model -> segment_comparison`, with the same four `where:` filters. I checked with `diff` that the query text is identical.
- Filters (givens in `complaints.malloy`): Period (select, starts at "Evaluation 2023-2024"), Sub-product (multi-select), Issue type (select), Channel (select). The Sub-product and Channel lists narrow to match the other filters.
- Colours: originally one blue accent (`#2563eb`); after the redesign Model B is forest green `#183B35`, Model A neutral grey `#A9ABA6`, with muted green `#397865` for positive differences (section 11).
- Benchmark differences are computed in Malloy: `f1_diff_b_minus_a`, `model_b_f1_vs_overall` (uses `all()`), `untimely_rate_vs_overall`, `overall_model_b_f1`.

## 7. Tooltip designs tried (two per layer)

Design 1 "Full detail" and design 2 "Focused" can be switched on each key-view page; the choice is stored in the URL (`~tooltip=full`). Values were checked by hovering in headless Chrome and are identical across libraries (e.g. Domestic (US) money transfer: B F1 0.180, +0.141 vs A, +0.051 vs overall, 8,206 complaints, 97 untimely).

| Layer | Design 1 – Full detail | Design 2 – Focused |
|---|---|---|
| Vega-Lite | All 16 columns as native browser tooltip lines | Sub-product, B F1, B − A, B vs overall, complaints, untimely |
| React + SVG | Native SVG `<title>` with all 16 columns | Custom card: sub-product, large B F1 in the accent colour, two benchmark lines coloured by sign, sample size footer; whole row is the hover target and is highlighted |
| Plotly | `hovermode: "closest"`: one box per dot with all 16 columns | `hovermode: "y unified"`: one box per row comparing A and B, with benchmarks and sample size on B's line |

Differences observed:

- **Full detail** answers any follow-up question but is long (16 lines). In Plotly the box covers about half the chart. In Vega and React the native tooltip appears only after a ~1 s browser delay, cannot be styled, and does not work on touch screens.
- **Focused** puts the answer first (B F1, then "is it better than A / than average?", then "how much data?"). It is quicker to read but hides precision and recall per segment.
- Vega's tooltip could only change in **content**, not look: the malloyyo `<VegaChart>` sets no tooltip handler, so Vega falls back to the browser's `title` attribute. React and Plotly allowed real layout differences.
- Plotly's unified hover was the only design that compares both models in one box without custom code.
- The main dashboard uses design 2.

## 8. Technical observations and problems fixed

1. **Filter values with parentheses break.** `sample_period` was "Evaluation (2023-2024)"; the filter `f'Evaluation (2023-2024)'` failed with *"Filter syntax error … '(' found"*. Renamed to "Development 2020-2022" / "Evaluation 2023-2024". Sub-product values with parentheses and commas still work because the stock controls escape them (`filters.oneOf`); tested with `Domestic \(US\) money transfer`.
2. **Vega layer inherited the row encoding.** The "Model B overall" benchmark line was drawn once per row, from 0 to 0.129, because `y` was set at the top of the layered spec. Moving `y` into each layer fixed it.
3. **Dev server cache.** `malloyyo dashboard dev` rebuilds a component only when its own `.jsx` changes, not when an imported file (`lib/evalShared.jsx`) changes. Edits to the shared file appeared only after touching the dashboard `.jsx`.
4. **JSX in `.js` does not compile** with esbuild's default loader, so the shared file has to be `.jsx`.
5. **d3 formats cannot print "pts".** Vega showed the untimely-rate difference as "−0.9%" while React and Plotly showed "−0.9 pts". Fixed with a Vega `calculate` that scales by 100 and a "(pts)" label.
6. **React tooltip ran off the right edge.** The custom card now flips to the left of the pointer near the edge.
7. **Plotly bundle size.** `docs/assets/eval_plotly.js` is 4.8 MB of the 11.4 MB bundle; the Vega and React versions add under 5 KB each because Vega is already in the malloyyo runtime.
8. **Axis differences.** From the same data, Vega's "nice" axis ends at 0.18, React's (my own rounding) at 0.20, Plotly's at about 0.19.
9. **Small segments.** With `having: complaint_count >= 100`, sub-products with 1–2 untimely complaints showed F1 = 0 or extreme differences. Changed to `having: untimely_count >= 10`.
10. **`all()` for benchmarks** worked inside a measure definition and respects the dashboard filters: the benchmark is "Model B overall for the current filters".
11. `malloyyo lint` passed after each dashboard. It cannot see rendering problems (items 2, 5 and 6 were only found in screenshots), which matches the lesson from Assignment 5.

## 9. Validation done

- `malloyyo lint`: all 5 dashboards ✓ (exit 0).
- Dev server and bundled `docs/` site opened in headless Chrome: all 5 pages load data with no page errors; KPI values match the tables above.
- Changing Channel to Phone in the UI updated the KPIs, the segment chart and the yearly chart, and the URL (`$CHANNEL=Phone`).
- `model_before.malloy` unchanged.

## 10. Human feedback

None collected yet. Add real comments from classmates or the instructor here before using them in the reflection.

## 11. Website redesign (presentation only)

**What did not change:** `complaints.malloy`, every dashboard `.malloy` file (queries, givens, filters, `having` thresholds), every Malloy measure, and `model_before.malloy` (checksum `c8946b69…` before and after). All three key-view versions and both tooltip designs per version are kept. I made the changes in React/CSS only.

| Area | Before | After |
|---|---|---|
| Palette | Blue accent `#2563eb`, white, grey | Forest green `#183B35` (nav bar, Model B, headings), muted green `#397865` (positive differences, accents), warm off-white page `#F6F4EF`, neutral grey `#A9ABA6` (Model A) |
| Navigation | malloyyo's black bar with a dropdown switcher | One custom bar on every page: **Overview · Model Evaluation · Visualization Comparison: Vega-Lite · React · Plotly**, active page highlighted. The malloyyo bar is hidden with CSS |
| Landing page | "About" list of dashboards | `index.html` opens Model Evaluation directly |
| Filters | Above each page's title, inside the content | Horizontal bar directly under the nav. Evaluation filters are carried along when moving between the four evaluation pages |
| Model Evaluation | Long title and lead paragraph, charts stacked | Short title, four KPI cards (B large, A grey, B − A badge, counts behind each number, sample card), F1 by sub-product and F1 by year **side by side**, key findings, collapsible methodology |
| Definitions | Repeated paragraphs on each page | Precision/recall/F1/sample definitions in ⓘ hover tips; rules, test years, leakage and segment threshold in the Methodology section |
| Key findings | none | Five findings with the actual 2023–2024 numbers (F1 0.129 vs 0.030; 535 of 639 untimely missed; F1 0.402 in 2021 → 0.106 in 2023; International money transfer 184 untimely, B caught 2, A caught 3; company list alone F1 0.139). Labelled as default-filter results, since this text does not change with the filters |
| Three versions | Separate pages each with long explanatory headers | Grouped as "Visualization Comparison"; same chart card, legend and tooltip switch on each, plus a compact "About this version" panel |
| Overview | Tag-only Malloy dashboard | Same `overview` query, drawn in the shared design: 4 KPI cards, 2 × 2 chart grid |
| Loading message | "No sub-product has 10 or more untimely responses…" could appear while the query was still running | Shimmer placeholder while loading; the empty message only appears after a query has finished with no rows |
| Long labels | Cut off at ~38 characters ("Money order, traveler's check or cashier's c…") in all three versions | Wrapped onto two lines in Vega (`labelExpr` split), React (`<tspan>`) and Plotly (`<br>` in tick text) |
| Responsiveness | Fixed widths, page scrolled sideways on phones | 12-column grid that drops to one column; nav scrolls horizontally; React chart uses a narrower label column under 560 px; long filter dropdowns are capped |

**Checks done after the redesign (headless Chrome, bundled `docs/` site served locally):**

- `malloyyo lint`: all 6 entries ✓.
- Every page at 1440 px and 420 px: data loads, no page errors, the nav shows the right active page, no sideways scrolling, no "…"-truncated labels in charts. (The only console message was a 404 for `/favicon.ico`.)
- Loading state sampled every 0.4 s for 5 s after opening Model Evaluation: placeholders only, the empty-data message never appeared.
- Channel = Phone: KPI cards changed to precision 7.3%, recall 6.1%, F1 0.067; the filter stayed in the URL when clicking React, Plotly and Vega-Lite in the nav.
- Tooltips: Vega Focused 6 lines / Full detail 16 lines; React Focused card and Full detail `<title>` with 16 lines; Plotly unified box and closest box with all fields.

**Design observations:**

- I first wrote a key finding saying Model A caught "the same 2" International complaints because both F1 values are 0.020. A query showed A caught 3 (of 122 flags) and B caught 2 (of 15). Equal F1 does not mean equal catches. Every number in the findings text needs its own query.
- malloyyo's own nav bar cannot be configured, so it is hidden with CSS from inside the component. If a later malloyyo version renames its `.dash-nav` class, the old bar will reappear above the new one.
- Navigation uses the runtime's `navigate` message, so the same code works in `dashboard dev` (iframe) and in the static site.
- Model B is now dark green and Model A grey; the difference between them still reads without colour (B dots are larger and outlined, and the legend labels both).

No participant or user feedback has been collected on the redesign either; section 10 still applies.
