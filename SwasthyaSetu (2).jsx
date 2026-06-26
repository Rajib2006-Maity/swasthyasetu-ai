import { useState, useCallback, useRef, useEffect } from "react";

/* ── Static data ────────────────────────────────────────────────────────────── */

const HOSPITALS = [
  { name: "Howrah General Hospital",    dist: "0.8 km", beds: 12,   phone: "033-2638-4444", type: "govt"    },
  { name: "Apollo Clinic Howrah",       dist: "1.2 km", beds: 5,    phone: "1860-500-1066", type: "private" },
  { name: "AMRI Hospitals Kolkata",     dist: "3.4 km", beds: 28,   phone: "033-6680-0000", type: "private" },
  { name: "Howrah District Blood Bank", dist: "1.5 km", beds: null, phone: "033-2638-6666", type: "blood"   },
];

const DONORS = [
  { id:1, name:"Ravi Kumar",   blood:"O+",  dist:"0.5 km", last:"3 months ago", avail:true  },
  { id:2, name:"Priya Sharma", blood:"A+",  dist:"1.1 km", last:"6 months ago", avail:true  },
  { id:3, name:"Mohammed Ali", blood:"B+",  dist:"1.8 km", last:"2 months ago", avail:false },
  { id:4, name:"Sunita Devi",  blood:"O-",  dist:"2.2 km", last:"4 months ago", avail:true  },
  { id:5, name:"Arjun Das",    blood:"AB+", dist:"2.7 km", last:"5 months ago", avail:true  },
  { id:6, name:"Fatima Begum", blood:"A-",  dist:"3.1 km", last:"1 month ago",  avail:false },
  { id:7, name:"Deepak Patel", blood:"B-",  dist:"3.5 km", last:"8 months ago", avail:true  },
  { id:8, name:"Anjali Roy",   blood:"AB-", dist:"4.2 km", last:"7 months ago", avail:true  },
];

const PATIENTS = [
  { id:1, name:"Rajesh Verma", age:45, sym:"Severe chest pain, shortness of breath, sweating",  urgency:"emergency", score:95, eta:"8 min",  blood:"B+",  seen:false },
  { id:2, name:"Anita Singh",  age:32, sym:"High fever 104F, body rash, vomiting",              urgency:"doctor",    score:68, eta:"15 min", blood:"O+",  seen:false },
  { id:3, name:"Suresh Pal",   age:67, sym:"Sudden dizziness, blurred vision, slurred speech",  urgency:"emergency", score:88, eta:"12 min", blood:"A+",  seen:false },
  { id:4, name:"Meera Joshi",  age:28, sym:"Mild cough, sore throat, runny nose since 2 days",  urgency:"selfcare",  score:22, eta:"25 min", blood:"AB+", seen:false },
];

const BLOOD_GROUPS = ["All","A+","A-","B+","B-","O+","O-","AB+","AB-"];

const PHARMACIES = [
  { id:1, name:"Howrah Medical Store",  dist:"0.3 km", open:true,  phone:"033-2630-1111" },
  { id:2, name:"Jana Aushadhi Kendra",  dist:"0.7 km", open:true,  phone:"033-2630-2222" },
  { id:3, name:"Apollo Pharmacy",       dist:"1.2 km", open:true,  phone:"1860-500-0101" },
  { id:4, name:"Medplus Pharmacy",      dist:"1.9 km", open:false, phone:"033-2630-3333" },
  { id:5, name:"Sanjeevani Drug Store", dist:"2.4 km", open:true,  phone:"033-2630-4444" },
];

const MEDICINES = [
  { name:"Paracetamol 500mg",   type:"Tablet",  qty:200, ph:1 },
  { name:"Amoxicillin 250mg",   type:"Capsule", qty:80,  ph:2 },
  { name:"ORS Sachet",          type:"Sachet",  qty:150, ph:1 },
  { name:"Metformin 500mg",     type:"Tablet",  qty:300, ph:3 },
  { name:"Amlodipine 5mg",      type:"Tablet",  qty:120, ph:3 },
  { name:"Azithromycin 500mg",  type:"Tablet",  qty:60,  ph:2 },
  { name:"Cetirizine 10mg",     type:"Tablet",  qty:250, ph:1 },
  { name:"Omeprazole 20mg",     type:"Capsule", qty:180, ph:4 },
  { name:"Ibuprofen 400mg",     type:"Tablet",  qty:140, ph:2 },
  { name:"Insulin Glargine",    type:"Injection",qty:20, ph:3 },
];

const FIRST_AID = [
  { title:"Choking",         tip:"5 back blows + 5 abdominal thrusts. Call 108 immediately."    },
  { title:"Cardiac Arrest",  tip:"CPR: 30 chest compressions then 2 rescue breaths. Repeat."   },
  { title:"Stroke (FAST)",   tip:"Face drooping, Arm weak, Speech slurred — Time to call 108." },
  { title:"Severe Bleeding", tip:"Press a clean cloth firmly on wound. Do not remove it."      },
];

const URGENCY = {
  emergency:{ label:"EMERGENCY",    bg:"#FCEBEB", color:"#A32D2D", border:"#F7C1C1", icon:"🚨", bar:"#E24B4A" },
  doctor:   { label:"DOCTOR VISIT", bg:"#FAEEDA", color:"#854F0B", border:"#FAC775", icon:"⚕️", bar:"#BA7517" },
  selfcare: { label:"SELF-CARE",    bg:"#EAF3DE", color:"#3B6D11", border:"#C0DD97", icon:"🏠", bar:"#639922" },
};

const H_ICON = { govt:"🏥", private:"🏨", blood:"🩸" };

/* ── Shared UI ──────────────────────────────────────────────────────────────── */

