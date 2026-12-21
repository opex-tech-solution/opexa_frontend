"use client";

import {useState, useEffect, type ReactNode} from "react";
import {useRouter} from "next/navigation";
import type {LucideIcon} from "lucide-react";
import type {AuthScreen} from "@/components/auth-layout";
import type {TodayData, WhatOpexaKnows} from "@/lib/types";
import {
  ArrowUpRight, Bell, BookOpen, Check, ChevronRight, CircleHelp,
  FileText, GraduationCap, House, Info, Layers, Layers3, LifeBuoy,
  Lock, Map as MapIcon, Newspaper, PartyPopper, Search, SlidersHorizontal,
  Sparkles, Star, Target, TrendingUp, WifiOff, X,
} from "lucide-react";

type Go = (s: AuthScreen, param?: string) => void;

const navItems = [
  {key: "today", label: "Today", icon: House},
  {key: "map", label: "Map", icon: MapIcon},
  {key: "readiness", label: "Readiness", icon: TrendingUp},
];
const navBottom = [
  {key: "notifications", label: "Notifications", icon: Bell},
  {key: "help", label: "Help", icon: LifeBuoy},
];

const LEARNER = {name: "Amaka Obi", sub: "JSS2 · Government Secondary School, Garki", initials: "AO"};

/* ---------- Brick ---------- */
export type BrickState = "unchecked" | "building" | "solid" | "mastered" | "locked" | "unsure";
const GLYPHS: Record<BrickState, string> = {unchecked: "?", building: "", solid: "", mastered: "", locked: "", unsure: "•••"};
export function Brick({state, size}: {state: BrickState; size: "sm" | "md" | "lg"}) {
  return <span className={`td-brick s-${state} ${size}`} aria-hidden><span className="glyph">{GLYPHS[state] ? GLYPHS[state] : state === "mastered" ? <Star fill="currentColor" strokeWidth={0}/> : state === "locked" ? <Lock fill="currentColor" strokeWidth={0}/> : state === "solid" ? <span style={{width:"55%",height:"55%",borderRadius:"50%",background:"rgba(255,255,255,.28)",display:"block"}}/> : null}</span></span>;
}

type LiveLearner = {name: string; sub: string; initials: string};

/* ---------- Sidebar ---------- */
function Sidebar({go, activeNav, mapBeforeCheck = false, learner}: {go: Go; activeNav: string; mapBeforeCheck?: boolean; learner?: LiveLearner}) {
  const router = useRouter();
  const L = learner ?? LEARNER;
  const goNav = (k: string) => {
    if (k === "map") mapBeforeCheck ? router.push("/map?view=5.1") : go("3.16");
    else if (k === "notifications") go("4.6");
    else if (k === "help") go("7.15" as AuthScreen);
    else if (k === "readiness") go("7.1" as AuthScreen);
    else go("4.2");
  };
  const item = (it: typeof navItems[number], badge?: number) => (
    <button key={it.key} type="button" className={`td-nav-item ${activeNav === it.key ? "current" : ""}`} onClick={() => goNav(it.key)} aria-current={activeNav === it.key ? "page" : undefined}>
      <it.icon/><span className="lbl">{it.label}</span>{badge ? <span className="badge">{badge}</span> : null}
    </button>
  );
  return (
    <aside className="td-sidebar">
      <div className="td-brand"><img src="/images/opexa-wordmark-white.svg" alt="OpexA"/></div>
      <nav className="td-nav" aria-label="Main">
        {navItems.map((it) => item(it))}
      </nav>
      <div className="td-nav-sep"/>
      <nav className="td-nav" aria-label="More">
        {navBottom.map((it) => item(it, it.key === "notifications" ? 1 : undefined))}
      </nav>
      <div className="td-spacer"/>
      <button type="button" className="td-profile" onClick={() => go("7.5" as AuthScreen)}>
        <span className="avatar">{L.initials}</span>
        <span className="txt"><b>{L.name}</b><small>{L.sub}</small></span>
      </button>
    </aside>
  );
}

/* ---------- Shared page head ---------- */
function PageHead({date, title, bell}: {date: string; title: string; bell?: React.ReactNode}) {
  return <header className="td-page-head"><div><div className="date">{date}</div><h1>{title}</h1></div>{bell}</header>;
}

