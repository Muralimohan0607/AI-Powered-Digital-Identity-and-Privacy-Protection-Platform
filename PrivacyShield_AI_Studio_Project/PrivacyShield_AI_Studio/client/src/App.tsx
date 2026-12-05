import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, Database, ScanSearch, Sparkles,
  FileText, Settings, Bell, Plus, ArrowUpRight, CheckCircle2,
  AlertTriangle, LockKeyhole, Activity, Search, ChevronRight
} from "lucide-react";

type InventoryItem = {
  id: string; category: string; service: string; purpose: string;
  shared: boolean; protection: string; createdAt: string;
};
type Assessment = {
  id: string; score: number; level: string; createdAt: string;
  factors: { name: string; score: number; explanation: string }[];
  recommendations: string[];
};
const initialInventory: InventoryItem[] = [
  { id: "demo-1", category: "Contact information", service: "Sample learning portal", purpose: "Account communication", shared: true, protection: "MFA enabled", createdAt: "2026-11-12" },
  { id: "demo-2", category: "Location preference", service: "Sample map app", purpose: "Local recommendations", shared: true, protection: "Permission review needed", createdAt: "2026-11-18" },
  { id: "demo-3", category: "Profile details", service: "Sample community forum", purpose: "Public profile", shared: false, protection: "Visibility limited", createdAt: "2026-11-22" }
];

const scoreColor = (level: string) => level === "Critical" ? "red" : level === "High" ? "orange" : level === "Moderate" ? "yellow" : "green";

