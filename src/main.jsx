import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, ArrowUpRight, Globe2, Monitor, Smartphone, Gauge, ShieldCheck, Clock3, Play, RefreshCw, CheckCircle2, XCircle, LoaderCircle, Settings2 } from "lucide-react";
import "./style.css";

function App() {
  const [url, setUrl] = useState("https://example.com");
  const [browser, setBrowser] = useState("chrome");
  const [os, setOs] = useState("windows");
  const [speed, setSpeed] = useState("normal");
  const [job, setJob] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!job?.id || ["completed", "failed"].includes(job.status)) return;
    const timer = setInterval(async () => {
      try {
        const response = await fetch(`/api/jobs/${encodeURIComponent(job.id)}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to retrieve test status");
        setJob(data);
        if (["completed", "failed"].includes(data.status)) {
          setBusy(false);
          setHistory((items) => [data, ...items.filter((item) => item.id !== data.id)].slice(0, 5));
        }
      } catch (err) {
        setError(err.message);
        setBusy(false);
      }
    }, 1800);
    return () => clearInterval(timer);
  }, [job?.id, job?.status]);

  async function runTest(event) {
    event.preventDefault();
    setError("");
    setJob(null);
    setBusy(true);
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, browser, os, speed })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start test");
      setJob({ ...data, logs: [] });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const completed = job?.status === "completed";
  const failed = job?.status === "failed";

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Globe2 size={21}/></span><span>BrowserSim<span className="brand-pro">PRO</span></span></a>
        <div className="side-label">WORKSPACE</div>
        <a className="nav-item active" href="#"><Activity size={18}/> Test console</a>
        <a className="nav-item muted" href="#history"><Clock3 size={18}/> Recent tests</a>
        <div className="side-bottom"><div className="secure-icon"><ShieldCheck size={17}/></div><div><strong>Private by design</strong><small>Runner credentials stay server-side.</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar"><div><span className="eyebrow">BROWSER TESTING WORKSPACE</span><h1>Test console</h1></div><div className="top-status"><span className="status-dot"></span> Web workspace</div></header>
        <section className="intro"><div><h2>See how your website behaves.</h2><p>Run a remote browser check with a selected engine, device profile and network condition.</p></div><div className="intro-icon"><Monitor size={28}/></div></section>

        <div className="workspace-grid">
          <section className="panel config-panel">
            <div className="panel-heading"><div><span className="step">01</span><div><h3>Configure a test</h3><p>Choose what you want to simulate.</p></div></div><Settings2 size={19}/></div>
            <form onSubmit={runTest}>
              <label className="field-label" htmlFor="target">Target website</label>
              <div className="url-input"><Globe2 size={17}/><input id="target" type="url" value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="https://yourwebsite.com" required/></div>
              <div className="field-row">
                <div><label className="field-label" htmlFor="browser">Browser engine</label><select id="browser" value={browser} onChange={(e)=>setBrowser(e.target.value)}><option value="chrome">Chrome / Chromium</option><option value="firefox">Firefox</option><option value="webkit">WebKit</option><option value="edge">Microsoft Edge (Windows runner)</option></select></div>
                <div><label className="field-label" htmlFor="os">Device profile</label><select id="os" value={os} onChange={(e)=>setOs(e.target.value)}><option value="windows">Windows desktop</option><option value="linux">Linux desktop</option><option value="android">Android phone</option></select></div>
              </div>
              <label className="field-label" htmlFor="speed">Network profile</label>
              <div className="speed-options">
                {["fast","normal","slow"].map((value)=><button type="button" key={value} className={speed===value?"speed-option selected":"speed-option"} onClick={()=>setSpeed(value)}><Gauge size={16}/><span>{value[0].toUpperCase()+value.slice(1)}</span>{speed===value&&<span className="check">✓</span>}</button>)}
              </div>
              <button className="run-button" type="submit" disabled={busy}><Play size={17} fill="currentColor"/>{busy?"Test running…":"Run browser test"}<ArrowUpRight size={17}/></button>
              <p className="form-note"><ShieldCheck size={14}/> Only domains allowed by the runner administrator can be tested.</p>
            </form>
          </section>

          <section className="panel result-panel">
            <div className="panel-heading"><div><span className="step">02</span><div><h3>Test results</h3><p>Live status and browser response.</p></div></div><span className="live-pill"><span/> LIVE</span></div>
            {!job && !error && <div className="empty-state"><div className="empty-art"><Activity size={30}/></div><h3>Ready when you are</h3><p>Configure a website and start a test. Results will appear here.</p><div className="empty-meta"><span><Monitor size={14}/> Browser engine</span><span><Smartphone size={14}/> Device profile</span><span><Gauge size={14}/> Network speed</span></div></div>}
            {error && <div className="error-box"><XCircle size={20}/><div><strong>Test could not continue</strong><p>{error}</p></div></div>}
            {job && <div className="result-content">
              <div className="job-state">{completed?<CheckCircle2 className="success" size={22}/>:failed?<XCircle className="danger" size={22}/>:<LoaderCircle className="spinning" size={22}/>}<div><strong>{completed?"Test completed":failed?"Test failed":"Test "+(job.status||"queued")}</strong><small>{job.id}</small></div></div>
              {completed && <div className="metrics"><div><small>HTTP status</small><strong>{job.result?.httpStatus ?? "—"}</strong></div><div><small>Load time</small><strong>{job.result?.loadTimeMs != null ? (job.result.loadTimeMs/1000).toFixed(2)+"s" : "—"}</strong></div></div>}
              {job.result && <div className="result-detail"><span>Page title</span><strong>{job.result.title || "No title returned"}</strong><span>Final URL</span><a href={job.result.finalUrl} target="_blank" rel="noreferrer">{job.result.finalUrl}</a><span>Profile</span><strong>{job.result.browser} · {job.result.profile} · {job.result.speed}</strong></div>}
              {job.error && <p className="inline-error">{job.error}</p>}
              {!!job.logs?.length && <div className="logs"><strong>Activity log</strong>{job.logs.slice(-5).map((line,i)=><div key={i}><span>{new Date(line.at).toLocaleTimeString()}</span>{line.message}</div>)}</div>}
            </div>}
          </section>
        </div>

        <section className="bottom-note"><div className="note-icon"><ShieldCheck size={19}/></div><div><strong>How BrowserSim Pro works</strong><p>The website sends test requests through a secure Vercel API proxy. Playwright runs on your separately hosted runner, where the domain allowlist and browser engines are enforced.</p></div></section>
        <section className="history-section" id="history"><div className="history-heading"><div><h3>Recent tests</h3><p>Your latest results in this session.</p></div><button className="refresh-button" onClick={()=>setHistory([])}><RefreshCw size={15}/> Clear</button></div>
          {history.length===0?<div className="history-empty">Completed tests will appear here.</div>:history.map((item)=><div className="history-row" key={item.id}><div className="history-symbol"><Globe2 size={17}/></div><div className="history-info"><strong>{item.result?.requestedUrl || item.id}</strong><small>{item.result?.browser} · {item.result?.profile} · {item.result?.testedAt ? new Date(item.result.testedAt).toLocaleString() : ""}</small></div><span className={item.status==="completed"?"history-success":"history-failed"}>{item.status}</span></div>)}
        </section>
        <footer>BrowserSim Pro <span>·</span> Web workspace</footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
