// Key view, Plotly version (plotly.js-dist-min from npm). Query and filters: eval_plotly.malloy (segment_f1).
// Tooltips:
//   Design 1 "Full detail": hovermode "closest", one box per dot listing all 16 columns.
//   Design 2 "Focused": hovermode "y unified", one box per row that shows both models
//   together, with the benchmark differences and sample size on Model B's line.
// Hover text is pre-formatted in JS from Malloy's numbers, so all versions show identical values.
import React, { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import { useQuery } from "@malloyyo/dashboard";
import {
  ACCENT, NEUTRAL, GRID, MUTED, FULL_FIELDS, fmt, formatField, KeyViewHeader, Status, styles, useTooltipDesign,
} from "./lib/evalShared.jsx";

const truncate = (s, n = 38) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function buildFigure(rows, tooltip) {
  const names = rows.map((r) => r.subproduct);
  const a = rows.map((r) => r.model_a_f1 ?? 0);
  const b = rows.map((r) => r.model_b_f1 ?? 0);

  const fullText = rows.map((r) => FULL_FIELDS.map((f) => `${f[1]}: <b>${formatField(r, f)}</b>`).join("<br>"));
  const focusedB = rows.map(
    (r) =>
      `<b>${fmt.f1(r.model_b_f1)}</b>  ` +
      `(vs A ${fmt.signedF1(r.f1_diff_b_minus_a)}, vs B overall ${fmt.signedF1(r.model_b_f1_vs_overall)})` +
      `<br>${fmt.int(r.complaint_count)} complaints · ${fmt.int(r.untimely_count)} untimely`
  );

  const hover = (label, focusedText) =>
    tooltip === "full"
      ? { text: fullText, hovertemplate: `%{text}<extra>${label}</extra>` }
      : { text: focusedText, hovertemplate: `${label} F1: %{text}<extra></extra>` };

  const data = [
    {
      type: "scatter", mode: "lines", hoverinfo: "skip", showlegend: false,
      x: rows.flatMap((_, i) => [a[i], b[i], null]),
      y: rows.flatMap((r) => [r.subproduct, r.subproduct, null]),
      line: { color: GRID, width: 4 },
    },
    {
      type: "scatter", mode: "markers", name: "Model A", x: a, y: names,
      marker: { color: NEUTRAL, size: 13 },
      ...hover("Model A", a.map((v) => `<b>${fmt.f1(v)}</b>`)),
    },
    {
      type: "scatter", mode: "markers", name: "Model B", x: b, y: names,
      marker: { color: ACCENT, size: 14 },
      ...hover("Model B", focusedB),
    },
  ];

  const overall = rows[0]?.overall_model_b_f1;
  const layout = {
    height: rows.length * 38 + 70,
    margin: { l: 10, r: 24, t: 8, b: 48 },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: { family: "system-ui, -apple-system, Segoe UI, sans-serif", size: 12, color: MUTED },
    showlegend: false,
    hovermode: tooltip === "full" ? "closest" : "y unified",
    hoverlabel: { bgcolor: "#fff", bordercolor: GRID, font: { color: "#111827", size: 13 }, align: "left" },
    xaxis: {
      title: { text: "F1 score (higher is better)" }, rangemode: "tozero", tickformat: ".2f",
      gridcolor: GRID, zeroline: false, fixedrange: true,
    },
    yaxis: {
      categoryorder: "array", categoryarray: [...names].reverse(),
      tickvals: names, ticktext: names.map((n) => truncate(n)),
      automargin: true, ticksuffix: "  ", showgrid: false, fixedrange: true,
    },
    shapes:
      overall == null
        ? []
        : [{ type: "line", xref: "x", yref: "paper", x0: overall, x1: overall, y0: 0, y1: 1, line: { color: ACCENT, dash: "dash", width: 1.5 }, opacity: 0.7 }],
  };
  return { data, layout };
}

function PlotlyDumbbell({ rows, tooltip }) {
  const el = useRef(null);
  useEffect(() => {
    const { data, layout } = buildFigure(rows, tooltip);
    Plotly.react(el.current, data, layout, { displayModeBar: false, responsive: true });
  }, [rows, tooltip]);
  useEffect(() => () => el.current && Plotly.purge(el.current), []);
  return <div ref={el} style={{ width: "100%" }} />;
}

export default function Dashboard({ givens }) {
  const [tooltip, setTooltip] = useTooltipDesign();
  const { rows, loading, error } = useQuery({ query: "segment_f1", givens });
  return (
    <div style={styles.page}>
      <KeyViewHeader library="Plotly" tooltip={tooltip} setTooltip={setTooltip} />
      <div style={{ ...styles.card, opacity: loading ? 0.5 : 1 }}>
        <Status loading={loading} error={error} rows={rows} />
        {rows?.length > 0 && <PlotlyDumbbell rows={rows} tooltip={tooltip} />}
      </div>
    </div>
  );
}
