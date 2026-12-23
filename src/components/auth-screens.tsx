"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Search, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthScreen } from "@/components/auth-layout";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/toast";
import type { SessionUser } from "@/lib/types";

type Go = (screen: AuthScreen) => void;

// Session storage keys for cross-screen state
const SS_PHONE = "opexa:auth:phone";
const SS_OTP = "opexa:auth:otp";
const ssGet = (k: string) => (typeof window !== "undefined" ? sessionStorage.getItem(k) ?? "" : "");
const ssSet = (k: string, v: string) => typeof window !== "undefined" && sessionStorage.setItem(k, v);
const ssClear = (...keys: string[]) =>
  typeof window !== "undefined" && keys.forEach((k) => sessionStorage.removeItem(k));

function normalize_ng_phone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length >= 13) return `+${digits}`;
  if (digits.startsWith("0")) return `+234${digits.slice(1)}`;
  return `+234${digits}`;
}

const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <div className="form-heading">
    <h1>{title}</h1>
    <p className="sub">{sub}</p>
  </div>
);

export function WelcomeScreen({ go }: { go: Go }) {
  const action = (text: string, next: AuthScreen) => (
    <Button className="primary" onClick={() => go(next)}>
      {text}
    </Button>
  );
  return (
    <div className="welcome-copy">
      <img className="welcome-logo" src="/images/opexa-wordmark.svg" alt="OpexA" />
      <div className="welcome-heading">
        <h1>
          See what you can <mark>really do</mark> in Maths.
        </h1>
        <p className="intro">
          OpexA finds the blocks you already have and the one holding you back, then helps you build
          it, one block at a time.
        </p>
      </div>
      <div className="benefits">
        <div>
          <i>
            <Search />
          </i>
          <span>
            <b>What you really know</b>
            <small>Find out what you can actually do, block by block.</small>
          </span>
        </div>
        <div>
          <i>
            <Target />
          </i>
          <span>
            <b>What&rsquo;s holding you back</b>
            <small>Spot the exact piece that&rsquo;s tripping you up, and fix it.</small>
          </span>
        </div>
        <div>
          <i>
            <TrendingUp />
          </i>
          <span>
            <b>Growing your skills</b>
            <small>Watch your blocks lock in as you improve.</small>
          </span>
        </div>
      </div>
      <div className="welcome-actions">
        {action("Get started", "1.4")}
        <Button className="secondary" onClick={() => go("1.2")}>Log in</Button>
      </div>
      <p className="fine">
        For JSS1 to SS3 learners, at school or at home. Mathematics first; English and Physics are
        coming.
      </p>
    </div>
  );
}

