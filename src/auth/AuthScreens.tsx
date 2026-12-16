import { useEffect, useRef, useState } from "react";
import { DEMO_MODE } from "../lib/demo";
import type { CSSProperties, FormEvent, KeyboardEvent, ReactNode } from "react";
import { AppleLogo, GoogleLogo, PhIcon } from "../components/Icon";
import type { AuthMethod } from "../types";
import Landing from "./Landing";

/* ---------- Shell: blurred landing page behind a card ---------- */

type ShellProps = {
  children: ReactNode;
  /** "light" = sign-in entry (white 80% + soft blur); "strong" = every later step (white 50% + heavy blur). */
  blur?: "light" | "strong";
  /** Card top edge in the 1440×960 Figma frame; the card keeps this offset from the viewport centre. */
  top?: number;
  /** Small helper note shown outside the card (demo credentials). */
  hint?: ReactNode;
};

export function AuthShell({ children, blur = "light", top = 180, hint }: ShellProps) {
  return (
    <main className={`auth-shell auth-blur-${blur}`} style={{ "--card-top": `${top}px` } as CSSProperties}>
      <div className="auth-backdrop" aria-hidden="true"><Landing inert /></div>
      <div className="auth-stage">{children}</div>
      {hint && DEMO_MODE && <p className="auth-demo-hint">{hint}</p>}
    </main>
  );
}

/** Inline error row used across the auth flow (warning icon + 12px text). */
export function AuthError({ children, id, iconSize = 14, className = "" }: { children: ReactNode; id?: string; iconSize?: number; className?: string }) {
  return (
    <p className={`auth-error ${className}`} role="alert" id={id}>
      <PhIcon name="warning" size={iconSize} />
      <span>{children}</span>
    </p>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="auth-back-row">
      <button type="button" className="auth-back" aria-label="Back" onClick={onClick}>
        <PhIcon name="arrowLeft" size={16} />
      </button>
    </div>
  );
}

function IdentityChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="identity-chip">
      <span>{value}</span>
      <button type="button" onClick={onEdit}>Edit</button>
    </div>
  );
}

function Heading({ title, lead }: { title: string; lead: ReactNode }) {
  return (
    <div className="step-heading">
      <h1>{title}</h1>
      <p>{lead}</p>
    </div>
  );
}

/* ---------- 1. Email / mobile entry ---------- */

type EntryProps = {
  method: AuthMethod;
  onMethodChange: (method: AuthMethod) => void;
  email: string;
  phone: string;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSocial: (provider: "Google" | "Apple") => void;
};

export function AuthEntry({ method, onMethodChange, email, phone, onEmailChange, onPhoneChange, error, onSubmit, onSocial }: EntryProps) {
  const isEmail = method === "email";
  const value = isEmail ? email : phone;

  return (
    <section className="auth-card auth-entry" aria-label="Sign in or sign up">
      <form className="auth-entry-main" onSubmit={onSubmit} noValidate>
        <div className="auth-brand-mark" aria-hidden="true" />
        <div className="entry-heading">
          <h1>Welcome to Creators.app</h1>
          <p>Please sign in or sign up below.</p>
        </div>
        <div className="label-row">
          <label htmlFor="auth-identity">{isEmail ? "Email" : "Mobile number"}</label>
          <button type="button" className="method-switch" onClick={() => onMethodChange(isEmail ? "phone" : "email")}>
            <PhIcon name={isEmail ? "deviceMobile" : "envelope"} size={16} />
            {isEmail ? "Use Mobile Number" : "Use Email"}
          </button>
        </div>
        <input
          key={method}
          id="auth-identity"
          className={`field auth-field ${error ? "is-invalid" : ""}`}
          type={isEmail ? "email" : "tel"}
          inputMode={isEmail ? "email" : "tel"}
          autoComplete={isEmail ? "email" : "tel"}
          placeholder={isEmail ? "you@email.com" : "+91 00000 00000"}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "auth-identity-error" : undefined}
          onChange={(event) => (isEmail ? onEmailChange(event.target.value) : onPhoneChange(event.target.value))}
          autoFocus
        />
        {error && <AuthError id="auth-identity-error">{error}</AuthError>}
        <button className="btn btn-dark btn-block auth-btn" type="submit" disabled={!value.trim()}>
          {isEmail ? "Continue with Email" : "Send Code"}
        </button>
      </form>
      <hr className="auth-divider" />
      {isEmail && (
        <div className="auth-social">
          <button type="button" className="social-btn" onClick={() => onSocial("Google")}><GoogleLogo size={20} /> Sign in with Google</button>
          <button type="button" className="social-btn" onClick={() => onSocial("Apple")}><AppleLogo size={20} /> Sign in with Apple</button>
        </div>
      )}
    </section>
  );
}

/* ---------- 2. Password (log in or create) ---------- */

type PasswordProps = {
  mode: "login" | "register";
  identity: string;
  password: string;
  onPasswordChange: (value: string) => void;
  error: string;
  busy: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  onForgot: () => void;
};

