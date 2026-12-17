"use client";

import {createContext, useContext, useState} from "react";
import {useRouter} from "next/navigation";
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, Check, ChevronRight, CircleCheck,
  CircleHelp, Clock, Eye, House, Layers3, LifeBuoy, Lightbulb, ListOrdered,
  Map as MapIcon, MessageCircle, Pencil, PencilLine, Repeat, RotateCcw,
  Play, Square, Thermometer, TrendingUp, TriangleAlert, Volume2, WifiOff, X,
} from "lucide-react";
import {Brick} from "@/components/today-screens";

/* ================= Step model ================= */

const STEPS = [
  {key: "6.1", name: "Start", icon: Square},
  {key: "6.2", name: "Have a go", icon: PencilLine},
  {key: "6.3", name: "The idea", icon: Lightbulb},
  {key: "6.4", name: "Watch", icon: Eye},
  {key: "6.5", name: "What if", icon: CircleHelp},
  {key: "6.6", name: "Practise", icon: Pencil},
  {key: "6.7", name: "Think", icon: MessageCircle},
  {key: "6.8", name: "Check", icon: CircleCheck},
];
const PRACTISE = ["6.6", "6.6b", "6.6c", "6.6d"];
const TEACH_ORDER = ["6.12", "6.12c", "6.12d", "6.12e", "6.12f", "6.12g", "6.13"];
const TEACH_STEPS = [
  {key: "6.12", name: "What it is", icon: BookOpen},
  {key: "6.12c", name: "Why it matters", icon: TrendingUp},
  {key: "6.12d", name: "In everyday life", icon: House},
  {key: "6.12e", name: "Step by step", icon: ListOrdered},
  {key: "6.12f", name: "Another example", icon: Repeat},
  {key: "6.12g", name: "Watch out", icon: TriangleAlert},
  {key: "6.13", name: "Quick check", icon: CircleCheck},
];
const TEACH_ALL = [...TEACH_ORDER, "6.12b"];

function lessonIdx(step: string): number {
  if (PRACTISE.includes(step)) return 5;
  if (step === "6.3b") return 2;
  const i = STEPS.findIndex((s) => s.key === step);
  return i;
}
function teachIdx(step: string): number {
  const base = step === "6.12b" ? "6.12" : step;
  return TEACH_ORDER.indexOf(base);
}
const isTeach = (s: string) => TEACH_ALL.includes(s);

/* ================= Answer keypad context ================= */

const CHECK_QUESTIONS = ["5 − 8 = ?", "−2 − 6 = ?", "7 − 12 = ?", "−9 + 4 = ?"];
const AnsCtx = createContext<{ans: string; setAns: (v: string) => void; checkIdx: number; nextCheck: () => void}>({ans: "", setAns: () => {}, checkIdx: 0, nextCheck: () => {}});

function AnsProvider({children}: {children: React.ReactNode}) {
  const [ans, setAnsRaw] = useState("");
  const [checkIdx, setCheckIdx] = useState(0);
  const setAns = (v: string) => setAnsRaw(v.replace(/[^\d−-]/g, "").slice(0, 4));
  const nextCheck = () => { setCheckIdx((i) => Math.min(i + 1, CHECK_QUESTIONS.length - 1)); setAnsRaw(""); };
  return <AnsCtx.Provider value={{ans, setAns, checkIdx, nextCheck}}>{children}</AnsCtx.Provider>;
}

function Keypad() {
  const {ans, setAns} = useContext(AnsCtx);
  const press = (k: string) => {
    if (/\d/.test(k)) setAns(ans + k);
    else if (k === "±") setAns(ans.startsWith("−") || ans.startsWith("-") ? ans.slice(1) : ans ? "−" + ans : "−");
    else if (k === "⌫") setAns(ans.slice(0, -1));
  };
  return (
    <div className="ls-keypad">
      {["1","2","3","4","5","6","7","8","9","±","0","⌫"].map((k) => (
        <button key={k} type="button" className={`ls-key ${k === "±" || k === "⌫" ? "fn" : ""}`} onClick={() => press(k)}>{k}</button>
      ))}
    </div>
  );
}

function AnsDisplay() {
  const {ans} = useContext(AnsCtx);
  return <div className="ls-ans-display"><span className={ans ? "" : "ph"}>{ans || "−"}</span></div>;
}

/* ================= Shell ================= */

