"use client";

import {useEffect, useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import Image from "next/image";
import {ArrowRight, Bell, BookOpen, Check, ChevronRight, CircleHelp, Eye, FileText, GraduationCap, House, Info, LifeBuoy, LockKeyhole, Map as MapIcon, Moon, Pencil, Search, ShieldCheck, Sparkles, Sun, TrendingUp, UserRound, X} from "lucide-react";
import { EdgeFailureCard } from "@/components/edge-error-screen";
import { APPEARANCE_KEY, LOW_DATA_KEY, setAppearance as applyAppearance, setLowData as saveLowData } from "@/lib/preferences";
import {useAuth} from "@/lib/auth-context";
import {api} from "@/lib/api";
import type {WhatOpexaKnows} from "@/lib/types";

type Screen = "7.1"|"7.2"|"7.3"|"7.4"|"7.5"|"7.6"|"7.6b"|"7.7"|"7.8"|"7.8b"|"7.9"|"7.10"|"7.11"|"7.12"|"7.13"|"7.14"|"7.14b"|"7.15"|"7.15b"|"7.16"|"7.17"|"7.18"|"7.19"|"7.20"|"7.21";
const SCREENS = new Set<Screen>(["7.1","7.2","7.3","7.4","7.5","7.6","7.6b","7.7","7.8","7.8b","7.9","7.10","7.11","7.12","7.13","7.14","7.14b","7.15","7.15b","7.16","7.17","7.18","7.19","7.20","7.21"]);
const STUDENT = {name:"Amaka Obi", initials:"AO", year:"JSS2B", school:"Government Secondary School, Garki"};
const STREAMS = [
  {name:"Business", subjects:"Financial Accounting · Economics · Commerce", count:4, total:12, icon:BookOpen},
  {name:"Humanities", subjects:"Geography · Economics", count:4, total:10, icon:GraduationCap},
  {name:"Science", subjects:"Physics · Chemistry · Further Mathematics", count:4, total:14, icon:Sparkles},
];
const BLOCKS = ["Whole numbers","Negative numbers","Order of operations","Letters for numbers","One-step equations","Add & subtract integers","Multiply & divide integers","Simplifying","Two-step equations","Word problems","Fractions","Decimals","Ratio","Algebra"];

export function ReadinessScreens({section}:{section:"readiness"|"me"|"help"}) {
  const params = useSearchParams();
  const router = useRouter();
  const {user} = useAuth();
  const [profile, setProfile] = useState<WhatOpexaKnows | null>(null);
  useEffect(() => {
    if (!user) return;
    api.get<WhatOpexaKnows>(`/v1/learners/${user.user_id}/what-opexa-knows`).then(setProfile).catch(() => {});
  }, [user]);

  const raw = params.get("s") as Screen | null;
  const first: Screen = section === "readiness" ? "7.1" : section === "me" ? "7.5" : "7.15";
  const screen = raw && SCREENS.has(raw) ? raw : first;
  const go = (s: string) => s === "6.1" ? router.push("/lesson?s=6.1") : s === "3.16" ? router.push("/map") : router.push(`/${sectionFor(s)}?s=${s}`);
  const toToday = () => router.push("/today");
  const active = section === "readiness" ? "readiness" : section === "help" ? "help" : "me";
  const edgeOfflineDialog = params.get("edge") === "offline-dialog";
  const isOverlay = ["7.4","7.7","7.8","7.8b","7.9","7.10","7.11","7.12","7.13","7.14","7.14b","7.16","7.17","7.18","7.19","7.20","7.21"].includes(screen);
  const base = section === "readiness" ? screen === "7.4" ? "7.1" : screen === "7.3" ? "7.2" : "7.1" : section === "help" ? "7.15" : screen === "7.7"||screen==="7.8"||screen==="7.8b"||screen==="7.9"||screen==="7.10"||screen==="7.11"||screen==="7.12"||screen==="7.13"||screen==="7.14"||screen==="7.14b"||screen==="7.17"||screen==="7.18"||screen==="7.19"||screen==="7.20"||screen==="7.21" ? "7.5" : "7.5";

  const liveInitials = profile ? profile.profile.full_name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() : STUDENT.initials;
  const liveName = profile ? profile.profile.full_name : STUDENT.name;
  const liveSub = profile ? `${profile.profile.class}${profile.profile.school_name ? " · " + profile.profile.school_name : ""}` : `${STUDENT.year} · ${STUDENT.school}`;

  return <div className="r7-shell">
    <aside className="r7-side">
      <div className="r7-brand"><Image src="/images/opexa-wordmark-white.svg" width={104} height={34} alt="OpexA"/></div>
      <nav aria-label="Main navigation">
        <Nav active={active} icon={House} text="Today" onClick={toToday}/>
        <Nav active={active} icon={MapIcon} text="Map" onClick={()=>router.push("/map")}/>
        <Nav active={active} icon={TrendingUp} text="Readiness" onClick={()=>go("7.1")}/>
      </nav>
      <div className="r7-rule"/>
      <nav aria-label="More navigation"><Nav active={active} icon={Bell} text="Notifications" badge onClick={()=>go("7.9")}/><Nav active={active} icon={LifeBuoy} text="Help" onClick={()=>go("7.15")}/></nav>
      <div className="r7-grow"/><button className="r7-usernav" onClick={()=>go("7.5")}><span className="r7-avatar">{screen==="7.6"||screen==="7.6b"?"TA":liveInitials}</span><span><b>{screen==="7.6"||screen==="7.6b"?"Tobi Adeyemi":liveName}</b><small>{screen==="7.6"||screen==="7.6b"?"SS1 · Learns at home":liveSub}</small></span></button>
    </aside>
    <main className="r7-main"><div className="r7-scroll"><div className="r7-page">
      {section === "readiness" ? <Readiness screen={screen} go={go}/> : section === "me" ? <Me screen={screen} go={go} profile={profile}/> : <Help screen={screen} go={go}/>}
    </div></div></main>
    {isOverlay && <div className="r7-overlay" onMouseDown={(e)=>e.target===e.currentTarget&&go(base as Screen)}><section className="r7-panel" role="dialog" aria-modal="true"><button className="r7-close" onClick={()=>go(base as Screen)} aria-label="Close"><X/></button><Panel screen={screen} go={go}/></section></div>}
    {edgeOfflineDialog && <EdgeFailureCard kind="offline" onRetry={()=>window.location.reload()} onDismiss={()=>router.replace("/me?s=7.5")}/>}
  </div>;
}

function sectionFor(screen:string):string {return screen.startsWith("7.1")||screen==="7.2"||screen==="7.3"||screen==="7.4"?"readiness":screen==="7.15"||screen==="7.15b"||screen==="7.16"?"help":"me";}
function Nav({active,icon:Icon,text,onClick,badge}:{active:string;icon:typeof House;text:string;onClick:()=>void;badge?:boolean}) {return <button className={`r7-nav ${active===text.toLowerCase()?"active":""}`} onClick={onClick}><Icon/><span>{text}</span>{badge&&<i/>}</button>}
function Header({title,eyebrow}:{title:string;eyebrow?:string}) {return <header className="r7-head">{eyebrow&&<small>{eyebrow}</small>}<h1>{title}</h1></header>}

function Readiness({screen,go}:{screen:Screen;go:(s:string)=>void}) {
  const stream = "General Mathematics";
  const [selected,setSelected]=useState("Science");
  return <>
    <Header title="Readiness" eyebrow={screen==="7.2"?"YOUR SS STREAM":undefined}/>
    <p className="r7-intro">{screen==="7.1"?"Each SS stream builds on different Maths blocks. This shows what you’re building, not what to choose.":"See how Maths blocks support the subjects in your stream."}</p>
    <button className="r7-textlink" onClick={()=>go("7.3")}><Info size={16}/> How SS streams work</button>
    <section className="r7-readiness-hero"><div className="r7-progress-ring"><strong>{screen==="7.2"?3:4}</strong><span>of 8 blocks</span></div><div className="r7-hero-main"><small>CORE MATHS · EVERY STREAM</small><h2>{stream}</h2><p>Every SS learner takes General Maths. These 8 blocks hold it up.</p><div className="r7-bricks">{BLOCKS.slice(0,8).map((b,i)=><button key={b} className={`r7-brick ${i===1||i===4||i===5?"solid":i===2?"building":"unknown"}`} aria-label={b} title={b}/>)}</div></div><div className="r7-next"><small>NEXT TO BUILD</small><Badge name="Add & subtract integers" state="building"/><Badge name="Whole numbers" state="unknown"/></div></section>
    {screen==="7.3"&&<section className="r7-card r7-choose"><h2>Choose your SS stream</h2><p>Your stream helps OpexA show how Maths supports the subjects you’re studying.</p><div className="r7-choice-grid">{STREAMS.map(({name,subjects})=><button key={name} className={selected===name?"chosen":""} onClick={()=>setSelected(name)}><b>{name}</b><span>{subjects}</span>{selected===name&&<Check size={18}/>}</button>)}</div><button className="r7-primary" onClick={()=>go("7.2")}>Save my stream <ArrowRight size={16}/></button></section>}
    {screen!=="7.3"&&<>{screen==="7.2"?<><h2 className="r7-section-title">Your stream</h2><StreamCard item={STREAMS[2]} count={3} go={go} featured/><h2 className="r7-section-title r7-other-title">Other streams</h2><div className="r7-stream-grid two">{STREAMS.slice(0,2).map(item=><StreamCard key={item.name} item={item} count={3} go={go}/>)}</div></>:<><h2 className="r7-section-title">The three streams</h2><div className="r7-stream-grid">{STREAMS.map(item=><StreamCard key={item.name} item={item} count={item.count} go={go}/>)}</div></>}<p className="r7-footnote">Your teacher and school see the same evidence. Blocks count as in place once they are Solid or stronger.</p></>}
  </>;
}

function Badge({name,state}:{name:string;state:"unknown"|"building"}){return <span className="r7-badge"><i className={state}>{state==="unknown"?"?":""}</i>{name}</span>}
function StreamCard({item,count,go,featured=false}:{item:typeof STREAMS[number];count:number;go:(s:string)=>void;featured?:boolean}) {const {name,subjects,total,icon:Icon}=item;return <button className={`r7-stream ${featured?"featured":""}`} onClick={()=>go("7.4")}><div className="r7-stream-title"><span><Icon size={19}/></span><b>{name}</b><ChevronRight size={18}/></div><p>{subjects}</p><div className="r7-count"><b>{count}</b> of {total} <small>blocks in place</small></div><div className="r7-meter"><i style={{width:`${Math.round((count/total)*100)}%`}}/></div><div className="r7-mini-bricks">{BLOCKS.slice(0,featured?14:8).map((b,i)=><i key={b} className={i===1||i===4?"solid":i===2?"building":"unknown"}/>)}</div><small className="r7-next-label">NEXT TO BUILD</small><Badge name="Add & subtract integers" state="building"/><Badge name="Whole numbers" state="unknown"/></button>}
function Me({screen,go,profile}:{screen:Screen;go:(s:string)=>void;profile?:WhatOpexaKnows|null}) {
  const home=screen==="7.6"||screen==="7.6b";
  const name=home?"Tobi Adeyemi":(profile?.profile.full_name??STUDENT.name);
  const initials=home?"TA":(profile?profile.profile.full_name.split(" ").map((w:string)=>w[0]).join("").slice(0,2).toUpperCase():STUDENT.initials);
  const year=home?"SS1":(profile?.profile.class??STUDENT.year);
  const school=home?"Learns at home":(profile?.profile.school_name??STUDENT.school);
  const phone=profile?.profile.phone??"+234 803 000 0000";
  const [inviteState,setInviteState]=useState<"pending"|"cancelled">("pending");
  const [inviteNotice,setInviteNotice]=useState("");
  const [appearance,setAppearance]=useState("System");
  const [lowData,setLowData]=useState(false);
  useEffect(()=>{setAppearance(window.localStorage.getItem(APPEARANCE_KEY)||"System");setLowData(window.localStorage.getItem(LOW_DATA_KEY)==="on")},[]);
  const [access,setAccess]=useState([false,false,false]);
  return <><Header title="Me"/>
    <section className="r7-profile-hero"><div className="r7-confetti"/><span className="r7-avatar large">{initials}</span><div className="r7-profile-name"><h2>{name}</h2><span>{year}</span><span>{school}</span></div><small className="r7-signin">{home?"Signs in with phone and password":"Signs in with a school code"}</small><button className="r7-secondary" onClick={()=>go("7.7")}>Edit profile <Pencil size={14}/></button></section>
    <div className="r7-me-grid"><div>
        <Group title="About me"><Row icon={UserRound} title="We call you" detail={home?"Tobi":(profile?.profile.full_name.split(" ")[0]??"Amaka")} onClick={()=>go("7.7")}/><Row icon={BookOpen} title="School system" detail="Nigerian national curriculum" onClick={()=>go("7.7")}/><Row icon={Sparkles} title="Subjects you enjoy" detail={(profile?.profile.subjects.subject_you_enjoy??[]).join(", ")||"Not set"} onClick={()=>go("7.7")}/><Row icon={CircleHelp} title="Subjects you find tough" detail={(profile?.profile.subjects.subject_you_dont_enjoy??[]).join(", ")||"Not set"} onClick={()=>go("7.7")}/>{!home&&<Row icon={FileText} title="My terms" detail="Your report for each term, view only" onClick={()=>go("7.17")}/>}{home&&<Row icon={GraduationCap} title="Your SS stream" detail="Not placed yet · optional" onClick={()=>go("7.3")}/>}</Group>
      {home&&<section className="r7-card r7-guardian"><div className="r7-guardian-avatar">MA</div><div><b>Mrs Adeyemi</b><small>{inviteState==="pending"?"Invite sent · waiting for Mrs Adeyemi":"Invite cancelled"}</small></div><span className="r7-invite-status">{inviteState==="pending"?"⌛ Waiting":"Cancelled"}</span><p>{inviteState==="pending"?<>We sent an email to <b>t.adeyemi@gmail.com</b>. Nothing is shared until they accept.</>:"You can invite a Guardian again at any time."}</p>{inviteNotice&&<small className="r7-invite-notice" role="status">{inviteNotice}</small>}{inviteState==="pending"&&<div className="r7-inline-actions"><button onClick={()=>go("7.11")}>Preview what they’ll see</button><button onClick={()=>setInviteNotice("Invite email sent again.")}>Send again</button><button onClick={()=>{setInviteState("cancelled");setInviteNotice("")}}>Cancel invite</button></div>}</section>}
      <Group title="Privacy"><Row icon={Eye} title="Who sees my progress" detail={home?"Only you, until Mrs Adeyemi accepts":"Your teachers, school and guardians"} onClick={()=>go("7.10")}/>{home&&<Row icon={UserRound} title="What Mrs Adeyemi will see" detail="A preview of her view" onClick={()=>go("7.11")}/>}<Row icon={ShieldCheck} title="What OpexA knows about me" detail="Everything we keep, in plain words" onClick={()=>go("7.12")}/><Row icon={LockKeyhole} title="Our promises" detail="How we look after your data" onClick={()=>go("7.13")}/></Group>
    </div><div>
      <Group title="Account">{home?<><Row icon={Bell} title="Phone number" detail={phone} onClick={()=>go("7.7")}/><Row icon={LockKeyhole} title="Change password" detail="Last changed in October" onClick={()=>go("7.8")}/></>:<><Row icon={LockKeyhole} title="School sign-in code" detail="OPX-482-913 · for 2026/27 · keep it private" onClick={()=>go("7.14b")}/><Row icon={CircleHelp} title="Lost your card?" detail="How to get a new one" onClick={()=>go("7.14b")}/></>}</Group>
      <section className="r7-section"><h3>Appearance</h3><div className="r7-segment">{[["System",CircleHelp],["Light",Sun],["Dark",Moon]].map(([label,Icon])=><button key={label as string} className={appearance===label?"selected":""} onClick={()=>{const value=label as "System"|"Light"|"Dark";setAppearance(value);applyAppearance(value)}}><Icon size={14}/>{label as string}</button>)}</div></section>
      <Group title="Settings"><ToggleRow icon={Moon} title="Low-data mode" detail={lowData?"On · animations and large images wait for a tap":"Off · turn on for slow or costly data"} checked={lowData} onClick={()=>{setLowData((value)=>{saveLowData(!value);return !value})}}/><Row icon={Bell} title="Notifications" detail="Daily at 2:00 pm · quiet hours on" onClick={()=>go("7.9")}/></Group>
      <Group title="Accessibility">{["Larger text","Reduce motion","Slower voice"].map((label,i)=><ToggleRow key={label} icon={i===0?Search:i===1?Sparkles:BookOpen} title={label} detail={["Makes text bigger across OpexA","Fewer animations across OpexA","Listen reads teaching more slowly"][i]} checked={access[i]} onClick={()=>setAccess(access.map((v,j)=>j===i?!v:v))}/>)}</Group>
      <Group title="About"><Row icon={Sparkles} title="What’s new" detail="Listen, Teach me and more" onClick={()=>go("7.14")}/><Row icon={ArrowRight} title="Log out" detail={home?"Log back in with your phone number":"You can log back in with your code"} onClick={()=>go("7.14b")}/></Group>
    </div></div>
  </>;
}
function Group({title,children}:{title:string;children:React.ReactNode}){return <section className="r7-section"><h3>{title}</h3><div className="r7-card r7-rows">{children}</div></section>}
function Row({icon:Icon,title,detail,onClick}:{icon:typeof House;title:string;detail:string;onClick:()=>void}){return <button className="r7-row" onClick={onClick}><Icon/><span><b>{title}</b><small>{detail}</small></span><ChevronRight/></button>}
function ToggleRow({icon:Icon,title,detail,checked,onClick}:{icon:typeof House;title:string;detail:string;checked:boolean;onClick:()=>void}){return <button className="r7-row r7-toggle-row" aria-pressed={checked} onClick={onClick}><Icon/><span><b>{title}</b><small>{detail}</small></span><i className={`r7-switch ${checked?"on":""}`}/></button>}

function Help({screen,go}:{screen:Screen;go:(s:string)=>void}) {
  const [query,setQuery]=useState("");
  const questions=["How does OpexA decide what I should learn next?","Can my teacher see all my answers?","What happens when I get an answer wrong?","Can I use OpexA without internet?","How do I change my school or class?"];
  return <><Header title="Help" eyebrow="WE’RE HERE TO HELP"/><p className="r7-intro">Find a quick answer or learn how OpexA works.</p><label className="r7-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for help"/></label><section className="r7-help-grid"><div className="r7-card r7-faq"><h2>Popular questions</h2>{questions.filter(q=>q.toLowerCase().includes(query.toLowerCase())).map(q=><button className="r7-faq-row" key={q} onClick={()=>go("7.15b")}><span>{q}</span><ChevronRight/></button>)}{screen==="7.15b"&&<div className="r7-answer"><b>How OpexA helps you learn</b><p>OpexA uses your answers and confidence to find a useful next step. You can review what it knows about you and change your details at any time.</p><button onClick={()=>go("7.16")}>How OpexA works <ArrowRight size={15}/></button></div>}</div><div className="r7-help-aside"><section className="r7-card"><LifeBuoy/><h2>Still need help?</h2><p>Ask a trusted adult or contact your school’s OpexA administrator.</p><button className="r7-secondary" onClick={()=>go("7.16")}>How OpexA works</button></section><section className="r7-card"><ShieldCheck/><h2>Your privacy matters</h2><p>See what we know and who can see your progress.</p><button className="r7-textlink" onClick={()=>go("7.12")}>Privacy and data <ArrowRight size={15}/></button></section></div></section></>;
}

function Panel({screen,go}:{screen:Screen;go:(s:string)=>void}) {
  const map:Record<string,{title:string;body:string[]}>={
    "7.4":{title:"Science",body:["SS subjects that use these Maths blocks: Physics, Chemistry and Further Mathematics.","3 of 14 blocks in place","Next to build: Add & subtract integers; Whole numbers","Core Maths: Whole numbers, Negative numbers and Order of operations."]},
    "7.7":{title:"Edit profile",body:["Update the details that help personalise OpexA.","Name · Amaka Obi","What should we call you? · Amaka","School system · Nigerian national curriculum","Subjects you enjoy · English","Subjects you find tough · Mathematics"]},
    "7.8":{title:"Change password",body:["Choose a new password you can remember.","Current password","New password","Confirm new password"]},
    "7.8b":{title:"Password changed",body:["Your password has been updated.","You can use your new password the next time you sign in."]},
    "7.9":{title:"Notification settings",body:["Choose when OpexA can send you reminders.","Learning reminders · Daily at 2:00 pm","Quiet hours · 8:00 pm to 7:00 am","Product updates · Off"]},
    "7.10":{title:"Who sees my progress",body:[]},
    "7.11":{title:"What your Guardian sees",body:["Your Guardian can see your map, what you’re working on and your weekly summary.","They cannot see your password, private notes or every answer.","You can change or remove your Guardian at any time."]},
    "7.12":{title:"What OpexA knows about me",body:[]},
    "7.13":{title:"Our promises",body:[]},
    "7.14":{title:"What’s new",body:["Listen and learn at your own pace.","Try Teach me for a different explanation.","Your map shows what you can do and what to build next."]},
    "7.14b":{title:"Lost your sign-in card?",body:[]},
    "7.16":{title:"How OpexA works",body:["OpexA helps you build Maths understanding one block at a time.","Try questions on your own. Your answers and confidence help us choose what to practise next.","Your map makes progress visible. You can always ask for another explanation."]},
    "7.17":{title:"My term reports",body:[]},
    "7.18":{title:"First term 2026/27",body:[]},
    "7.19":{title:"Third term 2025/26",body:[]},
    "7.20":{title:"Second term 2025/26",body:[]},
    "7.21":{title:"First term 2025/26",body:[]},
  };
  const data=map[screen]??map["7.12"];
  const [saved,setSaved]=useState(false);
  const [notices,setNotices]=useState([true,true,false]);
  const [requestSent,setRequestSent]=useState(false);
  const termItems:[Screen,string,string][]=[["7.18","First term 2026/27 · JSS2B","11 of 14 blocks built"],["7.19","Third term 2025/26 · JSS1B","4 of 14 blocks built"],["7.20","Second term 2025/26 · JSS1B","6 of 14 blocks built"],["7.21","First term 2025/26 · JSS1B","First term on OpexA · 2 blocks built"]];
  const reportIndex=Math.max(0,["7.18","7.19","7.20","7.21"].indexOf(screen));
  const isTermDetail=["7.18","7.19","7.20","7.21"].includes(screen);
  return <><small className="r7-panel-over">{screen==="7.4"?"YOUR STREAM":"ME · SETTINGS"}</small><h2>{data.title}</h2>
    {screen==="7.10"&&<><div className="r7-info-callout"><b><House size={15}/> Managed by your school</b><p>You learn through Government Secondary School, Garki, so your school decides who can see your progress.</p></div><div className="r7-role-list">{[["You","You see everything OpexA knows about you."],["Mrs Bello","Your Maths teacher · JSS2B. Sees your map, evidence and what you’re working on."],["Your form teacher","Sees your map in their subject, view only for other subjects."],["Your school admin","Sees your sign-in code, your guardians’ emails and notes sent to you. Not your answers."],["Your principal","Can open your map, view only, to help your class."],["Other learners","Never see your answers or your blocks."]].map(([title,body],i)=><div key={title}><b>{title}</b><p>{body}</p></div>)}</div><div className="r7-info-callout family"><b>Family</b><p>Your parent or guardian gets your sign-in card and a short report each term, by email.</p></div><small className="r7-fineprint">You can’t change this yourself. If something looks wrong, ask your school.</small></>}
    {screen==="7.12"&&<><p>This is everything OpexA keeps about you, in plain words.</p><h3 className="r7-subheading">About you</h3><div className="r7-detail-list">{[["Name","Amaka Obi"],["Class and school","JSS2B · Government Secondary School, Garki"],["School sign-in code","OPX-482-913 · for 2026/27"],["Subjects you enjoy · find tough","English · Mathematics"],["Your guardians’ emails","t••••••@gmail.com and one more · from your school"]].map(([label,value])=><div key={label}><small>{label}</small><span>{value}</span></div>)}</div><h3 className="r7-subheading">Your learning</h3><div className="r7-detail-list">{[["First check","Done · 12 answers saved"],["Your blocks","5 solid · 9 not checked yet"],["Lessons","1 lesson and 1 quick check done"],["What helps you learn","Starting with ‘try it first’ · still finding out"],["How long we keep it","Until 3 sessions after you leave school. A guardian can ask your school to erase it sooner."]].map(([label,value])=><div key={label}><small>{label}</small><span>{value}</span></div>)}</div></>}
    {screen==="7.13"&&<><p>How OpexA looks after your data, in plain words.</p><div className="r7-promises">{[["We keep as little as we can","Only what OpexA needs to help you learn: your name, class, answers and progress."],["Never sold, never used for ads","Your answers and progress are not sold to anyone or used for advertising."],["Not used to train general AI","Your answers, or your name on them, are never used to train general AI models."],["You can see what we keep","Everything OpexA knows about you is in Me, under ‘What OpexA knows’."],["Other learners never see your work","Your answers and blocks are private to you and the people in ‘Who sees my progress’."],["How long we keep it","Until 3 sessions after you leave school. Your parent or guardian can ask your school to erase it sooner."]].map(([title,body])=><div key={title}><b>{title}</b><p>{body}</p></div>)}</div><button className="r7-secondary" onClick={()=>go("7.12")}>See what OpexA knows <FileText size={15}/></button></>}
    {screen==="7.14b"&&<><div className="r7-icon-callout"><CircleHelp/></div><p>We’ll ask your school for a new card.</p><p>Tap Send request. Your school emails a new card to your parent or guardian. If there’s no email on file, they’ll print one for you.</p><div className="r7-info-callout"><b>Your progress is safe</b><p>Your new card has a new code, and your old code stops working. Your blocks, lessons and map stay just as they are.</p></div><div className="r7-info-callout family"><b>While you wait</b><p>You’re still signed in on this device, so you can keep learning. Keep your new code private.</p></div>{requestSent?<div className="r7-success" role="status"><Check size={16}/> Request sent to your school.</div>:<button className="r7-primary" onClick={()=>setRequestSent(true)}>Send request</button>}</>}
    {screen==="7.17"&&<><div className="r7-info-callout"><b><FileText size={15}/> Your term reports</b><p>View your report for each term since you joined OpexA. View only · open any term to see the summary.</p></div><div className="r7-term-list">{termItems.map(([id,label,detail],i)=><button key={id} onClick={()=>go(id)}><FileText size={16}/><span><b>{label}</b><small>{i===3?"First term on OpexA · 2 blocks built":detail}</small></span><ChevronRight size={15}/></button>)}</div><div className="r7-family-note"><b>Family</b><p>Your parent or guardian gets the same report by email at the end of each term.</p></div><small className="r7-fineprint">Reports are kept until 3 sessions after you leave school. No marks and no rankings.</small></>}
    {isTermDetail&&<><div className="r7-info-callout"><b><FileText size={15}/> {reportIndex===0?"11 of 14 blocks built":"4 of 14 blocks built"}</b><p>{termItems[reportIndex][1].split(" · ")[1]}. This report shows your map and what changed this term.</p></div><section className="r7-report-map"><div><span>Your map</span><button onClick={()=>go("3.16")}>Open map <ArrowRight size={14}/></button></div><small>{reportIndex===0?"11 mastered · 3 solid · 10 not checked yet":"3 mastered · 9 solid · 10 not checked yet"}</small><div className="r7-report-bricks">{Array.from({length:14},(_,i)=><i key={i} className={i<3?"mastered":i<11?"solid":"unchecked"}/>)}</div></section><div className="r7-report-rows">{[["Moved up this term","Simplifying, Two-step equations, Expanding brackets"],["Still working on","Harder questions"],["To practise","Explain one question out loud, step by step, then try a similar one"],["From Mrs Bello","“Great effort this term. We’ll see your map.”"]].map(([title,text])=><div key={title}><b>{title}</b><p>{text}</p></div>)}</div><div className="r7-family-note"><b>Family</b><p>Your parent or guardian got this report by email on 15 Dec.</p></div><small className="r7-fineprint">View only. No marks and no rankings.</small></>}
    {screen==="7.9" ? <><p>Choose when OpexA can send you reminders.</p>{["Learning reminders · Daily at 2:00 pm","Quiet hours · 8:00 pm to 7:00 am","Product updates · Occasional updates"].map((label,i)=><button key={label} className="r7-panel-toggle" aria-pressed={notices[i]} onClick={()=>setNotices(notices.map((v,j)=>j===i?!v:v))}><span>{label}</span><i className={`r7-switch ${notices[i]?"on":""}`}/></button>)}</> : !["7.10","7.12","7.13","7.14b","7.17","7.18","7.19","7.20","7.21"].includes(screen) ? data.body.map((line,i)=><p key={line} className={screen==="7.7"||screen==="7.8"?"r7-field-line":""}>{line}{(screen==="7.7"||screen==="7.8")&&i>0&&<input type={screen==="7.8"?"password":"text"} aria-label={line.split(" · ")[0]} defaultValue={line.split(" · ").slice(1).join(" · ")}/>}</p>) : null}
    {screen==="7.4"&&<button className="r7-primary" onClick={()=>go("6.1")}>Make this my next Foundation lesson <ArrowRight size={16}/></button>}{screen==="7.8"&&<button className="r7-primary" onClick={()=>go("7.8b")}>Save new password</button>}{screen==="7.7"&&<button className="r7-primary" onClick={()=>{setSaved(true);go("7.5")}}>{saved?"Saved":"Save changes"}</button>}{screen==="7.9"&&<button className="r7-secondary" onClick={()=>go("7.5")}>Save settings</button>}</>;
}