const inp = { width:"100%", padding:"8px 10px", fontSize:14, border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", boxSizing:"border-box", fontFamily:"var(--font-sans)" };

function Card({ children, style={} }) {
  return <div style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"1rem 1.25rem", ...style }}>{children}</div>;
}
function FieldLabel({ children }) {
  return <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:"0 0 4px" }}>{children}</p>;
}
function SectionTitle({ children }) {
  return <p style={{ fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", letterSpacing:"0.06em", textTransform:"uppercase", margin:"0 0 10px" }}>{children}</p>;
}
function UrgencyPill({ level, small }) {
  const c = URGENCY[level] || URGENCY.selfcare;
  return <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:c.bg, color:c.color, border:`0.5px solid ${c.border}`, borderRadius:6, padding: small?"2px 8px":"4px 10px", fontSize:small?11:12, fontWeight:500, whiteSpace:"nowrap" }}>{c.icon} {c.label}</span>;
}
function ScoreBar({ score }) {
  const c = URGENCY[score>=80?"emergency":score>=50?"doctor":"selfcare"];
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
        <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>Urgency score</span>
        <span style={{ fontSize:12, fontWeight:500, color:c.bar }}>{score}/100</span>
      </div>
      <div style={{ height:5, background:"var(--color-background-tertiary)", borderRadius:3 }}>
        <div style={{ height:5, width:`${score}%`, background:c.bar, borderRadius:3, transition:"width 0.5s ease" }} />
      </div>
    </div>
  );
}
function Btn({ children, onClick, disabled, variant="primary", full, style={} }) {
  const themes = {
    primary:  { background:"#0F6E56", color:"#fff", border:"none" },
    danger:   { background:"#E24B4A", color:"#fff", border:"none" },
    ghost:    { background:"transparent", color:"#0F6E56", border:"0.5px solid #0F6E56" },
    outline:  { background:"var(--color-background-primary)", color:"var(--color-text-primary)", border:"0.5px solid var(--color-border-secondary)" },
    green:    { background:"#EAF3DE", color:"#3B6D11", border:"0.5px solid #C0DD97" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ padding:"10px 16px", borderRadius:"var(--border-radius-md)", fontSize:14, fontWeight:500, cursor:disabled?"not-allowed":"pointer", fontFamily:"var(--font-sans)", transition:"all 0.15s", width:full?"100%":undefined, opacity:disabled?0.5:1, ...themes[variant], ...style }}>{children}</button>;
}

/* ── Home ───────────────────────────────────────────────────────────────────── */

