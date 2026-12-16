import { useState } from "react";
import type { FormEvent } from "react";
import { AuthEntry, AuthShell, CheckInbox, ForgotPassword, PasswordStep, VerifyCode } from "./auth/AuthScreens";
import Landing from "./auth/Landing";
import ProfileSetup from "./auth/ProfileSetup";
import WebsiteSetup, { THEME_COLORS, THEME_FONTS } from "./auth/WebsiteSetup";
import { ToastProvider, useToast } from "./components/ui";
import Dashboard from "./dashboard/Dashboard";
import { DEMO_ACCOUNT, DEMO_OTP } from "./lib/data";
import type { AuthMethod, Creator, SiteTheme } from "./types";

type Screen = "landing" | "entry" | "login" | "register" | "forgot" | "inbox" | "verify" | "profile" | "website" | "dashboard";
type Account = { password: string; creator: Creator };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isStrongPassword(value: string) {
  return value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value) && /[^a-zA-Z0-9]/.test(value);
}

function blankCreator(email = "", phone = ""): Creator {
  return { firstName: "", lastName: "", username: "", avatarUrl: "", email, phone, isNew: true };
}

export default function App() {
  return (
    <ToastProvider>
      <Flow />
    </ToastProvider>
  );
}

function Flow() {
  const { notify } = useToast();
  const [screen, setScreen] = useState<Screen>("landing");
  const [method, setMethod] = useState<AuthMethod>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accounts, setAccounts] = useState<Record<string, Account>>({
    [DEMO_ACCOUNT.email]: { password: DEMO_ACCOUNT.password, creator: DEMO_ACCOUNT.creator },
  });
  const [creator, setCreator] = useState<Creator>(blankCreator());
  const [theme, setTheme] = useState<SiteTheme>({ color: THEME_COLORS[0].value, font: THEME_FONTS[0] });

  const go = (next: Screen) => { setError(""); setBusy(false); setScreen(next); };
  const later = (fn: () => void, ms = 650) => { setBusy(true); window.setTimeout(() => { setBusy(false); fn(); }, ms); };

  const submitEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (method === "email") {
      const value = email.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(value)) { setError("Please enter a valid email address."); return; }
      setEmail(value);
      setPassword("");
      go(accounts[value] ? "login" : "register");
    } else {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) { setError("Enter a valid mobile number, e.g. +91 98765 43210."); return; }
      go("verify");
    }
  };

  const submitPassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (screen === "login") {
      const account = accounts[email];
      if (!account || account.password !== password) { setError("Incorrect password. Try again or reset it."); return; }
      later(() => { setCreator(account.creator); setPassword(""); go("dashboard"); });
    } else {
      if (!isStrongPassword(password)) { setError("Password must be 8+ characters and include a letter, a number, and a symbol."); return; }
      later(() => { setCreator(blankCreator(email)); go("profile"); });
    }
  };

  const submitCode = (code: string) => {
    if (code !== DEMO_OTP) { setError("That code didn't match. Try again."); return; }
    const digits = phone.replace(/\D/g, "");
    later(() => {
      if (digits === DEMO_ACCOUNT.phoneDigits || `91${digits}` === DEMO_ACCOUNT.phoneDigits) {
        setCreator(DEMO_ACCOUNT.creator);
        go("dashboard");
      } else {
        setCreator(blankCreator("", phone.trim()));
        go("profile");
      }
    });
  };

  const signOut = () => {
    setPassword("");
    setEmail("");
    setPhone("");
    setMethod("email");
    go("landing");
  };

  if (screen === "landing") return <Landing onSignIn={() => go("entry")} onJoin={() => go("entry")} />;

  if (screen === "website") {
    return (
      <WebsiteSetup
        name={`${creator.firstName} ${creator.lastName}`}
        username={creator.username}
        avatarUrl={creator.avatarUrl}
        theme={theme}
        onThemeChange={setTheme}
        continueLabel="Complete Building the Website"
        onContinue={() => { notify(`Your website is live at creators.app/${creator.username}`, "success"); go("dashboard"); }}
        secondaryLabel="Skip to Dashboard"
        onSecondary={() => go("dashboard")}
      />
    );
  }

  if (screen === "dashboard") {
    return <Dashboard creator={creator} theme={theme} onThemeChange={setTheme} onSignOut={signOut} />;
  }

  // Card top edge per screen, taken from the Figma frames (1440×960). Errors grow the card downwards.
  const cardTop = screen === "entry" ? (method === "email" ? 174 : 262)
    : screen === "register" ? 267
    : screen === "verify" ? 287
    : screen === "profile" ? 222
    : 251;
  const hint = screen === "entry" || screen === "login"
    ? <>Demo: <b>{DEMO_ACCOUNT.email}</b> / <b>{DEMO_ACCOUNT.password}</b> signs in — any other email creates an account.</>
    : screen === "verify" ? <>Demo code: <b>{DEMO_OTP}</b></> : null;

  return (
    <AuthShell blur={screen === "entry" ? "light" : "strong"} top={cardTop} hint={hint}>
      {screen === "entry" && (
        <AuthEntry
          method={method}
          onMethodChange={(next) => { setMethod(next); setError(""); }}
          email={email}
          phone={phone}
          onEmailChange={(value) => { setEmail(value); setError(""); }}
          onPhoneChange={(value) => { setPhone(value); setError(""); }}
          error={error}
          onSubmit={submitEntry}
          onSocial={(provider) => {
            notify(`Signed in with ${provider} — let's set up your profile.`);
            setCreator(blankCreator());
            go("profile");
          }}
        />
      )}
      {(screen === "login" || screen === "register") && (
        <PasswordStep
          key={screen}
          mode={screen}
          identity={email}
          password={password}
          onPasswordChange={(value) => { setPassword(value); setError(""); }}
          error={error}
          busy={busy}
          onSubmit={submitPassword}
          onBack={() => go("entry")}
          onForgot={() => go("forgot")}
        />
      )}
      {screen === "forgot" && (
        <ForgotPassword email={email} busy={busy} onBack={() => go("login")} onSend={() => later(() => go("inbox"))} />
      )}
      {screen === "inbox" && (
        <CheckInbox email={email} onBack={() => go("forgot")} onBackToLogin={() => { setPassword(""); go("login"); }} onResend={() => notify("We sent you a new reset link.")} />
      )}
      {screen === "verify" && (
        <VerifyCode
          destination={phone.trim()}
          error={error}
          busy={busy}
          onSubmit={submitCode}
          onClearError={() => setError("")}
          onResend={() => notify(`New code sent to ${phone.trim()}.`)}
          onBack={() => go("entry")}
        />
      )}
      {screen === "profile" && (
        <ProfileSetup
          initial={{ firstName: creator.firstName, lastName: creator.lastName, username: creator.username, avatarUrl: creator.avatarUrl }}
          onComplete={(profile) => {
            const next = { ...creator, ...profile };
            setCreator(next);
            if (next.email) setAccounts((current) => ({ ...current, [next.email]: { password, creator: next } }));
            setPassword("");
            go("website");
          }}
        />
      )}
    </AuthShell>
  );
}
