# Financial Complaints: Fraud and Scams (2020–2024)

An interactive Malloy dashboard for Assignment 5, built with malloyyo and with help from Claude Code.

## Dataset

The data has 66,236 consumer complaints from the [Consumer Financial Protection Bureau (CFPB)](https://www.consumerfinance.gov/data-research/consumer-complaints/) about money transfers, virtual currencies and money services, from 2020 to 2024. Each row is one complaint.

"Fraud complaints" are complaints categorized as "Fraud or scam". This does not mean fraud was confirmed.

## Data source: Option B (public URL)

The Parquet file is hosted on Hugging Face, and the model reads it from this URL:

https://huggingface.co/datasets/Isabelsmf/financial-complaints-2020-2024/resolve/main/complaints_zstd.parquet

I chose Option B because the data was already online and worked in the Malloy Notebook Viewer. There is no data file in this project.

## Files

| File | What it is |
|---|---|
| `semantic_model.malloynb` | My previous assignment (unchanged) |
| `complaints_original.malloy` | The sources from that notebook, kept unchanged for next week |
| `complaints.malloy` | The working model, with the menus added |
| `index.malloy` | Exports the source and the menus |
| `model_before.malloy` | The model before Assignment 6 (unchanged) |
| `dashboards/overview.malloy` | The Assignment 5 dashboard |
| `dashboards/model_evaluation.malloy` + `.jsx` | Assignment 6: the main Model Evaluation Dashboard |
| `dashboards/eval_vega`, `eval_react`, `eval_plotly` (`.malloy` + `.jsx`) | Assignment 6: the same key view in Vega-Lite, React + SVG and Plotly |
| `dashboards/lib/evalShared.jsx` | Filters, colours, formatting and tooltip fields shared by the Assignment 6 dashboards |
| `ASSIGNMENT_NOTES.md` | Assignment 6 results and technical notes for the reflection |
| `package.json` | The one npm dependency, `plotly.js-dist-min` (run `npm install` before previewing) |
| `docs/` | The built website, made by `malloyyo dashboard bundle` |
| `malloy-config.json`, `.mcp.json` | Settings for the DuckDB connection and the malloyyo tools |

## The dashboard

Four KPI cards: **Total complaints**, **Fraud complaints**, **Other complaints** and **% Fraud complaints**.

Four charts: complaints by year (fraud and other), fraud share by year, top 10 companies by fraud complaints, and how companies respond to complaints.

## What each menu helps answer

| Menu | Type | Question |
|---|---|---|
| Company | Dropdown | How many complaints does one company get, and what share is fraud? |
| State | Multi-select | How do complaints look in one state or a group of states? |
| Date received | Date range | What happened in a certain period? |

Every KPI and chart responds to all three menus. When a state is selected, the Company menu only lists companies with complaints in that state.

Things to know:

- Use "Custom range" for dates. Options like "Last 7 days" show no data because the dataset ends in 2024.
- The end date is not included. For all of 2022, choose 2022-01-01 to 2023-01-01.
- 6,086 complaints have no state. They count in the totals but are not an option in the State menu.
- If you change the state after choosing a company, set Company back to "All" if no data appears.

## Check

With no filters, the dashboard shows:

| KPI | Value |
|---|---|
| Total complaints | 66,236 |
| Fraud complaints | 23,703 |
| Other complaints | 42,533 |
| % Fraud complaints | 35.79% |

These match my previous assignment.

## A mistake and how it was fixed

The two yearly charts reuse the `by_year` and `fraud_by_year` views, which are line charts in the original model. When they were changed to bar charts by adding `# bar_chart`, `malloyyo lint` passed, but the browser showed this error instead of the charts:

> Line chart settings error: Malloy Line Chart: Tried to render a line chart, but no viz=line tag was found

The views still had their `# line_chart` tag, so each chart had two chart types. Adding `# -line_chart` before `# bar_chart` removed the old tag and fixed it. The lesson is that lint checks the code but does not draw the charts, so the dashboard also has to be checked in the browser.

A smaller mistake was assuming missing states were blank (`state != ''`). They are stored as the text `None`, so the filter was changed to `state != 'None'`.

## Preview

```bash
npm install          # once, for the Plotly dashboard
malloyyo lint
malloyyo dashboard dev
```

Then open http://localhost:4173/?d=overview (or `?d=model_evaluation`, `?d=eval_vega`, `?d=eval_react`, `?d=eval_plotly`). Press Ctrl-C to stop.

## Build the website

```bash
malloyyo dashboard bundle --out docs --title "Financial Complaints: Fraud, Scams and Untimely Responses"
```

This saves the dashboards as a website in the `docs/` folder and opens a preview at http://localhost:4180/ (press Ctrl-C to stop). Add `--no-serve` to only build it.

The website runs the queries in the browser and reads the data from Hugging Face, so it needs internet. It can take about 10 seconds to load. The `docs/` folder can later be published with GitHub Pages.

---

# Assignment 6: Predicting untimely responses

`complaints.malloy` now also compares two simple rules that predict whether a company will respond to a complaint late (`timely_response = false`). `model_before.malloy` is the unchanged copy of the model from before this assignment.

## The outcome

Untimely responses are rare: **1,326 of 66,236 complaints (2.0%)**. Because of that, accuracy is misleading (flagging nothing is 98% "accurate"), so the rules are judged by precision, recall and F1.

## Avoiding data leakage

- **Only information known before the company answers is used:** company, sub-product, and the routing delay (days from the CFPB receiving the complaint to sending it to the company). Routing delay is never missing or negative (0 to 396 days).
- **Not used:** `company_response_to_consumer`, `company_public_response` (recorded with or after the response) and `timely_response` itself. These are `internal`, so queries cannot use them directly.
- **Time split:** the rules were designed only on **2020–2022** (Development, 35,736 complaints) and tested on **2023–2024** (Evaluation, 30,500 complaints). The high-risk company list was built from 2020–2022 only.

Other fields were checked on 2020–2022 and left out because they barely changed the untimely rate: product (only one value), channel, consumer tags, fraud vs. other, and missing state.

## The two rules

| Rule | Flags a complaint when… | Why |
|---|---|---|
| **Model A** (baseline) | routing delay ≥ 15 days | The best single non-company rule on 2020–2022 (F1 0.091, vs 0.085 for ≥ 4 days and 0.052 for Virtual currency). |
| **Model B** (improved) | the company is one of 9 high-risk companies, **or** routing delay ≥ 15 days **and** the sub-product is Virtual currency or Debt settlement | Combines company, sub-product and routing delay. |

High-risk companies: at least 20 complaints and an untimely rate of at least 10% in 2020–2022. They are Robinhood Markets, Conduent, Santander Bank, Amalgamated Token Services, Skrill USA, Paxful Holdings, Circle Internet Financial, Klarna AB and Freedom Financial Network.

## How the scores are calculated in Malloy

- Precision = true positives / flagged
- Recall = true positives / untimely complaints
- F1 = 2 × true positives / (flagged + untimely), which is the same as 2PR / (P + R)

Each one uses `pick null when <denominator> = 0 else …`, so a segment where a rule flags nothing gets an empty precision instead of an error (for example, Postal mail in 2023–2024).

## Results (from `run: complaints_model -> model_comparison` and `confusion_counts`)

| Period | Complaints | Untimely | Rule | Flagged | TP | FP | FN | Precision | Recall | F1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Development 2020–22 | 35,736 | 687 (1.9%) | A | 1,492 | 99 | 1,393 | 588 | 6.6% | 14.4% | 0.091 |
| | | | B | 834 | 240 | 594 | 447 | 28.8% | 34.9% | 0.316 |
| **Evaluation 2023–24** | **30,500** | **639 (2.1%)** | **A** | 766 | 21 | 745 | 618 | **2.7%** | **3.3%** | **0.030** |
| | | | **B** | 970 | 104 | 866 | 535 | **10.7%** | **16.3%** | **0.129** |

**Difference (B − A) in 2023–2024:** precision +8.0 points, recall +13.0 points, F1 +0.099.

Both rules do much worse in 2023–2024 than in 2020–2022. Model A's precision (2.7%) is barely above the 2.1% base rate, so a long routing delay stopped being a useful signal.

### Results by segment, 2023–2024 (from the `evaluation_by_*` views)

| Segment | Complaints | Untimely | A precision | A recall | A F1 | B precision | B recall | B F1 | F1 diff |
|---|---|---|---|---|---|---|---|---|---|
| 2023 | 13,749 | 253 | 2.2% | 5.1% | 0.031 | 9.4% | 12.3% | 0.106 | +0.075 |
| 2024 | 16,751 | 386 | 4.5% | 2.1% | 0.028 | 11.4% | 18.9% | 0.142 | +0.114 |
| Fraud or scam | 11,568 | 184 | 3.0% | 4.9% | 0.037 | 9.0% | 12.5% | 0.105 | +0.068 |
| Other complaints | 18,932 | 455 | 2.6% | 2.6% | 0.026 | 11.3% | 17.8% | 0.139 | +0.112 |
| Mobile or digital wallet | 11,063 | 126 | 1.7% | 2.4% | 0.020 | 7.9% | 15.9% | 0.106 | +0.086 |
| Domestic (US) money transfer | 8,206 | 97 | 2.9% | 6.2% | 0.039 | 17.5% | 18.6% | 0.180 | +0.141 |
| Virtual currency | 4,870 | 169 | 2.5% | 2.4% | 0.024 | 10.8% | 36.1% | 0.166 | +0.142 |
| International money transfer | 3,770 | 184 | 2.5% | 1.6% | 0.020 | 13.3% | 1.1% | 0.020 | 0.000 |
| Web | 27,698 | 574 | 2.9% | 3.1% | 0.030 | 10.9% | 17.4% | 0.134 | +0.104 |
| Phone | 1,970 | 49 | 2.3% | 6.1% | 0.034 | 7.3% | 6.1% | 0.067 | +0.033 |

Smaller segments (fewer than 1,000 complaints or 10 untimely) are in the views but are too small to compare.

### What the results mean

- Model B is better than Model A overall and in every large segment except International money transfer, where both rules are equally poor.
- **International money transfer** had the most untimely responses in 2023–2024 (184), but Model B caught only 2 of them. Most come from companies that were not on the 2020–2022 high-risk list (for example, Sigue Corp. had 96 untimely responses in 2020–2024). A list built from past years misses companies that start responding late later.
- **Almost all of Model B's value comes from the company list.** In a check during development, the company list alone scored slightly higher F1 than Model B in both periods (0.353 vs 0.316 in 2020–2022, 0.139 vs 0.129 in 2023–2024). The extra delay and sub-product condition is kept so that Model B uses several characteristics, but it does not add accuracy.
- Even Model B is weak: in 2023–2024, about 9 of every 10 complaints it flags are answered on time, and it misses 84% of untimely responses.

## Before and after: three plain-English questions

The same three questions were asked of `model_before.malloy` (before) and `index.malloy` (after).

**Q1. What share of complaints received an untimely response?**

```malloy
// Before: no measure existed, so the query had to use the raw column
run: complaints_model -> {
  aggregate:
    complaint_count
    untimely_count is count() { where: timely_response = false }
    untimely_rate is count() { where: timely_response = false } / count()
}
// After
run: complaints_model -> { aggregate: complaint_count, untimely_count, untimely_rate }
```

**Q2. How has the untimely response rate changed by year?**

```malloy
// Before
run: complaints_model -> {
  group_by: complaint_year
  aggregate:
    complaint_count
    untimely_count is count() { where: timely_response = false }
    untimely_rate is count() { where: timely_response = false } / count()
  order_by: complaint_year
}
// After
run: complaints_model -> {
  group_by: complaint_year
  aggregate: complaint_count, untimely_count, untimely_rate
  order_by: complaint_year
}
```

**Q3. Which companies have the most untimely responses?**

```malloy
// Before
run: complaints_model -> {
  group_by: company
  aggregate:
    complaint_count
    untimely_count is count() { where: timely_response = false }
    untimely_rate is count() { where: timely_response = false } / count()
  order_by: untimely_count desc
  limit: 10
}
// After
run: complaints_model -> {
  group_by: company
  aggregate: complaint_count, untimely_count, untimely_rate
  order_by: untimely_count desc
  limit: 10
}
```

**Answers (the same before and after):**

- Q1: 1,326 of 66,236 complaints (2.00%).
- Q2: 2020 1.61% (134 / 8,306), 2021 2.41% (335 / 13,896), 2022 1.61% (218 / 13,534), 2023 1.84% (253 / 13,749), 2024 2.30% (386 / 16,751).
- Q3: Robinhood Markets 227 (26.2%), Bank of America 153 (3.8%), Sigue Corp. 96 (42.3%), BAM Management 79 (10.5%), TransferWise 77 (8.5%), Google Compare Credit Cards 49 (14.2%), DApps Platform 39 (57.4%), Ria Envia 28 (12.2%), Amalgamated Token Services 20 (64.5%), Remitly 19 (3.7%).

**What changed:**

- The numbers did not change, which confirms the new measures match the raw definition.
- Before, every query had to rebuild "untimely" from the raw column and could easily get it wrong (for example, `timely_response = true` or dividing by the wrong count). After, it uses named, documented measures that show as percentages.
- After, `timely_response` is `internal`: the "before" queries now fail with `'timely_response' is internal`. Users and AI agents have to go through `is_untimely` and `untimely_count`.
- After, an AI reading the model gets `#(agent)` instructions: judge the rules with precision, recall and F1 rather than accuracy, use 2023–2024 for honest performance, and never use `response` as a predictor.

## What changed in the model

- `##! experimental.access_modifiers`. Raw columns are either `public` (documented: date_received, company, state, product, subproduct, issue, submitted_via, tags) or `internal` (complaint_id, subissue, zip_code, date_sent_to_company, company_response_to_consumer, company_public_response, timely_response).
- A model description (`##"`), a `#"` description on the source and on every public dimension, measure and view, and four `#(agent)` instructions (three on the source and one on `response`).
- The separate raw `complaints` source was removed. `complaints_model` reads the table directly, so the raw table's description is not merged into it.
- New measures: untimely_count, untimely_rate, and for each rule the flagged count, true positives, false positives, false negatives, precision, recall and F1, plus three B − A differences.
- New views: performance_metrics, model_comparison, confusion_counts, evaluation_by_year, evaluation_by_subproduct, evaluation_by_issue_category and evaluation_by_channel.
- `index.malloy` exports only `complaints_model` and the three menus. The menu helper queries stay inside `complaints.malloy`.
- The dashboard is unchanged, and its KPIs still show 66,236 / 23,703 / 42,533 / 35.79%.

---

# Assignment 6: Model Evaluation Dashboards

Five dashboards are now in the site (`docs/`): the Assignment 5 overview, the main **Model Evaluation Dashboard**, and three versions of one key view.

## Main dashboard: `model_evaluation`

The site opens on this page. Title: *"Untimely-response prediction: Model B vs baseline."*

- **KPI cards:** precision, recall and F1 for Model B (forest green) and Model A (grey), the B − A difference, and what each number is based on (for example "104 of 970 B flags · 21 of 766 A flags"). A fourth card shows the sample sizes: complaints evaluated, actually untimely, and flagged by each model. Metric definitions are in the ⓘ hover tips. A note appears when fewer than 30 untimely complaints match the filters.
- **Chart 1:** *"F1 by sub-product"*. A dumbbell chart (grey dot = A, green dot = B, dashed line = Model B overall). Only sub-products with 10 or more untimely responses are shown.
- **Chart 2** (next to chart 1): *"F1 by year"*, with the evaluation years shaded. This chart always shows every year, so the Period filter does not apply to it.
- **Filters:** Period (starts at Evaluation 2023-2024), Sub-product, Issue type and Channel. The Sub-product and Channel lists narrow to match the other filters.
- **Tooltips:** sub-product, Model B F1, difference from Model A, difference from Model B overall, number of complaints and number of untimely complaints. Every difference is calculated in Malloy (`f1_diff_b_minus_a`, `model_b_f1_vs_overall`, which uses `all()`).

With the default filters (2023–2024) the cards show: precision 10.7% vs 2.7% (+8.0 pts), recall 16.3% vs 3.3% (+13.0 pts), F1 0.129 vs 0.030 (+0.099), based on 30,500 complaints and 639 untimely.

## The key view in three libraries

`eval_vega`, `eval_react` and `eval_plotly` draw the same dumbbell chart. Each `.malloy` file contains the same query, which is also used by the main dashboard:

```malloy
query: segment_f1 is complaints_model -> segment_comparison + {
  where:
    sample_period ~ $PERIOD,
    subproduct ~ $SUBPRODUCT,
    issue_category ~ $ISSUE_TYPE,
    submitted_via ~ $CHANNEL
}
```

| Version | How it draws | Bundle size |
|---|---|---|
| Vega-Lite | `<VegaChart>` with a layered spec (rule + two point layers + a benchmark rule) | under 1 KB (Vega is already in the malloyyo runtime) |
| React + SVG | Hand-built SVG, no chart library | about 4 KB |
| Plotly | `plotly.js-dist-min` from npm, `Plotly.react` | about 4.8 MB |

## Site design

All pages share one design (`dashboards/lib/AppShell.jsx`): a forest-green navigation bar with **Overview, Model Evaluation** and a **Visualization Comparison** group (**Vega-Lite, React, Plotly**), the filters in a horizontal bar right below it, then cards on a warm off-white background. Model Evaluation also has a key-findings list and a collapsible methodology section. The redesign changed only the presentation; the queries, filters and measures are unchanged. Details and before/after notes are in `ASSIGNMENT_NOTES.md`, section 11.

## Two tooltip designs

Each key-view page has a tooltip switch: *Focused* or *Full detail*. The choice is saved in the URL, for example `?d=eval_plotly&~tooltip=full`.

| Layer | 1 · Full detail | 2 · Focused |
|---|---|---|
| Vega-Lite | All 16 columns, shown as the browser's built-in tooltip | Sub-product, B F1, B − A, B vs overall, complaints, untimely |
| React + SVG | Built-in SVG `<title>` tooltip with all 16 columns | Custom card: large B F1 in forest green, the two differences, then the sample size. The whole row responds to hover. |
| Plotly | One box per dot (`hovermode: closest`) with all 16 columns | One box per row (`hovermode: y unified`) comparing A and B |

**Full detail** answers every follow-up question, but it is long, appears after a delay in Vega and React, and covers half the chart in Plotly. **Focused** gives the answer first and is quicker to read, but it hides precision and recall for each segment. The main dashboard uses Focused.

In Vega only the content could change: malloyyo's `<VegaChart>` shows Vega tooltips with the browser's plain built-in tooltip, so they cannot be styled.

## Problems found and fixed

- A filter value with parentheses, `Evaluation (2023-2024)`, caused a Malloy filter syntax error, so the period labels were renamed to `Evaluation 2023-2024` and `Development 2020-2022`.
- In Vega, the "Model B overall" benchmark line was drawn once per row until the row (`y`) encoding was moved into each layer.
- `malloyyo dashboard dev` did not reload changes to `lib/evalShared.jsx` until the dashboard's own `.jsx` file was saved again.
- Vega cannot print "pts", so it showed "−0.9%" where the other versions showed "−0.9 pts". A small `calculate` step fixed this.
- The React tooltip card ran off the right edge until it was made to flip to the left.

As in Assignment 5, `malloyyo lint` passed even while these display bugs were there. They were found by opening the pages in a browser. Full results and observations are in `ASSIGNMENT_NOTES.md`.

## Model changes for the dashboards (`complaints.malloy`)

- Four new filters (`PERIOD`, `SUBPRODUCT`, `ISSUE_TYPE`, `CHANNEL`), each with a query that supplies its list of options.
- Benchmark measures: `overall_model_b_f1`, `model_b_f1_vs_overall` and `untimely_rate_vs_overall`.
- Two views for the charts: `segment_comparison` (by sub-product, only those with 10 or more untimely responses) and `yearly_comparison` (by year).

