// Site landing page: opens the Model Evaluation dashboard, the main page of the site.
// Only React here, so it builds both as the static site's index.html and in `dashboard dev`.
import React, { useEffect } from "react";

const TARGET = "model_evaluation";

export default function Landing() {
  useEffect(() => {
    if (window.parent !== window) {
      // dashboard dev: ask the preview shell to switch dashboards.
      window.parent.postMessage({ type: "navigate", dashboard: TARGET, givens: {} }, "*");
    } else {
      window.location.replace(`./${TARGET}.html`);
    }
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#F6F4EF", fontFamily: "system-ui, sans-serif" }}>
      <style>{".dash-nav{display:none!important}body{margin:0}"}</style>
      <div style={{ textAlign: "center", color: "#183B35" }}>
        <div style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "#397865", fontWeight: 600 }}>
          Complaint Response Analytics
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 15 }}>
          Opening <a href={`./${TARGET}.html`} style={{ color: "#183B35", fontWeight: 600 }}>Model Evaluation</a>…
        </p>
      </div>
    </div>
  );
}
