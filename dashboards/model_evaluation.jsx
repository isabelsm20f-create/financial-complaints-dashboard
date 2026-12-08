// Main Model Evaluation Dashboard. Queries live in model_evaluation.malloy;
// this file only lays out and formats what Malloy returns.
import React from "react";
import { VegaChart, useQuery } from "@malloyyo/dashboard";
import {
  ACCENT, NEUTRAL, FOCUSED_FIELDS, fmt, styles, FilterBar, Legend, Status, dumbbellSpec, yearlySpec,
} from "./lib/evalShared.jsx";

// Built once: the main dashboard uses tooltip design 2 (Focused).
const SEGMENT_SPEC = dumbbellSpec(FOCUSED_FIELDS);
const YEARLY_SPEC = yearlySpec();

function MetricCard({ title, question, b, a, diff, diffText, basis }) {
  const better = diff != null && diff > 0;
  return (
    <div style={{ ...styles.card, flex: "1 1 260px" }}>
      <div style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", color: "var(--dash-muted)" }}>
        {title}
      </div>
      <div style={{ fontSize: 13, color: "var(--dash-muted)", margin: "2px 0 12px" }}>{question}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 650, color: ACCENT, lineHeight: 1.1 }}>{b}</div>
          <div style={{ fontSize: 12, color: "var(--dash-muted)" }}>Model B</div>
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600, color: NEUTRAL, lineHeight: 1.1 }}>{a}</div>
          <div style={{ fontSize: 12, color: "var(--dash-muted)" }}>Model A</div>
        </div>
      </div>
      <div style={{ marginTop: 12, fontSize: 13 }}>
        <span style={{ fontWeight: 600, color: better ? ACCENT : "var(--dash-fg)" }}>{diffText}</span>
        <span style={{ color: "var(--dash-muted)" }}> B vs A</span>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, color: "var(--dash-muted)" }}>{basis}</div>
    </div>
  );
}

function SampleStrip({ k }) {
  const item = (label, value) => (
    <div style={{ minWidth: 120 }}>
      <div style={{ fontSize: 12, color: "var(--dash-muted)" }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600 }}>{value}</div>
    </div>
  );
  return (
    <div style={{ ...styles.card, display: "flex", flexWrap: "wrap", gap: 28, padding: "12px 20px" }}>
      {item("Complaints evaluated", fmt.int(k.complaint_count))}
      {item("Actually untimely", `${fmt.int(k.untimely_count)} (${fmt.pct(k.untimely_rate)})`)}
      {item("Flagged by Model B", fmt.int(k.model_b_flagged))}
      {item("Flagged by Model A", fmt.int(k.model_a_flagged))}
      {k.untimely_count < 30 && (
        <div style={{ flexBasis: "100%", fontSize: 13, color: "var(--dash-muted)" }}>
          Small sample: fewer than 30 untimely complaints match these filters, so treat the differences above as rough.
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ givens }) {
  const kpi = useQuery({ query: "model_evaluation", givens });
  const seg = useQuery({ query: "segment_f1", givens });
  const k = kpi.rows?.[0];

  return (
    <div style={styles.page}>
      <h1 style={styles.h1}>Use Model B to prioritise complaints at risk of a late response</h1>
      <p style={styles.lead}>
        Two simple rules predict whether a company will answer a CFPB complaint late. <strong>Model A</strong> (baseline)
        flags complaints that took 15+ days to reach the company. <strong>Model B</strong> also flags 9 companies that
        were often late in 2020–2022. The rules were designed on 2020–2022, so the dashboard starts on the held-out
        2023–2024 complaints.
      </p>

      <FilterBar />

      <div style={{ margin: "20px 0 8px" }}>
        <Status loading={kpi.loading} error={kpi.error} rows={kpi.rows} />
      </div>
      {k && (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 12, opacity: kpi.loading ? 0.5 : 1 }}>
            <MetricCard
              title="Precision"
              question="When a rule flags a complaint, how often is it really late?"
              b={fmt.pct(k.model_b_precision)}
              a={fmt.pct(k.model_a_precision)}
              diff={k.precision_diff_b_minus_a}
              diffText={fmt.pts(k.precision_diff_b_minus_a)}
              basis={`${fmt.int(k.model_b_true_pos)} of ${fmt.int(k.model_b_flagged)} B flags · ${fmt.int(k.model_a_true_pos)} of ${fmt.int(k.model_a_flagged)} A flags`}
            />
            <MetricCard
              title="Recall"
              question="Of the complaints that were late, how many did the rule catch?"
              b={fmt.pct(k.model_b_recall)}
              a={fmt.pct(k.model_a_recall)}
              diff={k.recall_diff_b_minus_a}
              diffText={fmt.pts(k.recall_diff_b_minus_a)}
              basis={`Out of ${fmt.int(k.untimely_count)} untimely complaints`}
            />
            <MetricCard
              title="F1 score"
              question="Precision and recall combined (0 = useless, 1 = perfect)"
              b={fmt.f1(k.model_b_f1)}
              a={fmt.f1(k.model_a_f1)}
              diff={k.f1_diff_b_minus_a}
              diffText={fmt.signedF1(k.f1_diff_b_minus_a)}
              basis={`Based on ${fmt.int(k.complaint_count)} complaints`}
            />
          </div>
          <SampleStrip k={k} />
        </>
      )}

      <div style={{ ...styles.card, marginTop: 24 }}>
        <h2 style={styles.h2}>Check the sub-products where Model B's lead disappears</h2>
        <p style={styles.note}>
          F1 by sub-product (only those with 10+ untimely responses). Where the dots overlap, Model B is no better
          than the baseline. Hover a dot for sample sizes and differences.
        </p>
        <Legend />
        <Status loading={seg.loading} error={seg.error} rows={seg.rows} />
        {seg.rows?.length > 0 && <VegaChart spec={SEGMENT_SPEC} data={seg.rows} />}
      </div>

      <div style={{ ...styles.card, marginTop: 16 }}>
        <h2 style={styles.h2}>Refresh the high-risk company list: Model B's edge shrinks after 2022</h2>
        <p style={styles.note}>
          F1 by year. The shaded years (2023–2024) were not used to design the rules. This chart always shows every
          year, so the Period filter does not apply; the other filters do.
        </p>
        <VegaChart spec={YEARLY_SPEC} query="yearly_f1" givens={givens} />
      </div>
    </div>
  );
}