export function AuthScreens({ screen, go }: { screen: AuthScreen; go: Go }) {
  const { setUser } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [codes, setCodes] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [shared, setShared] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Reset OTP state when entering OTP screens
  useEffect(() => {
    if (screen === "1.5" || screen === "1.7") {
      setCodes(["", "", "", "", "", ""]);
      setResendSeconds(42);
    }
  }, [screen]);

  // Resend countdown
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = setInterval(() => setResendSeconds(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendSeconds]);

  // Form field state
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [schoolCode, setSchoolCode] = useState("");

  const loginMode = screen === "1.3" ? "phone" : "school";

  // ── Helpers ──────────────────────────────────────────────────────────────

  const action = (text: string, next: AuthScreen) => (
    <Button className="primary" onClick={() => go(next)}>
      {text}
    </Button>
  );

  const altAction = (text: string, link: string, next: AuthScreen) => (
    <span>
      {text}{" "}
      <Button variant="link" className="text-link" onClick={() => go(next)}>
        {link}
      </Button>
    </span>
  );

  const asyncAction = (text: string, onClick: () => Promise<void>) => (
    <Button className="primary" disabled={loading} onClick={onClick}>
      {loading ? "Please wait…" : text}
    </Button>
  );

  const actions = (alt: React.ReactNode, btn: React.ReactNode, right = false) => (
    <div className={`form-footer${right ? " right" : ""}`}>
      {alt}
      {btn}
    </div>
  );

  const field = (label: string, placeholder: string, hint?: string) => (
    <Label className="field">
      <span>{label}</span>
      <Input placeholder={placeholder} />
      {hint && <small className="hint">{hint}</small>}
    </Label>
  );

  const phone = (value: string, onChange: (v: string) => void) => (
    <Label className="field">
      <span>Phone number</span>
      <div className="phone-row">
        <div className="dial">
          <span className="flag" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          +234
        </div>
        <Input
          placeholder="803 123 4567"
          inputMode="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </Label>
  );

  const passwordField = (
    label: string,
    placeholder: string,
    value: string,
    onChange: (v: string) => void,
    show: boolean,
    setShow: (v: boolean) => void,
    hint?: string
  ) => (
    <Label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <Input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <Button
          className="eye"
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShow(!show)}
          aria-label="Toggle password visibility"
        >
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {hint && <small className="hint">{hint}</small>}
    </Label>
  );

  const checkCard = () => (
    <label className="shared">
      <input
        type="checkbox"
        checked={shared}
        onChange={(e) => setShared(e.target.checked)}
      />
      <span>
        <b>This is a shared computer</b>
        <small>
          We&rsquo;ll log you out when you close OpexA, so the next person can&rsquo;t see your
          work.
        </small>
      </span>
    </label>
  );

  const codeEntry = (next?: AuthScreen) => {
    const focus = (i: number) => inputRefs.current[i]?.focus();

    const apply = (digits: string[]) => {
      setCodes(digits);
      if (next && digits.every(Boolean)) setTimeout(() => go(next), 320);
    };

    const handleChange = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const digit = e.target.value.replace(/\D/g, "").slice(-1);
      if (!digit) return;
      const digits = codes.map((c, j) => (j === i ? digit : c));
      apply(digits);
      if (i < 5) setTimeout(() => focus(i + 1), 0);
    };

    const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        if (codes[i]) {
          apply(codes.map((c, j) => (j === i ? "" : c)));
        } else if (i > 0) {
          apply(codes.map((c, j) => (j === i - 1 ? "" : c)));
          focus(i - 1);
        }
      } else if (e.key === "ArrowLeft" && i > 0) {
        focus(i - 1);
      } else if (e.key === "ArrowRight" && i < 5) {
        focus(i + 1);
      }
    };

    const onPaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
      if (!pasted) return;
      const digits = Array.from({ length: 6 }, (_, i) => pasted[i] ?? "");
      apply(digits);
      focus(Math.min(pasted.length, 5));
    };

    return (
      <div className="code-area">
        <b>Enter the code</b>
        <div className="code-boxes" onPaste={onPaste}>
          {codes.map((code, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              aria-label={`Code digit ${i + 1}`}
              inputMode="numeric"
              maxLength={2}
              value={code}
              autoFocus={i === 0}
              className={code ? "has-digit" : ""}
              onChange={(e) => handleChange(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>
      </div>
    );
  };

  const codeFooter = (changeTo: AuthScreen) => (
    <>
      <div className="resend">
        {resendSeconds > 0 ? (
          <>Didn&rsquo;t get it? <b>Resend in 0:{String(resendSeconds).padStart(2, "0")}</b></>
        ) : (
          <>Didn&rsquo;t get it?{" "}
            <Button variant="link" className="text-link" disabled={loading} onClick={handleResend}>
              Resend code
            </Button>
          </>
        )}
      </div>
      <hr />
      <div className="wrong-number">
        Wrong number?{" "}
        <Button variant="link" className="text-link" onClick={() => go(changeTo)}>
          Change it
        </Button>
      </div>
    </>
  );

  // ── API handlers ──────────────────────────────────────────────────────────

  const handleSchoolLogin = async () => {
    if (!schoolCode.trim()) { toast.error("Enter your school sign-in code."); return; }
    setLoading(true);
    try {
      const data = await api.post<SessionUser>("/v1/auth/school-code/session", {
        school_signin_code: schoolCode.trim(),
        shared_computer: shared,
      });
      setUser(data);
      router.push("/today");
    } catch (err: any) {
      toast.error(err.status === 404 ? "Code not found. Check the letters and numbers." : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneLogin = async () => {
    if (!phoneNumber.trim() || !password) { toast.error("Enter your phone number and password."); return; }
    setLoading(true);
    try {
      const data = await api.post<SessionUser>("/v1/auth/home/session", {
        phone_number: normalize_ng_phone(phoneNumber),
        password,
        shared_computer: shared,
      });
      setUser(data);
      router.push("/today");
    } catch (err: any) {
      toast.error(err.status === 404 ? "No account with that number." : err.status === 401 ? "Wrong password." : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSendOtp = async () => {
    if (!phoneNumber.trim()) { toast.error("Enter your phone number."); return; }
    if (password.length < 8) { toast.error("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const full_phone = normalize_ng_phone(phoneNumber);
      await api.post("/v1/auth/otp/send", { phone_number: full_phone });
      ssSet(SS_PHONE, full_phone);
      ssSet("opexa:signup:password", password);
      go("1.5");
    } catch (err: any) {
      toast.error(err.status === 409 ? "An account with that number already exists." : "Couldn't send the code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otp_code = codes.join("");
    if (otp_code.length < 6) { toast.error("Enter all 6 digits."); return; }
    const phone = ssGet(SS_PHONE);
    if (!phone) { toast.error("Session expired. Start again."); go("1.4"); return; }
    setLoading(true);
    try {
      await api.post("/v1/auth/otp/verify", { phone, otp_code });
      ssSet(SS_OTP, otp_code);
      go("2.1");
    } catch (err: any) {
      toast.error(err.status === 401 ? "Code has expired. Tap Resend." : err.status === 404 ? "Wrong code. Try again." : "Something went wrong. Try again.");
      setCodes(["", "", "", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOtp = async () => {
    if (!phoneNumber.trim()) { toast.error("Enter your phone number."); return; }
    setLoading(true);
    try {
      const full_phone = normalize_ng_phone(phoneNumber);
      await api.post("/v1/auth/otp/send-reset", { phone_number: full_phone });
      ssSet(SS_PHONE, full_phone);
      go("1.7");
    } catch (err: any) {
      toast.error(err.status === 404 ? "No account with that number." : "Couldn't send the code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (password.length < 8) { toast.error("Password must be at least 8 characters."); return; }
    if (password !== passwordConfirm) { toast.error("Passwords don't match."); return; }
    const phone = ssGet(SS_PHONE);
    const otp_code = ssGet(SS_OTP);
    if (!phone || !otp_code) { toast.error("Session expired. Start again."); go("1.6"); return; }
    setLoading(true);
    try {
      await api.post("/v1/auth/password/reset", { phone, otp_code, new_password: password });
      ssClear(SS_PHONE, SS_OTP);
      go("1.3");
    } catch (err: any) {
      toast.error(err.status === 401 ? "Code has expired or already used." : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const phone = ssGet(SS_PHONE);
    if (!phone) { toast.error("Session expired. Start again."); go(screen === "1.5" ? "1.4" : "1.6"); return; }
    setLoading(true);
    try {
      if (screen === "1.5") {
        await api.post("/v1/auth/otp/send", { phone_number: phone });
      } else {
        await api.post("/v1/auth/otp/send-reset", { phone_number: phone });
      }
      setCodes(["", "", "", "", "", ""]);
      setResendSeconds(42);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
      toast.error("New code sent to your number.");
    } catch {
      toast.error("Couldn't resend. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Screen 1.7: just store OTP code and navigate to 1.8
  const handleForgotVerifyOtp = () => {
    const otp_code = codes.join("");
    if (otp_code.length < 6) { toast.error("Enter all 6 digits."); return; }
    ssSet(SS_OTP, otp_code);
    go("1.8");
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div key={screen} className="form-content">
      {(screen === "1.2" || screen === "1.3") && (
        <>
          <Heading title="Welcome back" sub="Log in the way you signed up." />
          <div className="tabs">
            <Button
              type="button"
              variant="ghost"
              className={loginMode === "school" ? "active" : ""}
              onClick={() => go("1.2")}
            >
              School code
            </Button>
            <Button
              type="button"
              variant="ghost"
              className={loginMode === "phone" ? "active" : ""}
              onClick={() => go("1.3")}
            >
              Phone number
            </Button>
          </div>
          {loginMode === "school" ? (
            <>
              <Label className="field">
                <span>School sign-in code</span>
                <Input
                  placeholder="OPX-000-000"
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                />
                <small className="hint">Letters and numbers, like OPX-123-456. It&rsquo;s on your sign-in card.</small>
              </Label>
              {checkCard()}

              {actions(
                altAction("New to OpexA?", "Get started", "1.4"),
                asyncAction("Log in", handleSchoolLogin)
              )}
            </>
          ) : (
            <>
              {phone(phoneNumber, setPhoneNumber)}
              {passwordField("Password", "Your password", password, setPassword, showPassword, setShowPassword)}
              <Button variant="link" className="text-link forgot" onClick={() => go("1.6")}>
                Forgot password?
              </Button>
              {checkCard()}

              {actions(
                altAction("New to OpexA?", "Get started", "1.4"),
                asyncAction("Log in", handlePhoneLogin)
              )}
            </>
          )}
        </>
      )}

      {screen === "1.4" && (
        <>
          <Heading title="Create your account" sub="You'll use your phone number and password to log in." />
          {phone(phoneNumber, setPhoneNumber)}
          {passwordField("Create a password", "At least 8 characters", password, setPassword, showPassword, setShowPassword, "Use at least 8 characters. Mixing letters and numbers makes it stronger.")}

          {actions(
            altAction("Already have an account?", "Log in", "1.3"),
            asyncAction("Create account", handleSignupSendOtp)
          )}
        </>
      )}

      {screen === "1.5" && (
        <>
          <Heading title="Check your messages" sub={`We sent a 6-digit code to your number.`} />
          {codeEntry()}

          <div className="form-footer right">
            {asyncAction("Verify code", handleVerifyOtp)}
          </div>
          {codeFooter("1.4")}
        </>
      )}

      {screen === "1.6" && (
        <>
          <Heading title="Reset your password" sub="Enter the phone number you signed up with. We'll text you a code." />
          {phone(phoneNumber, setPhoneNumber)}

          {actions(
            altAction("Remembered it?", "Log in", "1.3"),
            asyncAction("Send code", handleForgotSendOtp)
          )}
        </>
      )}

      {screen === "1.7" && (
        <>
          <Heading title="Enter the code" sub="We sent a 6-digit code to your number." />
          {codeEntry()}

          <div className="form-footer right">
            <Button className="primary" onClick={handleForgotVerifyOtp}>Continue</Button>
          </div>
          {codeFooter("1.6")}
        </>
      )}

      {screen === "1.8" && (
        <>
          <Heading title="Choose a new password" sub="Pick a new password for your account." />
          {passwordField("New password", "At least 8 characters", password, setPassword, showPassword, setShowPassword, "Use at least 8 characters. Mixing letters and numbers makes it stronger.")}
          {passwordField("Type it again", "Same new password", passwordConfirm, setPasswordConfirm, showConfirm, setShowConfirm)}

          {actions(null, asyncAction("Save new password", handleResetPassword), true)}
        </>
      )}
    </div>
  );
}
