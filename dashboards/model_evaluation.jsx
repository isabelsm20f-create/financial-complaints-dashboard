// Main Model Evaluation Dashboard (landing page). Queries live in model_evaluation.malloy;
// this file only lays out and formats what Malloy returns.
import React, { useMemo } from "react";
import { VegaChart, useGiven, useQuery } from "@malloyyo/dashboard";
import { AppShell, Card, Info, PageHead, QueryState } from "./lib/AppShell.jsx";
import {
  FILTERS, FOCUSED_FIELDS, ModelLegend, dumbbellSpec, fmt, withWrappedLabel, yearlySpec,
} from "./lib/evalShared.jsx";

// The main dashboard uses tooltip design 2 (Focused).
const SEGMENT_SPEC = dumbbellSpec(FOCUSED_FIELDS);
const YEARLY_SPEC = yearlySpec();

const DEFS = {
  precision: "Of the complaints a rule flags, the share that really got an untimely response. True positives ÷ flagged.",
  recall: "Of the complaints that got an untimely response, the share the rule flagged. True positives ÷ untimely.",
  f1: "Balances precision and recall: 2 × true positives ÷ (flagged + untimely). 0 = no value, 1 = perfect.",
  sample: "Complaints that match the filters. Small samples make the differences unreliable.",
};

function MetricCard({ label, tip, b, a, diff, diffText, basis }) {
  return (
    <section className="card span-3">
      <div className="kpi-label">{label}<Info tip={tip} /></div>
      <div className="kpi-row">
        <div>
          <div className="kpi-main">{b}</div>
          <div className="kpi-tag">Model B</div>
        </div>
        <div>
          <div className="kpi-alt">{a}</div>
          <div className="kpi-tag">Model A</div>
        </div>
      </div>
      <span className={`delta ${diff > 0 ? "up" : "flat"}`}>
        {diff > 0 ? "▲" : diff < 0 ? "▼" : "•"} {diffText} vs A
      </span>
      <div className="basis">{basis}</div>
    </section>
  );
}

function SampleCard({ k }) {
  return (
    <section className="card span-3">
      <div className="kpi-label">Sample<Info tip={DEFS.sample} /></div>
      <div style={{ marginTop: 6 }}>
        <div className="stat"><span>Complaints</span><b>{fmt.int(k.complaint_count)}</b></div>
        <div className="stat"><span>Untimely</span><b>{fmt.int(k.untimely_count)} <small style={{ fontWeight: 500, color: "var(--dash-muted)" }}>({fmt.pct(k.untimely_rate)})</small></b></div>
        <div className="stat"><span>Flagged by B</span><b>{fmt.int(k.model_b_flagged)}</b></div>
        <div className="stat"><span>Flagged by A</span><b>{fmt.int(k.model_a_flagged)}</b></div>
      </div>
      {k.untimely_count < 30 && <p className="note">Fewer than 30 untimely complaints: treat differences as rough.</p>}
    </section>
  );
}

function Kpis({ kpi }) {
  const k = kpi.rows?.[0];
  if (!k) {
    return (
      <div className="grid" style={{ marginBottom: 16 }}>
        {[0, 1, 2, 3].map((i) => (
          <section key={i} className="card span-3"><div className="skeleton" style={{ height: 118 }} /></section>
        ))}
      </div>
    );
  }
  return (
    <div className="grid" style={{ marginBottom: 16, opacity: kpi.loading ? 0.55 : 1 }}>
      <MetricCard
        label="Precision" tip={DEFS.precision}
        b={fmt.pct(k.model_b_precision)} a={fmt.pct(k.model_a_precision)}
        diff={k.precision_diff_b_minus_a} diffText={fmt.pts(k.precision_diff_b_minus_a)}
        basis={`${fmt.int(k.model_b_true_pos)} of ${fmt.int(k.model_b_flagged)} B flags · ${fmt.int(k.model_a_true_pos)} of ${fmt.int(k.model_a_flagged)} A flags`}
      />
      <MetricCard
        label="Recall" tip={DEFS.recall}
        b={fmt.pct(k.model_b_recall)} a={fmt.pct(k.model_a_recall)}
        diff={k.recall_diff_b_minus_a} diffText={fmt.pts(k.recall_diff_b_minus_a)}
        basis={`${fmt.int(k.model_b_true_pos)} vs ${fmt.int(k.model_a_true_pos)} of ${fmt.int(k.untimely_count)} untimely caught`}
      />
      <MetricCard
        label="F1 score" tip={DEFS.f1}
        b={fmt.f1(k.model_b_f1)} a={fmt.f1(k.model_a_f1)}
        diff={k.f1_diff_b_minus_a} diffText={fmt.signedF1(k.f1_diff_b_minus_a)}
        basis={`${fmt.int(k.complaint_count)} complaints`}
      />
      <SampleCard k={k} />
    </div>
  );
}

