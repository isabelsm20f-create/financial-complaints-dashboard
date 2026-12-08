// Shared pieces for the model evaluation pages (model_evaluation, eval_vega,
// eval_react, eval_plotly): filters, formatting, tooltip field lists, chart specs.
// Every number shown comes from Malloy; this file only formats and draws it.
import React from "react";
import { useUrlState } from "@malloyyo/dashboard";
import { C, FONT } from "./AppShell.jsx";

// Model B = forest green (the recommended rule), Model A = neutral grey.
export const MODEL_B = C.forest;
export const MODEL_A = C.grey;

// The four evaluation filters, declared as givens in complaints.malloy.
export const FILTERS = ["PERIOD", "SUBPRODUCT", "ISSUE_TYPE", "CHANNEL"];

export const fmt = {
  int: (v) => (v == null ? "–" : Math.round(v).toLocaleString("en-US")),
  pct: (v) => (v == null ? "–" : `${(v * 100).toFixed(1)}%`),
  pts: (v) => (v == null ? "–" : `${v >= 0 ? "+" : "−"}${Math.abs(v * 100).toFixed(1)} pts`),
  f1: (v) => (v == null ? "–" : v.toFixed(3)),
  signedF1: (v) => (v == null ? "–" : `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(3)}`),
};

// Tooltip design 1, "Full detail": every column of the segment_comparison view.
export const FULL_FIELDS = [
  ["subproduct", "Sub-product", "text"],
  ["complaint_count", "Complaints", "int"],
  ["untimely_count", "Untimely (actual)", "int"],
  ["untimely_rate", "Untimely rate", "pct"],
  ["untimely_rate_vs_overall", "Untimely rate vs overall", "pts"],
  ["model_a_flagged", "A flagged", "int"],
  ["model_a_precision", "A precision", "pct"],
  ["model_a_recall", "A recall", "pct"],
  ["model_a_f1", "A F1", "f1"],
  ["model_b_flagged", "B flagged", "int"],
  ["model_b_precision", "B precision", "pct"],
  ["model_b_recall", "B recall", "pct"],
  ["model_b_f1", "B F1", "f1"],
  ["f1_diff_b_minus_a", "F1 diff (B − A)", "signedF1"],
  ["overall_model_b_f1", "Overall B F1", "f1"],
  ["model_b_f1_vs_overall", "B F1 vs overall", "signedF1"],
];

// Tooltip design 2, "Focused": the answer first, then the benchmarks, then the sample size.
export const FOCUSED_FIELDS = [
  ["model_b_f1", "Model B F1", "f1"],
  ["f1_diff_b_minus_a", "vs Model A (B − A)", "signedF1"],
  ["model_b_f1_vs_overall", "vs Model B overall", "signedF1"],
  ["complaint_count", "Complaints", "int"],
  ["untimely_count", "Untimely (actual)", "int"],
];

export const formatField = (row, [field, , kind]) =>
  kind === "text" ? String(row[field] ?? "–") : fmt[kind](row[field]);

// Split a long category name over two lines instead of cutting it off.
export function wrapLabel(text, max = 30) {
  const s = String(text ?? "");
  if (s.length <= max) return [s];
  const mid = Math.floor(s.length / 2);
  let cut = s.lastIndexOf(" ", mid);
  const after = s.indexOf(" ", mid);
  if (cut < 0 || (after > 0 && after - mid < mid - cut)) cut = after;
  return cut > 0 ? [s.slice(0, cut), s.slice(cut + 1)] : [s];
}

// Which tooltip design is showing. Kept in the URL (~tooltip=full) so a view can be shared.
export function useTooltipDesign() {
  return useUrlState("tooltip", "focused");
}

export function TooltipToggle({ value, onChange }) {
  return (
    <div className="seg" role="group" aria-label="Tooltip design">
      <button aria-pressed={value === "focused"} onClick={() => onChange("focused")}>Tooltip: Focused</button>
      <button aria-pressed={value === "full"} onClick={() => onChange("full")}>Full detail</button>
    </div>
  );
}

export function ModelLegend({ benchmark = true }) {
  return (
    <div className="legend">
      <span><i style={{ background: MODEL_B }} />Model B</span>
      <span><i style={{ background: MODEL_A }} />Model A</span>
      {benchmark && <span><i className="dash" />B overall</span>}
    </div>
  );
}

// ---------- Vega-Lite specs (used by model_evaluation and eval_vega) ----------
// The runtime renders Vega tooltips as the browser's native tooltip: plain
// "label: value" lines. Formats are applied here; the values come from Malloy.

const VEGA_FORMAT = { int: ",d", pct: ".1%", pts: "+.1%", f1: ".3f", signedF1: "+.3f" };

// d3 formats cannot print "pts", so a percentage-point difference is shown through a
// "<field>_pts" copy scaled by 100 (see PTS_TRANSFORM), e.g. "+1.4 pts" in every version.
export const vegaTooltip = (fields) =>
  fields.map(([field, title, kind]) =>
    kind === "text"
      ? { field, title, type: "nominal" }
      : kind === "pts"
        ? { field: `${field}_pts`, title: `${title} (pts)`, type: "quantitative", format: "+.1f" }
        : { field, title, type: "quantitative", format: VEGA_FORMAT[kind] }
  );