export default function App() {
  const [tab, setTab] = useState("Overview");
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ category: "Contact information", service: "", purpose: "", shared: true, protection: "Not reviewed" });

  const latestScore = assessment?.score ?? 38;
  const latestLevel = assessment?.level ?? "Moderate";

  async function loadInventory() {
    try {
      const r = await fetch("/api/inventory");
      if (r.ok) {
        const data = await r.json();
        if (Array.isArray(data.items) && data.items.length) setInventory(data.items);
      }
    } catch { /* Demo data remains available offline. */ }
  }
  useEffect(() => { loadInventory(); }, []);

  async function runAssessment() {
    setBusy(true);
    try {
      const r = await fetch("/api/assessments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inventory })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Assessment failed");
      setAssessment(data.assessment);
      setTab("Assessment");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not run assessment");
    } finally { setBusy(false); }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const item = { ...form, id: crypto.randomUUID(), createdAt: new Date().toISOString().slice(0, 10) };
    setInventory(prev => [item, ...prev]);
    setShowAdd(false);
    setForm({ category: "Contact information", service: "", purpose: "", shared: true, protection: "Not reviewed" });
    try {
      await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
    } catch { /* Local UI still works as a prototype. */ }
  }

  async function askAssistant(e: React.FormEvent) {
    e.preventDefault();
    if (!assistantQuestion.trim()) return;
    setBusy(true); setAssistantAnswer("");
    try {
      const r = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: assistantQuestion, context: { inventoryCount: inventory.length, riskLevel: latestLevel } })
      });
      const data = await r.json();
      setAssistantAnswer(data.answer || data.error || "No answer returned.");
    } catch { setAssistantAnswer("Assistant service is unavailable. Add GEMINI_API_KEY on the server or use the built-in privacy checklist."); }
    finally { setBusy(false); }
  }

  const nav = [
    { name: "Overview", icon: LayoutDashboard }, { name: "Data Inventory", icon: Database },
    { name: "Assessment", icon: ScanSearch }, { name: "AI Assistant", icon: Sparkles },
    { name: "Reports", icon: FileText }
  ];
  const recommendations = assessment?.recommendations ?? [
    "Review location permissions for apps that do not need them.",
    "Enable multi-factor authentication on important accounts.",
    "Check whether profile information is visible publicly."
  ];
  const sharedCount = inventory.filter(x => x.shared).length;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><ShieldCheck size={22}/></div><div><b>PrivacyShield</b><small>PERSONAL PRIVACY CENTER</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(n => <button key={n.name} className={tab === n.name ? "nav-item active" : "nav-item"} onClick={() => setTab(n.name)}><n.icon size={18}/><span>{n.name}</span>{n.name === "Assessment" && <ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><LockKeyhole size={16}/><div><b>Privacy-first demo</b><small>Use synthetic data only</small></div></div><button className="nav-item"><Settings size={18}/>Settings</button></div>
      <div className="profile"><div className="avatar">PS</div><div><b>Demo User</b><small>Personal workspace</small></div><span className="online-dot"/></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> {tab}</div><div className="top-actions"><span className="status-pill"><i/> Demo environment</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="avatar small">PS</div></div></header>
      <section className="content">
        <div className="page-heading"><div><div className="eyebrow">YOUR DIGITAL IDENTITY, YOUR CONTROL</div><h1>{tab === "Overview" ? "Privacy overview" : tab}</h1><p>Understand your privacy posture and take practical steps to improve it.</p></div><button className="primary" onClick={runAssessment} disabled={busy}><ScanSearch size={16}/>{busy ? "Analyzing..." : "Run assessment"}</button></div>

        {tab === "Overview" && <>
          <div className="hero-card"><div className="hero-copy"><div className="hero-tag"><ShieldCheck size={14}/> PRIVACY HEALTH</div><h2>Make your digital life<br/><em>safer by design.</em></h2><p>PrivacyShield helps you organize personal data, understand privacy risks and make informed security choices.</p><button className="hero-button" onClick={runAssessment}>Check my privacy <ArrowUpRight size={16}/></button></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="shield-glow"><ShieldCheck size={70}/></div><div className="floating-chip chip-a"><LockKeyhole size={14}/> Data protected</div><div className="floating-chip chip-b"><Activity size={14}/> Risk insights</div></div></div>
          <div className="stats-grid">
            <Stat icon={<ShieldCheck/>} label="Privacy score" value={`${100-latestScore}/100`} note="Higher is better" color="teal"/>
            <Stat icon={<Database/>} label="Inventory records" value={String(inventory.length).padStart(2,"0")} note={`${sharedCount} marked as shared`} color="blue"/>
            <Stat icon={<AlertTriangle/>} label="Risk level" value={latestLevel} note="Based on your assessment" color="amber"/>
            <Stat icon={<Activity/>} label="Assessment status" value={assessment ? "Completed" : "Not run"} note={assessment ? "Latest assessment saved" : "Run your first assessment"} color="purple"/>
          </div>
          <div className="two-col"><section className="panel"><div className="panel-head"><div><h3>Privacy recommendations</h3><p>Practical actions to improve your privacy</p></div><button className="text-button" onClick={() => setTab("Assessment")}>View all <ChevronRight size={15}/></button></div><div className="recommendation-list">{recommendations.slice(0,4).map((r,i)=><div className="recommendation" key={i}><span className="check-icon"><CheckCircle2 size={16}/></span><span>{r}</span><ArrowUpRight size={15} className="muted"/></div>)}</div></section><section className="panel"><div className="panel-head"><div><h3>Data sharing snapshot</h3><p>Your inventory at a glance</p></div><Database size={18} className="muted"/></div><div className="donut-wrap"><div className="donut" style={{"--pct": `${inventory.length ? sharedCount/inventory.length*100 : 0}%`} as React.CSSProperties}><div><b>{inventory.length ? Math.round(sharedCount/inventory.length*100) : 0}%</b><small>Shared</small></div></div><div className="legend"><span><i className="dot teal-dot"/> Shared <b>{sharedCount}</b></span><span><i className="dot gray-dot"/> Not shared <b>{inventory.length-sharedCount}</b></span></div></div></section></div>
        </>}

        {tab === "Data Inventory" && <section className="panel"><div className="panel-head"><div><h3>Personal data inventory</h3><p>Track categories of information you choose to record. Do not enter actual secrets.</p></div><button className="primary" onClick={() => setShowAdd(true)}><Plus size={16}/> Add record</button></div><div className="table-wrap"><table><thead><tr><th>DATA CATEGORY</th><th>SERVICE</th><th>PURPOSE</th><th>SHARING</th><th>PROTECTION NOTE</th></tr></thead><tbody>{inventory.map(item=><tr key={item.id}><td><b>{item.category}</b></td><td>{item.service}</td><td>{item.purpose}</td><td><span className={item.shared ? "tag shared" : "tag private"}>{item.shared ? "Shared" : "Not shared"}</span></td><td>{item.protection}</td></tr>)}</tbody></table></div></section>}

        {tab === "Assessment" && <div className="assessment-layout"><section className="panel score-panel"><div className="eyebrow">LATEST PRIVACY ASSESSMENT</div><div className={`big-score ${scoreColor(latestLevel)}`}>{latestScore}<small>/100 risk</small></div><span className={`tag ${scoreColor(latestLevel)}`}>{latestLevel} risk</span><p className="small-muted">This is an educational indicator based on the information entered, not a security audit or a prediction of identity theft.</p><button className="primary full" onClick={runAssessment} disabled={busy}>{busy ? "Analyzing..." : "Recalculate score"}</button></section><section className="panel"><div className="panel-head"><div><h3>Risk factors</h3><p>Assessment factors and explanations</p></div></div>{(assessment?.factors ?? [{name:"Sharing exposure",score:45,explanation:"Some sample records are marked as shared."},{name:"Protection controls",score:35,explanation:"Review MFA and account protection settings."},{name:"Purpose clarity",score:30,explanation:"Check whether each data-sharing purpose is necessary."}]).map((f,i)=><div className="factor" key={i}><div className="factor-top"><b>{f.name}</b><span>{f.score}/100</span></div><div className="bar"><i style={{width:`${f.score}%`}}/></div><p>{f.explanation}</p></div>)}</section><section className="panel full-span"><div className="panel-head"><div><h3>Recommended next steps</h3><p>Suggestions generated from your assessment</p></div></div>{recommendations.map((r,i)=><div className="recommendation" key={i}><span className="number">{i+1}</span><span>{r}</span></div>)}</section></div>}

        {tab === "AI Assistant" && <section className="panel assistant-panel"><div className="assistant-icon"><Sparkles size={25}/></div><h2>Ask your privacy assistant</h2><p>Get plain-language explanations about privacy, consent, account security and safer data practices.</p><div className="prompt-chips"><button onClick={()=>setAssistantQuestion("How can I improve my online privacy?")}>Improve my privacy</button><button onClick={()=>setAssistantQuestion("Explain multi-factor authentication in simple terms.")}>Explain MFA</button><button onClick={()=>setAssistantQuestion("What should I check before sharing personal information with an app?")}>Before sharing data</button></div><form onSubmit={askAssistant} className="assistant-form"><input value={assistantQuestion} onChange={e=>setAssistantQuestion(e.target.value)} placeholder="Ask a privacy-related question..." /><button className="primary" disabled={busy}>{busy ? "Thinking..." : "Ask assistant"} <ArrowUpRight size={15}/></button></form>{assistantAnswer && <div className="answer-box"><b>PrivacyShield assistant</b><p>{assistantAnswer}</p></div>}<p className="disclaimer">The assistant provides general educational information, not legal advice or a guarantee of protection. Do not submit passwords, identity numbers or confidential information.</p></section>}

        {tab === "Reports" && <section className="panel"><div className="panel-head"><div><h3>Privacy reports</h3><p>Assessment summaries for your personal records</p></div><button className="primary" onClick={()=>window.print()}><FileText size={16}/> Print report</button></div><div className="report-card"><div className="report-icon"><FileText size={23}/></div><div><b>Privacy posture summary</b><p>{assessment ? `Latest risk score: ${assessment.score}/100 (${assessment.level})` : "Sample report · Run an assessment to generate your first result."}</p></div><span className="tag private">Available</span></div><div className="report-card"><div className="report-icon"><Database size={23}/></div><div><b>Personal data inventory</b><p>{inventory.length} user-entered sample records</p></div><span className="tag private">Available</span></div></section>}
      </section>
      <footer>PrivacyShield · Educational prototype · Synthetic demo data only</footer>
    </main>

    {showAdd && <div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={addItem}><div className="panel-head"><div><h3>Add inventory record</h3><p>Use generic categories, not real sensitive details.</p></div><button type="button" className="icon-button" onClick={()=>setShowAdd(false)}>×</button></div><label>Data category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Contact information</option><option>Location preference</option><option>Profile details</option><option>Purchase preference</option><option>Device information</option><option>Other</option></select></label><label>Service name<input required value={form.service} onChange={e=>setForm({...form,service:e.target.value})} placeholder="Example: Sample shopping app"/></label><label>Purpose<input required value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})} placeholder="Example: Order updates"/></label><label>Protection note<select value={form.protection} onChange={e=>setForm({...form,protection:e.target.value})}><option>Not reviewed</option><option>MFA enabled</option><option>Permission review needed</option><option>Visibility limited</option><option>Not applicable</option></select></label><label className="checkbox-label"><input type="checkbox" checked={form.shared} onChange={e=>setForm({...form,shared:e.target.checked})}/> Mark as shared with this service</label><button className="primary full" type="submit">Save record</button></form></div>}
  </div>;
}

function Stat({icon,label,value,note,color}:{icon:React.ReactNode,label:string,value:string,note:string,color:string}) {
  return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div><small>{label}</small><strong>{value}</strong><span>{note}</span></div></div>;
}