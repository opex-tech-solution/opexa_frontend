"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {
  ArrowRight, Bell, BookOpen, Check, ChevronRight, CircleHelp, House, Info,
  LifeBuoy, ListOrdered, Lock, Map as MapIcon, Play, Star, TrendingUp, X,
} from "lucide-react";
import {useAppGo} from "@/lib/use-app-go";
import { EdgeFailureCard } from "@/components/edge-error-screen";
import {useAuth} from "@/lib/auth-context";
import {api} from "@/lib/api";
import type {WhatOpexaKnows, LearningMap} from "@/lib/types";

/* ================= Shell ================= */

const LEARNER = {name: "Amaka Obi", sub: "JSS2 · Government Secondary School, Garki", initials: "AO"};
const LEARNER_SS1 = {name: "Tobi Adeyemi", sub: "SS1 · Government Secondary School, Garki", initials: "TA"};

function Sidebar({go, learner}: {go: (s: string, param?: string) => void; learner: typeof LEARNER}) {
  const nav = [
    {key: "today", label: "Today", icon: House},
    {key: "map", label: "Map", icon: MapIcon},
    {key: "readiness", label: "Readiness", icon: TrendingUp},
  ];
  const bottom = [
    {key: "notifications", label: "Notifications", icon: Bell, badge: 1},
    {key: "help", label: "Help", icon: LifeBuoy},
  ];
  const item = (it: {key: string; label: string; icon: typeof House; badge?: number}) => (
    <button key={it.key} type="button" className={`td-nav-item ${it.key === "map" ? "current" : ""}`} aria-current={it.key === "map" ? "page" : undefined}
      onClick={() => {
        if (it.key === "map") go("3.16");
        else if (it.key === "notifications") go("4.6");
        else if (it.key === "help") go("7.15");
        else if (it.key === "readiness") go("7.1");
        else go("4.2");
      }}>
      <it.icon/><span className="lbl">{it.label}</span>{it.badge ? <span className="badge">{it.badge}</span> : null}
    </button>
  );
  return (
    <aside className="td-sidebar">
      <div className="td-brand"><img src="/images/opexa-wordmark-white.svg" alt="OpexA"/></div>
      <nav className="td-nav" aria-label="Main">{nav.map(item)}</nav>
      <div className="td-nav-sep"/>
      <nav className="td-nav" aria-label="More">{bottom.map(item)}</nav>
      <div className="td-spacer"/>
      <button type="button" className="td-profile" onClick={() => go("7.5")}>
        <span className="avatar">{learner.initials}</span>
        <span className="txt"><b>{learner.name}</b><small>{learner.sub}</small></span>
      </button>
    </aside>
  );
}

/* ================= Bricks ================= */

type BrickState = "unchecked" | "building" | "solid" | "mastered" | "locked" | "unsure";
const GLYPHS: Record<BrickState, string> = {unchecked: "?", building: "", solid: "", mastered: "", locked: "", unsure: "•••"};

function brickInner(state: BrickState) {
  if (GLYPHS[state]) return GLYPHS[state];
  if (state === "mastered") return <Star fill="currentColor" strokeWidth={0}/>;
  if (state === "locked") return <Lock fill="currentColor" strokeWidth={0}/>;
  if (state === "solid") return <span style={{width: "55%", height: "55%", borderRadius: "50%", background: "rgba(255,255,255,.28)", display: "block"}}/>;
  return null;
}

function Brick({state, size, extra}: {state: BrickState; size: "sm" | "topic" | "tile" | "wall" | "hero" | "tour" | "tourcell"; extra?: string}) {
  const cls = size === "sm" ? "sm" : size === "tour" || size === "tourcell" ? `mp-tour-brick ${size === "tourcell" ? "tourcell" : ""}` : `mp-brick-${size}`;
  return (
    <span className={`td-brick mp-brick ${cls} s-${state} ${extra ?? ""}`} aria-hidden>
      <span className="glyph">{brickInner(state)}</span>
    </span>
  );
}

/* ================= Wall data ================= */

type B = {n: string; s?: BrickState; next?: boolean; inferred?: boolean};
type Band = {over: string; note: string; kind: "stretch" | "class" | "found"; rows: B[][]};

const SS1_FOUND_ROWS: B[][] = [
  [{n: "Harder equations"}, {n: "Word problems"}, {n: "Expanding brackets"}],
  [{n: "Substituting"}, {n: "Two-step equations"}, {n: "Multiply & divide integers"}],
  [{n: "Simplifying"}, {n: "One-step equations"}, {n: "Add & subtract integers"}],
  [{n: "Negative numbers"}, {n: "Order of operations"}, {n: "Letters for numbers"}],
  [{n: "Whole numbers"}],
];

