// Shared pieces for the model evaluation dashboards (model_evaluation, eval_vega,
// eval_react, eval_plotly), so all versions use the same filters, colours, labels
// and tooltip fields. Every number shown comes from Malloy; this file only formats it.
import React from "react";
import { Controls, Given, useUrlState } from "@malloyyo/dashboard";

// One accent for Model B (the recommended rule); neutral greys for everything else.
export const ACCENT = "#2563eb";
export const NEUTRAL = "#9ca3af";
export const GRID = "#e5e7eb";
export const MUTED = "#6b7280";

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

// Which tooltip design is showing. Kept in the URL (~tooltip=full) so a view can be shared.
export function useTooltipDesign() {
  return useUrlState("tooltip", "focused");
}

const card = {
  border: "1px solid var(--dash-border)",
  borderRadius: "var(--dash-radius, 8px)",
  background: "var(--dash-panel-bg)",
  padding: "16px 20px",
};

export const styles = {
  page: { maxWidth: 1120, margin: "0 auto", padding: "24px 24px 48px", color: "var(--dash-fg)" },
  h1: { fontSize: 24, fontWeight: 650, margin: "0 0 4px" },
  lead: { color: "var(--dash-muted)", margin: "0 0 16px", fontSize: 14, lineHeight: 1.5 },
  h2: { fontSize: 17, fontWeight: 600, margin: "0 0 2px" },
  note: { color: "var(--dash-muted)", fontSize: 13, margin: "0 0 12px", lineHeight: 1.45 },
  card,
};

export function FilterBar() {
  return (
    <Controls>
      {FILTERS.map((name) => (
        <Given key={name} name={name} />
      ))}
    </Controls>
  );
}

export function Legend() {
  const dot = (color) => ({
    display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: color, marginRight: 6,
  });
  return (
    <div style={{ display: "flex", gap: 18, fontSize: 13, color: "var(--dash-muted)", margin: "0 0 8px" }}>
      <span><span style={dot(ACCENT)} />Model B (improved)</span>
      <span><span style={dot(NEUTRAL)} />Model A (baseline)</span>
      <span>
        <span style={{ display: "inline-block", width: 16, borderTop: `2px dashed ${ACCENT}`, marginRight: 6, verticalAlign: "middle" }} />
        Model B overall
      </span>
    </div>
  );
}

export function TooltipToggle({ value, onChange }) {
  const btn = (key, label) => (
    <button
      key={key}
      onClick={() => onChange(key)}
      aria-pressed={value === key}
      style={{
        font: "inherit", fontSize: 13, padding: "4px 12px", cursor: "pointer",
        border: "1px solid var(--dash-border)",
        background: value === key ? "var(--dash-fg)" : "transparent",
        color: value === key ? "var(--dash-bg)" : "var(--dash-fg)",
        borderRadius: key === "focused" ? "6px 0 0 6px" : "0 6px 6px 0",
      }}
    >
      {label}
    </button>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--dash-muted)" }}>
      Tooltip design:
      <div style={{ display: "flex" }}>
        {btn("focused", "2 · Focused")}
        {btn("full", "1 · Full detail")}
      </div>
    </div>
  );
}

export function Status({ loading, error, rows }) {
  if (error) return <p style={{ color: "var(--dash-danger)" }}>Query failed: {String(error.message ?? error)}</p>;
  if (loading && !rows) return <p style={styles.note}>Loading…</p>;
  if (rows && rows.length === 0)
    return <p style={styles.note}>No sub-product has 10 or more untimely responses with these filters. Widen the filters.</p>;
  return null;
}

// Common header for the three versions of the key view.
export function KeyViewHeader({ library, tooltip, setTooltip }) {
  return (
    <>
      <h1 style={styles.h1}>Find the sub-products where Model B's lead disappears</h1>
      <p style={styles.lead}>
        Key view drawn with <strong>{library}</strong>. Each row is a sub-product with at least 10 untimely
        responses. The further the blue dot is to the right of the grey one, the more Model B improves on the
        baseline. Starts on the held-out 2023–2024 complaints.
      </p>
      <FilterBar />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, margin: "16px 0 8px" }}>
        <Legend />
        <TooltipToggle value={tooltip} onChange={setTooltip} />
      </div>
    </>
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

const VEGA_CONFIG = {
  background: null,
  view: { stroke: null },
  font: "system-ui, -apple-system, Segoe UI, sans-serif",
  axis: {
    labelColor: MUTED, titleColor: MUTED, domainColor: GRID, tickColor: GRID, gridColor: GRID,
    labelFontSize: 12, titleFontSize: 12, titleFontWeight: 500,
  },
};

// Dumbbell: one row per sub-product, grey dot = Model A, blue dot = Model B.
// tooltipFields is FOCUSED_FIELDS or FULL_FIELDS (the two tooltip designs).
export function dumbbellSpec(tooltipFields) {
  // Design 2 leads with the sub-product name; design 1 already lists it.
  const fields = tooltipFields === FOCUSED_FIELDS
    ? [["subproduct", "Sub-product", "text"], ...FOCUSED_FIELDS]
    : tooltipFields;
  const tooltip = vegaTooltip(fields);
  const x = (field) => ({
    field, type: "quantitative", title: "F1 score (higher is better)",
    scale: { domainMin: 0, nice: true }, axis: { format: ".2f", tickCount: 6 },
  });
  const y = {
    field: "subproduct", type: "nominal", title: null,
    sort: { field: "complaint_count", order: "descending" },
    axis: { labelLimit: 260, ticks: false, domain: false, labelPadding: 10 },
  };
  return {
    config: VEGA_CONFIG,
    transform: PTS_TRANSFORM,
    height: { step: 38 },
    layer: [
      { mark: { type: "rule", stroke: GRID, strokeWidth: 4 }, encoding: { y, x: x("model_a_f1"), x2: { field: "model_b_f1" }, tooltip } },
      // No y here, so the benchmark is one vertical line across all rows.
      { mark: { type: "rule", stroke: ACCENT, strokeDash: [4, 4], opacity: 0.7 }, encoding: { x: { aggregate: "max", field: "overall_model_b_f1", type: "quantitative" } } },
      { mark: { type: "point", filled: true, size: 130, color: NEUTRAL, opacity: 1 }, encoding: { y, x: x("model_a_f1"), tooltip } },
      { mark: { type: "point", filled: true, size: 150, color: ACCENT, opacity: 1 }, encoding: { y, x: x("model_b_f1"), tooltip } },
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
  const x = { field: "received_year", type: "ordinal", title: null, axis: { labelAngle: 0 } };
  const y = (field) => ({ field, type: "quantitative", title: "F1 score", scale: { domainMin: 0 }, axis: { format: ".2f", tickCount: 5 } });
  return {
    config: VEGA_CONFIG,
    height: 240,
    encoding: { x },
    layer: [
      {
        transform: [{ filter: "indexof(datum.sample_period, 'Evaluation') == 0" }],
        mark: { type: "rect", color: "#f3f4f6" },
      },
      { mark: { type: "line", color: NEUTRAL, strokeWidth: 2 }, encoding: { y: y("model_a_f1") } },
      { mark: { type: "line", color: ACCENT, strokeWidth: 2.5 }, encoding: { y: y("model_b_f1") } },
      { mark: { type: "point", filled: true, size: 70, color: NEUTRAL, opacity: 1 }, encoding: { y: y("model_a_f1"), tooltip } },
      { mark: { type: "point", filled: true, size: 80, color: ACCENT, opacity: 1 }, encoding: { y: y("model_b_f1"), tooltip } },
    ],
  };
}