const PTS_TRANSFORM = [{ calculate: "datum.untimely_rate_vs_overall * 100", as: "untimely_rate_vs_overall_pts" }];

export const VEGA_CONFIG = {
  background: null,
  view: { stroke: null },
  font: FONT,
  axis: {
    labelColor: C.muted, titleColor: C.muted, domainColor: C.line, tickColor: C.line, gridColor: C.greyLight,
    labelFontSize: 12, titleFontSize: 11.5, titleFontWeight: 500, labelPadding: 6,
  },
};

// Wrapped label for a y axis: "line one|line two", split back into lines by labelExpr.
export const withWrappedLabel = (rows, field, max = 30) =>
  (rows || []).map((r) => ({ ...r, _label: wrapLabel(r[field], max).join("|") }));
const WRAPPED_AXIS = { labelExpr: "split(datum.label, '|')", labelLimit: 0, labelLineHeight: 14 };

// Dumbbell: one row per sub-product. Expects rows passed through withWrappedLabel.
export function dumbbellSpec(tooltipFields) {
  const fields = tooltipFields === FOCUSED_FIELDS
    ? [["subproduct", "Sub-product", "text"], ...FOCUSED_FIELDS]
    : tooltipFields;
  const tooltip = vegaTooltip(fields);
  const x = (field) => ({
    field, type: "quantitative", title: "F1 score",
    scale: { domainMin: 0, nice: true }, axis: { format: ".2f", tickCount: 5 },
  });
  const y = {
    field: "_label", type: "nominal", title: null,
    sort: { field: "complaint_count", order: "descending" },
    axis: { ...WRAPPED_AXIS, ticks: false, domain: false, labelPadding: 10, labelColor: C.ink },
  };
  return {
    config: VEGA_CONFIG,
    transform: PTS_TRANSFORM,
    height: { step: 36 },
    layer: [
      { mark: { type: "rule", stroke: C.greyLight, strokeWidth: 5, strokeCap: "round" }, encoding: { y, x: x("model_a_f1"), x2: { field: "model_b_f1" }, tooltip } },
      // No y here, so the benchmark is one vertical line across all rows.
      { mark: { type: "rule", stroke: C.forest, strokeDash: [3, 4], opacity: 0.55 }, encoding: { x: { aggregate: "max", field: "overall_model_b_f1", type: "quantitative" } } },
      { mark: { type: "point", filled: true, size: 120, color: MODEL_A, opacity: 1 }, encoding: { y, x: x("model_a_f1"), tooltip } },
      { mark: { type: "point", filled: true, size: 140, color: MODEL_B, opacity: 1, stroke: "#fff", strokeWidth: 1.5 }, encoding: { y, x: x("model_b_f1"), tooltip } },
    ],
  };
}

// Year trend: Model A and Model B F1 per year, evaluation years shaded.
export function yearlySpec() {
  const tooltip = vegaTooltip([
    ["received_year", "Year", "text"],
    ["sample_period", "Period", "text"],
    ["model_b_f1", "Model B F1", "f1"],
    ["model_a_f1", "Model A F1", "f1"],
    ["f1_diff_b_minus_a", "B − A", "signedF1"],
    ["complaint_count", "Complaints", "int"],
    ["untimely_count", "Untimely (actual)", "int"],
  ]);
  const x = { field: "received_year", type: "ordinal", title: null, axis: { labelAngle: 0, ticks: false } };
  const y = (field) => ({ field, type: "quantitative", title: "F1 score", scale: { domainMin: 0 }, axis: { format: ".2f", tickCount: 5 } });
  return {
    config: VEGA_CONFIG,
    height: 236,
    encoding: { x },
    layer: [
      {
        transform: [{ filter: "indexof(datum.sample_period, 'Evaluation') == 0" }],
        mark: { type: "rect", color: C.greenWash, opacity: 0.8 },
      },
      { mark: { type: "line", color: MODEL_A, strokeWidth: 2 }, encoding: { y: y("model_a_f1") } },
      { mark: { type: "line", color: MODEL_B, strokeWidth: 2.5 }, encoding: { y: y("model_b_f1") } },
      { mark: { type: "point", filled: true, size: 60, color: MODEL_A, opacity: 1 }, encoding: { y: y("model_a_f1"), tooltip } },
      { mark: { type: "point", filled: true, size: 75, color: MODEL_B, opacity: 1 }, encoding: { y: y("model_b_f1"), tooltip } },
    ],
  };
}

// Side panel shared by the three Visualization Comparison pages.
export function VersionPanel({ engine, how, design1, design2 }) {
  return (
    <section className="card">
      <div className="card-head"><h2 className="card-title">About this version</h2></div>
      <dl className="spec">
        <dt>Chart engine</dt><dd>{engine}</dd>
        <dt>How it draws</dt><dd>{how}</dd>
        <dt>Query</dt><dd><code>segment_f1</code> (same in all three)</dd>
      </dl>
      <div className="card-head" style={{ marginTop: 16 }}><h2 className="card-title">Tooltip designs</h2></div>
      <dl className="spec">
        <dt>Focused</dt><dd>{design2}</dd>
        <dt>Full detail</dt><dd>{design1}</dd>
      </dl>
    </section>
  );
}