/* ---------- Brick tile inside plan card ---------- */
function PlanCard({go, variant = "foundation", topicName}: {go: Go; variant?: "foundation" | "quick" | "unsure"; topicName?: string}) {
  if (variant === "quick") {
    return (
      <section className="td-plan-card" aria-label="Next up">
        <div className="track"><Search size={16}/>QUICK CHECK <span className="due">Due today</span></div>
        <div className="main">
          <span className="brick-tile"><Brick state="mastered" size="lg"/></span>
          <div className="txt">
            <h3>One-step equations</h3>
            <p>Two quick questions from 7 days ago. If it&rsquo;s still there, this block locks in.</p>
            <span className="meta">About 2 min · Works offline</span>
          </div>
        </div>
        <div className="buttons">
          <button type="button" className="td-pill white" onClick={() => go("4.9")}>Start quick check</button>
        </div>
      </section>
    );
  }
  if (variant === "unsure") {
    return (
      <section className="td-plan-card" aria-label="Next up">
        <div className="track"><Layers size={16}/>FOUNDATION</div>
        <div className="main">
          <span className="brick-tile"><Brick state="unsure" size="lg"/></span>
          <div className="txt">
            <h3>One more look</h3>
            <p>Your answers on letters for numbers pointed different ways. Three quick questions help us be fair to you.</p>
            <span className="meta">About 3 min · Works offline</span>
          </div>
        </div>
        <div className="buttons">
          <button type="button" className="td-pill white" onClick={() => go("4.9")}>Start</button>
          <button type="button" className="td-pill ghost" onClick={() => go("4.2")}>Not today</button>
        </div>
      </section>
    );
  }
  return (
    <section className="td-plan-card" aria-label="Next up">
      <div className="track"><Layers size={16}/>FOUNDATION</div>
      <div className="main">
        <span className="brick-tile"><Brick state="building" size="lg"/></span>
        <div className="txt">
          <h3>{topicName ?? "Add & subtract integers"}</h3>
          <p>Fixing this makes multiply &amp; divide integers, simplifying and one-step equations easier.</p>
          <span className="why"><Search size={14}/>Fixing this helps with this week&rsquo;s topic: linear equations.</span>
          <span className="way"><ArrowUpRight size={14}/>Starts: try it first</span>
          <span className="meta">About 10 min · Works offline</span>
        </div>
      </div>
      <div className="buttons">
        <button type="button" className="td-pill white" onClick={() => go("6.12")}>Start</button>
        <button type="button" className="td-pill ghost" onClick={() => go("4.2")}>Not today</button>
      </div>
    </section>
  );
}

/* ---------- Week card ---------- */
function WeekCard({count = "2", lessons = "0 lessons", todayIdx = 2, dayStates}: {count?: string; lessons?: string; todayIdx?: number; dayStates?: ("empty" | "done" | "partial" | "today")[]}) {
  const days = ["W", "T", "F", "S", "S", "M", "T"];
  const states = dayStates ?? days.map((_, i) => (i < todayIdx ? "empty" : i === todayIdx ? "today" : "empty"));
  return (
    <section className="td-week-card" aria-label="This week">
      <div className="td-overline">This week</div>
      <div className="head"><b>{count}</b><span>days learning</span><span className="lessons">{lessons}</span></div>
      <div className="td-days">
        {days.map((d, i) => (
          <span key={i} className={`td-day ${states[i] === "today" ? "today" : ""}`}>
            <span className="tile">{states[i] === "done" || states[i] === "partial" ? <Check/> : null}</span>
            <span>{d}</span>
          </span>
        ))}
      </div>
      <p className="foot">Blocks you move up this week will show here.</p>
    </section>
  );
}

/* ---------- Map summary card ---------- */
function MapCard({go, highlight = "class"}: {go: Go; highlight?: "stretch" | "class" | "foundation"}) {
  const row = (key: string, label: string, bricks: BrickState[], hl?: boolean) => (
    <div key={key} className={`td-map-row ${hl ? "hl" : ""}`}>
      <span className="lbl">{label}</span>
      <span className="bricks">{bricks.map((b, i) => <Brick key={i} state={b} size="sm"/>)}</span>
    </div>
  );
  return (
    <section className="td-map-card" aria-label="Your map">
      <div className="head">
        <span className="td-overline">Your map</span>
        <span className="spacer" style={{flex:1}}/>
        <button type="button" className="open" onClick={() => go("3.16")}>Open<ChevronRight size={16}/></button>
      </div>
      <p className="summary">4 solid · 1 building · 9 not checked yet</p>
      {row("s", "Stretch", ["unchecked","unchecked","unchecked","unchecked","unchecked","unchecked","unchecked"], highlight === "stretch")}
      {row("c", "Your class", ["solid","unchecked","unchecked","unchecked","unchecked"], highlight === "class")}
      {row("f", "Foundations", ["solid","solid","building","unchecked","solid","unchecked","unchecked"], highlight === "foundation")}
    </section>
  );
}

