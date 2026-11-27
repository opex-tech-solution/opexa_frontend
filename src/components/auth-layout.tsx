import { ArrowLeft, KeyRound, Smartphone, UserRound, Building2, Check, Eye } from "lucide-react";
import { WelcomeCarousel } from "@/components/welcome-carousel";
import Image from "next/image";

export type AuthScreen = "1.1" | "1.2" | "1.3" | "1.4" | "1.5" | "1.6" | "1.7" | "1.8" | "2.1" | "2.2" | "2.3" | "2.4" | "2.5" | "2.6" | "2.7" | "3.1" | "3.2" | "3.3" | "3.4" | "3.5" | "3.6" | "3.7" | "3.8" | "3.9" | "3.10" | "3.11" | "3.12" | "3.13" | "3.14a" | "3.14b" | "3.14c" | "3.15a" | "3.15" | "3.15c" | "3.16" | "3.16c" | "3.17" | "4.1" | "4.1b" | "4.2" | "4.3" | "4.4" | "4.5" | "4.6" | "4.7" | "4.8" | "4.9" | "4.10" | "4.11" | "4.12" | "4.13" | "4.14";

const screens: Record<AuthScreen, { title: string; description: string }> = {
  "1.1": { title: "What you really know", description: "Find out what you can actually do, block by block." },
  "1.2": { title: "Welcome back", description: "Log in the way you signed up, and pick up where you left off." },
  "1.3": { title: "Welcome back", description: "Log in the way you signed up, and pick up where you left off." },
  "1.4": { title: "Your phone number is how you log in", description: "You’ll log in with your phone number and password. You can add a Guardian later, or use OpexA on your own." },
  "1.5": { title: "Check your messages", description: "Type the 6 digits from the text, or paste them in one go." },
  "1.6": { title: "Reset your password", description: "We’ll text a code to the phone number you signed up with." },
  "1.7": { title: "Check your messages", description: "Type the 6 digits from the text, or paste them in one go." },
  "1.8": { title: "Reset your password", description: "We’ll text a code to the phone number you signed up with." },
  "2.1": { title: "What’s holding you back", description: "School learners sign in with the code from their card. Learning at home? Make an account with your phone number." },
  "2.2": { title: "Your code is on your card", description: "Ask your class teacher or the school office if you can’t find it. They can print you a new one." },
  "2.3": { title: "This is you on OpexA", description: "Your class tells OpexA which level to start your first check at." },
  "2.4": { title: "From your school record", description: "Your name and class come from your school. You only choose what OpexA calls you." },
  "2.5": { title: "You decide who sees your progress", description: "Nothing is shared until they accept, and you can remove them at any time." },
  "2.6": { title: "Who sees your progress", description: "Your school decides who sees a school learner’s progress." },
  "2.7": { title: "Growing your skills", description: "Watch your blocks lock in as you improve." },
  "3.1": { title: "Your first check", description: "A short, private check to find the right place to start." },
  "3.2": { title: "Choice question", description: "Choose an answer and tell us how sure you feel." },
  "3.3": { title: "Choice answered", description: "Your answer is saved as you go." },
  "3.4": { title: "Show your working", description: "There is no wrong answer here. It shows us how you think." },
  "3.5": { title: "Number question", description: "Type your answer or use the number pad." },
  "3.6": { title: "Number answered", description: "Tell us how sure you feel." },
  "3.7": { title: "Show your working", description: "A few words is plenty, or skip it." },
  "3.8": { title: "We’re not sure yet", description: "Let’s check one more thing." },
  "3.9": { title: "One more, to be fair", description: "We’ll check one more thing." },
  "3.10": { title: "We think we’ve found it", description: "A first guess at the block to work on." },
  "3.11": { title: "Quick fix", description: "Taking away into negative numbers." },
  "3.12": { title: "Your turn + feedback", description: "Try one yourself." },
  "3.13": { title: "Two fresh questions", description: "Try two new questions on the same block, on your own." },
  "3.14a": { title: "That block is building", description: "You did the fresh questions on your own." },
  "3.14b": { title: "This block needs a bit more time", description: "That’s normal. It goes first in your plan." },
  "3.14c": { title: "We’re not sure yet", description: "We’ll check again next time you practise." },
  "3.15a": { title: "Your map is ready", description: "Thanks, Amaka. Here’s what today showed." },
  "3.15": { title: "Your map is ready", description: "Thanks, Amaka. Here’s what today showed." },
  "3.15c": { title: "Your map is ready", description: "Your answers point different ways." },
  "3.16": { title: "Here’s your map", description: "Your learning map and next block." },
  "3.16c": { title: "Here’s your map", description: "We’ll check again next time." },
  "3.17": { title: "Take a break?", description: "Your answers are saved on this device." },
  "4.1": { title: "Your learning journey", description: "Your next step is ready whenever you are." },
  "4.1b": { title: "Pick up where you left off", description: "Your answers are saved. Continue your first check." },
  "4.2": { title: "Today", description: "Your next step and learning plan." },
  "4.3": { title: "Today", description: "Your weekly topic and quick check." },
  "4.4": { title: "Today", description: "One more look at this block." },
  "4.5": { title: "Why this block?", description: "What we saw and what might change our view." },
  "4.6": { title: "Notifications", description: "Updates about your learning map." },
  "4.7": { title: "Foundation", description: "The earlier blocks your class work stands on." },
  "4.8": { title: "Done for today", description: "A summary of what changed today." },
  "4.9": { title: "Quick check", description: "One-step equations · question 1 of 2." },
  "4.10": { title: "Quick check", description: "One-step equations · question 2 of 2." },
  "4.11": { title: "Locked in", description: "One-step equations are now solid." },
  "4.12": { title: "Check one more thing", description: "Question 1 of 2." },
  "4.13": { title: "Check one more thing", description: "Question 2 of 2." },
  "4.14": { title: "Building", description: "Taking away into negative numbers is still the block to build." },
};