export function PasswordStep({ mode, identity, password, onPasswordChange, error, busy, onSubmit, onBack, onForgot }: PasswordProps) {
  const [visible, setVisible] = useState(false);
  const isLogin = mode === "login";

  return (
    <form className="auth-card auth-step" aria-label={isLogin ? "Enter your password" : "Create a password"} onSubmit={onSubmit} noValidate>
      <BackButton onClick={onBack} />
      <IdentityChip value={identity} onEdit={onBack} />
      <Heading
        title={isLogin ? "Enter your password" : "Create a password"}
        lead={isLogin ? "Welcome back! Enter your password to continue." : "You're creating a new Creators.app account."}
      />
      <div className={`field-group ${isLogin ? "" : "field-group-register"}`}>
        <label className="visually-hidden" htmlFor="auth-password">Password</label>
        <div className="password-field">
          <input
            id="auth-password"
            className={`field auth-field ${error ? "is-invalid" : ""}`}
            type={visible ? "text" : "password"}
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isLogin ? "Enter your password" : "Create a password"}
            value={password}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "auth-password-error" : isLogin ? undefined : "auth-password-hint"}
            onChange={(event) => onPasswordChange(event.target.value)}
            autoFocus
          />
          <button type="button" className="password-toggle" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
            <PhIcon name={visible ? "eyeSlash" : "eye"} size={20} />
          </button>
        </div>
        {error
          ? <AuthError id="auth-password-error">{error}</AuthError>
          : !isLogin && <p className="auth-hint" id="auth-password-hint">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
        {isLogin && <div className="forgot-row"><button type="button" onClick={onForgot}>Forgot password?</button></div>}
      </div>
      {/* A weak new password keeps the button disabled until the password is edited. */}
      <button className="btn btn-dark btn-block auth-btn" type="submit" disabled={!password || busy || (!isLogin && Boolean(error))}>
        {busy ? (isLogin ? "Logging in…" : "Creating account…") : isLogin ? "Log In" : "Create Account"}
      </button>
    </form>
  );
}

/* ---------- 3. Forgot password + check inbox ---------- */

export function ForgotPassword({ email, busy, onSend, onBack }: { email: string; busy: boolean; onSend: () => void; onBack: () => void }) {
  return (
    <section className="auth-card auth-step" aria-label="Reset your password">
      <BackButton onClick={onBack} />
      <IdentityChip value={email} onEdit={onBack} />
      <Heading title="Reset your password" lead="We'll send a reset link to the email above." />
      <button type="button" className="btn btn-dark btn-block auth-btn" onClick={onSend} disabled={busy}>{busy ? "Sending…" : "Send Reset Link"}</button>
    </section>
  );
}

export function CheckInbox({ email, onBack, onBackToLogin, onResend }: { email: string; onBack: () => void; onBackToLogin: () => void; onResend: () => void }) {
  const [resent, setResent] = useState(false);
  return (
    <section className="auth-card auth-step" aria-label="Check your inbox">
      <BackButton onClick={onBack} />
      <IdentityChip value={email} onEdit={onBack} />
      <Heading title="Check your inbox" lead={`We've sent a password reset link to ${email}.`} />
      <button type="button" className="btn btn-dark btn-block auth-btn" onClick={onBackToLogin}>Back to Log In</button>
      <p className="inbox-resend" aria-live="polite">
        {resent ? "New link sent — check your inbox." : <>Didn't get it? <button type="button" onClick={() => { setResent(true); onResend(); }}>Resend link</button></>}
      </p>
    </section>
  );
}

/* ---------- 4. One-time code ---------- */

type VerifyProps = {
  destination: string;
  error: string;
  busy: boolean;
  onSubmit: (code: string) => void;
  onClearError: () => void;
  onResend: () => void;
  onBack: () => void;
};

export function VerifyCode({ destination, error, busy, onSubmit, onClearError, onResend, onBack }: VerifyProps) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [seconds, setSeconds] = useState(30);
  const cells = useRef<Array<HTMLInputElement | null>>([]);
  const code = digits.join("");

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const fill = (start: number, raw: string) => {
    const incoming = raw.replace(/\D/g, "");
    if (!incoming) return;
    const next = [...digits];
    incoming.slice(0, 6 - start).split("").forEach((digit, offset) => { next[start + offset] = digit; });
    setDigits(next);
    onClearError();
    cells.current[Math.min(start + incoming.length, 5)]?.focus();
  };

  const onKey = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) next[index] = "";
      else if (index > 0) { next[index - 1] = ""; cells.current[index - 1]?.focus(); }
      setDigits(next);
      onClearError();
    }
    if (event.key === "ArrowLeft" && index > 0) cells.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5) cells.current[index + 1]?.focus();
  };

  return (
    <form className="auth-card auth-step" aria-label="Enter verification code" onSubmit={(event) => { event.preventDefault(); onSubmit(code); }} noValidate>
      <BackButton onClick={onBack} />
      <Heading title="Enter verification code" lead={`We sent a 6-digit code to ${destination}.`} />
      <div className={`otp ${error ? "is-invalid" : ""}`} role="group" aria-label="Verification code">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => { cells.current[index] = element; }}
            className="otp-cell"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1}`}
            aria-invalid={Boolean(error)}
            value={digit}
            autoFocus={index === 0}
            onChange={(event) => fill(index, event.target.value.slice(-6))}
            onPaste={(event) => { event.preventDefault(); fill(index, event.clipboardData.getData("text")); }}
            onKeyDown={(event) => onKey(index, event)}
            onFocus={(event) => event.currentTarget.select()}
          />
        ))}
      </div>
      {error && <AuthError>{error}</AuthError>}
      <p className="otp-resend">
        <span>Didn't get a code?</span>
        {seconds > 0
          ? <span className="otp-timer">Resend in 00:{String(seconds).padStart(2, "0")}</span>
          : <button type="button" onClick={() => { setSeconds(30); setDigits(Array(6).fill("")); onClearError(); onResend(); cells.current[0]?.focus(); }}>Resend code</button>}
      </p>
      <button className="btn btn-dark btn-block auth-btn" type="submit" disabled={code.length !== 6 || busy}>{busy ? "Verifying…" : "Verify"}</button>
    </form>
  );
}