// Actual results for the default view (2023-2024, no other filters). Static text:
// it does not change with the filters, and says so.
function KeyFindings() {
  return (
    <Card title="Key findings" sub="Held-out 2023–2024 complaints, no other filters" className="span-7">
      <ol className="findings">
        <li><span>Model B beats the baseline on every metric: <b>F1 0.129 vs 0.030</b>, precision 10.7% vs 2.7%, recall 16.3% vs 3.3%.</span></li>
        <li><span>It still misses most late responses: <b>535 of 639</b> untimely complaints (84%) were not flagged.</span></li>
        <li><span>The edge is fading: Model B's F1 fell from <b>0.402 in 2021</b> to 0.106 in 2023 as the 2020–2022 company list aged.</span></li>
        <li><span>International money transfers are a blind spot: <b>184 untimely</b>; Model B caught 2 and Model A caught 3.</span></li>
        <li><span>The company list carries Model B: the list alone scored F1 0.139, slightly above Model B's 0.129.</span></li>
      </ol>
    </Card>
  );
}

function Methodology() {
  return (
    <Card title="Methodology" className="span-5 method">
      <details open>
        <summary>The two rules</summary>
        <ul>
          <li><b>Model A</b> (baseline): flag if the CFPB took 15+ days to send the complaint to the company.</li>
          <li><b>Model B</b>: flag if the company is one of 9 high-risk companies (≥20 complaints, ≥10% untimely in 2020–2022), or a 15+ day delay on Virtual currency or Debt settlement.</li>
        </ul>
      </details>
      <details>
        <summary>Design and test years</summary>
        <p>Rules were chosen using 2020–2022 only and tested on 2023–2024. The Period filter starts on the test years.</p>
      </details>
      <details>
        <summary>Avoiding data leakage</summary>
        <p>Only facts known before the company answers are used: company, sub-product and routing delay. The company's response and the timeliness flag are never inputs.</p>
      </details>
      <details>
        <summary>Metrics and benchmarks</summary>
        <p>Precision, recall and F1 are computed in Malloy; an empty value means a zero denominator. "B overall" is Model B's F1 for all complaints that match the filters.</p>
      </details>
      <details>
        <summary>Segments shown</summary>
        <p>Sub-products need at least 10 untimely responses to appear; smaller groups are too noisy to compare.</p>
      </details>
    </Card>
  );
}

export default function Dashboard({ givens }) {
  const kpi = useQuery({ query: "model_evaluation", givens });
  const seg = useQuery({ query: "segment_f1", givens });
  const yearly = useQuery({ query: "yearly_f1", givens });
  const period = useGiven("PERIOD").value;
  const segRows = useMemo(() => withWrappedLabel(seg.rows, "subproduct", 28), [seg.rows]);

  return (
    <AppShell active="model_evaluation" filters={FILTERS}>
      <PageHead
        eyebrow="Model Evaluation"
        title="Untimely-response prediction: Model B vs baseline"
        sub={period ? `${String(period).replace(/\\/g, "")} complaints` : "All years, 2020–2024"}
      />

      <Kpis kpi={kpi} />

      <div className="grid" style={{ marginBottom: 16 }}>
        <Card className="span-7" title="F1 by sub-product" sub="Sub-products with 10+ untimely responses" right={<ModelLegend />}>
          <QueryState {...seg} empty="No sub-product has 10+ untimely responses with these filters.">
            <VegaChart spec={SEGMENT_SPEC} data={segRows} />
          </QueryState>
        </Card>
        <Card className="span-5" title="F1 by year" sub="Shaded: held-out years · Period filter not applied" right={<ModelLegend benchmark={false} />}>
          <QueryState {...yearly} empty="No complaints match these filters.">
            <VegaChart spec={YEARLY_SPEC} data={yearly.rows} />
          </QueryState>
        </Card>
      </div>

      <div className="grid">
        <KeyFindings />
        <Methodology />
      </div>
    </AppShell>
  );
}
