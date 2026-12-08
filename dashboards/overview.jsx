// Overview (Assignment 5 dashboard) in the shared site design. It runs the unchanged
// `overview` query from overview.malloy and draws its nested results; no new calculations.
import React, { useMemo } from "react";
import { VegaChart, useQuery } from "@malloyyo/dashboard";
import { AppShell, C, Card, Info, PageHead, QueryState } from "./lib/AppShell.jsx";
import { VEGA_CONFIG, fmt, withWrappedLabel } from "./lib/evalShared.jsx";

const FILTERS = ["COMPANY", "STATE", "DATE_RECEIVED"];
const SERIES = { domain: ["Fraud or scam", "Other"], range: [C.forest, C.greenTint] };
// Malloy returns years as UTC timestamps; utcyear avoids showing 2019 in US time zones.
const YEAR = { field: "complaint_year", timeUnit: "utcyear", type: "ordinal", title: null, axis: { labelAngle: 0, ticks: false } };
const FOLD = [
  { fold: ["fraud_count", "other_count"], as: ["series_key", "value"] },
  { calculate: "datum.series_key == 'fraud_count' ? 'Fraud or scam' : 'Other'", as: "series" },
];

const byYearSpec = {
  config: VEGA_CONFIG, height: 220, transform: FOLD,
  mark: { type: "bar", cornerRadiusEnd: 2, width: { band: 0.62 } },
  encoding: {
    x: YEAR,
    y: { field: "value", type: "quantitative", stack: true, title: "Complaints", axis: { format: "~s", tickCount: 5 } },
    color: { field: "series", type: "nominal", scale: SERIES, legend: null },
    order: { field: "series_key", sort: "ascending" },
    tooltip: [
      { field: "complaint_year", timeUnit: "utcyear", title: "Year" },
      { field: "fraud_count", title: "Fraud or scam", format: "," },
      { field: "other_count", title: "Other", format: "," },
      { field: "complaint_count", title: "Total", format: "," },
    ],
  },
};

const shareSpec = {
  config: VEGA_CONFIG, height: 220,
  mark: { type: "bar", color: C.green, cornerRadiusEnd: 2, width: { band: 0.62 } },
  encoding: {
    x: YEAR,
    y: { field: "pct_fraud", type: "quantitative", title: "Fraud share", axis: { format: ".0%", tickCount: 5 } },
    tooltip: [
      { field: "complaint_year", timeUnit: "utcyear", title: "Year" },
      { field: "pct_fraud", title: "Fraud share", format: ".1%" },
    ],
  },
};

const companySpec = {
  config: VEGA_CONFIG, height: { step: 34 },
  mark: { type: "bar", color: C.forest, cornerRadiusEnd: 2, height: { band: 0.66 } },
  encoding: {
    y: {
      field: "_label", type: "nominal", sort: "-x", title: null,
      axis: { labelExpr: "split(datum.label, '|')", labelLimit: 0, labelLineHeight: 13, ticks: false, domain: false, labelColor: C.ink },
    },
    x: { field: "fraud_count", type: "quantitative", title: "Fraud complaints", axis: { format: "~s", tickCount: 5 } },
    tooltip: [{ field: "company", title: "Company" }, { field: "fraud_count", title: "Fraud complaints", format: "," }],
  },
};

const responseSpec = {
  config: VEGA_CONFIG, height: { step: 64 }, transform: FOLD,
  mark: { type: "bar", cornerRadiusEnd: 2, height: { band: 0.62 } },
  encoding: {
    y: { field: "response", type: "nominal", sort: "-x", title: null, axis: { labelLimit: 0, ticks: false, domain: false, labelColor: C.ink } },
    x: { field: "value", type: "quantitative", stack: true, title: "Complaints", axis: { format: "~s", tickCount: 5 } },
    color: { field: "series", type: "nominal", scale: SERIES, legend: null },
    order: { field: "series_key", sort: "ascending" },
    tooltip: [
      { field: "response", title: "Response" },
      { field: "fraud_count", title: "Fraud or scam", format: "," },
      { field: "other_count", title: "Other", format: "," },
      { field: "complaint_count", title: "Total", format: "," },
    ],
  },
};

const SeriesLegend = () => (
  <div className="legend">
    <span><i className="sq" style={{ background: C.forest }} />Fraud or scam</span>
    <span><i className="sq" style={{ background: C.greenTint }} />Other</span>
  </div>
);

function Kpi({ label, value, sub, tip }) {
  return (
    <section className="card span-3">
      <div className="kpi-label">{label}{tip && <Info tip={tip} />}</div>
      <div className="kpi-main" style={{ margin: "10px 0 6px" }}>{value}</div>
      <div className="basis" style={{ marginTop: 0 }}>{sub}</div>
    </section>
  );
}

export default function Dashboard({ givens }) {
  const q = useQuery({ query: "overview", givens });
  const r = q.rows?.[0];
  const companies = useMemo(() => withWrappedLabel(r?.top_fraud_companies, "company", 24), [r]);

  return (
    <AppShell active="overview" filters={FILTERS}>
      <PageHead
        eyebrow="Overview"
        title="Complaint volume and fraud, 2020–2024"
        sub={<>CFPB complaints about money transfers, virtual currency and money services{" "}
          <Info tip={'"Fraud" means the consumer reported the issue as Fraud or scam, not that fraud was confirmed. For dates use Custom range; the end date is not included.'} /></>}
      />

      <div className="grid" style={{ marginBottom: 16 }}>
        {r ? (
          <>
            <Kpi label="Total complaints" value={fmt.int(r.complaint_count)} sub="Matching the filters" />
            <Kpi label="Fraud complaints" value={fmt.int(r.fraud_count)} sub={`${fmt.pct(r.pct_fraud)} of total`} tip="Issue reported as Fraud or scam." />
            <Kpi label="Other complaints" value={fmt.int(r.other_count)} sub={`${fmt.pct(r.complaint_count ? r.other_count / r.complaint_count : null)} of total`} />
            <Kpi label="Fraud share" value={fmt.pct(r.pct_fraud)} sub="Fraud ÷ total complaints" />
          </>
        ) : (
          [0, 1, 2, 3].map((i) => <section key={i} className="card span-3"><div className="skeleton" style={{ height: 84 }} /></section>)
        )}
      </div>

      <div className="grid" style={{ marginBottom: 16 }}>
        <Card className="span-7" title="Complaints by year" right={<SeriesLegend />}>
          <QueryState {...q} empty="No complaints match these filters." height={220}>
            <VegaChart spec={byYearSpec} data={r?.complaints_over_time ?? []} />
          </QueryState>
        </Card>
        <Card className="span-5" title="Fraud share by year">
          <QueryState {...q} empty="No complaints match these filters." height={220}>
            <VegaChart spec={shareSpec} data={r?.fraud_by_year ?? []} />
          </QueryState>
        </Card>
      </div>

      <div className="grid">
        <Card className="span-7" title="Top 10 companies by fraud complaints">
          <QueryState {...q} empty="No fraud complaints match these filters." height={300}>
            <VegaChart spec={companySpec} data={companies} />
          </QueryState>
        </Card>
        <Card className="span-5" title="Company responses" right={<SeriesLegend />}>
          <QueryState {...q} empty="No complaints match these filters." height={200}>
            <VegaChart spec={responseSpec} data={r?.by_response ?? []} />
          </QueryState>
        </Card>
      </div>
    </AppShell>
  );
}
