"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Blocks, Check, CheckCircle2, CircleHelp, Clock3, Eye, Lightbulb, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { AuthScreen } from "@/components/auth-layout";

type CheckScreen = Extract<AuthScreen, `3.${string}`>;
type Outcome = "building" | "practice" | "uncertain";

const choiceAnswers = ["x = 7", "x = 17", "x = −7", "x = 5"];
const workingAnswers = ["Took 9 away from both sides", "Added 9 to both sides", "Divided both sides by 2 first"];

export function FirstCheckScreens({ screen, go, onPause, saveWarning = false }: { screen: CheckScreen; go: (screen: AuthScreen) => void; onPause?: (screen: CheckScreen) => void; saveWarning?: boolean }) {
  const [answer, setAnswer] = useState("");
  const [numberAnswer, setNumberAnswer] = useState("");
  const [confidence, setConfidence] = useState("Fairly sure");
  const [working, setWorking] = useState("3 take away 9 is 6, so 2x = −6 and x = −3");
  const [steps, setSteps] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState("5");
  const [outcome, setOutcome] = useState<Outcome>("building");
  const [breakOpen, setBreakOpen] = useState(false);

  const showBreak = () => { setBreakOpen(true); };
  const continueBreak = () => { setBreakOpen(false); if (screen === "3.17") go("3.5"); };
  const takeBreak = () => { setBreakOpen(false); onPause?.(screen); go("4.1b"); };
  const nextConfidence = () => { setOutcome(confidence === "Guessing" ? "uncertain" : "building"); go("3.4"); };
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") { event.preventDefault(); showBreak(); }
    if (event.target instanceof HTMLElement && event.target.closest("button") && event.key === "Enter") return;
    const key = event.key.toLowerCase();
    const choiceIndex = /^[a-d]$/.test(key) ? key.charCodeAt(0) - 97 : -1;
    if ((screen === "3.2" || screen === "3.3") && choiceIndex >= 0) {
      event.preventDefault();
      const value = choiceAnswers[choiceIndex];
      if (value) { setAnswer(value); if (screen === "3.2") go("3.3"); }
    } else if (screen === "3.3" && /^[1-3]$/.test(key)) {
      event.preventDefault(); setConfidence(["Guessing", "Fairly sure", "Very sure"][Number(key) - 1]);
    } else if (screen === "3.4" && choiceIndex >= 0) {
      event.preventDefault();
      if (choiceIndex < 3) go("3.5"); else { setOutcome("uncertain"); go("3.8"); }
    } else if (screen === "3.5" && key === "enter") {
      event.preventDefault(); setOutcome(["-6", "−6"].includes(numberAnswer.trim()) ? "building" : "practice"); go("3.6");
    } else if (key === "enter") {
      const next: Partial<Record<AuthScreen, AuthScreen>> = {
        "3.1":"3.2", "3.8":"3.9", "3.9":"3.10", "3.10":"3.11", "3.11":"3.12", "3.12":"3.13",
        "3.13": outcome === "building" ? "3.14a" : outcome === "practice" ? "3.14b" : "3.14c",
        "3.14a":"3.15a", "3.14b":"3.15", "3.14c":"3.15c", "3.15a":"3.16", "3.15":"3.16", "3.15c":"3.16c",
      };
      const destination = next[screen];
      if (destination) { event.preventDefault(); go(destination); }
    }
  };

  const isBreakOpen = screen === "3.17" || breakOpen;
  const questionScreen = screen === "3.17" ? "3.5" : screen;
  const count = ({"3.1":0,"3.2":1,"3.3":1,"3.4":2,"3.5":3,"3.6":3,"3.7":4,"3.8":4,"3.9":5,"3.10":5,"3.11":6,"3.12":7,"3.13":8,"3.14a":9,"3.14b":9,"3.14c":9,"3.15a":10,"3.15":10,"3.15c":10,"3.16":11,"3.16c":11,"3.17":3} as Record<string, number>)[screen] ?? 0;
  const progress = Math.min(100, Math.round(count / 11 * 100));
  const minutes = screen === "3.1" ? "ABOUT 10 TO 15 MINUTES" : screen === "3.2" || screen === "3.3" ? "ABOUT 5 MIN LEFT" : screen === "3.4" || screen === "3.5" || screen === "3.6" || screen === "3.7" ? "ABOUT 3 MIN LEFT" : screen === "3.8" || screen === "3.9" || screen === "3.10" || screen === "3.11" || screen === "3.12" ? "ABOUT 2 MIN LEFT" : screen.startsWith("3.14") || screen.startsWith("3.15") || screen.startsWith("3.16") ? "ALMOST DONE" : "ABOUT 1 MIN LEFT";
  const isQuestion = ["3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9", "3.10", "3.11", "3.12", "3.13", "3.17"].includes(screen);

  const confidencePicker = () => <div className="check-confidence"><div className="check-confidence-heading"><b>How sure are you?</b><small>Pick one to go on</small></div><div className="check-confidence-options">{["Guessing", "Fairly sure", "Very sure"].map((item) => <Button key={item} variant="outline" className={confidence === item ? "confidence-option active" : "confidence-option"} onClick={() => setConfidence(item)}><span className="confidence-bars"><i/><i/><i/></span>{item}</Button>)}</div></div>;
  const questionCard = (question: string) => <div className="question-card">{question}</div>;
  const optionList = (items: string[], selected: string, choose: (value: string) => void) => <div className="check-options">{items.map((item, i) => <Button key={item} variant="outline" className={`check-option${selected === item ? " selected" : ""}`} onClick={() => choose(item)}><span className="option-letter">{String.fromCharCode(65 + i)}</span>{item}</Button>)}</div>;
  const mainAction = (label: string, onClick: () => void, disabled = false) => <Button className="primary check-main-action" disabled={disabled} onClick={onClick}>{label}</Button>;
  const hint = <div className="check-key-hint"><kbd>A</kbd>–<kbd>D</kbd> to answer <span>·</span> <kbd>1</kbd>–<kbd>3</kbd> for how sure</div>;

  const renderContent = () => {
    if (questionScreen === "3.1") return <div className="check-intro"><div className="intro-blocks" aria-hidden="true"><Blocks/></div><h1>Your first Maths check</h1><p>We’ll start at JSS2 level and look for where your blocks are solid and where one might be missing.</p><Card className="intro-points"><div><Clock3/>About 10 to 15 minutes</div><div><Check/>No grades and no rankings. We won’t mark each answer.</div><div><CircleHelp/>“I don’t know” is a fine answer</div><div><RotateCw/>Stop anytime with the X. Your answers are saved.</div></Card></div>;
    if (questionScreen === "3.2" || questionScreen === "3.3") return <div className="check-question-layout"><div className="question-side">{questionCard("Solve x + 5 = 12")}</div><div className="answer-side"><p className="check-note"><CircleHelp/> We don’t mark answers as you go. Your map comes at the end.</p>{optionList(choiceAnswers, answer, (value) => { setAnswer(value); go("3.3"); })}<Button variant="outline" className="check-option unsure-option" onClick={() => { setOutcome("uncertain"); go("3.8"); }}><CircleHelp/>I don’t know</Button>{screen === "3.3" && <>{confidencePicker()}{mainAction("Continue", nextConfidence)}</>}</div></div>;
    if (questionScreen === "3.4") return <div className="check-question-layout"><div className="question-side"><div className="prompt-label">SHOW YOUR WORKING<small>There’s no wrong answer here. It shows us how you think.</small></div>{questionCard("For 2x + 9 = 3, what did you do first?")}</div><div className="answer-side check-method-options">{optionList(workingAnswers, "", () => go("3.5"))}<Button variant="outline" className="check-option unsure-option" onClick={() => { setOutcome("uncertain"); go("3.8"); }}><CircleHelp/>I’m not sure</Button></div></div>;
    if (questionScreen === "3.5" || questionScreen === "3.6") return <div className="check-question-layout"><div className="question-side"><div className="prompt-label">SHOW YOUR WORKING<small>There’s no wrong answer here. It shows us how you think.</small></div>{questionCard("What is 3 − 9?")}</div><div className="answer-side">{screen === "3.5" ? <><Input className="number-input" aria-label="Your answer" placeholder="Type your answer" value={numberAnswer} onChange={(e) => setNumberAnswer(e.target.value)}/><div className="number-pad">{["1","2","3","4","5","6","7","8","9","±","0","⌫"].map((key) => <Button key={key} variant="outline" onClick={() => setNumberAnswer(key === "⌫" ? numberAnswer.slice(0,-1) : key === "±" ? (numberAnswer.startsWith("-") ? numberAnswer.slice(1) : `-${numberAnswer}`) : numberAnswer + key)}>{key}</Button>)}</div><Button variant="outline" className="check-option unsure-option" onClick={() => { setOutcome("uncertain"); go("3.8"); }}><CircleHelp/>I don’t know</Button></> : <><Input className="number-input" aria-label="Your answer" value={numberAnswer} onChange={(e) => setNumberAnswer(e.target.value)}/><Button variant="link" className="change-answer" onClick={() => go("3.5")}>Change my answer</Button><Button variant="outline" className="check-option unsure-option" onClick={() => { setOutcome("uncertain"); go("3.8"); }}><CircleHelp/>I don’t know</Button>{confidencePicker()}</>}{screen === "3.5" ? <div className="question-footer"><span>Type with your keyboard · <kbd>−</kbd> for negative · <kbd>Enter</kbd> when done</span>{mainAction("Done", () => { setOutcome(numberAnswer.trim() === "-6" ? "building" : "practice"); go("3.6"); })}</div> : mainAction("Continue", () => go("3.7"))}</div></div>;
    if (questionScreen === "3.7") return <div className="working-entry"><div><div className="prompt-label">SHOW YOUR WORKING</div><h1>How did you get x = −3?</h1></div><div className="working-input"><p>There’s no wrong answer here. A few words is plenty, or skip it.</p><textarea maxLength={200} value={working} onChange={(e) => setWorking(e.target.value)} aria-label="Show your working"/><small>{working.length}/200</small></div><div className="working-actions"><Button variant="link" className="text-link" onClick={() => go("3.8")}>Skip</Button>{mainAction("Send", () => go("3.8"))}</div></div>;
    if (questionScreen === "3.8" || questionScreen === "3.9") return <div className="interstitial"><span className="interstitial-icon">{questionScreen === "3.8" ? <Eye/> : <RotateCw/>}</span><h1>{questionScreen === "3.8" ? "We’re not sure yet" : "One more, to be fair to you"}</h1><p>{questionScreen === "3.8" ? "That one looked tricky, and there are a few possible reasons. Let’s check one more thing." : "You said you were guessing, so we won’t read too much into that. Let’s check one more thing."}</p>{mainAction("Next", () => go(questionScreen === "3.8" ? "3.9" : "3.10"))}</div>;
    if (questionScreen === "3.10") return <div className="result-review"><h1>We think we’ve found it</h1><div className="result-columns"><Card className="can-do-card"><b>● &nbsp;What you can already do</b><p>Solve one-step equations like x + 5 = 12</p><p>Solve two-step equations like 3x − 4 = 11</p><p>Solve two-step equations with a negative answer</p><div className="what-we-saw"><b><Eye/> &nbsp;What we saw</b><p>› On “What is 3 − 9?” you answered 5 (guessing).</p><p>› You worked out 3 − 9 as 6.</p><p>› −3 − 5: you answered 5.</p><p>› 4 − 10: you answered 5.</p></div></Card><Card className="best-guess-card"><small>OUR BEST GUESS</small><b>Taking away into negative numbers</b><p>This is the block underneath. Fixing it should make “What is 3 − 9?” easier too.</p><span>◉ How sure we are: Moderate</span><small>Most of your answers point this way, but not all.</small><Button className="primary" onClick={() => go("3.11")}>Let’s fix it</Button></Card></div></div>;
    if (questionScreen === "3.11") return <div className="quick-fix"><div className="quick-copy"><div className="prompt-label">QUICK FIX</div><h1>Taking away into negative numbers</h1><p>When you take away more than you have, you go below zero. On a number line, taking away means moving left.</p><Card className="number-line-card"><b>Start at 3. Take away 9 by moving 9 steps left.</b><div className="number-line"><div className="line-track"/><div className="line-markers">{Array.from({length:21},(_,i)=>i-10).map(n=><span key={n} className={(n === 3 ? "start " : "")+(steps > 0 && n === 3-steps ? "current" : "")}>{n}</span>)}</div></div><div className="number-line-actions"><Button variant="secondary" onClick={() => setSteps(n => Math.min(9,n+1))}>Left <ArrowLeft/></Button><Button variant="secondary" onClick={() => setSteps(n => Math.max(0,n-1))}>Right <ArrowRight/></Button><small>Steps moved: {steps} of 9</small></div></Card></div><div className="worked-example"><Card><b>WORKED EXAMPLE</b><p>3 − 9: start at 3.</p><p>Move 9 steps to the left: 2, 1, 0, −1, −2, −3, −4, −5, −6.</p><p>You land on −6, so 3 − 9 = −6.</p></Card><div className="tip"><Lightbulb/> Try it yourself. Let’s do 5 more times and see what you learn.</div>{mainAction("Try one", () => go("3.12"))}</div></div>;
    if (questionScreen === "3.12") return <div className="your-turn"><div><div className="prompt-label">QUICK FIX · YOUR TURN</div><h1>Your turn: what is 2 − 7?</h1></div><div className="practice-answer"><Input aria-label="Your answer" value={practiceAnswer} onChange={e => setPracticeAnswer(e.target.value)}/>{practiceAnswer !== "-5" && <div className="feedback"><Lightbulb/><b>Not quite, and that’s fine.</b><span>Start at 2 and move 7 left: 1, 0, −1, −2, −3, −4, −5. So 2 − 7 = −5.</span></div>}{mainAction("Next", () => go("3.13"))}</div></div>;
    if (questionScreen === "3.13") return <div className="interstitial"><span className="interstitial-icon"><RotateCw/></span><h1>Two fresh questions</h1><p>Now try two new questions on the same block, on your own.</p>{mainAction("Let’s go", () => go(outcome === "building" ? "3.14a" : outcome === "practice" ? "3.14b" : "3.14c"))}</div>;
    if (questionScreen.startsWith("3.14")) {
      const title = questionScreen === "3.14a" ? "That block is building" : questionScreen === "3.14b" ? "This block needs a bit more time" : "We’re not sure yet";
      const description = questionScreen === "3.14a" ? "You did the fresh questions on your own. Now one back at your class level." : questionScreen === "3.14b" ? "That’s normal. It goes first in your plan, and we’ll come back to it with more practice." : "Your answers point different ways, so we won’t guess. We’ll check again next time you practise.";
      return <div className="interstitial"><span className="interstitial-icon">{questionScreen === "3.14c" ? <Eye/> : <CheckCircle2/>}</span><h1>{title}</h1><p>{description}</p>{mainAction("Next", () => go(questionScreen === "3.14a" ? "3.15a" : questionScreen === "3.14b" ? "3.15" : "3.15c"))}</div>;
    }
    if (questionScreen.startsWith("3.15")) return <div className="map-ready"><Blocks className="map-ready-icon"/><h1>Your map is ready</h1><p>Thanks, Amaka. Here’s what today showed.</p><div className="map-ready-cards"><Card className="can-do-card"><b>● &nbsp;What you can do</b><p>Solve one-step equations like x + 5 = 12</p><p>Solve two-step equations like 3x − 4 = 11</p><p>Solve two-step equations with a negative answer</p></Card><Card><b>BLOCK TO BUILD FIRST</b><h2>Taking away into negative numbers</h2><p>{questionScreen === "3.15a" ? "It goes first in your plan, with more practice. Your answer was right, but a step in your working went wrong, so we checked that step." : questionScreen === "3.15c" ? "You really did two fresh questions on your own. A bit more practice will lock it in." : "We’ll keep practising this block and check in again."}</p></Card></div>{mainAction("See my map", () => go(questionScreen === "3.15c" ? "3.16c" : "3.16"))}</div>;
    if (questionScreen === "3.16" || questionScreen === "3.16c") return <LearningMap uncertain={questionScreen === "3.16c"} onDone={() => go("4.2")}/>;
    return null;
  };

  return <main className={`first-check-shell h-screen max-h-screen${saveWarning ? " has-save-warning" : ""}`} onKeyDown={onKeyDown} tabIndex={0}>
    <header className="first-check-topbar"><Button variant="ghost" size="icon" aria-label="Take a break" onClick={showBreak}><X/></Button>{screen !== "3.1" && <div className="check-progress"><b>{minutes}</b><div><i style={{width:`${progress}%`}}/></div></div>}</header>
    {saveWarning ? <div className="first-check-save-banner"><span>⚠</span>We couldn’t save on this device. Your progress will be lost when you close OpexA. Private browsing or a full device can cause this.</div> : null}
    <section className={`first-check-body${screen === "3.1" ? " intro-body" : ""}`}>{renderContent()}</section>
    <footer className="first-check-footer">{isQuestion ? hint : <span><kbd>ENTER</kbd> to continue <kbd>ESC</kbd> to take a break</span>}{screen === "3.1" && mainAction("Let’s start", () => go("3.2"))}</footer>
    <Dialog open={isBreakOpen} onOpenChange={(open) => { if (!open) continueBreak(); else setBreakOpen(true); }}><DialogContent className="break-dialog" showCloseButton={false}><DialogHeader><DialogTitle>Take a break?</DialogTitle><DialogDescription>Your answers are saved on this device. You can pick up from this exact question later.</DialogDescription></DialogHeader><DialogFooter className="break-actions"><Button variant="secondary" onClick={takeBreak}>Take a break</Button><Button className="primary" onClick={continueBreak}>Keep going</Button></DialogFooter></DialogContent></Dialog>
  </main>;
}

