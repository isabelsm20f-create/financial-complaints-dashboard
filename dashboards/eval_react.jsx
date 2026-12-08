// Key view, React + SVG version (no chart library). Query and filters: eval_react.malloy (segment_f1).
// Tooltips:
//   Design 1 "Full detail": the browser's native tooltip (an SVG <title>) listing all 16 columns.
//   Design 2 "Focused": a custom card that follows the pointer, with the answer first and the
//   benchmark differences coloured.
// The whole row is the hover target, not just the dots, so small dots are easy to hit.
import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@malloyyo/dashboard";
import { AppShell, C, Card, PageHead, QueryState } from "./lib/AppShell.jsx";
import {
  FILTERS, FULL_FIELDS, MODEL_A, MODEL_B, ModelLegend, TooltipToggle, VersionPanel, fmt, formatField,
  useTooltipDesign, wrapLabel,
} from "./lib/evalShared.jsx";

const ROW = 40;
const M = { top: 6, right: 20, bottom: 40 };

function useWidth(ref, fallback = 760) {
  const [w, setW] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function FocusedCard({ row, x, y, width }) {
  // Flip to the left of the pointer near the right edge so the card is never cut off.
  const left = x + 14 + 250 > width ? x - 14 - 250 : x + 14;
  const line = (label, value, color) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
      <span style={{ color: C.muted }}>{label}</span>
      <span style={{ fontWeight: 650, color: color ?? C.ink }}>{value}</span>
    </div>
  );
  const tone = (v) => (v == null || v === 0 ? C.muted : v > 0 ? C.green : C.muted);
  return (
    <div
      style={{
        position: "absolute", left, top: y + 14, width: 250, pointerEvents: "none", zIndex: 10,
        background: "#fff", color: C.ink, border: `1px solid ${C.line}`, borderTop: `3px solid ${C.forest}`, borderRadius: 8,
        boxShadow: "0 8px 24px rgba(24,59,53,.14)", padding: "10px 12px", fontSize: 12.5, lineHeight: 1.6,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{row.subproduct}</div>
      <div style={{ fontSize: 22, fontWeight: 650, color: C.forest, lineHeight: 1.2 }}>
        {fmt.f1(row.model_b_f1)} <span style={{ fontSize: 11.5, fontWeight: 500, color: C.muted }}>Model B F1</span>
      </div>
      <div style={{ borderTop: `1px solid ${C.greyLight}`, margin: "6px 0", paddingTop: 6 }}>
        {line("vs Model A (B − A)", fmt.signedF1(row.f1_diff_b_minus_a), tone(row.f1_diff_b_minus_a))}
        {line("vs Model B overall", fmt.signedF1(row.model_b_f1_vs_overall), tone(row.model_b_f1_vs_overall))}
      </div>
      <div style={{ color: C.muted, fontSize: 11.5 }}>
        {fmt.int(row.complaint_count)} complaints · {fmt.int(row.untimely_count)} untimely
      </div>
    </div>
  );
}

function Dumbbell({ rows, tooltip }) {
  const wrap = useRef(null);
  const width = useWidth(wrap);
  const [hover, setHover] = useState(null); // { row, x, y }

  // Narrow screens get a smaller label column; labels wrap onto two lines rather than being cut.
  const narrow = width < 560;
  const left = narrow ? 156 : 210;
  const wrapAt = narrow ? 20 : 30;
  const innerW = width - left - M.right;
  const height = M.top + rows.length * ROW + M.bottom;
  const max = Math.max(...rows.flatMap((r) => [r.model_a_f1 ?? 0, r.model_b_f1 ?? 0, r.overall_model_b_f1 ?? 0]), 0.05);
  const xMax = Math.ceil((max * 1.05) / 0.02) * 0.02;
  const sx = (v) => left + (v / xMax) * innerW;
  const ticks = Array.from({ length: 5 }, (_, i) => (xMax / 4) * i);
  const overall = rows[0]?.overall_model_b_f1;

  const onMove = (row) => (e) => {
    const box = wrap.current.getBoundingClientRect();
    setHover({ row, x: e.clientX - box.left, y: e.clientY - box.top });
  };

  return (
    <div ref={wrap} style={{ position: "relative" }} onMouseLeave={() => setHover(null)}>
      <svg width={width} height={height} style={{ display: "block", fontFamily: "inherit" }}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={M.top} y2={height - M.bottom} stroke={C.greyLight} />
            <text x={sx(t)} y={height - M.bottom + 16} textAnchor="middle" fontSize={12} fill={C.muted}>{t.toFixed(2)}</text>
          </g>
        ))}
        <text x={left + innerW / 2} y={height - 6} textAnchor="middle" fontSize={11.5} fill={C.muted}>F1 score</text>
        {overall != null && (
          <line x1={sx(overall)} x2={sx(overall)} y1={M.top} y2={height - M.bottom} stroke={C.forest} strokeDasharray="3 4" opacity={0.55} />
        )}
        {rows.map((r, i) => {
          const cy = M.top + i * ROW + ROW / 2;
          const a = r.model_a_f1 ?? 0;
          const b = r.model_b_f1 ?? 0;
          const active = hover?.row === r;
          const lines = wrapLabel(r.subproduct, wrapAt);
          return (
            <g
              key={r.subproduct}
              onMouseMove={tooltip === "focused" ? onMove(r) : undefined}
              onMouseEnter={tooltip === "focused" ? onMove(r) : undefined}
            >
              {tooltip === "full" && (
                <title>{FULL_FIELDS.map((f) => `${f[1]}: ${formatField(r, f)}`).join("\n")}</title>
              )}
              <rect x={0} y={cy - ROW / 2} width={width} height={ROW} rx={6} fill={active ? C.greenWash : "transparent"} />
              <text x={left - 12} y={cy - (lines.length - 1) * 7} textAnchor="end" fontSize={12} fill={C.ink}>
                {lines.map((l, j) => (
                  <tspan key={j} x={left - 12} dy={j === 0 ? "0.35em" : 14}>{l}</tspan>
                ))}
              </text>
              <line x1={sx(a)} x2={sx(b)} y1={cy} y2={cy} stroke={C.greyLight} strokeWidth={5} strokeLinecap="round" />
              <circle cx={sx(a)} cy={cy} r={6} fill={MODEL_A} />
              <circle cx={sx(b)} cy={cy} r={7} fill={MODEL_B} stroke="#fff" strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
      {tooltip === "focused" && hover && <FocusedCard {...hover} width={width} />}
    </div>
  );
}

export default function Dashboard({ givens }) {
  const [tooltip, setTooltip] = useTooltipDesign();
  const q = useQuery({ query: "segment_f1", givens });
  return (
    <AppShell active="eval_react" filters={FILTERS}>
      <PageHead eyebrow="Visualization Comparison" title="React + SVG" sub="F1 by sub-product: same query and filters as the other two versions." />
      <div className="grid">
        <Card
          className="span-8" title="F1 by sub-product" sub="Sub-products with 10+ untimely responses"
          right={<div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}><ModelLegend /><TooltipToggle value={tooltip} onChange={setTooltip} /></div>}
        >
          <QueryState {...q} empty="No sub-product has 10+ untimely responses with these filters.">
            {q.rows?.length > 0 && <Dumbbell rows={q.rows} tooltip={tooltip} />}
          </QueryState>
        </Card>
        <div className="span-4">
          <VersionPanel
            engine="None: hand-built SVG in React"
            how="Scales, axes and hover handling written in about 100 lines"
            design2="Custom card next to the pointer; the whole row is the hover target"
            design1="All 16 columns in the browser's native SVG title tooltip"
          />
        </div>
      </div>
    </AppShell>
  );
}
