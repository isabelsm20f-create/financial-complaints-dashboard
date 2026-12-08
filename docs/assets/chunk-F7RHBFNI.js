globalThis.process||={env:{},platform:'browser',versions:{},argv:[],cwd:()=>'/'};
import{b as s,c as m,d,e as u,f as x,h as b,i as h}from"./chunk-HPFNV7SP.js";var M=s(m());var n=s(d()),e={forest:"#183B35",green:"#397865",greenTint:"#B9D1C7",greenWash:"#E8F0EC",bg:"#F6F4EF",card:"#FFFFFF",line:"#E4E0D7",ink:"#1D2724",muted:"#6A706C",grey:"#A9ABA6",greyLight:"#EDEBE6"},c='Inter, "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',w=["PERIOD","SUBPRODUCT","ISSUE_TYPE","CHANNEL"],$=[{slug:"overview",label:"Overview"},{slug:"model_evaluation",label:"Model Evaluation"},{group:"Visualization Comparison"},{slug:"eval_vega",label:"Vega-Lite"},{slug:"eval_react",label:"React"},{slug:"eval_plotly",label:"Plotly"}],y=new Set(["model_evaluation","eval_vega","eval_react","eval_plotly"]);function F(t,i){window.parent.postMessage({type:"navigate",dashboard:t,givens:i},"*")}var N=`
.dash-nav{display:none!important}
html,body{background:${e.bg}!important;margin:0}
.app{
  --dash-font:${c};--dash-bg:${e.bg};--dash-fg:${e.ink};--dash-muted:${e.muted};--dash-border:${e.line};
  --dash-accent:${e.green};--dash-accent-fg:#fff;--dash-control-bg:#fff;--dash-controls-bg:transparent;
  --dash-chip-bg:${e.greenWash};--dash-chip-fg:${e.forest};--dash-panel-bg:#fff;--dash-radius:6px;--dash-danger:#9b3d2e;
  font-family:${c};color:${e.ink};background:${e.bg};min-height:100vh;font-size:14px;line-height:1.45;
  -webkit-font-smoothing:antialiased;font-feature-settings:"tnum" 1;
}
.app *{box-sizing:border-box}
.app-nav{background:${e.forest};color:#fff;position:sticky;top:0;z-index:30}
.app-nav-inner{max-width:1280px;margin:0 auto;padding:0 24px;height:56px;display:flex;align-items:center;gap:28px}
.app-brand{display:flex;align-items:center;gap:10px;font-weight:650;font-size:15px;letter-spacing:.01em;white-space:nowrap}
.app-brand-mark{width:26px;height:26px;border-radius:6px;background:${e.green};display:grid;place-items:center}
.app-brand small{display:block;font-weight:500;font-size:11px;opacity:.65;letter-spacing:.04em;text-transform:uppercase}
.app-links{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0;flex:1}
.app-links button{font:inherit;font-size:13.5px;font-weight:500;color:rgba(255,255,255,.72);background:none;border:0;
  padding:8px 12px;border-radius:6px;cursor:pointer;white-space:nowrap}
.app-links button:hover{color:#fff;background:rgba(255,255,255,.08)}
.app-links button[aria-current="page"]{color:#fff;background:rgba(255,255,255,.14)}
.app-links .grp{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.45);
  padding:0 6px 0 16px;margin-left:8px;border-left:1px solid rgba(255,255,255,.18);white-space:nowrap}
.app-filters{background:#fff;border-bottom:1px solid ${e.line}}
.app-filters-inner{max-width:1280px;margin:0 auto;padding:10px 24px 12px}
.app-filters-inner > *{padding:0!important;margin:0!important;background:transparent!important;border:0!important}
.app-filters-inner label{max-width:100%}.app-filters-inner select,.app-filters-inner input{max-width:min(340px,calc(100vw - 28px))}
.app-main{max-width:1280px;margin:0 auto;padding:24px 24px 40px}
.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 0 18px}
.eyebrow{font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${e.green};margin:0 0 4px}
.page-title{font-size:24px;font-weight:650;letter-spacing:-.01em;margin:0;color:${e.forest}}
.page-sub{font-size:13.5px;color:${e.muted};margin:4px 0 0}
.grid{display:grid;gap:16px;grid-template-columns:repeat(12,minmax(0,1fr))}
.span-3{grid-column:span 3}.span-4{grid-column:span 4}.span-5{grid-column:span 5}.span-6{grid-column:span 6}
.span-7{grid-column:span 7}.span-8{grid-column:span 8}.span-12{grid-column:span 12}
.card{background:${e.card};border:1px solid ${e.line};border-radius:10px;padding:16px 18px;min-width:0}
.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;flex-wrap:wrap}
.card-title{font-size:14.5px;font-weight:620;margin:0;color:${e.ink}}
.card-sub{font-size:12.5px;color:${e.muted};margin:2px 0 0}
.kpi-label{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:${e.muted}}
.kpi-row{display:flex;align-items:baseline;gap:14px;margin:10px 0 8px}
.kpi-main{font-size:34px;font-weight:650;letter-spacing:-.02em;line-height:1;color:${e.forest}}
.kpi-alt{font-size:18px;font-weight:600;color:${e.grey};line-height:1}
.kpi-tag{font-size:11px;color:${e.muted};font-weight:500;margin-top:4px}
.delta{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:650;padding:3px 8px;border-radius:999px}
.delta.up{background:${e.greenWash};color:${e.green}}
.delta.flat{background:${e.greyLight};color:${e.muted}}
.basis{font-size:12px;color:${e.muted};margin-top:8px}
.stat{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;border-bottom:1px solid ${e.greyLight};font-size:13px}
.stat:last-child{border-bottom:0}
.stat b{font-size:15px;font-weight:650;color:${e.ink}}
.stat span{color:${e.muted}}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:${e.muted}}
.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}
.legend i.dash{width:14px;height:0;border-radius:0;border-top:2px dashed ${e.forest};vertical-align:3px}
.legend i.sq{border-radius:2px}
.note{font-size:12.5px;color:${e.muted};margin:8px 0 0}
.info{position:relative;display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;
  border:1px solid ${e.grey};color:${e.muted};font-size:10px;font-weight:700;cursor:help;text-transform:none;letter-spacing:0}
.info:hover::after,.info:focus::after{content:attr(data-tip);position:absolute;left:50%;top:22px;transform:translateX(-50%);
  width:240px;padding:9px 11px;background:${e.forest};color:#fff;font-size:12px;font-weight:450;line-height:1.45;
  border-radius:6px;z-index:40;box-shadow:0 8px 24px rgba(0,0,0,.18);white-space:normal}
.findings{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.findings li{display:grid;grid-template-columns:22px 1fr;gap:8px;font-size:13.5px}
.findings li::before{content:counter(f);counter-increment:f;width:22px;height:22px;border-radius:50%;background:${e.greenWash};
  color:${e.forest};font-size:11.5px;font-weight:700;display:grid;place-items:center}
.findings{counter-reset:f}
.findings b{color:${e.forest}}
.method details{border-top:1px solid ${e.greyLight};padding:9px 0}
.method details:first-of-type{border-top:0;padding-top:0}
.method summary{cursor:pointer;font-weight:600;font-size:13px;color:${e.ink};list-style:none}
.method summary::-webkit-details-marker{display:none}
.method summary::before{content:"+";display:inline-block;width:16px;color:${e.green};font-weight:700}
.method details[open] summary::before{content:"\u2013"}
.method p,.method li{font-size:12.5px;color:${e.muted};margin:6px 0 0 16px}
.method ul{margin:0;padding:0 0 0 16px}
.seg{display:inline-flex;border:1px solid ${e.line};border-radius:6px;overflow:hidden}
.seg button{font:inherit;font-size:12px;padding:4px 10px;border:0;background:#fff;color:${e.muted};cursor:pointer}
.seg button[aria-pressed="true"]{background:${e.forest};color:#fff}
.spec{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:12.5px;margin:0}
.spec dt{color:${e.muted}}
.spec dd{margin:0;color:${e.ink}}
.skeleton{height:220px;border-radius:8px;background:linear-gradient(90deg,${e.greyLight} 0%,#f6f5f2 50%,${e.greyLight} 100%);
  background-size:200% 100%;animation:sk 1.4s ease-in-out infinite}
@keyframes sk{0%{background-position:200% 0}100%{background-position:-200% 0}}
.empty{font-size:13px;color:${e.muted};padding:24px 0;text-align:center}
@media (max-width:1080px){.span-3{grid-column:span 6}.span-7,.span-5,.span-8,.span-4{grid-column:span 12}}
@media (max-width:640px){.span-3,.span-6{grid-column:span 12}.app-nav-inner{gap:12px;padding:0 14px}
  .app-brand > span:last-child{display:none}.app-links .grp{display:none}.app-main{padding:16px 14px 32px}.app-filters-inner{padding:10px 14px}.kpi-main{font-size:30px}}
`;function z({active:t}){let i=Object.fromEntries(w.map(a=>[a,u(a).value]));return(0,n.jsx)("nav",{className:"app-nav","aria-label":"Dashboards",children:(0,n.jsxs)("div",{className:"app-nav-inner",children:[(0,n.jsxs)("div",{className:"app-brand",children:[(0,n.jsx)("span",{className:"app-brand-mark","aria-hidden":"true",children:(0,n.jsx)("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"#fff",strokeWidth:"2.2",strokeLinecap:"round",children:(0,n.jsx)("path",{d:"M4 19V11M10 19V5M16 19v-6M22 19H2"})})}),(0,n.jsxs)("span",{children:["Complaint Response Analytics",(0,n.jsx)("small",{children:"CFPB money services \xB7 2020\u20132024"})]})]}),(0,n.jsx)("div",{className:"app-links",children:$.map(a=>a.group?(0,n.jsx)("span",{className:"grp",children:a.group},a.group):(0,n.jsx)("button",{type:"button","aria-current":a.slug===t?"page":void 0,onClick:()=>a.slug!==t&&F(a.slug,y.has(t)&&y.has(a.slug)?i:{}),children:a.label},a.slug))})]})})}function D({active:t,filters:i=[],children:a}){return(0,n.jsxs)("div",{className:"app",children:[(0,n.jsx)("style",{children:N}),(0,n.jsx)(z,{active:t}),i.length>0&&(0,n.jsx)("div",{className:"app-filters",children:(0,n.jsx)("div",{className:"app-filters-inner",children:(0,n.jsx)(h,{children:i.map(r=>(0,n.jsx)(b,{name:r},r))})})}),(0,n.jsx)("main",{className:"app-main",children:a})]})}function O({eyebrow:t,title:i,sub:a,right:r}){return(0,n.jsxs)("div",{className:"page-head",children:[(0,n.jsxs)("div",{children:[t&&(0,n.jsx)("p",{className:"eyebrow",children:t}),(0,n.jsx)("h1",{className:"page-title",children:i}),a&&(0,n.jsx)("p",{className:"page-sub",children:a})]}),r]})}function P({title:t,sub:i,right:a,className:r="",children:l}){return(0,n.jsxs)("section",{className:`card ${r}`,children:[(t||a)&&(0,n.jsxs)("div",{className:"card-head",children:[(0,n.jsxs)("div",{children:[t&&(0,n.jsx)("h2",{className:"card-title",children:t}),i&&(0,n.jsx)("p",{className:"card-sub",children:i})]}),a]}),l]})}var U=({tip:t})=>(0,n.jsx)("span",{className:"info",tabIndex:0,"data-tip":t,"aria-label":t,children:"i"});function I({loading:t,error:i,rows:a,empty:r,height:l=220,children:p}){return i?(0,n.jsxs)("p",{className:"empty",style:{color:"var(--dash-danger)"},children:["Query failed: ",String(i.message??i)]}):t&&!(a&&a.length)?(0,n.jsx)("div",{className:"skeleton",style:{height:l},"aria-label":"Loading"}):!t&&a&&a.length===0?(0,n.jsx)("p",{className:"empty",children:r}):(0,n.jsx)("div",{style:{opacity:t?.55:1,transition:"opacity .15s"},children:p})}var W=s(m());var o=s(d()),g=e.forest,f=e.grey,q=["PERIOD","SUBPRODUCT","ISSUE_TYPE","CHANNEL"],C={int:t=>t==null?"\u2013":Math.round(t).toLocaleString("en-US"),pct:t=>t==null?"\u2013":`${(t*100).toFixed(1)}%`,pts:t=>t==null?"\u2013":`${t>=0?"+":"\u2212"}${Math.abs(t*100).toFixed(1)} pts`,f1:t=>t==null?"\u2013":t.toFixed(3),signedF1:t=>t==null?"\u2013":`${t>=0?"+":"\u2212"}${Math.abs(t).toFixed(3)}`},j=[["subproduct","Sub-product","text"],["complaint_count","Complaints","int"],["untimely_count","Untimely (actual)","int"],["untimely_rate","Untimely rate","pct"],["untimely_rate_vs_overall","Untimely rate vs overall","pts"],["model_a_flagged","A flagged","int"],["model_a_precision","A precision","pct"],["model_a_recall","A recall","pct"],["model_a_f1","A F1","f1"],["model_b_flagged","B flagged","int"],["model_b_precision","B precision","pct"],["model_b_recall","B recall","pct"],["model_b_f1","B F1","f1"],["f1_diff_b_minus_a","F1 diff (B \u2212 A)","signedF1"],["overall_model_b_f1","Overall B F1","f1"],["model_b_f1_vs_overall","B F1 vs overall","signedF1"]],_=[["model_b_f1","Model B F1","f1"],["f1_diff_b_minus_a","vs Model A (B \u2212 A)","signedF1"],["model_b_f1_vs_overall","vs Model B overall","signedF1"],["complaint_count","Complaints","int"],["untimely_count","Untimely (actual)","int"]],Q=(t,[i,,a])=>a==="text"?String(t[i]??"\u2013"):C[a](t[i]);function E(t,i=30){let a=String(t??"");if(a.length<=i)return[a];let r=Math.floor(a.length/2),l=a.lastIndexOf(" ",r),p=a.indexOf(" ",r);return(l<0||p>0&&p-r<r-l)&&(l=p),l>0?[a.slice(0,l),a.slice(l+1)]:[a]}function Y(){return x("tooltip","focused")}function X({value:t,onChange:i}){return(0,o.jsxs)("div",{className:"seg",role:"group","aria-label":"Tooltip design",children:[(0,o.jsx)("button",{"aria-pressed":t==="focused",onClick:()=>i("focused"),children:"Tooltip: Focused"}),(0,o.jsx)("button",{"aria-pressed":t==="full",onClick:()=>i("full"),children:"Full detail"})]})}function J({benchmark:t=!0}){return(0,o.jsxs)("div",{className:"legend",children:[(0,o.jsxs)("span",{children:[(0,o.jsx)("i",{style:{background:g}}),"Model B"]}),(0,o.jsxs)("span",{children:[(0,o.jsx)("i",{style:{background:f}}),"Model A"]}),t&&(0,o.jsxs)("span",{children:[(0,o.jsx)("i",{className:"dash"}),"B overall"]})]})}var S={int:",d",pct:".1%",pts:"+.1%",f1:".3f",signedF1:"+.3f"},v=t=>t.map(([i,a,r])=>r==="text"?{field:i,title:a,type:"nominal"}:r==="pts"?{field:`${i}_pts`,title:`${a} (pts)`,type:"quantitative",format:"+.1f"}:{field:i,title:a,type:"quantitative",format:S[r]}),A=[{calculate:"datum.untimely_rate_vs_overall * 100",as:"untimely_rate_vs_overall_pts"}],k={background:null,view:{stroke:null},font:c,axis:{labelColor:e.muted,titleColor:e.muted,domainColor:e.line,tickColor:e.line,gridColor:e.greyLight,labelFontSize:12,titleFontSize:11.5,titleFontWeight:500,labelPadding:6}},K=(t,i,a=30)=>(t||[]).map(r=>({...r,_label:E(r[i],a).join("|")})),L={labelExpr:"split(datum.label, '|')",labelLimit:0,labelLineHeight:14};function Z(t){let i=t===_?[["subproduct","Sub-product","text"],..._]:t,a=v(i),r=p=>({field:p,type:"quantitative",title:"F1 score",scale:{domainMin:0,nice:!0},axis:{format:".2f",tickCount:5}}),l={field:"_label",type:"nominal",title:null,sort:{field:"complaint_count",order:"descending"},axis:{...L,ticks:!1,domain:!1,labelPadding:10,labelColor:e.ink}};return{config:k,transform:A,height:{step:36},layer:[{mark:{type:"rule",stroke:e.greyLight,strokeWidth:5,strokeCap:"round"},encoding:{y:l,x:r("model_a_f1"),x2:{field:"model_b_f1"},tooltip:a}},{mark:{type:"rule",stroke:e.forest,strokeDash:[3,4],opacity:.55},encoding:{x:{aggregate:"max",field:"overall_model_b_f1",type:"quantitative"}}},{mark:{type:"point",filled:!0,size:120,color:f,opacity:1},encoding:{y:l,x:r("model_a_f1"),tooltip:a}},{mark:{type:"point",filled:!0,size:140,color:g,opacity:1,stroke:"#fff",strokeWidth:1.5},encoding:{y:l,x:r("model_b_f1"),tooltip:a}}]}}function ee(){let t=v([["received_year","Year","text"],["sample_period","Period","text"],["model_b_f1","Model B F1","f1"],["model_a_f1","Model A F1","f1"],["f1_diff_b_minus_a","B \u2212 A","signedF1"],["complaint_count","Complaints","int"],["untimely_count","Untimely (actual)","int"]]),i={field:"received_year",type:"ordinal",title:null,axis:{labelAngle:0,ticks:!1}},a=r=>({field:r,type:"quantitative",title:"F1 score",scale:{domainMin:0},axis:{format:".2f",tickCount:5}});return{config:k,height:236,encoding:{x:i},layer:[{transform:[{filter:"indexof(datum.sample_period, 'Evaluation') == 0"}],mark:{type:"rect",color:e.greenWash,opacity:.8}},{mark:{type:"line",color:f,strokeWidth:2},encoding:{y:a("model_a_f1")}},{mark:{type:"line",color:g,strokeWidth:2.5},encoding:{y:a("model_b_f1")}},{mark:{type:"point",filled:!0,size:60,color:f,opacity:1},encoding:{y:a("model_a_f1"),tooltip:t}},{mark:{type:"point",filled:!0,size:75,color:g,opacity:1},encoding:{y:a("model_b_f1"),tooltip:t}}]}}function te({engine:t,how:i,design1:a,design2:r}){return(0,o.jsxs)("section",{className:"card",children:[(0,o.jsx)("div",{className:"card-head",children:(0,o.jsx)("h2",{className:"card-title",children:"About this version"})}),(0,o.jsxs)("dl",{className:"spec",children:[(0,o.jsx)("dt",{children:"Chart engine"}),(0,o.jsx)("dd",{children:t}),(0,o.jsx)("dt",{children:"How it draws"}),(0,o.jsx)("dd",{children:i}),(0,o.jsx)("dt",{children:"Query"}),(0,o.jsxs)("dd",{children:[(0,o.jsx)("code",{children:"segment_f1"})," (same in all three)"]})]}),(0,o.jsx)("div",{className:"card-head",style:{marginTop:16},children:(0,o.jsx)("h2",{className:"card-title",children:"Tooltip designs"})}),(0,o.jsxs)("dl",{className:"spec",children:[(0,o.jsx)("dt",{children:"Focused"}),(0,o.jsx)("dd",{children:r}),(0,o.jsx)("dt",{children:"Full detail"}),(0,o.jsx)("dd",{children:a})]})]})}export{e as a,c as b,D as c,O as d,P as e,U as f,I as g,g as h,f as i,q as j,C as k,j as l,_ as m,Q as n,E as o,Y as p,X as q,J as r,k as s,K as t,Z as u,ee as v,te as w};
