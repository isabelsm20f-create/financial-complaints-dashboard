// Key view, React + SVG version (no chart library). Query and filters: eval_react.malloy (segment_f1).
// Tooltips:
//   Design 1 "Full detail": the browser's native tooltip (an SVG <title>) listing all 16 columns.
//   Design 2 "Focused": a custom card that follows the pointer, with the answer first and the
//   benchmark differences coloured.
// The whole row is the hover target, not just the dots, so small dots are easy to hit.
import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@malloyyo/dashboard";
import {
  ACCENT, NEUTRAL, GRID, MUTED, FULL_FIELDS, fmt, formatField, KeyViewHeader, Status, styles, useTooltipDesign,
} from "./lib/evalShared.jsx";

const ROW = 38;
const M = { top: 8, right: 24, bottom: 44, left: 280 };

function useWidth(ref, fallback = 960) {
  const [w, setW] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(480, e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

const truncate = (s, n = 38) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function FocusedCard({ row, x, y, width }) {
  // Flip to the left of the pointer near the right edge so the card is never cut off.
  const left = x + 14 + 260 > width ? x - 14 - 260 : x + 14;
  const line = (label, value, color) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
      <span style={{ color: MUTED }}>{label}</span>
      <span style={{ fontWeight: 600, color: color ?? "inherit", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
  const tone = (v) => (v == null || v === 0 ? undefined : v > 0 ? ACCENT : "#b45309");
  return (
    <div
      style={{
        position: "absolute", left, top: y + 14, width: 260, pointerEvents: "none", zIndex: 10,
        background: "#fff", color: "#111827", border: `1px solid ${GRID}`, borderRadius: 8,
        boxShadow: "0 6px 20px rgba(0,0,0,.12)", padding: "10px 12px", fontSize: 13, lineHeight: 1.6,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{row.subproduct}</div>
      <div style={{ fontSize: 22, fontWeight: 650, color: ACCENT, lineHeight: 1.2 }}>
        {fmt.f1(row.model_b_f1)} <span style={{ fontSize: 12, fontWeight: 500, color: MUTED }}>Model B F1</span>
      </div>
      <div style={{ borderTop: `1px solid ${GRID}`, margin: "6px 0", paddingTop: 6 }}>
        {line("vs Model A (B − A)", fmt.signedF1(row.f1_diff_b_minus_a), tone(row.f1_diff_b_minus_a))}
        {line("vs Model B overall", fmt.signedF1(row.model_b_f1_vs_overall), tone(row.model_b_f1_vs_overall))}
      </div>
      <div style={{ color: MUTED, fontSize: 12 }}>
        {fmt.int(row.complaint_count)} complaints · {fmt.int(row.untimely_count)} untimely
      </div>
    </div>
  );
}

function Dumbbell({ rows, tooltip }) {
  const wrap = useRef(null);
  const width = useWidth(wrap);
  const [hover, setHover] = useState(null); // { row, x, y }

  const innerW = width - M.left - M.right;
  const height = M.top + rows.length * ROW + M.bottom;
  const max = Math.max(...rows.flatMap((r) => [r.model_a_f1 ?? 0, r.model_b_f1 ?? 0, r.overall_model_b_f1 ?? 0]), 0.05);
  const xMax = Math.ceil((max * 1.05) / 0.02) * 0.02;
  const sx = (v) => M.left + (v / xMax) * innerW;
  const ticks = Array.from({ length: 6 }, (_, i) => (xMax / 5) * i);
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
            <line x1={sx(t)} x2={sx(t)} y1={M.top} y2={height - M.bottom} stroke={GRID} />
            <text x={sx(t)} y={height - M.bottom + 16} textAnchor="middle" fontSize={12} fill={MUTED}>{t.toFixed(2)}</text>
          </g>
        ))}
        <text x={M.left + innerW / 2} y={height - 6} textAnchor="middle" fontSize={12} fill={MUTED}>F1 score (higher is better)</text>
        {overall != null && (
          <line x1={sx(overall)} x2={sx(overall)} y1={M.top} y2={height - M.bottom} stroke={ACCENT} strokeDasharray="4 4" opacity={0.7} />
        )}
        {rows.map((r, i) => {
          const cy = M.top + i * ROW + ROW / 2;
          const a = r.model_a_f1 ?? 0;
          const b = r.model_b_f1 ?? 0;
          const active = hover?.row === r;
          return (
            <g
              key={r.subproduct}
              onMouseMove={tooltip === "focused" ? onMove(r) : undefined}
              onMouseEnter={tooltip === "focused" ? onMove(r) : undefined}
              style={{ cursor: "default" }}
            >
              {tooltip === "full" && (
                <title>{FULL_FIELDS.map((f) => `${f[1]}: ${formatField(r, f)}`).join("\n")}</title>
              )}
              <rect x={0} y={cy - ROW / 2} width={width} height={ROW} fill={active ? "#f3f4f6" : "transparent"} />
              <text x={M.left - 10} y={cy} dy="0.35em" textAnchor="end" fontSize={12} fill={MUTED}>{truncate(r.subproduct)}</text>
              <line x1={sx(a)} x2={sx(b)} y1={cy} y2={cy} stroke={GRID} strokeWidth={4} />
              <circle cx={sx(a)} cy={cy} r={6.5} fill={NEUTRAL} />
              <circle cx={sx(b)} cy={cy} r={7} fill={ACCENT} />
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
  const { rows, loading, error } = useQuery({ query: "segment_f1", givens });
  return (
    <div style={styles.page}>
      <KeyViewHeader library="React + SVG" tooltip={tooltip} setTooltip={setTooltip} />
      <div style={{ ...styles.card, opacity: loading ? 0.5 : 1 }}>
        <Status loading={loading} error={error} rows={rows} />
        {rows?.length > 0 && <Dumbbell rows={rows} tooltip={tooltip} />}
      </div>
    </div>
  );
}
