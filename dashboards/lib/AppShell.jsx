// Shared look and navigation for every page of the site (presentation only:
// no queries or calculations live here).
import React from "react";
import { Controls, Given, useGiven } from "@malloyyo/dashboard";

// ---------- Palette ----------
export const C = {
  forest: "#183B35",   // brand, headings, Model B
  green: "#397865",    // accent: positive differences, highlights
  greenTint: "#B9D1C7",// secondary series
  greenWash: "#E8F0EC",// chips and hover
  bg: "#F6F4EF",       // warm off-white page
  card: "#FFFFFF",
  line: "#E4E0D7",
  ink: "#1D2724",
  muted: "#6A706C",
  grey: "#A9ABA6",     // Model A and neutral marks
  greyLight: "#EDEBE6",
};

export const FONT = 'Inter, "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';

// ---------- Pages ----------
const EVAL_GIVENS = ["PERIOD", "SUBPRODUCT", "ISSUE_TYPE", "CHANNEL"];
const NAV = [
  { slug: "overview", label: "Overview" },
  { slug: "model_evaluation", label: "Model Evaluation" },
  { group: "Visualization Comparison" },
  { slug: "eval_vega", label: "Vega-Lite" },
  { slug: "eval_react", label: "React" },
  { slug: "eval_plotly", label: "Plotly" },
];
const EVAL_PAGES = new Set(["model_evaluation", "eval_vega", "eval_react", "eval_plotly"]);

// Navigation goes through the runtime's own protocol, which works both in
// `malloyyo dashboard dev` (iframe) and on the bundled static site.
function navigate(slug, givens) {
  window.parent.postMessage({ type: "navigate", dashboard: slug, givens }, "*");
}

