"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Blocks, Check, Home, LockKeyhole, UserRound, Eye, Clock3, CircleHelp, RotateCcw, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthScreen } from "@/components/auth-layout";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { SessionUser } from "@/lib/types";

type Path = "school" | "home" | null;
const classes = ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"];
const subjects = ["Mathematics", "English", "Physics"];

const ssGet = (k: string) => (typeof window !== "undefined" ? sessionStorage.getItem(k) ?? "" : "");
const ssClear = (...keys: string[]) =>
  typeof window !== "undefined" && keys.forEach((k) => sessionStorage.removeItem(k));

export function OnboardingScreens({ screen, go, path, setPath }: {
  screen: AuthScreen;
  go: (screen: AuthScreen) => void;
  path: Path;
  setPath: (path: Path) => void;
}) {
  const { setUser } = useAuth();
  const router = useRouter();

  const [selectedPath, setSelectedPath] = useState<Path>(path);
  const [className, setClassName] = useState("JSS2");
  const [enjoy, setEnjoy] = useState(["Mathematics"]);
  const [tough, setTough] = useState<string[]>([]);
  const [inviting, setInviting] = useState(false);
  const [invited, setInvited] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [showCodeHelp, setShowCodeHelp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [nickName, setNickName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = (value: string, list: string[], setList: (values: string[]) => void) =>
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const next = () => {
    if (screen === "2.1") { if (!selectedPath) return; setPath(selectedPath); go(selectedPath === "school" ? "2.2" : "2.3"); }
    else if (screen === "2.2") go("2.4");
    else if (screen === "2.3" || screen === "2.4") go("2.5");
    else if (screen === "2.5") go("2.7");
    else if (screen === "2.6") go("2.7");
    else go("2.7");
  };

  const back = () => {
    if (screen === "2.1") go("1.5");
    else if (screen === "2.2") go("2.1");
    else if (screen === "2.3") go("2.1");
    else if (screen === "2.4") go("2.2");
    else if (screen === "2.5") go(path === "school" ? "2.4" : "2.3");
    else if (screen === "2.6") go("2.5");
    else go("2.6");
  };

  const handleCreateAccount = async () => {
    const phone = ssGet("opexa:auth:phone");
    const password = ssGet("opexa:signup:password");
    if (!phone || !password) { setError("Session expired. Please start again."); go("1.4"); return; }
    setLoading(true); setError("");
    try {
      const data = await api.post<SessionUser>("/v1/auth/signup", {
        phone,
        password,
        full_name: fullName || "Learner",
        nick_name: nickName || fullName.split(" ")[0] || "Learner",
        school_class: className,
        enjoyed_subject: enjoy,
        tough_subject: tough,
        school_name: "",
      });
      ssClear("opexa:auth:phone", "opexa:signup:password", "opexa:auth:otp");
      setUser(data);
      router.push("/today");
    } catch (err: any) {
      setError(err.status === 409 ? "An account with that number already exists." : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const progressStep = ({"2.1":1,"2.2":2,"2.3":2,"2.4":3,"2.5":4,"2.6":4,"2.7":5} as Record<string,number>)[screen];
  const progress = () => <div className="onboarding-top"><Button variant="link" className="text-link" onClick={back}>Back ←</Button><div className="stepper" aria-label="Setup progress">{[1,2,3,4,5].map((n)=><span key={n} className={n < progressStep ? "done" : n === progressStep ? "current" : ""}>{n < progressStep ? <Check/> : n}</span>)}<b>{({"2.1":"HOW YOU LEARN","2.2":"SCHOOL CODE","2.3":"ABOUT YOU","2.4":"ABOUT YOU","2.5":"SHARING","2.6":"SHARING","2.7":"READY"} as Record<string,string>)[screen]}</b></div></div>;
  const pill = (value: string, active: boolean, onClick: () => void) => <Button key={value} type="button" variant="outline" className={`choice-pill${active ? " selected" : ""}`} onClick={onClick}>{active && <Check/>}{value}</Button>;
  const footer = (label = "Continue", disabled = false) => <div className="onboarding-footer"><Button className="primary" disabled={disabled} onClick={next}>{label}</Button></div>;
  const subjectPills = (items: string[], selected: string[], setSelected: (values: string[]) => void) => <div className="choice-row">{items.map(item => pill(item, selected.includes(item), () => toggle(item, selected, setSelected)))}</div>;

  return <div className="onboarding-content">
    {progress()}
    {screen === "2.1" && <div className="onboarding-form"><h1>How do you learn?</h1><p className="sub">This decides how you sign in. You can use OpexA either way.</p><div className="path-options">
      <button className={`path-option${selectedPath === "school" ? " selected" : ""}`} onClick={()=>setSelectedPath("school")}><i><Building2/></i><span><b>Through my school</b><small>Sign in with the code your school gave you</small></span><em>{selectedPath === "school" && <Check/>}</em></button>
      <button className={`path-option${selectedPath === "home" ? " selected" : ""}`} onClick={()=>setSelectedPath("home")}><i><Home/></i><span><b>I learn at home</b><small>Create an account with your phone number</small></span><em>{selectedPath === "home" && <Check/>}</em></button>
    </div><div className="onboarding-lower"><span>Already have an account? <Button variant="link" className="text-link" onClick={()=>go("1.2")}>Log in</Button></span>{footer("Continue",!selectedPath)}</div></div>}
    {screen === "2.2" && <div className="onboarding-form"><h1>Enter your school code</h1><p className="sub">Your school gives every learner a sign-in code. It&rsquo;s on the card from your teacher.</p><Label className="field"><span>School sign-in code</span><Input placeholder="OPX-000-000"/></Label><small className="hint">Letters and numbers, like OPX-123-456.</small>{showCodeHelp && <p className="code-help" role="status">Ask your class teacher or school office to print a new sign-in card. Your code is unique to you.</p>}<div className="onboarding-lower"><span>Lost your card? <Button variant="link" className="text-link" onClick={()=>setShowCodeHelp(v=>!v)}>{showCodeHelp ? "Hide help" : "Get help"}</Button></span>{footer()}</div></div>}
    {(screen === "2.3" || screen === "2.4") && <div className="onboarding-form profile-form"><h1>About you</h1><p className="sub">{screen === "2.3" ? "This helps OpexA talk to you and start at the right level." : "We got your name and class from your school."}</p>
      {screen === "2.4" && <div className="school-match"><Check/><span><b>Amaka Obi</b><small>JSS2 · Government Secondary School, Garki</small></span></div>}
      {screen === "2.3" && <div className="two-fields"><Label className="field"><span>Your full name</span><Input placeholder="Your full name" value={fullName} onChange={e=>setFullName(e.target.value)}/></Label><Label className="field"><span>What should we call you?</span><Input placeholder="First name or nickname" value={nickName} onChange={e=>setNickName(e.target.value)}/><small className="hint">A first name or nickname is fine.</small></Label></div>}
      {screen === "2.4" && <div className="two-fields"><Label className="field"><span>What should we call you?</span><Input placeholder="Amaka" value={nickName} onChange={e=>setNickName(e.target.value)}/><small className="hint">A first name or nickname is fine.</small></Label><Label className="field"><span>School system</span><select className="auth-select" defaultValue="Nigerian national curriculum"><option>Nigerian national curriculum</option><option>Other</option></select></Label></div>}
      {screen === "2.3" && <Label className="field"><span>School system</span><select className="auth-select" defaultValue="Nigerian national curriculum"><option>Nigerian national curriculum</option><option>Other</option></select></Label>}
      <Label className="field"><span>Class</span></Label><div className="choice-row class-row">{classes.map(value=>pill(value,className===value,()=>setClassName(value)))}</div>
      <Label className="field subjects-label"><span>Subjects you enjoy <small>(optional)</small></span></Label>{subjectPills(subjects,enjoy,setEnjoy)}
      <Label className="field subjects-label"><span>Subjects you find tough <small>(optional)</small></span><select className="auth-select" value={tough.join(",")} onChange={e=>setTough(e.target.value ? e.target.value.split(",") : [])}><option value="">Choose subjects</option>{subjects.map(s=><option key={s} value={s}>{s}</option>)}</select><small className="hint">No judgement. It helps us know where to start.</small></Label>{footer()}</div>}
    {screen === "2.5" && <div className="onboarding-form privacy-form"><h1>Your data and who sees it</h1><p className="sub">{path === "school" ? "You learn through your school, so here is who can see your progress." : "You learn at home, so you decide who sees your progress."}</p><div className="privacy-list">{(path === "school" ? [[Eye,"Your teacher and school can see your progress, so they can help you."],[LockKeyhole,"Other learners never see your answers or your blocks."],[UserRound,"You can see everything OpexA knows about you in Me."]] as const : [[LockKeyhole,"Your progress is private to you."],[UserRound,"If you add a Guardian, they can see your progress and help you."],[Eye,"You can see everything OpexA knows about you in Me."]] as const).map(([Icon,text],i)=><div key={i}><Icon/><span>{text}</span></div>)}</div>{path === "home" && <div className="guardian-card"><b>Add a Guardian <small>(optional)</small></b><p>A parent, guardian or tutor who helps you learn. You can also use OpexA completely on your own.</p><Button variant="secondary" className="guardian-action" onClick={()=>go("2.6")}>Add a Guardian <UserRound/></Button></div>}{footer(path === "home" ? "Continue on my own" : "Continue")}</div>}
    {screen === "2.6" && <div className="onboarding-form privacy-form"><h1>Your data and who sees it</h1><p className="sub">You learn at home, so you decide who sees your progress.</p><div className="privacy-list"><div><LockKeyhole/><span>Your progress is private to you.</span></div><div><UserRound/><span>If you add a Guardian, they can see your progress and help you.</span></div><div><Eye/><span>You can see everything OpexA knows about you in Me.</span></div></div>
      {!inviting && !invited && <div className="guardian-card"><b>Add a Guardian <small>(optional)</small></b><p>A parent, guardian or tutor who helps you learn. You can also use OpexA completely on your own.</p><Button variant="secondary" className="guardian-action" onClick={()=>setInviting(true)}>Add a Guardian <UserRound/></Button></div>}
      {inviting && !invited && <div className="guardian-card"><b>Add a Guardian <small>(optional)</small></b><p>A parent, guardian or tutor who helps you learn. You can also use OpexA completely on your own.</p><Label className="field"><span>Their name</span><Input value={guardianName} onChange={e=>setGuardianName(e.target.value)} placeholder="Their name"/></Label><Label className="field"><span>Their phone number</span><div className="phone-row"><div className="dial"><i>▏▏</i> +234</div><Input placeholder="803 111 2222" inputMode="tel"/></div></Label><Button variant="secondary" className="guardian-action" onClick={()=>setInvited(true)}>Invite them</Button></div>}
      {invited && <div className="guardian-card invite-ready"><b><Hourglass/> Invite ready</b><p>{guardianName || "Guardian"} · +234 803 111 2222</p><small>We&rsquo;ll text them an invite when you finish. Nothing is shared until they accept.</small><Button variant="link" className="text-link" onClick={()=>setInvited(false)}>Remove</Button></div>}
      {footer(invited ? "Continue" : "Continue on my own")}</div>}
    {screen === "2.7" && <div className="onboarding-form ready-form"><div className="block-mark"><Blocks/></div><h1>Let&rsquo;s find out where your blocks are</h1><p className="sub">Next is a short Maths check.</p><div className="ready-card"><div><Clock3/><span>About 10 to 15 minutes</span></div><div><Check/><span>No grades and no rankings</span></div><div><CircleHelp/><span>&ldquo;I don&rsquo;t know&rdquo; is a fine answer</span></div><div><RotateCcw/><span>Stop anytime and pick up where you left off</span></div></div>
      {error && <p style={{color:"var(--color-error,#e74c3c)",fontSize:14,marginBottom:8}}>{error}</p>}
      <div className="ready-actions"><Button variant="link" className="text-link" disabled={loading} onClick={()=>{if(!loading){handleCreateAccount().then(()=>router.push("/today")).catch(()=>{});}}} >I&rsquo;ll do it later</Button><Button className="primary" disabled={loading} onClick={handleCreateAccount}>{loading ? "Creating account…" : "Start my first check"}</Button></div></div>}
  </div>;
}
