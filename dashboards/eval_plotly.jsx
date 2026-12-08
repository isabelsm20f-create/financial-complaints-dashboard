// Key view, Plotly version (plotly.js-dist-min from npm). Query and filters: eval_plotly.malloy (segment_f1).
// Tooltips:
//   Design 1 "Full detail": hovermode "closest", one box per dot listing all 16 columns.
//   Design 2 "Focused": hovermode "y unified", one box per row that shows both models
//   together, with the benchmark differences and sample size on Model B's line.
// Hover text is pre-formatted in JS from Malloy's numbers, so all versions show identical values.
import React, { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import { useQuery } from "@malloyyo/dashboard";
import { AppShell, C, Card, FONT, PageHead, QueryState } from "./lib/AppShell.jsx";
import {
  FILTERS, FULL_FIELDS, MODEL_A, MODEL_B, ModelLegend, TooltipToggle, VersionPanel, fmt, formatField,
  useTooltipDesign, wrapLabel,
} from "./lib/evalShared.jsx";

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
      line: { color: C.greyLight, width: 5 },
    },
    {
      type: "scatter", mode: "markers", name: "Model A", x: a, y: names,
      marker: { color: MODEL_A, size: 12 },
      ...hover("Model A", a.map((v) => `<b>${fmt.f1(v)}</b>`)),
    },
    {
      type: "scatter", mode: "markers", name: "Model B", x: b, y: names,
      marker: { color: MODEL_B, size: 14, line: { color: "#fff", width: 1.5 } },
      ...hover("Model B", focusedB),
    },
  ];

  const overall = rows[0]?.overall_model_b_f1;
  const layout = {
    height: rows.length * 40 + 60,
    margin: { l: 10, r: 20, t: 6, b: 44 },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: { family: FONT, size: 12, color: C.muted },
    showlegend: false,
    hovermode: tooltip === "full" ? "closest" : "y unified",
    hoverlabel: { bgcolor: "#fff", bordercolor: C.forest, font: { family: FONT, color: C.ink, size: 12.5 }, align: "left" },
    xaxis: {
      title: { text: "F1 score", font: { size: 11.5 } }, rangemode: "tozero", tickformat: ".2f",
      gridcolor: C.greyLight, zeroline: false, fixedrange: true, linecolor: C.line,
    },
    yaxis: {
      categoryorder: "array", categoryarray: [...names].reverse(),
      tickvals: names, ticktext: names.map((n) => wrapLabel(n, 30).join("<br>")),
      tickfont: { color: C.ink }, automargin: true, ticksuffix: "  ", showgrid: false, fixedrange: true,
    },
    shapes:
      overall == null
        ? []
        : [{ type: "line", xref: "x", yref: "paper", x0: overall, x1: overall, y0: 0, y1: 1, line: { color: C.forest, dash: "dot", width: 1.5 }, opacity: 0.55 }],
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
  const q = useQuery({ query: "segment_f1", givens });
  return (
    <AppShell active="eval_plotly" filters={FILTERS}>
      <PageHead eyebrow="Visualization Comparison" title="Plotly" sub="F1 by sub-product: same query and filters as the other two versions." />
      <div className="grid">
        <Card
          className="span-8" title="F1 by sub-product" sub="Sub-products with 10+ untimely responses"
          right={<div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}><ModelLegend /><TooltipToggle value={tooltip} onChange={setTooltip} /></div>}
        >
          <QueryState {...q} empty="No sub-product has 10+ untimely responses with these filters.">
            {q.rows?.length > 0 && <PlotlyDumbbell rows={q.rows} tooltip={tooltip} />}
          </QueryState>
        </Card>
        <div className="span-4">
          <VersionPanel
            engine="Plotly (plotly.js-dist-min, npm)"
            how="Three scatter traces (connector, A, B) and a benchmark shape"
            design2="One unified box per row comparing A and B, with benchmarks"
            design1="One box per dot with all 16 columns"
          />
        </div>
      </div>
    </AppShell>
  );
}