export function LessonScreens({step, lowData = false, onFinish}: {step: string; lowData?: boolean; onFinish?: () => void}) {
  const router = useRouter();
  const to = (s: string) => {
    if (s === "6.9") onFinish?.();
    router.push(s.startsWith("/") ? s : `/lesson?s=${s}`);
  };

  if (step === "6.11") return <PausedToday to={to}/>;

  const teach = isTeach(step);
  const shown = step === "6.10" ? "6.1" : step === "6.11a" ? "6.6" : step;
  const idx = teach ? teachIdx(step) : lessonIdx(shown);
  const listening = step === "6.3b" || step === "6.12b";
  const wide = shown === "6.6" || shown === "6.6b" || shown === "6.8";
  const ansKey = shown === "6.6" || shown === "6.6b" ? "prac" : shown === "6.8" ? "check" : shown;

  return (
    <AnsProvider key={ansKey}>
      <div className="ls-shell">
        {teach ? <TeachRail idx={idx}/> : <LessonRail idx={shown === "6.9" ? 8 : idx}/>}
        <div style={{flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative"}}>
          <LessonTop teach={teach} idx={shown === "6.9" ? 7 : idx} step={shown} listening={listening} to={to}/>
          <main className="ls-body">
            <div className={`ls-content ${wide ? "wide" : ""}`}>
              <StepBody step={shown} to={to} lowData={lowData}/>
            </div>
            {listening ? <div className="ls-readpill"><Volume2 size={13}/>Reading aloud · 2 of 3</div> : null}
          </main>
          <LessonFoot step={shown} teach={teach} teachIdx={idx} to={to}/>
        </div>
        {step === "6.10" ? <Scrim><AltWayDialog to={to}/></Scrim> : null}
        {step === "6.11a" ? <Scrim><PauseDialog to={to}/></Scrim> : null}
      </div>
    </AnsProvider>
  );
}

/* ---------- Rail ---------- */

function LessonRail({idx}: {idx: number}) {
  return (
    <aside className="ls-rail">
      <div className="head">
        <p className="over">Foundation · New lesson</p>
        <h2>Add &amp; subtract integers</h2>
      </div>
      <nav className="ls-steps">
        {STEPS.map((s, i) => {
          const done = idx >= 8 ? true : i < idx;
          const now = idx < 8 && i === idx;
          const Icon = s.icon;
          return (
            <div key={s.key} className={`ls-step ${done ? "done" : now ? "now" : ""}`}>
              <span className="dot">{done ? <Check size={13}/> : <Icon size={14}/>}</span>
              {s.name}
            </div>
          );
        })}
      </nav>
      <div className="spacer"/>
      <p className="foot-note">Hints while you practise. The check at the end is on your own.</p>
    </aside>
  );
}

function TeachRail({idx}: {idx: number}) {
  return (
    <aside className="ls-rail">
      <div className="head">
        <p className="over">Teach me</p>
        <h2>Add &amp; subtract integers</h2>
      </div>
      <nav className="ls-steps ls-tm-list">
        {TEACH_STEPS.map((s, i) => {
          const done = i < idx;
          const now = i === idx;
          const Icon = s.icon;
          return (
            <div key={s.key} className={`ls-step ${done ? "done" : now ? "now" : ""}`}>
              <span className="dot">{done ? <Check size={13}/> : <Icon size={14}/>}</span>
              {s.name}
            </div>
          );
        })}
      </nav>
      <div className="spacer"/>
      <p className="foot-note">You can go back to any step you&rsquo;ve seen. Tap Listen to hear it read aloud.</p>
    </aside>
  );
}

/* ---------- Top bar ---------- */

function LessonTop({teach, idx, step, listening, to}: {teach: boolean; idx: number; step: string; listening: boolean; to: (s: string) => void}) {
  const count = teach ? TEACH_STEPS.length : STEPS.length;
  const name = teach ? TEACH_STEPS[idx]?.name ?? "" : step === "6.9" ? "Result" : STEPS[idx]?.name ?? "";
  const label = teach
    ? `Teach me · ${idx + 1} of ${count} · ${name}`
    : step === "6.9" ? "Foundation · Result" : `Step ${idx + 1} of ${count} · ${name}`;
  const canListen = step === "6.3" || step === "6.3b" || step === "6.12" || step === "6.12b";
  const listenTarget = listening ? (step === "6.3b" ? "6.3" : step === "6.12b" ? "6.12" : step) : (teach ? "6.12b" : "6.3b");
  return (
    <header className="ls-top">
      <button type="button" className="close" onClick={() => to("6.11a")} aria-label="Close lesson"><X/></button>
      <div className="stepinfo">
        <b>{label}</b>
        <div className="segs">
          {Array.from({length: count}, (_, i) => (
            <i key={i} className={i < idx ? "done" : i === idx ? "now" : ""}/>
          ))}
        </div>
      </div>
      <span className="spacer"/>
      <button type="button" className={`listen ${listening ? "playing" : ""}`} onClick={() => canListen && to(listenTarget)}>
        {listening ? <Square size={16}/> : <Volume2/>}{listening ? "Pause reading" : "Listen"}
      </button>
    </header>
  );
}

/* ---------- Footer ---------- */

function LessonFoot({step, teach, teachIdx: ti, to}: {step: string; teach: boolean; teachIdx: number; to: (s: string) => void}) {
  const {ans} = useContext(AnsCtx);
  const nextTeach = TEACH_ORDER[ti + 1];

  if (teach) {
    if (step === "6.13") {
      return (
        <Foot>
          <button type="button" className="ls-pill soft" onClick={() => to("6.12g")}>Back</button>
          <span className="spacer"/>
          <button type="button" className="ls-pill primary" onClick={() => to("6.1")}>Start the lesson</button>
        </Foot>
      );
    }
    return (
      <Foot>
        {ti > 0 ? <button type="button" className="ls-pill soft" onClick={() => to(TEACH_ORDER[ti - 1])}>Back</button> : <span/>}
        <span className="spacer"/>
        <button type="button" className="ls-pill primary" onClick={() => to(nextTeach ?? "6.1")}>Next</button>
      </Foot>
    );
  }

  switch (step) {
    case "6.1": return <Foot><span className="spacer"/><Pill primary onClick={() => to("6.2")}>Let&rsquo;s go</Pill></Foot>;
    case "6.2": return <Foot><Pill onClick={() => to("6.3")}>Skip this step</Pill><span className="spacer"/><Pill primary onClick={() => to("6.3")}>Next</Pill></Foot>;
    case "6.3":
    case "6.3b": return <Foot><span className="spacer"/><Pill primary onClick={() => to("6.4")}>Next</Pill></Foot>;
    case "6.4": return <Foot><Pill onClick={() => to("6.4")}><RotateCcw size={16}/>Play again</Pill><span className="spacer"/><Pill primary onClick={() => to("6.5")}>Next</Pill></Foot>;
    case "6.5": return <Foot><span className="spacer"/><Pill primary onClick={() => to("6.6")}>Next</Pill></Foot>;
    case "6.6": return <Foot><Pill onClick={() => to("6.6b")}><Lightbulb size={16}/>Hint</Pill><span className="spacer"/><Pill primary onClick={() => to(normalize(ans) === "-5" ? "6.6d" : "6.6c")}>Check</Pill></Foot>;
    case "6.6b": return <Foot><Pill onClick={() => to("6.6")}>Hide hint</Pill><span className="spacer"/><Pill primary onClick={() => to(normalize(ans) === "-5" ? "6.6d" : "6.6c")}>Check</Pill></Foot>;
    case "6.6c":
    case "6.6d": return <Foot><span className="spacer"/><Pill primary onClick={() => to("6.7")}>Next question</Pill></Foot>;
    case "6.7": return <Foot><Pill onClick={() => to("6.8")}>Skip</Pill><span className="spacer"/><Pill primary onClick={() => to("6.8")}>Save and continue</Pill></Foot>;
    case "6.8": return <CheckFoot to={to}/>;
    case "6.9": return (
      <Foot>
        <button type="button" className="ls-pill ghost" onClick={() => to("/map?view=5.5")}>See it on my map</button>
        <span className="spacer"/>
        <button type="button" className="ls-pill soft" onClick={() => to("/today")}>Back to Today</button>
        <span className="spacer"/>
        <Pill primary onClick={() => to("6.1")}>Next: Class · Two-step equations</Pill>
      </Foot>
    );
    default: return <Foot><span className="spacer"/></Foot>;
  }
}

const normalize = (a: string) => a.replace("−", "-");

function CheckFoot({to}: {to: (s: string) => void}) {
  const {checkIdx, nextCheck} = useContext(AnsCtx);
  const last = checkIdx === CHECK_QUESTIONS.length - 1;
  return <Foot><span className="spacer"/><Pill primary onClick={() => last ? to("6.9") : nextCheck()}>{last ? "See my result" : "Next"}</Pill></Foot>;
}

function Foot({children}: {children: React.ReactNode}) {
  return <footer className="ls-foot">{children}</footer>;
}
function Pill({children, primary, onClick}: {children: React.ReactNode; primary?: boolean; onClick?: () => void}) {
  return <button type="button" className={`ls-pill ${primary ? "primary" : "ghost"}`} onClick={onClick}>{children}</button>;
}

/* ---------- Step bodies ---------- */

function StepBody({step, to, lowData = false}: {step: string; to: (s: string) => void; lowData?: boolean}) {
  if (isTeach(step)) return <TeachBody step={step} to={to}/>;
  switch (step) {
    case "6.1": return <S61 to={to}/>;
    case "6.2": return <S62/>;
    case "6.3": return <S63/>;
    case "6.3b": return <S63 listen/>;
    case "6.4": return <S64 lowData={lowData}/>;
    case "6.5": return <S65/>;
    case "6.6": return <S66/>;
    case "6.6b": return <S66 hint/>;
    case "6.6c": return <S66c/>;
    case "6.6d": return <S66d/>;
    case "6.7": return <S67/>;
    case "6.8": return <S68 to={to}/>;
    case "6.9": return <S69/>;
    default: return null;
  }
}

function Kicker({children}: {children: React.ReactNode}) { return <p className="ls-kicker">{children}</p>; }

/* ---------- Number line ---------- */

function NumLine({trail, start, land, current, caption, dots, dotOn}: {
  trail?: [number, number]; start?: number; land?: number; current?: number;
  caption?: string; dots?: number; dotOn?: number;
}) {
  const A = -10, B = 10;
  const x = (v: number) => ((v - A) / (B - A)) * 100;
  const vals: number[] = [];
  for (let v = A; v <= B; v++) vals.push(v);
  return (
    <div className="ls-nl-card">
      <div className="ls-nl">
        <div className="axis"/>
        {vals.map((v) => (
          <div key={v} className="tick" style={{left: `${x(v)}%`}}>
            <i style={v % 2 === 0 || v === 0 ? {height: 16, background: v === 0 ? "#3b2c1c" : "#c8beba"} : undefined}/>
            {v % 2 === 0 ? <span style={v === 0 ? {color: "#3b2c1c", fontWeight: 700} : undefined}>{v}</span> : null}
          </div>
        ))}
        {trail ? <div className="trail" style={{left: `${x(Math.min(...trail))}%`, width: `${x(Math.max(...trail)) - x(Math.min(...trail))}%`}}/> : null}
        {start !== undefined ? <Marker kind="start" x={x(start)} label="Start"/> : null}
        {land !== undefined ? <Marker kind="land" x={x(land)} label="Land"/> : null}
        {current !== undefined ? <Marker kind="current" x={x(current)} label=""/> : null}
      </div>
      {caption ? <p className="ls-nl-cap">{caption}</p> : null}
      {dots ? <div className="ls-dots">{Array.from({length: dots}, (_, i) => <i key={i} className={i === dotOn ? "on" : ""}/>)}</div> : null}
    </div>
  );
}

function Marker({kind, x, label}: {kind: "start" | "land" | "current"; x: number; label: string}) {
  return (
    <span className={`ls-marker ${kind}`} style={{left: `${x}%`}}>
      <span className="pin">{kind === "start" ? "S" : kind === "land" ? "L" : "•"}</span>
      {label ? <span className="mlabel">{label}</span> : null}
    </span>
  );
}

/* ================= 6.1 Start ================= */

function S61({to}: {to: (s: string) => void}) {
  return (
    <>
      <Kicker>Foundation · New lesson</Kicker>
      <h1 className="ls-title">Adding and taking away with negatives</h1>
      <div className="ls-card">
        <p className="cap muted">How this lesson starts · Try it first</p>
        <p>We&rsquo;re trying a few ways of starting lessons, to find what helps you most.</p>
        <button type="button" onClick={() => to("6.10")} style={{alignSelf: "flex-start", border: 0, background: "none", padding: 0, fontSize: 14, fontWeight: 600, color: "var(--ls-blue)", cursor: "pointer"}}>Start a different way</button>
      </div>
      <div className="ls-card">
        <p className="cap muted">Why it matters</p>
        <p>Fixing this makes multiply &amp; divide integers, simplifying and one-step equations easier.</p>
      </div>
      <div className="ls-card">
        <p className="cap muted">By the end you&rsquo;ll be able to</p>
        <p>Work out sums like 3 − 9 and −4 + 6 on your own.</p>
      </div>
      <div className="ls-meta">
        <div className="row"><span className="mtile"><Clock/></span>About 10 minutes</div>
        <div className="row"><span className="mtile"><WifiOff/></span>Works offline</div>
        <div className="row"><span className="mtile"><Lightbulb/></span>Hints while you practise, then a short check on your own</div>
      </div>
    </>
  );
}

/* ================= 6.2 Have a go ================= */

function S62() {
  const [moved, setMoved] = useState(2);
  const cur = -2 - moved;
  return (
    <>
      <Kicker>Have a go first</Kicker>
      <h1 className="ls-title xs">Start at −2. Take away 5 by moving 5 steps left.</h1>
      <p className="ls-sub">No pressure. Try it, then we&rsquo;ll explain the idea.</p>
      <NumLine start={-2} current={cur} trail={[cur, -2]}/>
      <div className="ls-nl-ctl" style={{justifyContent: "center"}}>
        <button type="button" className="softpill" onClick={() => setMoved((m) => Math.min(5, m + 1))}><ArrowLeft/>Left</button>
        <button type="button" className="softpill" onClick={() => setMoved((m) => Math.max(0, m - 1))}><ArrowRight/>Right</button>
      </div>
      <p className="ls-nl-steps" style={{textAlign: "center", marginTop: 10}}>Steps moved: {moved} of 5</p>
    </>
  );
}

/* ================= 6.3 The idea ================= */

function S63({listen}: {listen?: boolean}) {
  return (
    <>
      <Kicker>The idea</Kicker>
      <h1 className="ls-title">Adding and taking away with negatives</h1>
      <p className="ls-p">On a number line, taking away means moving left. Adding means moving right.</p>
      {listen ? (
        <div className="ls-reading"><Volume2/>When you take away more than you have, you go past zero into the negative numbers.</div>
      ) : (
        <p className="ls-p">When you take away more than you have, you go past zero into the negative numbers.</p>
      )}
      <div className="ls-math"><p className="cap">Example</p><div>3 − 9 = −6</div></div>
      <p className="ls-sub" style={{marginBottom: 16}}>Start at 3, move 9 steps left, land on −6.</p>
      <NumLine start={3} land={-6} trail={[-6, 3]}/>
    </>
  );
}

/* ================= 6.4 Watch ================= */

function S64({lowData = false}: {lowData?: boolean}) {
  const [playing,setPlaying]=useState(false);
  if (lowData) return <>
    <Kicker>Watch</Kicker><h1 className="ls-title">3 − 9, one step at a time</h1>
    <button className={`ls-low-data-player${playing?" playing":""}`} onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause lesson animation":"Play lesson animation"}>
      <span className="play-dot"><Play fill="currentColor" size={17}/></span><b>{playing?"Playing":"Tap to play · about 40 KB"}</b><small>Low-data mode is on, so animations wait for a tap.</small>
    </button>
    <p className="ls-sub">Take away 3 to reach 0. Then 6 more steps left takes you below zero.</p>
  </>;
  return (
    <>
      <Kicker>Watch</Kicker>
      <h1 className="ls-title">3 − 9, one step at a time</h1>
      <NumLine start={3} current={-2} trail={[-2, 3]} caption="Keep going left: 6 steps so far." dots={4} dotOn={2}/>
      <p className="ls-sub">Take away 3 to reach 0. Then 6 more steps left takes you below zero.</p>
    </>
  );
}

/* ================= 6.5 What if ================= */

function S65() {
  const [picked, setPicked] = useState<string | null>(null);
  const opts = ["Above zero", "Exactly zero", "Below zero"];
  const right = picked === "Below zero";
  return (
    <>
      <Kicker>What happens if…?</Kicker>
      <h1 className="ls-title">Predict: is 2 − 5 above zero or below zero?</h1>
      <div className="ls-opts">
        {opts.map((o, i) => (
          <button key={o} type="button" className={`ls-opt ${picked === o ? (o === "Below zero" ? "picked" : "wrong") : ""}`} onClick={() => setPicked(o)}>
            <span className="key">{String.fromCharCode(65 + i)}</span>{o}
          </button>
        ))}
      </div>
      {picked ? (
        <div className={`ls-feedback ${right ? "ok" : "no"}`}>
          <span className="badge">{right ? <Check size={15}/> : <X size={15}/>}</span>
          <span className="txt"><b>{right ? "That's it" : "Not quite"}</b><p>{right ? "Taking 5 away from 2 goes 3 steps past zero, so 2 − 5 = −3." : "Keep going — count the steps past zero."}</p></span>
        </div>
      ) : null}
      <NumLine start={2} land={-3} trail={[-3, 2]}/>
    </>
  );
}

/* ================= 6.6 Practise ================= */

function S66({hint}: {hint?: boolean}) {
  return (
    <div className="ls-prac">
      <div>
        <Kicker>Practise 1 of 3 · Hints allowed</Kicker>
        <div className={`ls-qcard ${hint ? "sm" : ""}`}><p>4 − 9 = ?</p></div>
        {hint ? (
          <div className="ls-hintcard">
            <span className="ic"><Lightbulb/></span>
            <span className="txt"><span className="cap">Hint 1 of 2</span><p>Start at 4 on the number line and move left.</p></span>
          </div>
        ) : null}
      </div>
      <div className="ls-answer">
        <AnsDisplay/>
        <Keypad/>
      </div>
    </div>
  );
}

function S66c() {
  return (
    <>
      <Kicker>Practise · Answer checked</Kicker>
      <h1 className="ls-title sm">4 − 9 = ?</h1>
      <div className="ls-ans-display" style={{borderColor: "var(--ls-edge)", marginBottom: 14}}>5</div>
      <div className="ls-feedback no">
        <span className="badge"><X size={15}/></span>
        <span className="txt"><b>Not quite</b><p>You answered 5. Here&rsquo;s how to get there.</p></span>
      </div>
      <div className="ls-worked">
        <div className="w"><span className="n">1</span><span className="txt"><b>Start at 4.</b><small>Put your finger on 4.</small></span></div>
        <div className="w"><span className="n">2</span><span className="txt"><b>4 steps left reaches 0.</b><small>That leaves 5 more steps.</small></span></div>
        <div className="w hl"><span className="n">3</span><span className="txt"><b>5 more steps left lands on −5.</b><small>So 4 − 9 = −5.</small></span></div>
      </div>
      <NumLine start={4} land={-5} trail={[-5, 4]}/>
    </>
  );
}

function S66d() {
  return (
    <>
      <Kicker>Practise · Answer checked</Kicker>
      <h1 className="ls-title sm">4 − 9 = ?</h1>
      <div className="ls-ans-display" style={{borderColor: "var(--ls-brand)", marginBottom: 14}}>−5</div>
      <div className="ls-feedback ok">
        <span className="badge"><Check size={15}/></span>
        <span className="txt"><b>That&rsquo;s it</b><p>Start at 4 and move 9 steps left. You land on −5.</p></span>
      </div>
      <NumLine start={4} land={-5} trail={[-5, 4]}/>
      <p className="ls-sub" style={{textAlign: "center", marginTop: 8}}>2 more practice questions, then a short check on your own.</p>
    </>
  );
}

/* ================= 6.7 Think ================= */

function S67() {
  const [hard, setHard] = useState("The negative signs");
  const [sure, setSure] = useState("Fairly sure");
  const [next, setNext] = useState("More practice like this");
  const bars = (n: number) => <span className="bars">{[0, 1, 2].map((i) => <i key={i} style={i < n ? {background: "currentColor"} : undefined}/>)}</span>;
  return (
    <>
      <Kicker>Think</Kicker>
      <h1 className="ls-title">A moment to think</h1>
      <div className="ls-qblock">
        <p className="qlabel">What was hard?</p>
        <div className="ls-radios">
          {["Remembering the steps", "The negative signs", "Knowing where to start", "Nothing really"].map((o) => (
            <button key={o} type="button" className={`ls-radio ${hard === o ? "on" : ""}`} onClick={() => setHard(o)}><span className="rd"/>{o}</button>
          ))}
        </div>
      </div>
      <div className="ls-qblock">
        <p className="qlabel">How sure are you now?</p>
        <div className="ls-conf">
          {([["Guessing", 1], ["Fairly sure", 2], ["Very sure", 3]] as const).map(([label, n]) => (
            <button key={label} type="button" className={`cf ${sure === label ? "on" : ""}`} onClick={() => setSure(label)}>{bars(n)}{label}</button>
          ))}
        </div>
      </div>
      <div className="ls-qblock">
        <p className="qlabel">What would you try next?</p>
        <div className="ls-radios three">
          {["More practice like this", "A different explanation"].map((o) => (
            <button key={o} type="button" className={`ls-radio ${next === o ? "on" : ""}`} onClick={() => setNext(o)}><span className="rd"/>{o}</button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ================= 6.8 Check ================= */

function S68({to}: {to: (s: string) => void}) {
  const {checkIdx, nextCheck} = useContext(AnsCtx);
  return (
    <div className="ls-prac ls-check-prac">
      <div>
        <Kicker>Check · {checkIdx + 1} of 4 · On your own</Kicker>
        <div className="ls-qcard"><p>{CHECK_QUESTIONS[checkIdx]}</p></div>
        <p className="ls-sub ls-check-note">No hints here. Do your best, and &ldquo;I don&rsquo;t know&rdquo; is fine.</p>
      </div>
      <div className="ls-answer">
        <AnsDisplay/>
        <Keypad/>
        <button type="button" className="ls-dontknow" onClick={() => checkIdx < CHECK_QUESTIONS.length - 1 ? nextCheck() : to("6.9")}><CircleHelp/>I don&rsquo;t know</button>
      </div>
    </div>
  );
}

/* ================= 6.9 Result ================= */

function S69() {
  return (
    <>
      <div className="ls-result-hero">
        <span className="over">Add &amp; subtract integers is now</span>
        <h1>Solid</h1>
        <div className="ls-brickviz" aria-hidden>
          <span className="b build"/>
          <ArrowRight size={22} color="rgba(255,255,255,.8)"/>
          <span className="b solid"/>
        </div>
      </div>
      <p style={{fontSize: 17, lineHeight: 26, margin: "0 0 8px"}}>You solved 3 of 4 new questions on your own.</p>
      <p className="ls-sub" style={{marginBottom: 20}}>To make it Mastered: varied questions and a new kind of problem, in a lesson on another day.</p>
      <section className="ls-evidence">
        <div className="head"><Eye/><b>What shows this</b></div>
        <div className="row"><Check/><span className="txt"><p>5 − 8 = ? You got it on your own (fairly sure).</p><small>Lesson check · on your own</small></span></div>
        <div className="row"><Check/><span className="txt"><p>−2 − 6 = ? You got it on your own (very sure).</p><small>Lesson check · on your own</small></span></div>
        <div className="row"><Check/><span className="txt"><p>7 − 12 = ? You answered 5 (guessing).</p><small>Lesson check · on your own</small></span></div>
        <div className="row"><Check/><span className="txt"><p>−9 + 4 = ? You got it on your own (fairly sure).</p><small>Lesson check · on your own</small></span></div>
      </section>
    </>
  );
}

/* ================= Dialogs ================= */

function Scrim({children}: {children: React.ReactNode}) {
  return <div className="ls-scrim">{children}</div>;
}

function AltWayDialog({to}: {to: (s: string) => void}) {
  const [pick, setPick] = useState("Try it first");
  const opts = [
    ["Try it first", "You have a go with the tool, then we explain the idea."],
    ["See an example first", "We show you the idea and a worked example, then you have a go."],
    ["An everyday example", "We explain it with something from everyday life, then you have a go."],
  ] as const;
  return (
    <div className="ls-dialog">
      <h2>Start a different way</h2>
      <p className="body">Pick how this lesson starts. Over a few lessons, OpexA learns what helps you most.</p>
      <div style={{display: "flex", flexDirection: "column", gap: 10, margin: "6px 0"}}>
        {opts.map(([t, d]) => (
        <button key={t} type="button" aria-pressed={pick === t} onClick={() => setPick(t)}
            style={{display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, border: pick === t ? "1.5px solid var(--ls-blue)" : "1.5px solid var(--ls-edge)", background: pick === t ? "var(--ls-soft)" : "#fff", cursor: "pointer", textAlign: "left"}}>
            <span style={{display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 12, background: "var(--ls-soft)", color: "var(--ls-blue)", flex: "none"}}><PencilLine size={18}/></span>
            <span style={{flex: 1}}><b style={{display: "block", fontSize: 17, fontWeight: 600}}>{t}</b><small style={{fontSize: 14, color: "var(--ls-muted)"}}>{d}</small></span>
            <span style={{width: 22, height: 22, borderRadius: "50%", border: pick === t ? "2px solid var(--ls-blue)" : "2px solid #c8beba", background: pick === t ? "var(--ls-blue)" : "#fff", boxShadow: pick === t ? "inset 0 0 0 4px #fff" : "none", flex: "none"}}/>
          </button>
        ))}
      </div>
      <div className="actions">
        <button type="button" className="ls-pill soft" onClick={() => to("6.1")}>Cancel</button>
        <button type="button" className="ls-pill primary" onClick={() => to(pick === "Try it first" ? "6.2" : pick === "See an example first" ? "6.3" : "6.12d")}>Use this way</button>
      </div>
    </div>
  );
}

function PauseDialog({to}: {to: (s: string) => void}) {
  return (
    <div className="ls-dialog">
      <h2>Pause this lesson?</h2>
      <p className="body">Your place is saved. You&rsquo;ll pick up at Practise, question 1 of 3, whenever you come back.</p>
      <div className="actions">
        <button type="button" className="ls-pill soft" onClick={() => to("6.6")}>Keep going</button>
        <button type="button" className="ls-pill primary" onClick={() => to("6.11")}>Pause</button>
      </div>
    </div>
  );
}

/* ================= 6.11 Today · lesson paused ================= */

function PausedToday({to}: {to: (s: string) => void}) {
  const router = useRouter();
  const nav = (href: string) => router.push(href);
  return (
    <div className="td td-shell">
      <aside className="td-sidebar">
        <div className="td-brand"><img src="/images/opexa-wordmark-white.svg" alt="OpexA"/></div>
        <nav className="td-nav" aria-label="Main">
          {([[House, "Today", "/today", true], [MapIcon, "Map", "/map", false], [TrendingUp, "Readiness", "/today?view=done", false]] as [typeof House, string, string, boolean][]).map(([Icon, label, href, cur]) => (
            <button key={label} type="button" className={`td-nav-item ${cur ? "current" : ""}`} onClick={() => nav(href)}><Icon/><span className="lbl">{label}</span></button>
          ))}
        </nav>
        <div className="td-nav-sep"/>
        <nav className="td-nav" aria-label="More">
          <button type="button" className="td-nav-item" onClick={() => nav("/today/notifications")}><Bell/><span className="lbl">Notifications</span><span className="badge">1</span></button>
          <button type="button" className="td-nav-item" onClick={() => nav("/today/tracks/foundation")}><LifeBuoy/><span className="lbl">Help</span></button>
        </nav>
        <div className="td-spacer"/>
        <button type="button" className="td-profile" onClick={() => nav("/today/tracks/foundation")}>
          <span className="avatar">AO</span>
          <span className="txt"><b>Amaka Obi</b><small>JSS2 · Government Secondary School, Garki</small></span>
        </button>
      </aside>
      <main className="td-workspace">
        <header className="td-page-head"><div><div className="date">TUESDAY 3 NOVEMBER</div><h1>Good afternoon, Amaka</h1></div></header>
        <div className="td-columns">
          <div className="td-col">
            <div className="td-label-row"><b>Pick up where you left off</b></div>
            <section className="td-plan-card" aria-label="Paused lesson">
              <div className="track"><Layers3 size={16}/>FOUNDATION · IN PROGRESS <span className="due">Paused</span></div>
              <div className="main">
                <span className="brick-tile"><span className="td-brick s-building lg"><span className="glyph"/></span></span>
                <div className="txt">
                  <h3>Add &amp; subtract integers</h3>
                  <p>You stopped at Practise, question 1 of 3. Your place is saved.</p>
                  <span className="meta">About 6 min left · Works offline</span>
                </div>
              </div>
              <div className="buttons">
                <button type="button" className="td-pill white" onClick={() => to("6.6")}>Carry on</button>
              </div>
            </section>
            <section aria-label="Also today" style={{display: "flex", flexDirection: "column", gap: 16}}>
              <div className="td-label-row"><b>Also today</b><span className="spacer"/><span>0 of 3 lessons done</span></div>
              <div className="td-also-row">
                <button type="button" className="td-also-card" onClick={() => nav("/lesson?s=6.1")}>
                  <Brick state="solid" size="md"/><ChevronRight className="chev"/>
                  <span className="tag">Class</span><h4>Two-step equations</h4><span className="detail">About 8 min</span>
                </button>
                <button type="button" className="td-also-card" onClick={() => nav("/lesson?s=6.1")}>
                  <Brick state="unchecked" size="md"/><ChevronRight className="chev"/>
                  <span className="tag">Stretch</span><h4>Word problems</h4><span className="detail">About 10 min</span>
                </button>
              </div>
            </section>
          </div>
          <div className="td-col right">
            <section className="td-week-card" aria-label="This week">
              <div className="td-overline">This week</div>
              <div className="head"><b>0</b><span>days learning</span><span className="lessons">0 lessons</span></div>
              <div className="td-days">
                {["W","T","F","S","S","M","T"].map((d, i) => <span key={i} className={`td-day ${i === 2 ? "today" : ""}`}><span className="tile"/>{d}</span>)}
              </div>
              <p className="foot">Blocks you move up this week will show here.</p>
            </section>
            <section className="td-map-card" aria-label="Your map">
              <div className="head">
                <span className="td-overline">Your map</span>
                <span className="spacer" style={{flex: 1}}/>
                <button type="button" className="open" onClick={() => nav("/map")}>Open<ChevronRight size={16}/></button>
              </div>
              <p className="summary">4 solid · 1 building · 9 not checked yet</p>
              <div className="td-map-row"><span className="lbl">Stretch</span><span className="bricks">{Array.from({length: 7}, (_, i) => <Brick key={i} state="unchecked" size="sm"/>)}</span></div>
              <div className="td-map-row"><span className="lbl">Your class</span><span className="bricks">{(["solid","unchecked","unchecked","unchecked","unchecked"] as const).map((b, i) => <Brick key={i} state={b} size="sm"/>)}</span></div>
              <div className="td-map-row hl"><span className="lbl">Foundations</span><span className="bricks">{(["solid","solid","building","unchecked","solid","unchecked","unchecked"] as const).map((b, i) => <Brick key={i} state={b} size="sm"/>)}</span></div>
            </section>
            <button type="button" className="td-list-card" onClick={() => nav("/map?view=5.6")}>
              <span className="icon-tile"><BookOpen/></span>
              <span className="txt"><b>Your learning list</b><small>6 topics to learn. Next: Add &amp; subtract integers</small></span>
              <ChevronRight className="chev"/>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= Teach me bodies ================= */

function TeachBody({step, to}: {step: string; to: (s: string) => void}) {
  const reading = step === "6.12b";
  switch (step) {
    case "6.12":
    case "6.12b": return (
      <>
        <Kicker>Add &amp; subtract integers</Kicker>
        <h1 className="ls-title">Moving along the number line</h1>
        <p className="ls-p">Adding means moving right on the number line.</p>
        {reading ? <div className="ls-reading"><Volume2/>Taking away means moving left.</div> : <p className="ls-p">Taking away means moving left.</p>}
        <p className="ls-p">You can move past zero into the negative numbers.</p>
        <div className="ls-math" style={{marginBottom: 16}}>3 − 9 = −6</div>
        <NumLine start={3} land={-6} trail={[-6, 3]}/>
      </>
    );
    case "6.12c": return (
      <>
        <Kicker>Why it matters</Kicker>
        <h1 className="ls-title sm">Why it matters</h1>
        <p className="ls-p">You add and take away negative numbers in almost every equation.</p>
        <p className="ls-p">It also helps you simplify expressions like 4a − 7a.</p>
        <div className="ls-chips"><span className="chip">Simplifying</span><span className="chip">One-step equations</span></div>
        <div className="ls-math"><p className="cap">For example</p><div>4a − 7a = −3a</div></div>
      </>
    );
    case "6.12d": return (
      <>
        <Kicker>In everyday life</Kicker>
        <div style={{display: "flex", alignItems: "center", gap: 14, marginBottom: 16}}>
          <span className="ls-thermo"><Thermometer/></span>
          <h1 className="ls-title" style={{margin: 0}}>A cold harmattan morning</h1>
        </div>
        <p className="ls-p">In Jos it is 3°C early in the morning. Then it gets 9 degrees colder.</p>
        <p className="ls-p">The temperature drops past 0 and reaches −6°C.</p>
        <p className="ls-p">Getting colder is like taking away. Getting warmer is like adding.</p>
        <NumLine start={3} land={-6} trail={[-6, 3]} caption="3°C, then 9 degrees colder: −6°C"/>
      </>
    );
    case "6.12e": return <S12e to={to}/>;
    case "6.12f": return (
      <>
        <Kicker>Another example</Kicker>
        <div className="ls-math"><p className="cap">The question</p><div>−4 + 6</div></div>
        <div className="ls-worked">
          <div className="w"><span className="n">1</span><span className="txt"><b>Start at −4</b><small>Put your finger on −4.</small></span></div>
          <div className="w"><span className="n">2</span><span className="txt"><b>−4 + 4 = 0</b><small>Adding means moving right. 4 steps right gets you to zero.</small></span></div>
          <div className="w"><span className="n">3</span><span className="txt"><b>6 − 4 = 2</b><small>You have 2 more steps to add.</small></span></div>
          <div className="w hl"><span className="n">4</span><span className="txt"><b>−4 + 6 = 2</b><small>2 steps right from zero lands on 2.</small></span></div>
        </div>
      </>
    );
    case "6.12g": return (
      <>
        <Kicker>Watch out</Kicker>
        <h1 className="ls-title sm">A common mistake</h1>
        <div className="ls-mistake no">
          <div className="head"><TriangleAlert color="#c86e28"/><span className="cap">Tempting, but not right</span></div>
          <div className="wrong">3 − 9 = 6</div>
          <p>It is tempting to take the smaller number from the bigger one.</p>
          <p>But you are taking away 9 from 3. You are taking away more than you have, so you go below zero.</p>
        </div>
        <div className="ls-mistake yes">
          <div className="head"><Check color="var(--ls-blue)"/><span className="cap">Instead</span></div>
          <div className="right">3 − 9 = −6</div>
        </div>
      </>
    );
    case "6.13": return (
      <>
        <Kicker>Quick check</Kicker>
        <p className="ls-sub">Not marked. It just helps you see if the idea makes sense.</p>
        <h1 className="ls-title" style={{fontSize: 56, lineHeight: 60, letterSpacing: -1.5}}>−5 + 2 = ?</h1>
        <div className="ls-opts-grid">
          {[["A", "−7"], ["B", "−3"], ["C", "3"], ["D", "7"]].map(([k, v], i) => (
            <button key={k} type="button" className={`ls-tile-opt ${i === 1 ? "picked" : ""}`}><span>{v}</span><span className="key">{k}</span></button>
          ))}
        </div>
        <div className="ls-feedback ok">
          <span className="badge"><Check size={15}/></span>
          <span className="txt"><b>That&rsquo;s it</b><p>Yes. Start at −5 and move 2 steps right: −4, then −3.</p></span>
        </div>
      </>
    );
    default: return null;
  }
}

function S12e({to}: {to: (s: string) => void}) {
  const [all, setAll] = useState(false);
  const steps = [
    ["Start at 3", "Put your finger on 3 on the number line."],
    ["3 − 3 = 0", "Take away 3 first. That is 3 steps left, and you reach zero."],
    ["9 − 3 = 6", "You still have 6 more steps to take away."],
    ["3 − 9 = −6", "6 more steps left from zero lands on −6."],
    ["Check it", "Taking away 9 from 3 goes below zero, so the answer is negative."],
  ];
  const shown = all ? steps : steps.slice(0, 4);
  return (
    <>
      <Kicker>Step by step</Kicker>
      <div className="ls-math"><p className="cap">The question</p><div>3 − 9</div></div>
      <div className="ls-worked">
        {shown.map(([t, d], i) => (
          <div key={t} className={`w ${i === shown.length - 1 && !all ? "hl" : ""}`}>
            <span className="n">{i + 1}</span>
            <span className="txt"><b>{t}</b><small>{d}</small></span>
          </div>
        ))}
      </div>
      {!all ? <p className="ls-sub" style={{textAlign: "center"}}>2 more steps to go.</p> : null}
      <div style={{display: "flex", alignItems: "center", gap: 12, marginTop: 8}}>
        <button type="button" onClick={() => setAll(true)} style={{border: 0, background: "none", padding: 0, fontSize: 15, fontWeight: 600, color: "var(--ls-blue)", cursor: "pointer"}}>Show all steps</button>
        <span style={{flex: 1}}/>
        {all
          ? <button type="button" className="ls-pill primary" onClick={() => to("6.12f")}>Next</button>
          : <button type="button" className="ls-pill primary" onClick={() => setAll(true)}>Show step 4 of 5</button>}
      </div>
    </>
  );
}