export function LearningMap({ uncertain, onDone }: { uncertain: boolean; onDone: () => void }) {
  const blocks = ["Harder equations", "Word problems", "Expanding brackets", "Two-step equations", "Substituting", "Simplifying", "One-step equations", "Add & subtract integers", "Negative numbers"];
  return <div className="learning-map"><h1>Here’s your map, Amaka</h1><div className="map-layout"><div className="map-blocks"><span className="stretch-label">STRETCH</span><div className="stretch-block">?</div><small>Simultaneous equations</small><div className="class-map"><b>YOUR CLASS</b><div className="block-row">{blocks.slice(0,4).map((block,i)=><div key={block} className={i===3?"map-block solid":"map-block unknown"}>{i===3?<Blocks/>:"?"}<small>{block}</small></div>)}</div></div><div className="foundations-map"><b>FOUNDATIONS</b><div className="block-row">{blocks.slice(4).map((block,i)=><div key={block} className={`map-block ${i===2?"map-block solid":i===3?"map-block focus":"map-block unknown"}`}>{i===2?<Blocks/>:i===3?"•••":"?"}<small>{block}</small></div>)}</div></div><div className="map-legend"><span>□ Not checked yet</span><span>▰ Building</span><span>■ Solid</span><span>▧ Not sure yet</span></div></div><aside className="map-notes"><Card><b>● &nbsp;Here’s what you can already do</b><p>Solve one-step equations like x + 5 = 12</p><p>Solve two-step equations like 3x − 4 = 11</p><p>Solve two-step equations with a negative answer</p></Card><Card className="best-guess-card">{uncertain?<><small>NOT SURE YET</small><p>We’ll check again next time.</p></>:<><small>BUILD NEXT</small><h2>Add & subtract integers</h2><p>Fixing this helps with multiply & divide integers, simplifying and one-step equations.</p></>}</Card></aside></div><div className="map-bottom-actions"><Button variant="link" className="text-link">{uncertain?"See what to learn":"Send to my teacher"}</Button><Button className="primary" onClick={onDone}>See my full map</Button></div></div>;
}