function HomeScreen({ offline }) {
  const [countdown, setCountdown] = useState(null); // null | 5..1
  const [sosSent,   setSosSent]   = useState(false);
  const [ambEta,    setAmbEta]    = useState(null);
  const timerRef = useRef(null);

  const startSOS = () => {
    if (sosSent) return;
    setCountdown(5);
  };

  const cancelSOS = () => {
    clearInterval(timerRef.current);
    setCountdown(null);
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setSosSent(true);
      setCountdown(null);
      // Simulate ambulance ETA countdown
      setAmbEta(12);
      return;
    }
    timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [countdown]);

  useEffect(() => {
    if (ambEta === null || ambEta <= 0) return;
    const t = setTimeout(() => setAmbEta(e => e - 1), 6000); // every 6 seconds decrease by 1
    return () => clearTimeout(t);
  }, [ambEta]);

  return (
    <div style={{ padding:"1rem" }}>
      {offline && (
        <div style={{ background:"#FAEEDA", border:"0.5px solid #FAC775", borderRadius:"var(--border-radius-md)", padding:"8px 12px", marginBottom:"1rem", display:"flex", gap:8, alignItems:"center" }}>
          <span>📡</span>
          <span style={{ fontSize:13, color:"#854F0B", fontWeight:500 }}>Offline mode — Emergency card and first aid are available</span>
        </div>
      )}

      {/* SOS button */}
      <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
        {countdown !== null ? (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
            <div style={{ width:164, height:164, borderRadius:"50%", background:"#E24B4A", border:"4px solid #A32D2D", color:"#fff", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", animation:"sos-pulse 1s infinite" }}>
              <span style={{ fontSize:56, fontWeight:500, lineHeight:1 }}>{countdown}</span>
              <span style={{ fontSize:12 }}>Sending SOS…</span>
            </div>
            <Btn variant="outline" onClick={cancelSOS} style={{ minWidth:140 }}>✕ Cancel</Btn>
          </div>
        ) : (
          <button onClick={startSOS} style={{ width:164, height:164, borderRadius:"50%", background: sosSent?"#0F6E56":"#E24B4A", border:`4px solid ${sosSent?"#085041":"#A32D2D"}`, color:"#fff", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4, margin:"0 auto", outline:"none", boxSizing:"border-box", animation: sosSent?"none":"sos-pulse 2s infinite" }}>
            <span style={{ fontSize:36 }}>{sosSent ? "✓" : "🆘"}</span>
            <span style={{ fontSize:14, fontWeight:500, lineHeight:1.2 }}>{sosSent ? "SOS SENT" : "SOS EMERGENCY"}</span>
          </button>
        )}
        <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:"12px 0 0" }}>
          {sosSent ? "✓ Alert sent to 3 contacts + 108 Ambulance" : countdown !== null ? "Hold on — sending in seconds…" : "Hold to trigger · Sends GPS location to family & 108"}
        </p>
      </div>

      {/* Ambulance tracker */}
      {sosSent && ambEta !== null && ambEta > 0 && (
        <Card style={{ marginBottom:"1rem", background:"#E1F5EE", border:"0.5px solid #9FE1CB" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <p style={{ margin:0, fontSize:14, fontWeight:500, color:"#085041" }}>🚑 Ambulance Dispatched</p>
            <span style={{ background:"#0F6E56", color:"#fff", borderRadius:20, padding:"2px 10px", fontSize:12, fontWeight:500 }}>ETA {ambEta} min</span>
          </div>
          <div style={{ position:"relative", height:8, background:"#9FE1CB", borderRadius:4 }}>
            <div style={{ position:"absolute", left:0, top:0, height:"100%", background:"#0F6E56", borderRadius:4, width:`${Math.max(5, 100 - (ambEta / 12) * 100)}%`, transition:"width 1s ease" }} />
            <span style={{ position:"absolute", right:4, top:-6, fontSize:16 }}>🚑</span>
          </div>
          <p style={{ margin:"8px 0 0", fontSize:12, color:"#0F6E56" }}>Vehicle KA-05-G-2234 · Driver: Mahesh Kumar · 📞 98760 01234</p>
        </Card>
      )}
      {sosSent && ambEta === 0 && (
        <Card style={{ marginBottom:"1rem", background:"#EAF3DE", border:"0.5px solid #C0DD97", textAlign:"center" }}>
          <p style={{ margin:0, fontSize:14, fontWeight:500, color:"#3B6D11" }}>🏁 Ambulance has arrived!</p>
        </Card>
      )}

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:"1.5rem" }}>
        {[["3","Hospitals nearby"],["12","Active donors"],["8 min","Avg. response"]].map(([v,l]) => (
          <div key={l} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"10px", textAlign:"center" }}>
            <p style={{ fontSize:22, fontWeight:500, margin:"0 0 2px", color:"var(--color-text-primary)" }}>{v}</p>
            <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:0 }}>{l}</p>
          </div>
        ))}
      </div>

      {/* Hospitals */}
      <div style={{ marginBottom:"1.5rem" }}>
        <SectionTitle>Nearest Emergency Resources</SectionTitle>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {HOSPITALS.map((h,i) => (
            <Card key={i} style={{ padding:"12px 14px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ flex:1 }}>
                  <p style={{ margin:"0 0 2px", fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>{H_ICON[h.type]} {h.name}</p>
                  <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)" }}>{h.dist}{h.beds!=null?` · ${h.beds} beds available`:""}</p>
                </div>
                <a href={`tel:${h.phone}`} style={{ background:"#E1F5EE", color:"#0F6E56", border:"0.5px solid #9FE1CB", borderRadius:6, padding:"5px 10px", fontSize:12, fontWeight:500, textDecoration:"none", whiteSpace:"nowrap", marginLeft:8 }}>📞 Call</a>
              </div>
              <p style={{ margin:"5px 0 0", fontSize:11, color:"var(--color-text-tertiary)" }}>{h.phone}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* First Aid */}
      <div>
        <SectionTitle>Quick First Aid (available offline)</SectionTitle>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {FIRST_AID.map(fa => (
            <Card key={fa.title} style={{ padding:"10px 12px" }}>
              <p style={{ margin:"0 0 4px", fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{fa.title}</p>
              <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)", lineHeight:1.5 }}>{fa.tip}</p>
            </Card>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes sos-pulse {
          0%,100% { box-shadow:0 0 0 0 rgba(226,75,74,.45); }
          50%      { box-shadow:0 0 0 18px rgba(226,75,74,0); }
        }
      `}</style>
    </div>
  );
}

/* ── AI Triage ──────────────────────────────────────────────────────────────── */

const TRIAGE_EXAMPLES = [
  "Chest pain and difficulty breathing",
  "High fever with body rash and vomiting",
  "Head injury after a fall",
  "Severe stomach cramps since last night",
];

function TriageScreen() {
  const [symptoms,  setSymptoms]  = useState("");
  const [loading,   setLoading]   = useState(false);
  const [result,    setResult]    = useState(null);
  const [error,     setError]     = useState("");
  const [listening, setListening] = useState(false);
  const [history,   setHistory]   = useState([]);
  const [showHist,  setShowHist]  = useState(false);
  const recogRef = useRef(null);

  /* Voice input */
  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError("Voice input is not supported in this browser."); return; }
    const recog = new SR();
    recog.lang = "en-IN";
    recog.interimResults = false;
    recog.onresult = e => {
      const transcript = e.results[0][0].transcript;
      setSymptoms(prev => (prev ? prev + " " : "") + transcript);
    };
    recog.onerror = () => setListening(false);
    recog.onend   = () => setListening(false);
    recog.start();
    recogRef.current = recog;
    setListening(true);
  };

  const stopListening = () => { recogRef.current?.stop(); setListening(false); };

  /* Analyze */
  const analyze = useCallback(async (text) => {
    const input = (text || symptoms).trim();
    if (!input) return;
    setLoading(true); setResult(null); setError("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6", max_tokens:1000,
          system:`You are SwasthyaSetu AI, a rural India health emergency triage assistant.
Classify symptoms and give safe, non-diagnostic guidance.
Respond ONLY in valid JSON (no markdown fences):
{"urgency":"emergency"|"doctor"|"selfcare","summary":"1-2 sentence summary","actions":["step1","step2","step3"],"warnings":["red flag 1","red flag 2"]}
emergency=life-threatening; doctor=within 24hrs; selfcare=home care.`,
          messages:[{ role:"user", content:`Symptoms: ${input}` }],
        }),
      });
      const data  = await res.json();
      const raw   = data.content?.find(b => b.type==="text")?.text || "";
      const parsed = JSON.parse(raw.replace(/```json|```/g,"").trim());
      setResult(parsed);
      setHistory(h => [{ text:input, urgency:parsed.urgency, time:new Date().toLocaleTimeString() }, ...h.slice(0,9)]);
    } catch {
      setError("Could not analyze symptoms. Please check your connection and try again.");
    }
    setLoading(false);
  }, [symptoms]);

  return (
    <div style={{ padding:"1rem" }}>
      <p style={{ margin:"0 0 8px", fontSize:13, color:"var(--color-text-secondary)" }}>
        Describe symptoms below — or use voice input.
      </p>

      {/* Input area */}
      <div style={{ position:"relative", marginBottom:8 }}>
        <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)}
          placeholder="e.g. severe chest pain and difficulty breathing for the past 10 minutes…"
          rows={4}
          style={{ ...inp, padding:"10px 48px 10px 12px", lineHeight:1.6, resize:"none" }}
        />
        <button onClick={listening ? stopListening : startListening} style={{ position:"absolute", right:10, top:10, width:32, height:32, borderRadius:"50%", background: listening?"#E24B4A":"#E1F5EE", border:"none", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", animation: listening?"mic-pulse 1s infinite":"none" }}>
          {listening ? "⏹" : "🎙"}
        </button>
      </div>
      {listening && <p style={{ fontSize:12, color:"#E24B4A", margin:"0 0 8px" }}>🎙 Listening… speak your symptoms</p>}

      {/* Example chips */}
      <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:"1rem" }}>
        {TRIAGE_EXAMPLES.map(ex => (
          <button key={ex} onClick={() => { setSymptoms(ex); analyze(ex); }}
            style={{ background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:20, padding:"5px 12px", fontSize:12, color:"var(--color-text-secondary)", cursor:"pointer", fontFamily:"var(--font-sans)" }}>
            {ex}
          </button>
        ))}
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:"1rem" }}>
        <Btn full onClick={() => analyze()} disabled={loading || !symptoms.trim()} style={{ fontSize:15 }}>
          {loading ? "Analyzing…" : "Analyze Symptoms ↗"}
        </Btn>
        {history.length > 0 && (
          <button onClick={() => setShowHist(h => !h)} style={{ padding:"10px 14px", background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:12, cursor:"pointer", fontFamily:"var(--font-sans)", color:"var(--color-text-secondary)", whiteSpace:"nowrap" }}>
            🕐 History ({history.length})
          </button>
        )}
      </div>

      {/* History */}
      {showHist && history.length > 0 && (
        <Card style={{ marginBottom:"1rem" }}>
          <p style={{ fontSize:13, fontWeight:500, margin:"0 0 10px", color:"var(--color-text-primary)" }}>Previous triage sessions</p>
          {history.map((h,i) => (
            <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderTop: i>0?"0.5px solid var(--color-border-tertiary)":"none" }}>
              <div>
                <p style={{ margin:0, fontSize:12, color:"var(--color-text-primary)" }}>{h.text.substring(0,50)}{h.text.length>50?"…":""}</p>
                <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>{h.time}</p>
              </div>
              <UrgencyPill level={h.urgency} small />
            </div>
          ))}
        </Card>
      )}

      {error && <Card style={{ background:"#FCEBEB", border:"0.5px solid #F7C1C1", marginBottom:"1rem" }}><p style={{ margin:0, fontSize:13, color:"#A32D2D" }}>⚠️ {error}</p></Card>}
      {loading && <Card style={{ textAlign:"center", padding:"2rem" }}><p style={{ fontSize:32, margin:"0 0 10px" }}>🔬</p><p style={{ margin:0, color:"var(--color-text-secondary)", fontSize:14 }}>Analyzing your symptoms…</p></Card>}

      {result && !loading && (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <Card>
            <FieldLabel>Urgency level</FieldLabel>
            <div style={{ marginBottom:10 }}><UrgencyPill level={result.urgency} /></div>
            <p style={{ margin:0, fontSize:14, color:"var(--color-text-primary)", lineHeight:1.6 }}>{result.summary}</p>
          </Card>
          {result.actions?.length > 0 && (
            <Card>
              <p style={{ fontSize:13, fontWeight:500, margin:"0 0 10px", color:"var(--color-text-primary)" }}>What to do now</p>
              {result.actions.map((a,i) => (
                <div key={i} style={{ display:"flex", gap:10, marginBottom:8 }}>
                  <span style={{ width:22, height:22, borderRadius:"50%", background:"#E1F5EE", color:"#0F6E56", fontSize:12, fontWeight:500, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i+1}</span>
                  <p style={{ margin:0, fontSize:13, color:"var(--color-text-primary)", lineHeight:1.5 }}>{a}</p>
                </div>
              ))}
            </Card>
          )}
          {result.warnings?.length > 0 && (
            <Card style={{ background:"#FCEBEB", border:"0.5px solid #F7C1C1" }}>
              <p style={{ fontSize:13, fontWeight:500, margin:"0 0 10px", color:"#A32D2D" }}>🚨 Call 108 immediately if:</p>
              {result.warnings.map((w,i) => <p key={i} style={{ margin:"0 0 6px", fontSize:13, color:"#791F1F" }}>• {w}</p>)}
            </Card>
          )}
          <p style={{ fontSize:11, color:"var(--color-text-tertiary)", textAlign:"center", margin:0 }}>⚠ AI guidance only — not a medical diagnosis. Always consult a qualified doctor.</p>
        </div>
      )}
      <style>{`@keyframes mic-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(226,75,74,.5)} 50%{box-shadow:0 0 0 8px rgba(226,75,74,0)} }`}</style>
    </div>
  );
}

/* ── Health Card ────────────────────────────────────────────────────────────── */

const CARD_FIELDS = [
  { key:"name",       label:"Full name",               type:"text",   ph:"e.g. Ravi Kumar"             },
  { key:"age",        label:"Age",                     type:"number", ph:"e.g. 35"                     },
  { key:"blood",      label:"Blood group",             type:"select", opts:["A+","A-","B+","B-","O+","O-","AB+","AB-"] },
  { key:"allergies",  label:"Allergies",               type:"text",   ph:"e.g. Penicillin, Pollen"     },
  { key:"meds",       label:"Current medications",     type:"text",   ph:"e.g. Metformin 500mg daily"  },
  { key:"conditions", label:"Medical conditions",      type:"text",   ph:"e.g. Type 2 Diabetes"        },
  { key:"cName",      label:"Emergency contact name",  type:"text",   ph:"e.g. Sunita Kumar"           },
  { key:"cPhone",     label:"Emergency contact phone", type:"tel",    ph:"e.g. +91 98765 43210"        },
];

function HealthCardScreen({ card, setCard }) {
  const [view,  setView]  = useState("form");
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setView("qr"); setTimeout(() => setSaved(false), 2000); };
  const qr   = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=10&data=${encodeURIComponent(JSON.stringify({ name:card.name, age:card.age, blood:card.blood, allergies:card.allergies, meds:card.meds, conditions:card.conditions, contact:card.cName, phone:card.cPhone }))}`;

  return (
    <div style={{ padding:"1rem" }}>
      <div style={{ display:"flex", gap:8, marginBottom:"1rem" }}>
        {[["form","📝 Edit card"],["qr","🔲 View QR"]].map(([v,l]) => (
          <button key={v} onClick={() => setView(v)} style={{ flex:1, padding:8, border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background: view===v?"#0F6E56":"var(--color-background-primary)", color: view===v?"#fff":"var(--color-text-primary)", cursor:"pointer", fontSize:13, fontWeight:500, fontFamily:"var(--font-sans)" }}>{l}</button>
        ))}
      </div>

      {view === "form" && (
        <div>
          <p style={{ margin:"0 0 1rem", fontSize:13, color:"var(--color-text-secondary)" }}>Doctors scan your QR code for instant patient details in any emergency.</p>
          {CARD_FIELDS.map(f => (
            <div key={f.key} style={{ marginBottom:"1rem" }}>
              <FieldLabel>{f.label}</FieldLabel>
              {f.type==="select"
                ? <select value={card[f.key]||""} onChange={e => setCard(c=>({...c,[f.key]:e.target.value}))} style={inp}>{f.opts.map(o=><option key={o}>{o}</option>)}</select>
                : <input type={f.type} value={card[f.key]||""} placeholder={f.ph} onChange={e => setCard(c=>({...c,[f.key]:e.target.value}))} style={inp} />
              }
            </div>
          ))}
          <Btn full onClick={save} style={{ fontSize:15 }}>{saved?"✓ Saved!":"Save health card"}</Btn>
        </div>
      )}

      {view === "qr" && (
        card.name ? (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Card style={{ textAlign:"center" }}>
              <p style={{ fontSize:13, fontWeight:500, margin:"0 0 12px", color:"var(--color-text-secondary)" }}>Your emergency QR code</p>
              <img src={qr} alt="Emergency QR" width={180} height={180} style={{ borderRadius:8, border:"0.5px solid var(--color-border-tertiary)" }} />
              <p style={{ margin:"10px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>Show this to any doctor for instant patient info</p>
            </Card>
            <Card>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                <div style={{ width:48, height:48, borderRadius:"50%", background:"#E1F5EE", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>👤</div>
                <div>
                  <p style={{ margin:0, fontSize:17, fontWeight:500, color:"var(--color-text-primary)" }}>{card.name}</p>
                  <p style={{ margin:0, fontSize:13, color:"var(--color-text-secondary)" }}>Age {card.age||"—"}</p>
                </div>
                <span style={{ marginLeft:"auto", background:"#FCEBEB", color:"#A32D2D", border:"0.5px solid #F7C1C1", borderRadius:6, padding:"4px 10px", fontSize:13, fontWeight:500 }}>🩸 {card.blood||"O+"}</span>
              </div>
              {[["⚠️ Allergies",card.allergies],["💊 Medications",card.meds],["🏥 Conditions",card.conditions],["📞 Emergency contact", card.cName?`${card.cName} · ${card.cPhone}`:"—"]].map(([l,v]) => (
                <div key={l} style={{ paddingTop:10, marginTop:10, borderTop:"0.5px solid var(--color-border-tertiary)" }}>
                  <p style={{ margin:"0 0 2px", fontSize:11, color:"var(--color-text-secondary)" }}>{l}</p>
                  <p style={{ margin:0, fontSize:13, color:"var(--color-text-primary)" }}>{v||"None"}</p>
                </div>
              ))}
            </Card>
          </div>
        ) : (
          <Card style={{ textAlign:"center", padding:"2rem" }}>
            <p style={{ fontSize:32, margin:"0 0 10px" }}>📋</p>
            <p style={{ margin:0, color:"var(--color-text-secondary)", fontSize:14 }}>Fill in your health card details first to generate a QR code.</p>
          </Card>
        )
      )}
    </div>
  );
}

/* ── Donors ─────────────────────────────────────────────────────────────────── */

function DonorsScreen() {
  const [filter,   setFilter]   = useState("All");
  const [notified, setNotified] = useState({});
  const [showReg,  setShowReg]  = useState(false);
  const [regForm,  setRegForm]  = useState({ name:"", blood:"O+", phone:"", dist:"" });
  const [registered, setRegistered] = useState(false);

  const notify  = id => { setNotified(n=>({...n,[id]:true})); setTimeout(()=>setNotified(n=>({...n,[id]:false})),2000); };
  const visible = DONORS.filter(d => filter==="All" || d.blood===filter);

  const submitReg = () => {
    if (!regForm.name || !regForm.phone) return;
    setRegistered(true);
    setTimeout(() => { setShowReg(false); setRegistered(false); setRegForm({ name:"", blood:"O+", phone:"", dist:"" }); }, 2000);
  };

  return (
    <div style={{ padding:"1rem" }}>
      <p style={{ margin:"0 0 1rem", fontSize:13, color:"var(--color-text-secondary)" }}>Find available registered donors near you and send instant emergency notifications.</p>

      {/* Filter */}
      <div style={{ marginBottom:"1rem" }}>
        <FieldLabel>Filter by blood group</FieldLabel>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:4 }}>
          {BLOOD_GROUPS.map(bg => (
            <button key={bg} onClick={() => setFilter(bg)} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, cursor:"pointer", fontFamily:"var(--font-sans)", background: filter===bg?"#A32D2D":"var(--color-background-secondary)", color: filter===bg?"#fff":"var(--color-text-primary)", border: filter===bg?"0.5px solid #791F1F":"0.5px solid var(--color-border-tertiary)", fontWeight: filter===bg?500:400 }}>{bg}</button>
          ))}
        </div>
      </div>

      {/* Donor list */}
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:"1rem" }}>
        {visible.length===0 && <Card style={{ textAlign:"center", padding:"2rem" }}><p style={{ margin:0, color:"var(--color-text-secondary)", fontSize:14 }}>No {filter} donors found nearby.</p></Card>}
        {visible.map(d => (
          <Card key={d.id} style={{ padding:"12px 14px", opacity: d.avail?1:0.6 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:42, height:42, borderRadius:"50%", background: d.avail?"#FCEBEB":"var(--color-background-secondary)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <span style={{ fontSize:13, fontWeight:500, color: d.avail?"#A32D2D":"var(--color-text-secondary)" }}>{d.blood}</span>
                </div>
                <div>
                  <p style={{ margin:0, fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>{d.name}</p>
                  <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)" }}>{d.dist} · Last donated {d.last}</p>
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5 }}>
                <span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background: d.avail?"#EAF3DE":"var(--color-background-secondary)", color: d.avail?"#3B6D11":"var(--color-text-secondary)", border:`0.5px solid ${d.avail?"#C0DD97":"var(--color-border-tertiary)"}` }}>{d.avail?"Available":"Unavailable"}</span>
                {d.avail && <button onClick={() => notify(d.id)} style={{ padding:"4px 10px", fontSize:11, fontWeight:500, fontFamily:"var(--font-sans)", background: notified[d.id]?"#EAF3DE":"#0F6E56", color: notified[d.id]?"#3B6D11":"#fff", border:"none", borderRadius:6, cursor:"pointer" }}>{notified[d.id]?"✓ Notified!":"Notify"}</button>}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Register form */}
      {showReg ? (
        <Card style={{ marginBottom:"1rem" }}>
          <p style={{ fontSize:14, fontWeight:500, margin:"0 0 12px", color:"var(--color-text-primary)" }}>Register as a Donor</p>
          {[
            { key:"name",  label:"Full Name",    type:"text",   ph:"e.g. Ravi Kumar" },
            { key:"phone", label:"Phone Number", type:"tel",    ph:"+91 98765 43210" },
            { key:"dist",  label:"Area / Pincode", type:"text", ph:"e.g. Howrah, 711101" },
          ].map(f => (
            <div key={f.key} style={{ marginBottom:"0.75rem" }}>
              <FieldLabel>{f.label}</FieldLabel>
              <input type={f.type} value={regForm[f.key]} placeholder={f.ph} onChange={e => setRegForm(r=>({...r,[f.key]:e.target.value}))} style={inp} />
            </div>
          ))}
          <div style={{ marginBottom:"0.75rem" }}>
            <FieldLabel>Blood Group</FieldLabel>
            <select value={regForm.blood} onChange={e => setRegForm(r=>({...r,blood:e.target.value}))} style={inp}>
              {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Btn full onClick={submitReg}>{registered?"✓ Registered!":"Submit Registration"}</Btn>
            <Btn full variant="outline" onClick={() => setShowReg(false)}>Cancel</Btn>
          </div>
        </Card>
      ) : (
        <Btn full variant="ghost" onClick={() => setShowReg(true)}>Register as a Donor ↗</Btn>
      )}
    </div>
  );
}

/* ── Doctor Dashboard ───────────────────────────────────────────────────────── */

function DashboardScreen() {
  const [patients, setPatients] = useState(PATIENTS);
  const [selected, setSelected] = useState(null);

  const sorted  = [...patients].sort((a,b) => b.score-a.score);
  const active  = sorted.filter(p => !p.seen);
  const cleared = sorted.filter(p =>  p.seen);
  const markSeen = id => { setPatients(ps => ps.map(p => p.id===id?{...p,seen:true}:p)); if(selected?.id===id) setSelected(null); };

  return (
    <div style={{ padding:"1rem" }}>
      <p style={{ margin:"0 0 1rem", fontSize:13, color:"var(--color-text-secondary)" }}>Live incoming patient queue — sorted by urgency score.</p>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:"1rem" }}>
        {[["Incoming",active.length,"#E24B4A"],["Emergency",active.filter(p=>p.urgency==="emergency").length,"#A32D2D"],["Cleared",cleared.length,"#3B6D11"]].map(([l,v,c]) => (
          <div key={l} style={{ background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:10, textAlign:"center" }}>
            <p style={{ fontSize:24, fontWeight:500, margin:"0 0 2px", color:c }}>{v}</p>
            <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:0 }}>{l}</p>
          </div>
        ))}
      </div>

      {selected && (
        <Card style={{ marginBottom:"1rem", borderLeft:"3px solid #E24B4A" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <p style={{ margin:0, fontSize:15, fontWeight:500, color:"var(--color-text-primary)" }}>🗂 {selected.name}, {selected.age}y</p>
            <button onClick={() => setSelected(null)} style={{ background:"none", border:"none", fontSize:18, cursor:"pointer", color:"var(--color-text-secondary)" }}>✕</button>
          </div>
          <div style={{ marginBottom:10 }}><UrgencyPill level={selected.urgency} /></div>
          <ScoreBar score={selected.score} />
          <div style={{ marginTop:10 }}>
            {[["Symptoms",selected.sym],["Blood group",selected.blood],["ETA",selected.eta]].map(([k,v]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderTop:"0.5px solid var(--color-border-tertiary)" }}>
                <span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>{k}</span>
                <span style={{ fontSize:12, color:"var(--color-text-primary)", maxWidth:"60%", textAlign:"right" }}>{v}</span>
              </div>
            ))}
          </div>
          <Btn full variant="green" onClick={() => markSeen(selected.id)} style={{ marginTop:10 }}>Mark as seen</Btn>
        </Card>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {active.map(p => (
          <Card key={p.id} style={{ padding:"12px 14px", borderLeft:`3px solid ${URGENCY[p.urgency]?.bar}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
              <div style={{ flex:1 }}>
                <p style={{ margin:0, fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>{p.name}, {p.age}y</p>
                <p style={{ margin:"2px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>{p.sym.substring(0,60)}…</p>
              </div>
              <div style={{ textAlign:"right", flexShrink:0, marginLeft:8 }}>
                <p style={{ margin:"0 0 3px", fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{p.eta}</p>
                <UrgencyPill level={p.urgency} small />
              </div>
            </div>
            <ScoreBar score={p.score} />
            <div style={{ display:"flex", gap:6, marginTop:10 }}>
              <button onClick={() => setSelected(p)} style={{ flex:1, padding:6, background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", fontSize:12, cursor:"pointer", fontFamily:"var(--font-sans)", color:"var(--color-text-primary)" }}>View card</button>
              <button onClick={() => markSeen(p.id)} style={{ flex:1, padding:6, background:"#EAF3DE", color:"#3B6D11", border:"0.5px solid #C0DD97", borderRadius:"var(--border-radius-md)", fontSize:12, cursor:"pointer", fontFamily:"var(--font-sans)", fontWeight:500 }}>Mark seen</button>
            </div>
          </Card>
        ))}
        {cleared.length>0 && <p style={{ fontSize:12, color:"var(--color-text-secondary)", textAlign:"center", margin:"4px 0" }}>+ {cleared.length} cleared patient{cleared.length>1?"s":""}</p>}
      </div>
    </div>
  );
}

/* ── Doctor Chat (AI) ───────────────────────────────────────────────────────── */

function DoctorChatScreen({ card }) {
  const [messages, setMessages] = useState([
    { role:"assistant", text:"Hello! I am Dr. AI, your SwasthyaSetu health assistant. I can answer general health questions, explain symptoms, or help you understand medications. How can I help you today?\n\n⚠ I provide health information only — not medical diagnosis or prescriptions." }
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const userMsg = { role:"user", text };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    const cardContext = card.name ? `Patient context: Name=${card.name}, Age=${card.age}, Blood=${card.blood}, Allergies=${card.allergies||"none"}, Medications=${card.meds||"none"}, Conditions=${card.conditions||"none"}.` : "";

    try {
      const history = messages.slice(-10).map(m => ({ role:m.role==="assistant"?"assistant":"user", content:m.text }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6", max_tokens:600,
          system:`You are Dr. AI, a compassionate health information assistant for SwasthyaSetu, a rural India health platform. ${cardContext}
Provide clear, simple health guidance in plain English. Use bullet points for steps. Mention when to seek emergency care (call 108). Do NOT diagnose or prescribe. Keep responses concise (under 150 words). End with a reassuring note. Add a relevant emoji at the start.`,
          messages:[...history, { role:"user", content:text }],
        }),
      });
      const data = await res.json();
      const reply = data.content?.find(b => b.type==="text")?.text || "I'm sorry, I couldn't process that. Please try again.";
      setMessages(m => [...m, { role:"assistant", text:reply }]);
    } catch {
      setMessages(m => [...m, { role:"assistant", text:"Connection error. Please check your internet and try again." }]);
    }
    setLoading(false);
  };

  const QUICK = ["What are signs of a heart attack?","How to reduce fever at home?","My child has a rash — is it serious?","What is ORS and when to use it?"];

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      {/* Chat header */}
      <div style={{ background:"#E1F5EE", borderBottom:"0.5px solid #9FE1CB", padding:"10px 16px", display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ width:36, height:36, borderRadius:"50%", background:"#0F6E56", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>👨‍⚕️</div>
        <div>
          <p style={{ margin:0, fontSize:14, fontWeight:500, color:"#085041" }}>Dr. AI — Health Assistant</p>
          <p style={{ margin:0, fontSize:11, color:"#0F6E56" }}>● Online · Responds instantly</p>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:"1rem", display:"flex", flexDirection:"column", gap:10 }}>
        {messages.map((m,i) => (
          <div key={i} style={{ display:"flex", justifyContent: m.role==="user"?"flex-end":"flex-start" }}>
            <div style={{ maxWidth:"82%", padding:"10px 14px", borderRadius: m.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px", background: m.role==="user"?"#0F6E56":"var(--color-background-primary)", color: m.role==="user"?"#fff":"var(--color-text-primary)", border: m.role==="user"?"none":"0.5px solid var(--color-border-tertiary)", fontSize:13, lineHeight:1.6, whiteSpace:"pre-wrap" }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display:"flex", justifyContent:"flex-start" }}>
            <div style={{ padding:"10px 14px", borderRadius:"16px 16px 16px 4px", background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", fontSize:13, color:"var(--color-text-secondary)" }}>
              Typing…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      {messages.length <= 2 && (
        <div style={{ padding:"0 1rem 0.5rem", display:"flex", flexWrap:"wrap", gap:6 }}>
          {QUICK.map(q => (
            <button key={q} onClick={() => { setInput(q); }} style={{ background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:20, padding:"5px 12px", fontSize:12, color:"var(--color-text-secondary)", cursor:"pointer", fontFamily:"var(--font-sans)" }}>{q}</button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding:"0.75rem 1rem", borderTop:"0.5px solid var(--color-border-tertiary)", display:"flex", gap:8, background:"var(--color-background-primary)" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==="Enter" && send()}
          placeholder="Ask a health question…"
          style={{ ...inp, flex:1 }} />
        <button onClick={send} disabled={!input.trim()||loading} style={{ width:40, height:40, borderRadius:"var(--border-radius-md)", background: input.trim()&&!loading?"#0F6E56":"var(--color-background-secondary)", border:"none", color: input.trim()&&!loading?"#fff":"var(--color-text-tertiary)", cursor: input.trim()&&!loading?"pointer":"not-allowed", fontSize:18, flexShrink:0 }}>↑</button>
      </div>
    </div>
  );
}

/* ── Medicine Finder ────────────────────────────────────────────────────────── */

function MedFinderScreen() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = MEDICINES.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding:"1rem" }}>
      <p style={{ margin:"0 0 1rem", fontSize:13, color:"var(--color-text-secondary)" }}>Search medicines available at nearby pharmacies.</p>

      <div style={{ position:"relative", marginBottom:"1rem" }}>
        <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:16 }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicine name…"
          style={{ ...inp, paddingLeft:34 }} />
      </div>

      {/* Results */}
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:"1.5rem" }}>
        {filtered.length===0 && (
          <Card style={{ textAlign:"center", padding:"2rem" }}>
            <p style={{ fontSize:24, margin:"0 0 8px" }}>💊</p>
            <p style={{ margin:0, color:"var(--color-text-secondary)", fontSize:14 }}>No medicines found for "{search}"</p>
          </Card>
        )}
        {filtered.map((m,i) => {
          const pharmacy = PHARMACIES[m.ph-1];
          const isSelected = selected===i;
          return (
            <Card key={i} style={{ padding:"12px 14px", cursor:"pointer" }} onClick={() => setSelected(isSelected?null:i)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ margin:0, fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>💊 {m.name}</p>
                  <p style={{ margin:"2px 0 0", fontSize:12, color:"var(--color-text-secondary)" }}>{m.type} · {m.qty} units available</p>
                </div>
                <span style={{ background:"#EAF3DE", color:"#3B6D11", border:"0.5px solid #C0DD97", borderRadius:6, padding:"3px 8px", fontSize:11, fontWeight:500, flexShrink:0, marginLeft:8 }}>In Stock</span>
              </div>
              {isSelected && (
                <div style={{ marginTop:10, paddingTop:10, borderTop:"0.5px solid var(--color-border-tertiary)" }}>
                  <p style={{ margin:"0 0 4px", fontSize:12, color:"var(--color-text-secondary)" }}>Available at</p>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <p style={{ margin:0, fontSize:13, fontWeight:500, color:"var(--color-text-primary)" }}>{pharmacy.name}</p>
                      <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)" }}>{pharmacy.dist} · {pharmacy.open?"Open now":"Closed"}</p>
                    </div>
                    <a href={`tel:${pharmacy.phone}`} style={{ background:"#E1F5EE", color:"#0F6E56", border:"0.5px solid #9FE1CB", borderRadius:6, padding:"5px 10px", fontSize:12, fontWeight:500, textDecoration:"none" }}>📞 Call</a>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* All pharmacies */}
      <SectionTitle>All Nearby Pharmacies</SectionTitle>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {PHARMACIES.map(p => (
          <Card key={p.id} style={{ padding:"12px 14px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <p style={{ margin:"0 0 2px", fontSize:14, fontWeight:500, color:"var(--color-text-primary)" }}>💊 {p.name}</p>
                <p style={{ margin:0, fontSize:12, color:"var(--color-text-secondary)" }}>{p.dist}</p>
              </div>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                <span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background: p.open?"#EAF3DE":"var(--color-background-secondary)", color: p.open?"#3B6D11":"var(--color-text-secondary)", border:`0.5px solid ${p.open?"#C0DD97":"var(--color-border-tertiary)"}` }}>{p.open?"Open":"Closed"}</span>
                <a href={`tel:${p.phone}`} style={{ background:"#E1F5EE", color:"#0F6E56", border:"0.5px solid #9FE1CB", borderRadius:6, padding:"5px 10px", fontSize:12, fontWeight:500, textDecoration:"none" }}>📞</a>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── Root ───────────────────────────────────────────────────────────────────── */

const TABS = [
  { label:"Home",        icon:"🏠" },
  { label:"AI Triage",   icon:"🩺" },
  { label:"Health Card", icon:"💳" },
  { label:"Donors",      icon:"🩸" },
  { label:"Dashboard",   icon:"👨‍⚕️" },
  { label:"Doctor Chat", icon:"💬" },
  { label:"Med Finder",  icon:"💊" },
];

export default function SwasthyaSetu() {
  const [tab,     setTab]     = useState(0);
  const [offline, setOffline] = useState(false);
  const [card,    setCard]    = useState({ name:"", age:"", blood:"O+", allergies:"", meds:"", conditions:"", cName:"", cPhone:"" });

  return (
    <div style={{ maxWidth:520, margin:"0 auto", fontFamily:"var(--font-sans)", display:"flex", flexDirection:"column", background:"var(--color-background-tertiary)", minHeight:700 }}>

      {/* Header */}
      <div style={{ background:"var(--color-background-primary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <p style={{ margin:0, fontSize:16, fontWeight:500, color:"var(--color-text-primary)" }}>🏥 SwasthyaSetu AI</p>
          <p style={{ margin:0, fontSize:11, color:"var(--color-text-secondary)" }}>Fast medical help, even when the internet is weak.</p>
        </div>
        <button onClick={() => setOffline(o=>!o)} style={{ padding:"4px 10px", fontSize:11, borderRadius:20, cursor:"pointer", fontFamily:"var(--font-sans)", background: offline?"#FAEEDA":"#E1F5EE", color: offline?"#854F0B":"#0F6E56", border:`0.5px solid ${offline?"#FAC775":"#9FE1CB"}`, fontWeight:500 }}>
          {offline ? "📡 Offline" : "🌐 Online"}
        </button>
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", overflowX:"auto", background:"var(--color-background-primary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"0 4px" }}>
        {TABS.map((t,i) => (
          <button key={i} onClick={() => setTab(i)} style={{ flex:"0 0 auto", padding:"10px 14px", border:"none", background:"none", color: tab===i?"#0F6E56":"var(--color-text-secondary)", borderBottom: tab===i?"2px solid #0F6E56":"2px solid transparent", cursor:"pointer", fontSize:12, fontWeight: tab===i?500:400, fontFamily:"var(--font-sans)", whiteSpace:"nowrap" }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Screen */}
      <div style={{ flex:1, overflowY: tab===5?"hidden":"auto", display:"flex", flexDirection:"column" }}>
        {tab===0 && <HomeScreen offline={offline} />}
        {tab===1 && <TriageScreen />}
        {tab===2 && <HealthCardScreen card={card} setCard={setCard} />}
        {tab===3 && <DonorsScreen />}
        {tab===4 && <DashboardScreen />}
        {tab===5 && <DoctorChatScreen card={card} />}
        {tab===6 && <MedFinderScreen />}
      </div>

      {/* Footer */}
      <div style={{ background:"var(--color-background-primary)", borderTop:"0.5px solid var(--color-border-tertiary)", padding:"8px 16px", textAlign:"center" }}>
        <p style={{ margin:0, fontSize:10, color:"var(--color-text-tertiary)" }}>SwasthyaSetu AI · Emergency: 108 · Ambulance: 102 · Not a substitute for medical advice</p>
      </div>
    </div>
  );
}