const CSS = `
.dash-nav{display:none!important}
html,body{background:${C.bg}!important;margin:0}
.app{
  --dash-font:${FONT};--dash-bg:${C.bg};--dash-fg:${C.ink};--dash-muted:${C.muted};--dash-border:${C.line};
  --dash-accent:${C.green};--dash-accent-fg:#fff;--dash-control-bg:#fff;--dash-controls-bg:transparent;
  --dash-chip-bg:${C.greenWash};--dash-chip-fg:${C.forest};--dash-panel-bg:#fff;--dash-radius:6px;--dash-danger:#9b3d2e;
  font-family:${FONT};color:${C.ink};background:${C.bg};min-height:100vh;font-size:14px;line-height:1.45;
  -webkit-font-smoothing:antialiased;font-feature-settings:"tnum" 1;
}
.app *{box-sizing:border-box}
.app-nav{background:${C.forest};color:#fff;position:sticky;top:0;z-index:30}
.app-nav-inner{max-width:1280px;margin:0 auto;padding:0 24px;height:56px;display:flex;align-items:center;gap:28px}
.app-brand{display:flex;align-items:center;gap:10px;font-weight:650;font-size:15px;letter-spacing:.01em;white-space:nowrap}
.app-brand-mark{width:26px;height:26px;border-radius:6px;background:${C.green};display:grid;place-items:center}
.app-brand small{display:block;font-weight:500;font-size:11px;opacity:.65;letter-spacing:.04em;text-transform:uppercase}
.app-links{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0;flex:1}
.app-links button{font:inherit;font-size:13.5px;font-weight:500;color:rgba(255,255,255,.72);background:none;border:0;
  padding:8px 12px;border-radius:6px;cursor:pointer;white-space:nowrap}
.app-links button:hover{color:#fff;background:rgba(255,255,255,.08)}
.app-links button[aria-current="page"]{color:#fff;background:rgba(255,255,255,.14)}
.app-links .grp{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.45);
  padding:0 6px 0 16px;margin-left:8px;border-left:1px solid rgba(255,255,255,.18);white-space:nowrap}
.app-filters{background:#fff;border-bottom:1px solid ${C.line}}
.app-filters-inner{max-width:1280px;margin:0 auto;padding:10px 24px 12px}
.app-filters-inner > *{padding:0!important;margin:0!important;background:transparent!important;border:0!important}
.app-filters-inner label{max-width:100%}.app-filters-inner select,.app-filters-inner input{max-width:min(340px,calc(100vw - 28px))}
.app-main{max-width:1280px;margin:0 auto;padding:24px 24px 40px}
.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 0 18px}
.eyebrow{font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${C.green};margin:0 0 4px}
.page-title{font-size:24px;font-weight:650;letter-spacing:-.01em;margin:0;color:${C.forest}}
.page-sub{font-size:13.5px;color:${C.muted};margin:4px 0 0}
.grid{display:grid;gap:16px;grid-template-columns:repeat(12,minmax(0,1fr))}
.span-3{grid-column:span 3}.span-4{grid-column:span 4}.span-5{grid-column:span 5}.span-6{grid-column:span 6}
.span-7{grid-column:span 7}.span-8{grid-column:span 8}.span-12{grid-column:span 12}
.card{background:${C.card};border:1px solid ${C.line};border-radius:10px;padding:16px 18px;min-width:0}
.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;flex-wrap:wrap}
.card-title{font-size:14.5px;font-weight:620;margin:0;color:${C.ink}}
.card-sub{font-size:12.5px;color:${C.muted};margin:2px 0 0}
.kpi-label{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:${C.muted}}
.kpi-row{display:flex;align-items:baseline;gap:14px;margin:10px 0 8px}
.kpi-main{font-size:34px;font-weight:650;letter-spacing:-.02em;line-height:1;color:${C.forest}}
.kpi-alt{font-size:18px;font-weight:600;color:${C.grey};line-height:1}
.kpi-tag{font-size:11px;color:${C.muted};font-weight:500;margin-top:4px}
.delta{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:650;padding:3px 8px;border-radius:999px}
.delta.up{background:${C.greenWash};color:${C.green}}
.delta.flat{background:${C.greyLight};color:${C.muted}}
.basis{font-size:12px;color:${C.muted};margin-top:8px}
.stat{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;border-bottom:1px solid ${C.greyLight};font-size:13px}
.stat:last-child{border-bottom:0}
.stat b{font-size:15px;font-weight:650;color:${C.ink}}
.stat span{color:${C.muted}}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:${C.muted}}
.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}
.legend i.dash{width:14px;height:0;border-radius:0;border-top:2px dashed ${C.forest};vertical-align:3px}
.legend i.sq{border-radius:2px}
.note{font-size:12.5px;color:${C.muted};margin:8px 0 0}
.info{position:relative;display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;
  border:1px solid ${C.grey};color:${C.muted};font-size:10px;font-weight:700;cursor:help;text-transform:none;letter-spacing:0}
.info:hover::after,.info:focus::after{content:attr(data-tip);position:absolute;left:50%;top:22px;transform:translateX(-50%);
  width:240px;padding:9px 11px;background:${C.forest};color:#fff;font-size:12px;font-weight:450;line-height:1.45;
  border-radius:6px;z-index:40;box-shadow:0 8px 24px rgba(0,0,0,.18);white-space:normal}
.findings{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.findings li{display:grid;grid-template-columns:22px 1fr;gap:8px;font-size:13.5px}
.findings li::before{content:counter(f);counter-increment:f;width:22px;height:22px;border-radius:50%;background:${C.greenWash};
  color:${C.forest};font-size:11.5px;font-weight:700;display:grid;place-items:center}
.findings{counter-reset:f}
.findings b{color:${C.forest}}
.method details{border-top:1px solid ${C.greyLight};padding:9px 0}
.method details:first-of-type{border-top:0;padding-top:0}
.method summary{cursor:pointer;font-weight:600;font-size:13px;color:${C.ink};list-style:none}
.method summary::-webkit-details-marker{display:none}
.method summary::before{content:"+";display:inline-block;width:16px;color:${C.green};font-weight:700}
.method details[open] summary::before{content:"–"}
.method p,.method li{font-size:12.5px;color:${C.muted};margin:6px 0 0 16px}
.method ul{margin:0;padding:0 0 0 16px}
.seg{display:inline-flex;border:1px solid ${C.line};border-radius:6px;overflow:hidden}
.seg button{font:inherit;font-size:12px;padding:4px 10px;border:0;background:#fff;color:${C.muted};cursor:pointer}
.seg button[aria-pressed="true"]{background:${C.forest};color:#fff}
.spec{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:12.5px;margin:0}
.spec dt{color:${C.muted}}
.spec dd{margin:0;color:${C.ink}}
.skeleton{height:220px;border-radius:8px;background:linear-gradient(90deg,${C.greyLight} 0%,#f6f5f2 50%,${C.greyLight} 100%);
  background-size:200% 100%;animation:sk 1.4s ease-in-out infinite}
@keyframes sk{0%{background-position:200% 0}100%{background-position:-200% 0}}
.empty{font-size:13px;color:${C.muted};padding:24px 0;text-align:center}
@media (max-width:1080px){.span-3{grid-column:span 6}.span-7,.span-5,.span-8,.span-4{grid-column:span 12}}
@media (max-width:640px){.span-3,.span-6{grid-column:span 12}.app-nav-inner{gap:12px;padding:0 14px}
  .app-brand > span:last-child{display:none}.app-links .grp{display:none}.app-main{padding:16px 14px 32px}.app-filters-inner{padding:10px 14px}.kpi-main{font-size:30px}}
`;