function Brand({ light = false }: { light?: boolean }) {
  return <div className={`logo${light ? " blue" : ""}`}>OpexA<span>•</span></div>;
}

export function AuthenticationLayout({ screen, onBack, children }: {
  screen: AuthScreen;
  onBack?: () => void;
  children: React.ReactNode;
}) {
  const intro = screens[screen];
  const welcome = screen === "1.1";

  return <main className={`auth-shell${welcome ? " welcome" : ""}`}>
    <aside className={`art-panel art-${screen.replace(".", "-")}`} aria-label="OpexA introduction">
      {welcome ? <WelcomeCarousel /> : screen.startsWith("1.") ? <PanelArt screen={screen} /> : <>
      <div className={`art-scene scene-${screen.replace(".", "-")}`} aria-hidden="true">
        {(welcome || screen === "1.2" || screen === "1.3" || screen === "2.1" || screen === "2.4" || screen === "2.7") && <div className={`art-photo${screen === "2.1" ? " thinking" : screen === "2.4" ? " school" : screen === "2.7" ? " group" : ""}`}>
          <Image src={screen === "2.1" ? "/artwork/student-thinking.png" : screen === "2.4" ? "/artwork/student-school.png" : screen === "2.7" ? "/artwork/learners-group.png" : "/artwork/student-welcome.png"} alt="" fill sizes="(max-width: 650px) 195px, 35vw" priority={welcome} />
        </div>}
        {(screen === "1.4" || screen === "2.6") && <div className={`icon-card${screen === "2.6" ? " guardian-icons" : ""}`}><Smartphone/><KeyRound/><UserRound/></div>}
        {(screen === "1.6" || screen === "1.8") && <div className="icon-card single"><KeyRound/></div>}
        {(screen === "1.5" || screen === "1.7") && <PhoneIllustration/>}
        {screen === "2.2" && <div className="school-card"><small>OPEXA SIGN-IN CARD</small><span>Learner name</span><b>OPX-•••-•••</b><i><Building2/> Your school</i></div>}
        {screen === "2.3" && <div className="profile-card"><div className="profile-avatar">TA</div><div><b>JSS2</b><span>Learning at home</span></div></div>}
        {screen === "2.5" && <div className="privacy-art"><div className="block-grid"><i/><i/><i/><i/><i/><i/></div><p><Check/> <Check/> <Eye/></p></div>}
      </div>
      <div className="art-content"><Brand />
        <div className="art-copy"><h2>{intro.title}</h2><p>{intro.description}</p></div>
      </div>
      </>}
    </aside>
    <section className="content-panel">
      {!welcome && onBack && <button className="back" onClick={onBack}>Back <ArrowLeft size={17}/></button>}
      {children}
    </section>
  </main>;
}

function PanelCaption({ title, text }: { title: string; text: string }) {
  return <div className="panel-caption"><b>{title}</b><p>{text}</p></div>;
}

function PanelArt({ screen }: { screen: AuthScreen }) {
  return <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="panel-ellipse" src="/images/ellipse.svg" alt="" aria-hidden="true" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="panel-wordmark" src="/images/opexa-wordmark.svg" alt="OpexA" />
    <div className="panel-content">
      {(screen === "1.2" || screen === "1.3") && <>
        <div className="panel-illustration">
          <Image src="/images/illustration-what-you-know.png" alt="What you really know" fill sizes="435px" />
        </div>
        <PanelCaption title="Welcome back" text="Log in the way you signed up, and pick up where you left off." />
      </>}
      {screen === "1.4" && <>
        <div className="account-card">
          <div className="account-row"><span className="acct-tile"><Smartphone size={20} /></span><span className="acct-text"><b>Phone number</b><small>+234 •••• ••• 4567</small></span></div>
          <div className="account-row"><span className="acct-tile"><KeyRound size={20} /></span><span className="acct-text"><b>Password</b><small>•••••••• · at least 8 characters</small></span></div>
          <div className="account-row"><span className="acct-tile"><UserRound size={20} /></span><span className="acct-text"><b>Your account</b><small>Yours to keep, or delete in Me</small></span></div>
        </div>
        <PanelCaption title="Your phone number is how you log in" text="You’ll log in with your phone number and password. You can add a Guardian later, or use OpexA on your own." />
      </>}
      {(screen === "1.5" || screen === "1.7") && <>
        <PhoneMock />
        <PanelCaption title="Check your messages" text="Type the 6 digits from the text, or paste them in one go." />
      </>}
      {(screen === "1.6" || screen === "1.8") && <>
        <div className="key-tile">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/key-icon.svg" alt="" width={60} height={60} />
        </div>
        <PanelCaption title="Reset your password" text="We’ll text a code to the phone number you signed up with." />
      </>}
    </div>
  </>;
}

function PhoneMock() {
  return <div className="phone-mock" aria-hidden="true">
    <div className="phone-body" />
    <div className="phone-speaker" />
    <div className="phone-notify">
      <div className="notify-app"><i />OpexA · now</div>
      <p>Your OpexA code is 246810. It works for 10 minutes.</p>
    </div>
  </div>;
}

function PhoneIllustration() {
  return <div className="phone-illustration"><div className="phone-speaker"/><div className="message"><b>OPEXA · NOW</b><span>Your OpexA code is<br/>246810. It works for<br/>10 minutes.</span></div></div>;
}

export { Brand };
