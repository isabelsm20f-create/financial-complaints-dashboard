// Key view, Vega-Lite version. Query and filters: eval_vega.malloy (segment_f1).
// Tooltips: the runtime shows Vega tooltips as the browser's native tooltip, so the
// two designs differ in content only.
//   Design 1 "Full detail": all 16 columns of the row.
//   Design 2 "Focused": sub-product, Model B F1, the two benchmark differences, sample size.
import React, { useMemo } from "react";
import { VegaChart, useQuery } from "@malloyyo/dashboard";
import { AppShell, Card, PageHead, QueryState } from "./lib/AppShell.jsx";
import {
  FILTERS, FOCUSED_FIELDS, FULL_FIELDS, ModelLegend, TooltipToggle, VersionPanel, dumbbellSpec,
  useTooltipDesign, withWrappedLabel,
} from "./lib/evalShared.jsx";

export default function Dashboard({ givens }) {
  const [tooltip, setTooltip] = useTooltipDesign();
  const q = useQuery({ query: "segment_f1", givens });
  const spec = useMemo(() => dumbbellSpec(tooltip === "full" ? FULL_FIELDS : FOCUSED_FIELDS), [tooltip]);
  const rows = useMemo(() => withWrappedLabel(q.rows, "subproduct", 30), [q.rows]);
  return (
    <AppShell active="eval_vega" filters={FILTERS}>
      <PageHead eyebrow="Visualization Comparison" title="Vega-Lite" sub="F1 by sub-product: same query and filters as the other two versions." />
      <div className="grid">
        <Card
          className="span-8" title="F1 by sub-product" sub="Sub-products with 10+ untimely responses"
          right={<div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}><ModelLegend /><TooltipToggle value={tooltip} onChange={setTooltip} /></div>}
        >
          <QueryState {...q} empty="No sub-product has 10+ untimely responses with these filters.">
            <VegaChart spec={spec} data={rows} />
          </QueryState>
        </Card>
        <div className="span-4">
          <VersionPanel
            engine="Vega-Lite, built into the malloyyo runtime"
            how="Declarative layered spec: rule + two point layers + benchmark rule"
            design2="Sub-product, B F1, B − A, B vs overall, sample size"
            design1="All 16 columns. Both appear as the browser's plain native tooltip"
          />
        </div>
      </div>
    </AppShell>
  );
}