function Nav({ active }) {
  // Carry the evaluation filters between the four evaluation pages.
  const givens = Object.fromEntries(EVAL_GIVENS.map((n) => [n, useGiven(n).value]));
  return (
    <nav className="app-nav" aria-label="Dashboards">
      <div className="app-nav-inner">
        <div className="app-brand">
          <span className="app-brand-mark" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 19V11M10 19V5M16 19v-6M22 19H2" />
            </svg>
          </span>
          <span>
            Complaint Response Analytics
            <small>CFPB money services · 2020–2024</small>
          </span>
        </div>
        <div className="app-links">
          {NAV.map((item) =>
            item.group ? (
              <span key={item.group} className="grp">{item.group}</span>
            ) : (
              <button
                key={item.slug}
                type="button"
                aria-current={item.slug === active ? "page" : undefined}
                onClick={() =>
                  item.slug !== active &&
                  navigate(item.slug, EVAL_PAGES.has(active) && EVAL_PAGES.has(item.slug) ? givens : {})
                }
              >
                {item.label}
              </button>
            )
          )}
        </div>
      </div>
    </nav>
  );
}

export function AppShell({ active, filters = [], children }) {
  return (
    <div className="app">
      <style>{CSS}</style>
      <Nav active={active} />
      {filters.length > 0 && (
        <div className="app-filters">
          <div className="app-filters-inner">
            <Controls>
              {filters.map((name) => (
                <Given key={name} name={name} />
              ))}
            </Controls>
          </div>
        </div>
      )}
      <main className="app-main">{children}</main>
    </div>
  );
}

export function PageHead({ eyebrow, title, sub, right }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Card({ title, sub, right, className = "", children }) {
  return (
    <section className={`card ${className}`}>
      {(title || right) && (
        <div className="card-head">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {sub && <p className="card-sub">{sub}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export const Info = ({ tip }) => (
  <span className="info" tabIndex={0} data-tip={tip} aria-label={tip}>i</span>
);

// Loading first, then errors, then "no data" — never "no data" while a query is still running.
export function QueryState({ loading, error, rows, empty, height = 220, children }) {
  if (error) return <p className="empty" style={{ color: "var(--dash-danger)" }}>Query failed: {String(error.message ?? error)}</p>;
  if (loading && !(rows && rows.length)) return <div className="skeleton" style={{ height }} aria-label="Loading" />;
  if (!loading && rows && rows.length === 0) return <p className="empty">{empty}</p>;
  return <div style={{ opacity: loading ? 0.55 : 1, transition: "opacity .15s" }}>{children}</div>;
}
