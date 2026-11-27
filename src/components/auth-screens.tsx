"use client";

import { useState } from "react";
import { Eye, EyeOff, Search, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthScreen } from "@/components/auth-layout";

type Go = (screen: AuthScreen) => void;

const Heading = ({ title, sub }: { title: string; sub: string }) => <div className="form-heading"><h1>{title}</h1><p className="sub">{sub}</p></div>;

export function WelcomeScreen({ go }: { go: Go }) {
  const action = (text: string, next: AuthScreen) => <Button className="primary" onClick={() => go(next)}>{text}</Button>;
  return <div className="welcome-copy"><img className="welcome-logo" src="/images/opexa-wordmark.svg" alt="OpexA" /><div className="welcome-heading"><h1>See what you can <mark>really do</mark> in Maths.</h1><p className="intro">OpexA finds the blocks you already have and the one holding you back, then helps you build it, one block at a time.</p></div>
    <div className="benefits"><div><i><Search /></i><span><b>What you really know</b><small>Find out what you can actually do, block by block.</small></span></div><div><i><Target /></i><span><b>What’s holding you back</b><small>Spot the exact piece that’s tripping you up, and fix it.</small></span></div><div><i><TrendingUp /></i><span><b>Growing your skills</b><small>Watch your blocks lock in as you improve.</small></span></div></div>
    <div className="welcome-actions">{action("Get started", "1.4")}{action("Log in", "1.2")}</div><p className="fine">For JSS1 to SS3 learners, at school or at home. Mathematics first; English and Physics are coming.</p></div>;
}

export function AuthScreens({ screen, go }: { screen: AuthScreen; go: Go }) {
  const [showPassword, setShowPassword] = useState(false);
  const [codes, setCodes] = useState(["2", "4", "6", "", "", ""]);
  const [shared, setShared] = useState(false);
  const loginMode = screen === "1.3" ? "phone" : "school";

  const action = (text: string, next: AuthScreen) => <Button className="primary" onClick={() => go(next)}>{text}</Button>;
  const altAction = (text: string, link: string, next: AuthScreen) => <span>{text} <Button variant="link" className="text-link" onClick={() => go(next)}>{link}</Button></span>;
  const actions = (alt: React.ReactNode, label: string, next: AuthScreen, right = false) => <div className={`form-footer${right ? " right" : ""}`}>{alt}{action(label, next)}</div>;

  const field = (label: string, placeholder: string, hint?: string) => <Label className="field"><span>{label}</span><Input placeholder={placeholder} />{hint && <small className="hint">{hint}</small>}</Label>;

  const phone = () => <Label className="field"><span>Phone number</span><div className="phone-row"><div className="dial"><span className="flag" aria-hidden="true"><i /><i /><i /></span>+234</div><Input placeholder="803 123 4567" inputMode="tel" /></div></Label>;

  const password = (label: string, placeholder: string, hint?: string) => <Label className="field"><span>{label}</span><div className="input-wrap"><Input type={showPassword ? "text" : "password"} placeholder={placeholder} /><Button className="eye" type="button" variant="ghost" size="icon" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff /> : <Eye />}</Button></div>{hint && <small className="hint">{hint}</small>}</Label>;

  const checkCard = () => <label className="shared"><input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} /><span><b>This is a shared computer</b><small>We’ll log you out when you close OpexA, so the next person can’t see your work.</small></span></label>;

  const codeEntry = (next?: AuthScreen) => {
    const apply = (digits: string[]) => {
      setCodes(digits);
      if (next && digits.every(Boolean)) setTimeout(() => go(next), 250);
    };
    const setDigit = (i: number, value: string) => {
      const digits = codes.map((c, j) => (j === i ? value.replace(/\D/g, "").slice(-1) : c));
      apply(digits);
    };
    const onPaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
      if (digits.length) apply(digits.map((d, i) => d ?? codes[i] ?? ""));
    };
    return <div className="code-area"><b>Enter the code</b><div className="code-boxes" onPaste={onPaste}>{codes.map((code, i) => <input key={i} aria-label={`Code digit ${i + 1}`} inputMode="numeric" maxLength={1} value={code} onChange={(e) => setDigit(i, e.target.value)} />)}</div></div>;
  };

  const codeFooter = (changeTo: AuthScreen) => <><div className="resend">Didn’t get it? <b>Resend in 0:42</b></div><hr /><div className="wrong-number">Wrong number? <Button variant="link" className="text-link" onClick={() => go(changeTo)}>Change it</Button></div></>;

  return <div className="form-content">
    {(screen === "1.2" || screen === "1.3") && <>
      <Heading title="Welcome back" sub="Log in the way you signed up." />
      <div className="tabs"><Button type="button" variant="ghost" className={loginMode === "school" ? "active" : ""} onClick={() => go("1.2")}>School code</Button><Button type="button" variant="ghost" className={loginMode === "phone" ? "active" : ""} onClick={() => go("1.3")}>Phone number</Button></div>
      {loginMode === "school" ? <>
        {field("School sign-in code", "OPX-000-000", "Letters and numbers, like OPX-123-456. It’s on your sign-in card.")}
        {checkCard()}
        {actions(altAction("New to OpexA?", "Get started", "1.4"), "Log in", "4.2")}
      </> : <>
        {phone()}
        {password("Password", "Your password")}
        <Button variant="link" className="text-link forgot" onClick={() => go("1.6")}>Forgot password?</Button>
        {checkCard()}
        {actions(altAction("New to OpexA?", "Get started", "1.4"), "Log in", "4.2")}
      </>}
    </>}
    {screen === "1.4" && <>
      <Heading title="Create your account" sub="You’ll use your phone number and password to log in." />
      {phone()}
      {password("Create a password", "At least 8 characters", "Use at least 8 characters. Mixing letters and numbers makes it stronger.")}
      {actions(altAction("Already have an account?", "Log in", "1.3"), "Create account", "1.5")}
    </>}
    {screen === "1.5" && <>
      <Heading title="Check your messages" sub="We sent a 6-digit code to 0803 123 4567." />
      {codeEntry("2.1")}
      {codeFooter("1.4")}
    </>}
    {screen === "1.6" && <>
      <Heading title="Reset your password" sub="Enter the phone number you signed up with. We’ll text you a code." />
      {phone()}
      {actions(altAction("Remembered it?", "Log in", "1.3"), "Send code", "1.7")}
    </>}
    {screen === "1.7" && <>
      <Heading title="Enter the code" sub="We sent a 6-digit code to 0803 123 4567." />
      {codeEntry("1.8")}
      {codeFooter("1.6")}
    </>}
    {screen === "1.8" && <>
      <Heading title="Choose a new password" sub="For 0803 123 4567." />
      {password("New password", "At least 8 characters", "Use at least 8 characters. Mixing letters and numbers makes it stronger.")}
      {password("Type it again", "Same new password")}
      {actions(null, "Save new password", "1.3", true)}
    </>}
  </div>;
}