/* ---------- Learning list ---------- */
function LearningList({go, title = "Your learning list", sub = "4 topics to learn. Next: Simplifying"}: {go: Go; title?: string; sub?: string}) {
  return (
    <button type="button" className="td-list-card" onClick={() => go("3.16")}>
      <span className="icon-tile"><BookOpen/></span>
      <span className="txt"><b>{title}</b><small>{sub}</small></span>
      <ChevronRight className="chev"/>
    </button>
  );
}

/* ---------- Track cards (4.1 / 4.1b) ---------- */
const TRACKS: {key: string; icon: LucideIcon; cls: string; title: string; desc: string; open: AuthScreen}[] = [
  {key: "foundation", icon: Layers3, cls: "f", title: "Foundation", desc: "Fix the blocks that unlock the most", open: "4.7"},
  {key: "class", icon: BookOpen, cls: "c", title: "Your class", desc: "Keep up with this week's topic", open: "4.7"},
  {key: "stretch", icon: TrendingUp, cls: "s", title: "Stretch", desc: "Challenge yourself and go further", open: "4.7"},
];
function TrackCards({go}: {go: Go}) {
  return (
    <section aria-label="Your three tracks" style={{display:"flex",flexDirection:"column",gap:16}}>
      <div className="td-label-row"><b>Your three tracks</b></div>
      <div className="td-tracks">
        {TRACKS.map((t) => (
          <button key={t.key} type="button" className={`td-track-card ${t.cls}`} onClick={() => go(t.open, t.key)}>
            <span className="tile"><t.icon/></span>
            <ChevronRight className="chev"/>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- Topic picker (4.3 / 4.4) ---------- */
function TopicPicker({variant}: {variant: "topic" | "unsure"}) {
  const [picked, setPicked] = useState<string[]>([]);
  const topics = variant === "topic"
    ? ["Simple equations", "Linear equations", "Equations with x on both sides", "Word problems into equations", "Not sure"]
    : ["Letters for numbers", "One-step equations", "Word problems into equations", "Not sure"];
  return (
    <section className="td-topic-card" aria-label="Weekly topic">
      <h3>{variant === "topic" ? "What are you working on in Maths this week?" : "Did anything feel unclear or off this week?"}</h3>
      <p>{variant === "topic" ? "Your Class lesson follows this topic. You can change it any time." : "There’s no wrong answer here. It just helps us be fair to you."}</p>
      <div className="td-chips">
        {topics.map((t) => <button key={t} type="button" className={`td-chip ${picked.includes(t) ? "selected" : ""}`} onClick={() => setPicked((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])}>{t}</button>)}
      </div>
    </section>
  );
}

/* ---------- Done card (4.8) ---------- */
function DoneCard() {
  const changes = [
    "Add & subtract integers is now Solid.",
    "Two-step equations: 3 of 4 on your own.",
    "Word problems: you tried a new kind of problem.",
  ];
  return (
    <section className="td-done-card" aria-label="Done for today">
      <span className="icon-tile"><PartyPopper/></span>
      <h3>Done for today</h3>
      <span className="td-overline changes-label">What changed today</span>
      {changes.map((c) => <span key={c} className="change"><Check/><span>{c}</span></span>)}
      <p className="foot">Come back tomorrow for your next plan.</p>
    </section>
  );
}

/* ---------- Also today cards ---------- */
function AlsoCards({variant}: {variant: "mid" | "weekly" | "done"}) {
  type AlsoCard = {brick: BrickState; tag: string; title: string; detail: string; done?: boolean; tried?: boolean};
  const cards: AlsoCard[] = variant === "mid"
    ? [
        {brick: "solid" as BrickState, tag: "Class", title: "Two-step equations", detail: "About 8 min"},
        {brick: "unchecked" as BrickState, tag: "Stretch", title: "Word problems", detail: "About 10 min"},
      ]
    : variant === "weekly"
    ? [
        {brick: "solid" as BrickState, tag: "Foundation", title: "Simplifying", detail: "About 10 min"},
        {brick: "solid" as BrickState, tag: "Class", title: "Linear equations", detail: "About 8 min"},
        {brick: "unchecked" as BrickState, tag: "Stretch", title: "Word problems", detail: "About 10 min"},
      ]
    : [
        {brick: "solid" as BrickState, tag: "Foundation", title: "Add & subtract integers", detail: "Now Solid", done: true},
        {brick: "solid" as BrickState, tag: "Class", title: "Two-step equations", detail: "3 of 4 on your own", done: true},
        {brick: "unchecked" as BrickState, tag: "Stretch", title: "Word problems", detail: "You tried it", done: true, tried: true},
      ];
  return (
    <div className="td-also-row">
      {cards.map((c) => (
        <button key={c.title} type="button" className={`td-also-card ${c.done ? "is-done" : ""}`}>
          <Brick state={c.brick} size="md"/>
          <ChevronRight className="chev"/>
          <span className="tag">{c.tag}</span>
          <h4>{c.title}</h4>
          <span className="detail">{c.detail}</span>
          {c.done ? <span className="td-done-tag"><Check/>Done</span> : null}
        </button>
      ))}
    </div>
  );
}

/* ---------- Why this block panel (4.5) ---------- */
function WhyPanel({go}: {go: Go}) {
  return (
    <div className="td-panel-wrap"><aside className="td-panel" aria-label="Why this block">
      <div className="td-panel-head">
        <button type="button" className="td-icon-btn" onClick={() => go("4.2")} aria-label="Back"><ArrowUpRight style={{transform:"rotate(180deg)"}}/></button>
        <h2>Why this block?</h2>
      </div>
      <div className="td-panel-body">
        <section className="td-panel-card">
          <span className="ph"><Info/>What we saw</span>
          <span className="line"><Check/><span>On What is 3 − 9? you answered 5 (guessing).</span></span>
          <span className="line"><Check/><span>You worked out 3 - 9 as 6.</span></span>
          <span className="line"><Check/><span>-3 - 5: you answered 5.</span></span>
        </section>
        <section className="td-best-guess">
          <span className="cap">OUR BEST GUESS</span>
          <h3>Taking away into negative numbers</h3>
          <p>This is the block underneath. Fixing it should make What is 3 - 9? easier too.</p>
          <span className="sure"><Info size={14}/>How sure we are: Moderate</span>
          <span style={{fontSize:14,lineHeight:"20px",color:"rgba(255,255,255,.7)"}}>Most of your answers point this way, but not all.</span>
        </section>
        <section className="td-panel-card plain">
          <span className="cap">WHAT ELSE IT COULD BE</span>
          <span className="line"><span style={{width:16,flex:"none"}}/><span>Mixing up the order when you take away</span></span>
          <span className="line"><span style={{width:16,flex:"none"}}/><span>Not yet sure what the minus sign means</span></span>
        </section>
        <section className="td-panel-card plain">
          <span className="cap">WHAT WOULD CHANGE OUR VIEW</span>
          <span className="line"><span style={{width:16,flex:"none"}}/><span>If you got fresh questions on taking away into negative numbers right on your own, we&rsquo;d think again.</span></span>
        </section>
        <button type="button" className="td-pill soft" onClick={() => go("4.12")}><Search size={16}/>Check one more thing</button>
      </div>
    </aside></div>
  );
}

/* ---------- Notifications panel (4.6) ---------- */
function NotificationsPanel({go}: {go: Go}) {
  const notifs = [
    {icon: Newspaper, title: "Mrs Bello has seen your map", sub: "She can use it to help you in class.", time: "Today · New", unread: true},
    {icon: Sparkles, title: "Your map is ready", sub: "Add & subtract integers is the block to build first.", time: "Yesterday", unread: false},
    {icon: GraduationCap, title: "Welcome to OpexA, Amaka", sub: "Your school added you. Start with a short Maths check.", time: "Monday", unread: false},
  ];
  return (
    <div className="td-panel-wrap"><aside className="td-panel" aria-label="Notifications">
      <div className="td-panel-head">
        <button type="button" className="td-icon-btn" onClick={() => go("4.2")} aria-label="Back"><ArrowUpRight style={{transform:"rotate(180deg)"}}/></button>
        <h2>Notifications</h2>
      </div>
      <div className="td-panel-body">
        <span className="td-overline">New</span>
        {notifs.map((n, i) => (
          <button key={i} type="button" className={`td-notif ${n.unread ? "unread" : ""}`} onClick={() => go(n.unread ? "3.16" : "4.2")}>
            <span className="icon-tile"><n.icon/></span>
            <span className="txt"><b>{n.title}</b><p>{n.sub}</p><time>{n.time}</time></span>
            {n.unread ? <span className="dot"/> : null}
          </button>
        ))}
        <span className="td-overline" style={{marginTop:8}}>Earlier</span>
        <button type="button" className="td-pill soft" onClick={() => go("4.2")}><SlidersHorizontal size={16}/>Notification settings</button>
      </div>
    </aside></div>
  );
}

/* ---------- Track info dialog (4.7) ---------- */
const TRACK_INFO: Record<string, {icon: LucideIcon; cls: string; title: string; body: string}> = {
  foundation: {icon: Layers3, cls: "f", title: "Foundation", body: "The earlier blocks your class work stands on. OpexA picks the one that unlocks the most for you, so a few minutes here makes everything else easier.\n\nThis opens up after your first check."},
  class: {icon: BookOpen, cls: "c", title: "Your class", body: "The block that matches what your class is learning right now. OpexA lines it up with this week’s topic so your lesson and practice always connect.\n\nThis opens up after your first check."},
  stretch: {icon: TrendingUp, cls: "s", title: "Stretch", body: "The stretch blocks for when the class work starts to feel easy. They take the same ideas further, so you stay challenged without getting stuck.\n\nThis opens up after your first check."},
};
function TrackInfoDialog({go, track}: {go: Go; track?: string}) {
  const info = TRACK_INFO[track ?? ""] ?? TRACK_INFO.foundation;
  const Icon = info.icon;
  return (
    <div className="td-scrim" role="dialog" aria-modal="true" aria-label={`${info.title} track`}>
      <div className="td-dialog">
        <span className={`tile-float ${info.cls}`}><Icon/></span>
        <h2>{info.title}</h2>
        <p className="body">{info.body}</p>
        <div className="actions">
          <button type="button" className="td-pill soft" onClick={() => go("4.1b")}>Cancel</button>
          <button type="button" className="td-pill primary" onClick={() => go("4.1b")}>OK</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Quick check flow ---------- */
const QUICK_QS_TOBI = [
  {stem: "Solve x − 4 = 9", answers: ["x = 5", "x = 13", "x = −13", "x = 36"], picked: "B", correct: "B"},
  {stem: "Solve 3x = 21", answers: ["x = 6", "x = 7", "x = 24", "x = 63"], picked: "B", correct: "B"},
];
const QUICK_QS_AMAKA = [
  {stem: "What is 2 − 7?", answers: ["5", "−5", "9", "−9"], picked: "B", correct: "B"},
  {stem: "What is −1 − 6?", answers: ["−7", "7", "5", "−5"], picked: "D", correct: "A"},
];
const CONFIDENCE = [[9,12,15],[9,12,15],[9,12,15]];
function ConfidencePicker({onPick, picked}: {onPick: (i: number) => void; picked: number | null}) {
  const labels = ["Guessing", "Fairly sure", "Very sure"];
  return (
    <div className="td-confidence">
      <div className="head"><span>How sure are you?</span><small>Pick one to go on</small></div>
      <div className="opts3">
        {labels.map((l, i) => (
          <button key={l} type="button" className={`td-conf ${picked === i ? "picked" : ""}`} onClick={() => onPick(i)}>
            <span className="bars">{CONFIDENCE[i].map((h, j) => <i key={j} style={{height:h}} className={j <= i ? "on" : ""}/>)}</span>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function QuickCheck({go, screen, learner}: {go: Go; screen: string; learner: "Tobi" | "Amaka"}) {
  const isResult = screen === "4.11" || screen === "4.14";
  const qIdx = ["4.10", "4.13"].includes(screen) ? 1 : 0;
  const firstCheck = learner === "Tobi";
  const questions = firstCheck ? QUICK_QS_TOBI : QUICK_QS_AMAKA;
  const q = questions[qIdx];
  const [conf, setConf] = useState<number | null>(null);
  const nextScreen = firstCheck ? (screen === "4.9" ? "4.10" : "4.11") : (screen === "4.12" ? "4.13" : "4.14");
  const exitTo = firstCheck ? "4.3" : "4.5";

  if (isResult) {
    const building = screen === "4.14";
    const evidenceRows = building
      ? [
          {title: "2 − 7: you answered 5 (fairly sure).", sub: "Check one more thing · on your own"},
          {title: "−1 − 6: you answered −5 (guessing).", sub: "Check one more thing · on your own"},
        ]
      : [
          {title: "x − 4 = 9: you got it on your own (very sure).", sub: "Quick check · on your own"},
          {title: "3x = 21: you got it on your own (fairly sure).", sub: "Quick check · on your own"},
        ];
    return (
      <div className="td td-flow">
        <div className="td-result-top">
          <button type="button" className="td-icon-btn" onClick={() => go(exitTo)} aria-label="Close"><X/></button>
          <div className="progress"><b>{building ? "Check one more thing · Result" : "Quick check · Result"}</b>
            <div className="segs" aria-hidden>{Array.from({length:8}).map((_,i)=><i key={i}/>)}</div>
          </div>
        </div>
        <div className="td-result-body">
          <div className="td-result">
            <div className="td-result-hero">
              <span className="over">{building ? "WE WERE RIGHT: THIS IS THE BLOCK TO BUILD" : "ONE-STEP EQUATIONS IS NOW"}</span>
              <h1>{building ? "Building" : "Locked in"}</h1>
            </div>
            <p>{building
              ? "You got 0 of 2 on your own. Taking away into negative numbers is still the block to build."
              : "Still there a week later. You got 2 of 2 on your own."}</p>
            <p className="muted">{building
              ? "It stays first in your plan, starting with Teach me. That’s normal, and it’s fixable."
              : "It stays on your map as Locked in. Nothing ever moves down because of one bad day."}</p>
            <section className="td-evidence" aria-label="What shows this">
              <div className="head"><FileText/><b>What shows this</b></div>
              {evidenceRows.map((r) => <div key={r.title} className="row"><FileText/><span className="txt"><p>{r.title}</p><small>{r.sub}</small></span></div>)}
            </section>
          </div>
        </div>
        <div className="td-result-foot">
          <button type="button" className="td-pill soft" style={{height:52}} onClick={() => go("3.16")}>See it on my map</button>
          <span className="spacer"/>
          <button type="button" className="td-pill primary" onClick={() => go(building ? "6.1" : "4.2")}>{building ? "Start learning it" : "Back to Today"}</button>
        </div>
      </div>
    );
  }

  const pct = ["4.10", "4.13"].includes(screen) ? 100 : 50;
  return (
    <div className="td td-flow">
      <div className="td-flow-top">
        <button type="button" className="td-icon-btn" onClick={() => go(exitTo)} aria-label="Close"><X/></button>
        <div className="progress">
          <b>{firstCheck ? "Quick check · One-step equations" : "Check one more thing · Word problems into equations"} · {qIdx + 1} of 2</b>
          <div className="bar"><i style={{width:`${pct}%`}}/></div>
        </div>
        <span className="spacer"/>
      </div>
      <div className="td-flow-body">
        <div className="td-q-layout">
          <div>
            <p className="td-q-note"><Info/>{firstCheck ? "On your own, no hints. From 7 days ago." : "Two fresh questions on this block. It helps us be fair to you."}</p>
            <div className="td-q-card"><p>{q.stem}</p></div>
          </div>
          <div className="td-answers">
            <div className="opts">
              {q.answers.map((a, i) => (
                <button key={a} type="button" className={`td-opt ${q.picked === "ABCD"[i] ? "picked" : ""}`}>
                  <span className="key">{"ABCD"[i]}</span>{a}
                </button>
              ))}
              <button type="button" className="td-opt dont-know"><CircleHelp/>I don&rsquo;t know</button>
            </div>
            <ConfidencePicker picked={conf} onPick={(i) => { setConf(i); setTimeout(() => go(nextScreen), 350); }}/>
          </div>
        </div>
      </div>
      <div className="td-flow-foot">
        <span className="hint"><span className="td-kbd">A</span>–<span className="td-kbd">D</span> to answer <span style={{margin:"0 6px",color:"#bdb3ae"}}>·</span> <span className="td-kbd">1</span>–<span className="td-kbd">3</span> for how sure</span>
      </div>
    </div>
  );
}

/* ---------- Dashboard screens ---------- */
const DASH: Record<string, {date: string; title: string}> = {
  "4.1": {date: "TUESDAY 3 NOVEMBER", title: "Good morning, Amaka"},
  "4.1b": {date: "TUESDAY 3 NOVEMBER", title: "Good morning, Amaka"},
  "4.2": {date: "TUESDAY 3 NOVEMBER", title: "Good afternoon, Amaka"},
  "4.3": {date: "TUESDAY 3 NOVEMBER", title: "Good morning, Amaka"},
  "4.4": {date: "TUESDAY 3 NOVEMBER", title: "Good morning, Amaka"},
  "4.8": {date: "TUESDAY 3 NOVEMBER", title: "Good evening, Amaka"},
};

function Dashboard({screen, go, overlay, offline = false, lowData = false, liveLearner, todayData}: {screen: string; go: Go; overlay?: ReactNode; offline?: boolean; lowData?: boolean; liveLearner?: LiveLearner; todayData?: TodayData}) {
  const router = useRouter();
  const L = liveLearner ?? LEARNER;
  const firstName = L.name.split(" ")[0];
  const [greeting, setGreeting] = useState("Good morning");
  const [dateStr, setDateStr] = useState("");
  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
    setDateStr(now.toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long"}).toUpperCase());
  }, []);
  const d = DASH[screen] ? {...DASH[screen], date: dateStr, title: `${greeting}, ${firstName}`} : {date: dateStr, title: `${greeting}, ${firstName}`};
  const bell = (
    <button type="button" className="td-icon-btn" style={{position:"relative"}} onClick={() => go("4.6")} aria-label="Notifications">
      <Bell/><span className="badge" style={{position:"absolute",top:-4,right:-4,minWidth:18,height:18,padding:"0 5px",borderRadius:999,background:"var(--td-amber)",color:"#fff",fontSize:11,fontWeight:700,lineHeight:"18px",display:"inline-flex",alignItems:"center",justifyContent:"center"}}>1</span>
    </button>
  );

  if (screen === "4.1" || screen === "4.1b") {
    const partway = screen === "4.1b";
    return (
      <div className={`td td-shell${lowData ? " low-data-mode" : ""}`}>
        <Sidebar go={go} activeNav="today" mapBeforeCheck learner={L}/>
        <main className="td-workspace">
          <PageHead {...d} bell={<>{lowData ? <span className="td-low-data-pill"><WifiOff size={14}/>Low-data mode on</span> : null}{bell}</>}/>
          <div className="td-columns">
            <div className="td-col">
              {partway ? (
                <section className="td-start-card" aria-label="Continue your check">
                  {lowData ? <div className="art low-data-art"><Target size={40}/></div> : <img className="art" src="/artwork/illustration-start-check.png" alt=""/>}
                  <div className="txt">
                    <span className="tag">4 OF 12 ANSWERED</span>
                    <h2>Pick up where you left off</h2>
                    <p>You&rsquo;re part way through your first check. We&rsquo;ll start at the exact question where you stopped.</p>
                    <div className="actions"><button type="button" className="td-pill white" onClick={() => go("3.9")}>Continue my first check</button></div>
                  </div>
                </section>
              ) : (
                <section className="td-start-card" aria-label="Start your first check">
                  <img className="art" src="/artwork/illustration-start-check.png" alt=""/>
                  <div className="txt">
                    <span className="tag">FIRST STEP</span>
                    <h2>Let’s find your starting point</h2>
                    <p>A short Maths check, about 10 to 15 minutes. No grades and no rankings.</p>
                    <div className="actions"><button type="button" className="td-pill white" onClick={() => go("3.1")}>Start my first check</button></div>
                  </div>
                </section>
              )}
              <TrackCards go={go}/>
            </div>
            <div className="td-col right">
              <WeekCard count={partway ? "1" : "0"} lessons={partway ? "1 lesson" : "0 lessons"}/>
              <MapCard go={go} highlight="foundation"/>
              <LearningList go={go} title="What your check will look at" sub="12 quick questions across your three tracks"/>
            </div>
          </div>
          {overlay}
        </main>
      </div>
    );
  }

  if (screen === "4.2") {
    return (
      <div className={`td td-shell${offline ? " offline-mode" : ""}`}>
        <Sidebar go={go} activeNav="today" learner={L}/>
        <main className={`td-workspace${offline ? " offline-view" : ""}`}>
          {offline ? <div className="td-state-banner"><WifiOff size={16}/>Offline. Everything you do is saved on this device.</div> : null}
          <PageHead {...d} bell={bell}/>
          <div className="td-columns">
            <div className="td-col">
              <PlanCard go={go} topicName={todayData?.next_topic?.name}/>
              <section aria-label="Also today" style={{display:"flex",flexDirection:"column",gap:16}}>
                <div className="td-label-row"><b>Also today</b><span className="spacer"/><span>0 of 3 lessons done</span></div>
                <AlsoCards variant="mid"/>
              </section>
            </div>
            <div className="td-col right">
              <WeekCard count="0" lessons="0 lessons" todayIdx={2}/>
              <MapCard go={go} highlight="foundation"/>
              <LearningList go={go} title="Your learning list" sub="6 topics to learn. Next: Add & subtract integers"/>
            </div>
          </div>
          {overlay}
        </main>
      </div>
    );
  }

  if (screen === "4.3" || screen === "4.4") {
    const unsure = screen === "4.4";
    return (
      <div className="td td-shell">
        <Sidebar go={go} activeNav="today" learner={L}/>
        <main className="td-workspace">
          <PageHead {...d} bell={bell}/>
          <div className="td-columns">
            <div className="td-col">
              <TopicPicker variant={unsure ? "unsure" : "topic"}/>
              <PlanCard go={go} variant={unsure ? "unsure" : "quick"}/>
            </div>
            <div className="td-col right">
              <WeekCard count="0" lessons="0 lessons" todayIdx={2}/>
              <MapCard go={go} highlight="class"/>
              <LearningList go={go}/>
            </div>
          </div>
          {overlay}
        </main>
      </div>
    );
  }

  if (screen === "4.8") {
    return (
      <div className="td td-shell">
        <Sidebar go={go} activeNav="today" learner={L}/>
        <main className="td-workspace">
          <PageHead {...d} bell={bell}/>
          <div className="td-columns">
            <div className="td-col">
              <DoneCard/>
              <section aria-label="Today's plan" style={{display:"flex",flexDirection:"column",gap:16}}>
                <div className="td-label-row"><b>Today’s plan</b><span className="spacer"/><button type="button" className="link" onClick={() => {}}>3 of 3 lessons done</button></div>
                <AlsoCards variant="done"/>
              </section>
              <button type="button" className="td-term-report-card" onClick={()=>router.push("/me?s=7.17")}>
                <span className="td-term-report-icon"><FileText/></span><span><b>Your first term report is ready</b><small>See your map and what changed this term</small></span><ChevronRight/>
              </button>
            </div>
            <div className="td-col right">
              <WeekCard count="3" lessons="3 lessons" todayIdx={2}/>
              <MapCard go={go} highlight="stretch"/>
              <LearningList go={go} title="What changed today" sub="2 blocks moved up · 1 quick check locked in"/>
            </div>
          </div>
          {overlay}
        </main>
      </div>
    );
  }

  return null;
}

export function TodayScreens({screen, go, track, offline = false, lowData = false, todayData, profile}: {screen: string; go: Go; track?: string; offline?: boolean; lowData?: boolean; todayData?: TodayData; profile?: WhatOpexaKnows}) {
  const liveLearner = profile ? {
    name: profile.profile.full_name,
    sub: `${profile.profile.class}${profile.profile.school_name ? " · " + profile.profile.school_name : ""}`,
    initials: profile.profile.full_name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase(),
  } : undefined;

  if (["4.9", "4.10", "4.11", "4.12", "4.13", "4.14"].includes(screen)) {
    const learner = ["4.9", "4.10", "4.11"].includes(screen) ? "Tobi" : "Amaka";
    return <QuickCheck go={go} screen={screen} learner={learner}/>;
  }
  const overlays: Record<string, {base: string; node: ReactNode}> = {
    "4.5": {base: "4.2", node: <WhyPanel go={go}/>},
    "4.6": {base: "4.2", node: <NotificationsPanel go={go}/>},
    "4.7": {base: "4.1b", node: <TrackInfoDialog go={go} track={track}/>},
  };
  const o = overlays[screen];
  if (o) return <Dashboard screen={o.base} go={go} overlay={o.node} offline={offline} lowData={lowData} liveLearner={liveLearner} todayData={todayData}/>;
  return <Dashboard screen={screen} go={go} offline={offline} lowData={lowData} liveLearner={liveLearner} todayData={todayData}/>;
}