function applyRows(rows: B[][], states: Record<string, BrickState>, next?: string): B[][] {
  return rows.map((row) => row.map((b) => ({...b, s: states[b.n] ?? b.s ?? "unchecked", next: b.n === next})));
}

const JSS2_ROWS = {
  stretch: [[{n: "Simultaneous equations"}]],
  klass: [
    [{n: "Harder equations"}, {n: "Word problems"}, {n: "Expanding brackets"}],
    [{n: "Two-step equations"}],
  ],
  found: [
    [{n: "Substituting"}, {n: "Multiply & divide integers"}, {n: "Simplifying"}],
    [{n: "One-step equations"}, {n: "Add & subtract integers"}, {n: "Negative numbers"}],
    [{n: "Order of operations"}, {n: "Letters for numbers"}, {n: "Whole numbers"}],
  ],
};

function jss2Bands(states: Record<string, BrickState>, next?: string, inferred: string[] = []): Band[] {
  const mark = (rows: B[][]) => applyRows(rows, states, next).map((row) => row.map((b) => ({...b, inferred: inferred.includes(b.n)})));
  return [
    {over: "STRETCH", note: "Blocks above your class", kind: "stretch", rows: mark(JSS2_ROWS.stretch)},
    {over: "YOUR CLASS", note: "JSS2 blocks", kind: "class", rows: mark(JSS2_ROWS.klass)},
    {over: "FOUNDATIONS", note: "Blocks from earlier years", kind: "found", rows: mark(JSS2_ROWS.found)},
  ];
}

function ss1Bands(states: Record<string, BrickState>, next?: string): Band[] {
  return [
    {over: "STRETCH", note: "Blocks above your class", kind: "stretch", rows: applyRows(JSS2_ROWS.stretch, states, next)},
    {over: "FOUNDATIONS", note: "Blocks from earlier years", kind: "found", rows: applyRows(SS1_FOUND_ROWS, states, next)},
  ];
}

