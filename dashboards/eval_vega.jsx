// Key view, Vega-Lite version. Query and filters: eval_vega.malloy (segment_f1).
// Tooltips: the runtime shows Vega tooltips as the browser's native tooltip, so the
// two designs differ in content only.
//   Design 1 "Full detail": all 16 columns of the row.
//   Design 2 "Focused": sub-product, Model B F1, the two benchmark differences, sample size.
import React, { useMemo } from "react";
import { VegaChart, useQuery } from "@malloyyo/dashboard";
import {
  FOCUSED_FIELDS, FULL_FIELDS, KeyViewHeader, Status, styles, dumbbellSpec, useTooltipDesign,
} from "./lib/evalShared.jsx";

export default function Dashboard({ givens }) {
  const [tooltip, setTooltip] = useTooltipDesign();
  const { rows, loading, error } = useQuery({ query: "segment_f1", givens });
  const spec = useMemo(() => dumbbellSpec(tooltip === "full" ? FULL_FIELDS : FOCUSED_FIELDS), [tooltip]);
  return (
    <div style={styles.page}>
      <KeyViewHeader library="Vega-Lite" tooltip={tooltip} setTooltip={setTooltip} />
      <div style={styles.card}>
        <Status loading={loading} error={error} rows={rows} />
        {rows?.length > 0 && <VegaChart spec={spec} data={rows} />}
      </div>
    </div>
  );
}