function BandRows({rows}: {rows: B[][]}) {
  return (
    <div className="mp-band-rows">
      {rows.map((row, ri) => (
        <div key={ri} className="mp-band-row">
          {row.map((b) => (
            <div key={b.n} className={`mp-brick-wrap ${b.next ? "next" : ""} ${b.inferred ? "inferred" : ""}`}>
              <Brick state={b.s ?? "unchecked"} size="wall"/>
              <span className="mp-brick-label">{b.n}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Wall({bands}: {bands: Band[]}) {
  return (
    <div className="mp-wall" role="img" aria-label="Learning map wall">
      <div className="pattern" aria-hidden/>
      {bands.map((band) => band.kind === "class" ? (
        <div key={band.over} className="mp-class-band">
          <div className="mp-band-head"><span className="over">{band.over}</span><span className="note">{band.note}</span></div>
          <BandRows rows={band.rows}/>
        </div>
      ) : (
        <section key={band.over} className="mp-band">
          <div className="mp-band-head"><span className="over">{band.over}</span><span className="note">{band.note}</span></div>
          <BandRows rows={band.rows}/>
        </section>
      ))}
      <div className="mp-ground">
        <div className="line"/>
        <span className="cap">Your foundations start here</span>
      </div>
    </div>
  );
}

/* ================= Right column ================= */

function Legend() {
  const items: [BrickState, string][] = [
    ["unchecked", "Not checked yet"],
    ["building", "Building"],
    ["solid", "Solid"],
    ["mastered", "Mastered"],
    ["locked", "Locked in"],
    ["unsure", "Not sure yet"],
  ];
  return (
    <section className="mp-card mp-legend" aria-label="Brick legend">
      <p className="td-overline">What the bricks mean</p>
      <div className="grid">
        {items.map(([s, label]) => (
          <div key={label} className="item">
            <Brick state={s} size="sm"/>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <span className="badge"><CircleHelp/>Shown through a harder question</span>
    </section>
  );
}

function TopicsCard({title, rows}: {title: string; rows: {n: string; s: BrickState; status: string}[]}) {
  return (
    <section className="mp-card mp-topics" aria-label={title}>
      <p className="thead">{title}</p>
      {rows.map((r) => (
        <button key={r.n} type="button" className="row">
          <Brick state={r.s} size="topic"/>
          <span className="txt"><b>{r.n}</b><small>{r.status}</small></span>
          <ChevronRight size={18} style={{color: "#4a4a55", flex: "none"}}/>
        </button>
      ))}
      <p className="foot">Based on the Nigerian national curriculum.</p>
    </section>
  );
}

function LearningListCard({sub, onOpen}: {sub: string; onOpen: () => void}) {
  return (
    <button type="button" className="td-list-card" onClick={onOpen}>
      <span className="icon-tile"><ListOrdered/></span>
      <span className="txt"><b>Your learning list</b><small>{sub}</small></span>
      <ChevronRight className="chev"/>
    </button>
  );
}

function NextBlockCard({over, name, state, body, buttons, hideBrick}: {
  over: string; name: string; state: BrickState; body: string;
  buttons: React.ReactNode; hideBrick?: boolean;
}) {
  return (
    <section className="mp-next" aria-label="Next block">
      <p className="over">{over}</p>
      <div className="head">
        {hideBrick ? null : <span className="tile"><Brick state={state} size="tile"/></span>}
        <h3>{name}</h3>
      </div>
      <p className="body">{body}</p>
      <div className="buttons">{buttons}</div>
    </section>
  );
}

function ChangesCard({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <section className="mp-card" aria-label="Changes">
      <p className="cap">{title}</p>
      {children}
    </section>
  );
}

function MoveRow({from, to, name, status}: {from: BrickState; to: BrickState; name: string; status: string}) {
  return (
    <div className="mp-move">
      <Brick state={from} size="tile"/>
      <ArrowRight className="arrow"/>
      <Brick state={to} size="tile"/>
      <span className="txt"><b>{name}</b><small>{status}</small></span>
    </div>
  );
}

/* ---------- Right columns per screen ---------- */

function RightBefore({to}: {to: (v: string) => void}) {
  return (
    <div className="mp-right">
      <NextBlockCard over="First step" name="Do your first check" state="unchecked" hideBrick
        body="Your blocks fill in once you've done a short Maths check."
        buttons={<button type="button" className="td-pill white" onClick={() => to("/check?new=1")}>Start my first check</button>} />
      <Legend/>
    </div>
  );
}

function RightAfterJss2({to}: {to: (v: string) => void}) {
  return (
    <div className="mp-right">
      <LearningListCard sub="6 topics to learn. Next: Add & subtract integers" onOpen={() => to("5.6")}/>
      <NextBlockCard over="Build next" name="Add & subtract integers" state="building"
        body="Fixing this makes multiply & divide integers, simplifying and one-step equations easier."
        buttons={<>
          <button type="button" className="td-pill white" onClick={() => to("/lesson?s=6.1")}>Start</button>
          <button type="button" className="why" onClick={() => to("/today/why")}><CircleHelp size={16}/>Why this block?</button>
        </>} />
      <ChangesCard title="Nothing has moved yet">
        <p className="sub">Finish a Foundation lesson and you&rsquo;ll see your wall grow here.</p>
      </ChangesCard>
      <Legend/>
      <TopicsCard title="Your JSS2 topics" rows={[
        {n: "Expressions and brackets", s: "unchecked", status: "Not checked yet"},
        {n: "Linear equations", s: "solid", status: "In place"},
        {n: "Substitution", s: "unchecked", status: "Not checked yet"},
      ]}/>
    </div>
  );
}

function RightUnsureJss2({to}: {to: (v: string) => void}) {
  return (
    <div className="mp-right">
      <LearningListCard sub="5 topics to learn. Next: Letters for numbers" onOpen={() => to("5.6")}/>
      <NextBlockCard over="Not sure yet" name="Letters for numbers" state="unsure"
        body="Your answers pointed different ways. Three quick questions will help us be fair to you."
        buttons={<button type="button" className="td-pill white" onClick={() => to("/check?new=1")}>One more look</button>} />
      <ChangesCard title="Nothing has moved yet">
        <p className="sub">Finish a Foundation lesson and you&rsquo;ll see your wall grow here.</p>
      </ChangesCard>
      <Legend/>
      <TopicsCard title="Your JSS2 topics" rows={[
        {n: "Expressions and brackets", s: "unchecked", status: "Not checked yet"},
        {n: "Linear equations", s: "solid", status: "1 of 2 blocks solid"},
        {n: "Substitution", s: "unchecked", status: "Not checked yet"},
      ]}/>
    </div>
  );
}

function RightMasteredSs1({to}: {to: (v: string) => void}) {
  return (
    <div className="mp-right">
      <LearningListCard sub="4 topics to learn. Next: Simplifying" onOpen={() => to("5.6")}/>
      <NextBlockCard over="Next block" name="Harder equations" state="unchecked"
        body="Looking good so far. One lesson will make this Solid."
        buttons={<button type="button" className="td-pill white" onClick={() => to("/lesson?s=6.1")}>Start</button>} />
      <ChangesCard title="Since your first check: 1 block moved up">
        <MoveRow from="solid" to="mastered" name="One-step equations" status="is now Mastered"/>
      </ChangesCard>
      <Legend/>
      <TopicsCard title="Your SS1 topics" rows={[
        {n: "Simultaneous linear equations", s: "unchecked", status: "Not checked yet"},
        {n: "Word problems into equations", s: "unchecked", status: "Not checked yet"},
        {n: "Linear equations", s: "solid", status: "In place"},
      ]}/>
    </div>
  );
}

function RightFirstCheckSs1({to}: {to: (v: string) => void}) {
  return (
    <div className="mp-right">
      <LearningListCard sub="4 topics to learn. Next: Simplifying" onOpen={() => to("5.6")}/>
      <ChangesCard title="Your wall right after your first check">
        <p className="sub">3 November. Switch to Now to see what you&rsquo;ve built since.</p>
      </ChangesCard>
      <Legend/>
      <TopicsCard title="Your SS1 topics" rows={[
        {n: "Simultaneous linear equations", s: "unchecked", status: "Not checked yet"},
        {n: "Word problems into equations", s: "unchecked", status: "Not checked yet"},
        {n: "Linear equations", s: "solid", status: "In place"},
      ]}/>
    </div>
  );
}

/* ================= Controls ================= */

function Seg({options, value, onPick}: {options: string[]; value: number; onPick?: (i: number) => void}) {
  return (
    <div className="mp-seg" role="tablist">
      {options.map((o, i) => (
        <button key={o} type="button" role="tab" aria-selected={i === value} className={i === value ? "on" : ""} onClick={() => onPick?.(i)}>
          {o}
        </button>
      ))}
    </div>
  );
}

const SUBJECTS = ["Maths", "English · Soon", "Physics · Soon"];
const WHENS = ["Now", "After my first check"];

function MapControls({when, whenIndex = 0, onSubject, onWhen}: {when?: boolean; whenIndex?: number; onSubject?: (i: number) => void; onWhen?: (i: number) => void}) {
  return (
    <div className="mp-controls">
      <Seg options={SUBJECTS} value={0} onPick={onSubject}/>
      {when ? <Seg options={WHENS} value={whenIndex} onPick={onWhen}/> : null}
    </div>
  );
}

/* ================= Panels (5.5-5.7) ================= */

const JOURNEY = ["Checked", "Taught", "Practised", "Solid", "Mastered", "Locked in"];

function Journey({doneThrough, note1, note2}: {doneThrough: number; note1: string; note2: string}) {
  // doneThrough: index of current step (steps before it are done)
  const fillPct = `${(doneThrough / (JOURNEY.length - 1)) * 100}%`;
  return (
    <div className="mp-journey">
      <div className="steps">
        <div className="fill" style={{width: fillPct}}/>
        {JOURNEY.map((label, i) => (
          <div key={label} className={`step ${i < doneThrough ? "done" : i === doneThrough ? "now" : ""}`}>
            <span className="dot">{i < doneThrough ? <Check/> : i === doneThrough ? <Play size={11} fill="currentColor"/> : null}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="jnotes">
        <p className="note"><ChevronRight size={14}/>{note1}</p>
        <p className="note"><ChevronRight size={14}/>{note2}</p>
      </div>
    </div>
  );
}

function PanelShell({title, onClose, children}: {title: string; onClose: () => void; children: React.ReactNode}) {
  return (
    <aside className="mp-panel" aria-label={title}>
      <div className="p-head">
        <button type="button" className="td-icon-btn" onClick={onClose} aria-label="Close panel"><X/></button>
        <h2>{title}</h2>
      </div>
      <div className="p-body">{children}</div>
    </aside>
  );
}

function BlockHead({name, sub, state}: {name: string; sub: string; state: BrickState}) {
  return (
    <div className="block-head">
      <Brick state={state} size="hero"/>
      <div className="txt"><h3>{name}</h3><p>{sub}</p></div>
    </div>
  );
}

function RelSection({title, rows}: {title: string; rows: {n: string; s: BrickState}[]}) {
  return (
    <section>
      <p className="p-sec" style={{marginBottom: 8}}>{title}</p>
      <div style={{display: "flex", flexDirection: "column", gap: 8}}>
        {rows.map((r) => (
          <div key={r.n} className="rel-row">
            <Brick state={r.s} size="topic"/>
            <span className="txt"><b>{r.n}</b></span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PanelBuilding({to}: {to: (v: string) => void}) {
  return (
    <PanelShell title="Add & subtract integers" onClose={() => to("5.2")}>
      <BlockHead name="Adding and subtracting integers" sub="Adding and taking away when negative numbers are involved" state="building"/>
      <section className="p-card">
        <p className="cap">Building</p>
        <p className="body">This is the block to build. You&rsquo;re working on it.</p>
        <button type="button" className="p-pill" onClick={() => to("/today/why")}><CircleHelp/>Why this block?</button>
      </section>
      <section className="p-card">
        <p className="cap">Where this block is</p>
        <Journey doneThrough={1} note1="Next: Teach me, then a lesson." note2="Next lesson starts: try it first."/>
      </section>
      <div className="p-cta">
        <button type="button" className="td-pill primary" onClick={() => to("/lesson?s=6.12")}>Teach me this topic<Play/></button>
      </div>
      <section>
        <p className="p-sec" style={{marginBottom: 8}}>What shows this</p>
        <div className="p-card evidence">
          <div className="erow"><Check/><span className="txt"><p>2x + 9 = 3: you answered x = 3 (fairly sure).</p><small>From your first check</small></span></div>
          <div className="erow"><Check/><span className="txt"><p>What is 3 − 9? You answered 6 (fairly sure).</p><small>From your first check</small></span></div>
          <div className="erow"><Check/><span className="txt"><p>−3 − 5: you answered −2 (fairly sure).</p><small>From your first check</small></span></div>
        </div>
      </section>
      <RelSection title="Needs" rows={[{n: "Negative numbers", s: "solid"}, {n: "Whole numbers", s: "unchecked"}]}/>
      <RelSection title="Unlocks" rows={[{n: "Multiply & divide integers", s: "unchecked"}, {n: "Simplifying", s: "unchecked"}, {n: "One-step equations", s: "solid"}]}/>
    </PanelShell>
  );
}

function PanelMastered({to}: {to: (v: string) => void}) {
  return (
    <PanelShell title="One-step equations" onClose={() => to("5.3")}>
      <BlockHead name="One-step equations" sub="Undoing one step to find x" state="mastered"/>
      <section className="p-card">
        <p className="cap">Mastered</p>
        <p className="body">You can do this in varied questions and new kinds of problems. A quick check is due on day 8.</p>
      </section>
      <section className="p-card">
        <p className="cap">Where this block is</p>
        <Journey doneThrough={4} note1="Next: a quick check a week after Mastered (due day 8) locks it in." note2="Next lesson starts: try it first."/>
      </section>
      <div className="p-cta">
        <button type="button" className="p-pill" style={{alignSelf: "stretch", justifyContent: "center"}} onClick={() => to("/lesson?s=6.12")}>Go over the teaching<Play/></button>
      </div>
      <section>
        <p className="p-sec" style={{marginBottom: 8}}>What shows this</p>
        <div className="p-card evidence">
          <div className="erow"><Check/><span className="txt"><p>You solved 3x − 4 = 11, which needs this block.</p><small>Shown through a harder question</small></span></div>
          <div className="erow"><Check/><span className="txt"><p>You solved 2x + 9 = 3, which needs this block.</p><small>Shown through a harder question</small></span></div>
        </div>
      </section>
      <RelSection title="Needs" rows={[{n: "Letters for numbers", s: "unchecked"}, {n: "Add & subtract integers", s: "solid"}]}/>
      <RelSection title="Unlocks" rows={[{n: "Two-step equations", s: "solid"}, {n: "Harder equations", s: "unchecked"}]}/>
    </PanelShell>
  );
}

function PanelList({to}: {to: (v: string) => void}) {
  const foundations = [
    {n: "Add & subtract integers", s: "building" as BrickState, sub: "Start here · About 5 min", current: true},
    {n: "Multiply & divide integers", s: "unchecked" as BrickState, sub: "About 5 min", current: false},
    {n: "Simplifying", s: "unchecked" as BrickState, sub: "About 5 min", current: false},
    {n: "Substituting", s: "unchecked" as BrickState, sub: "About 5 min", current: false},
  ];
  const klass = [
    {n: "Expanding brackets", s: "unchecked" as BrickState, sub: "About 5 min", current: false},
    {n: "Harder equations", s: "unchecked" as BrickState, sub: "About 5 min", current: false},
  ];
  const Row = ({r}: {r: typeof foundations[number]}) => (
    <button type="button" className={`mp-ll-row ${r.current ? "current" : ""}`} onClick={() => to("5.5")}>
      <Brick state={r.s} size="topic"/>
      <span className="txt"><b>{r.n}</b><small>{r.sub}</small></span>
      <span className="learn">Learn</span>
    </button>
  );
  return (
    <PanelShell title="Your learning list" onClose={() => to("5.2")}>
      <div className="mp-ll-intro">
        <p>These are the topics your check showed you need, and the ones that build on them, in the best order to learn them: foundations first, because each one holds up the next.</p>
        <p className="muted">Each topic starts with a short lesson that teaches it, with Listen if you want it read to you. Then you practise.</p>
      </div>
      <div>
        <div className="mp-ll-sec"><b>Foundations</b><span>From earlier years</span></div>
        <div style={{display: "flex", flexDirection: "column", gap: 8, marginTop: 8}}>{foundations.map((r) => <Row key={r.n} r={r}/>)}</div>
      </div>
      <div>
        <div className="mp-ll-sec"><b>Your class</b><span>JSS2</span></div>
        <div style={{display: "flex", flexDirection: "column", gap: 8, marginTop: 8}}>{klass.map((r) => <Row key={r.n} r={r}/>)}</div>
      </div>
      <div>
        <div className="mp-ll-sec"><b>Stretch</b><span>When you&rsquo;re ready</span></div>
        <p className="mp-ll-note">Simultaneous equations opens once your class blocks are Solid.</p>
      </div>
    </PanelShell>
  );
}

function PanelLessons({to}: {to: (v: string) => void}) {
  return (
    <PanelShell title="Lessons" onClose={() => to("5.2")}>
      <div className="p-card mp-lessons-empty">
        <span className="tile"><BookOpen/></span>
        <h3>Lessons are coming soon</h3>
        <p>Your first lesson on substituting will be here soon. The quick fix you did in your check is a good start.</p>
      </div>
    </PanelShell>
  );
}

/* ================= Dialogs (5.8-5.9) ================= */

function TourIllus({page}: {page: number}) {
  if (page === 0) {
    const cells: [BrickState, string][] = [
      ["unchecked", "Not checked yet"], ["unsure", "Not sure yet"], ["building", "Building"],
      ["solid", "Solid"], ["mastered", "Mastered"], ["locked", "Locked in"],
    ];
    return (
      <div className="mp-tour-illus">
        <div className="mp-tour-grid">
          {cells.map(([s, label]) => <div key={label} className="mp-tour-cell"><Brick state={s} size="tourcell"/><span>{label}</span></div>)}
        </div>
      </div>
    );
  }
  if (page === 1) {
    return (
      <div className="mp-tour-illus">
        <div className="mp-tour-row"><span className="tlabel">Stretch</span><Brick state="unchecked" size="tour"/></div>
        <div className="mp-tour-row" style={{padding: "8px 10px", borderRadius: 12, background: "rgba(255,255,255,.1)"}}>
          <span className="tlabel amber">Your class</span>
          <Brick state="building" size="tour"/><Brick state="unchecked" size="tour"/>
        </div>
        <div className="mp-tour-row"><span className="tlabel">Foundations</span><Brick state="solid" size="tour"/><Brick state="solid" size="tour"/><Brick state="mastered" size="tour"/></div>
      </div>
    );
  }
  const rows: [BrickState, string, string][] = [
    ["building", "Building", "You&rsquo;re working on it in lessons."],
    ["solid", "Solid", "3 of 4 new questions right on your own."],
    ["mastered", "Mastered", "On another day, with varied questions and a new kind of problem."],
    ["locked", "Locked in", "Still there a week later."],
  ];
  return (
    <div className="mp-tour-illus">
      {rows.map(([s, label, cap]) => (
        <div key={label} className="mp-tour-row" style={{alignItems: "flex-start"}}>
          <Brick state={s} size="tour"/>
          <span style={{display: "flex", flexDirection: "column", gap: 2, minWidth: 0}}>
            <span style={{fontSize: 12, fontWeight: 700, color: "#fff"}}>{label}</span>
            <span className="mp-tour-cap">{cap}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const TOUR = [
  {over: "How your map works · 1 of 3", title: "Every block is a brick", body: "Each brick is one Maths skill. Its look tells you how sure we are that you can do it.", buttons: ["Skip", "Next"]},
  {over: "How your map works · 2 of 3", title: "Your wall has three levels", body: "Foundations from earlier years sit at the bottom. Strong foundations hold up your class topics, and Stretch sits on top.", buttons: ["Skip", "Next"]},
  {over: "How your map works · 3 of 3", title: "How a brick moves up", body: "Lessons move bricks up. Nothing ever moves down because of one bad day.", buttons: ["Got it"]},
];

function TourDialog({page, onNav, onClose}: {page: number; onNav: (p: number) => void; onClose: () => void}) {
  const t = TOUR[page];
  return (
    <div className="mp-scrim" role="dialog" aria-modal="true" aria-label="How your map works">
      <div className="mp-dialog">
        <p className="over">{t.over}</p>
        <h2>{t.title}</h2>
        <TourIllus page={page}/>
        <p className="body">{t.body}</p>
        <div className="actions">
          <div className="steps">{TOUR.map((_, i) => <i key={i} className={i === page ? "on" : ""}/>)}</div>
          <span className="spacer"/>
          {t.buttons.includes("Skip") ? <button type="button" className="td-pill soft" onClick={onClose}>Skip</button> : null}
          {t.buttons.includes("Next") ? <button type="button" className="td-pill primary" onClick={() => onNav(page + 1)}>Next</button>
            : <button type="button" className="td-pill primary" onClick={onClose}>Got it</button>}
        </div>
      </div>
    </div>
  );
}

function SubjectDialog({subject, onClose}: {subject: string; onClose: () => void}) {
  return (
    <div className="mp-scrim" role="dialog" aria-modal="true" aria-label="Subject coming soon">
      <div className="mp-dialog">
        <span className="tile-float"><BookOpen/></span>
        <h2>{subject} is coming soon</h2>
        <p className="body">Reading, grammar and writing will get a short check and their own blocks, just like Maths. For now, OpexA covers Maths only.</p>
        <div className="actions">
          <span className="spacer"/>
          <button type="button" className="td-pill primary" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
}

/* ================= Screens ================= */

export type MapView = "5.1" | "5.2" | "5.3" | "5.3b" | "5.4" | "5.5" | "5.5b" | "5.6" | "5.7" | "5.8a" | "5.8b" | "5.8c" | "5.9";

interface ViewCfg {
  layout: "jss2" | "ss1";
  states: Record<string, BrickState>;
  inferred?: string[];
  next?: string;
  summary: string;
  muted?: boolean;
  when?: boolean;
  whenIndex?: number;
  right: (to: (v: string) => void) => React.ReactNode;
}

const VIEWS: Record<string, ViewCfg> = {
  "5.1": {layout: "jss2", states: {}, summary: "Your number and algebra blocks. Foundations sit at the bottom.", muted: true, right: (to) => <RightBefore to={to}/>},
  "5.2": {layout: "jss2", states: {"Two-step equations": "solid", "One-step equations": "solid", "Negative numbers": "solid", "Letters for numbers": "solid", "Add & subtract integers": "building"}, inferred: ["Letters for numbers"], next: "Add & subtract integers", summary: "4 solid · 1 building · 9 not checked yet", when: true, right: (to) => <RightAfterJss2 to={to}/>},
  "5.3": {layout: "ss1", states: {"One-step equations": "mastered", "Two-step equations": "solid", "Simplifying": "solid", "Add & subtract integers": "solid"}, next: "Harder equations", summary: "1 mastered · 3 solid · 10 not checked yet", when: true, right: (to) => <RightMasteredSs1 to={to}/>},
  "5.3b": {layout: "ss1", states: {"One-step equations": "solid", "Two-step equations": "solid", "Simplifying": "solid", "Add & subtract integers": "solid"}, summary: "4 solid · 10 not checked yet", when: true, whenIndex: 1, right: (to) => <RightFirstCheckSs1 to={to}/>},
  "5.4": {layout: "jss2", states: {"One-step equations": "solid", "Letters for numbers": "unsure"}, next: "Letters for numbers", summary: "1 solid · 1 not sure yet · 12 not checked yet", when: true, right: (to) => <RightUnsureJss2 to={to}/>},
};

const PANELS: Record<string, {title: string; layout: "jss2" | "ss1"; summary: string; whenIndex?: number; render: (to: (v: string) => void) => React.ReactNode}> = {
  "5.5": {title: "Add & subtract integers", layout: "jss2", summary: "4 solid · 1 building · 9 not checked yet", render: (to) => <PanelBuilding to={to}/>},
  "5.5b": {title: "One-step equations", layout: "ss1", summary: "1 mastered · 3 solid · 10 not checked yet", render: (to) => <PanelMastered to={to}/>},
  "5.6": {title: "Your learning list", layout: "jss2", summary: "4 solid · 1 building · 9 not checked yet", render: (to) => <PanelList to={to}/>},
  "5.7": {title: "Lessons", layout: "jss2", summary: "4 solid · 1 building · 9 not checked yet", render: (to) => <PanelLessons to={to}/>},
};

export function MapScreens({view}: {view: MapView}) {
  const router = useRouter();
  const appGo = useAppGo();
  const go = (s: string, param?: string) => appGo(s as never, param);
  const to = (v: string) => {
    if (v.startsWith("/")) router.push(v);
    else router.push(v === "5.2" ? "/map" : `/map?view=${v}`);
  };

  const {user} = useAuth();
  const [profile, setProfile] = useState<WhatOpexaKnows | null>(null);
  const [liveMap, setLiveMap] = useState<LearningMap | null>(null);
  useEffect(() => {
    if (!user) return;
    api.get<WhatOpexaKnows>(`/v1/learners/${user.user_id}/what-opexa-knows`).then(setProfile).catch(() => {});
    api.get<LearningMap>(`/v1/learners/${user.user_id}/map`).then(setLiveMap).catch(() => {});
  }, [user]);

  const isPanel = view in PANELS;
  const isTour = view === "5.8a" || view === "5.8b" || view === "5.8c";
  const isSubject = view === "5.9";

  // Resolve base map config (dialogs/panels overlay or replace the right column)
  let cfg: ViewCfg;
  let panel: (typeof PANELS)[string] | null = null;
  let subject = "English";
  if (isPanel) {
    panel = PANELS[view];
    cfg = view === "5.5b" ? VIEWS["5.3"] : VIEWS["5.2"];
  } else if (isTour || isSubject) {
    cfg = VIEWS["5.2"];
    subject = isSubject ? "English" : "English";
  } else {
    cfg = VIEWS[view] ?? VIEWS["5.2"];
  }

  const statusToBrick: Record<string, BrickState> = {
    locked: "locked", available: "unchecked", in_progress: "building", completed: "solid", mastered: "mastered",
  };
  let liveStates: Record<string, BrickState> | null = null;
  let liveNext: string | undefined;
  if (liveMap) {
    liveStates = {};
    for (const stream of liveMap.streams) {
      for (const block of stream.blocks) {
        for (const topic of block.topics) {
          liveStates[topic.name] = statusToBrick[topic.status] ?? "unchecked";
          if (!liveNext && (topic.status === "in_progress" || topic.status === "available")) {
            liveNext = topic.name;
          }
        }
      }
    }
  }
  const effectiveStates = liveStates ?? cfg.states;
  const effectiveNext = liveNext ?? cfg.next;
  const bands = cfg.layout === "ss1"
    ? ss1Bands(effectiveStates, effectiveNext)
    : jss2Bands(effectiveStates, effectiveNext, cfg.inferred);
  const liveLearner = profile ? {
    name: profile.profile.full_name,
    sub: `${profile.profile.class}${profile.profile.school_name ? " · " + profile.profile.school_name : ""}`,
    initials: profile.profile.full_name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase(),
  } : null;
  const learner = liveLearner ?? (cfg.layout === "ss1" ? LEARNER_SS1 : LEARNER);
  const summary = panel ? panel.summary : cfg.summary;
  const whenIndex = panel?.whenIndex ?? cfg.whenIndex ?? 0;

  return (
    <div className="td td-shell">
      <Sidebar go={go} learner={learner}/>
      <main className="td-workspace mp-workspace">
        <div className="mp-head-row">
          <div><h1 className="mp-title">Map</h1></div>
          <MapControls when={cfg.when} whenIndex={whenIndex}
            onSubject={(i) => { if (i > 0) to("5.9"); }}
            onWhen={(i) => {
              if (i === 0) to(cfg.layout === "ss1" ? "5.3" : "5.2");
              else to("5.3b");
            }}/>
        </div>
        <div className="mp-summary">
          <span className={`counts ${cfg.muted && !panel ? "muted" : ""}`}>{summary}</span>
          {cfg.muted && !panel ? null : <button type="button" className="link" onClick={() => to("5.8a")}><Info/>How your map works</button>}
        </div>
        {panel ? (
          <div className="mp-panel-layout">
            <Wall bands={bands}/>
            {panel.render(to)}
          </div>
        ) : (
          <div className="mp-columns">
            <Wall bands={bands}/>
            {cfg.right(to)}
          </div>
        )}
      </main>
      {isTour ? <TourDialog page={view === "5.8a" ? 0 : view === "5.8b" ? 1 : 2} onNav={(p) => to(["5.8a", "5.8b", "5.8c"][p])} onClose={() => to("5.2")}/> : null}
      {isSubject ? <SubjectDialog subject={subject} onClose={() => to("5.2")}/> : null}
    </div>
  );
}

export function MapLoadErrorScreen() {
  const router = useRouter();
  const go = (s: string) => router.push(s === "4.2" ? "/today" : "/map");
  return <div className="td td-shell"><Sidebar go={go} learner={LEARNER}/><main className="td-workspace mp-workspace mp-error-view"><h1 className="mp-title">Map</h1><div className="mp-error-card"><EdgeFailureCard kind="load" onRetry={()=>window.location.reload()} onDismiss={()=>router.push("/today")}/></div></main></div>;
}
