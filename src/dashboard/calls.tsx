import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { Avatar } from "../components/ui";
import { formatCountdown, formatDuration, formatTime, PHASE_NOW, relativeDay, TODAY } from "../lib/time";
import type { CallPhase, UpcomingCall } from "../types";

export type CallStatus =
  | { state: "later"; minutesUntil: number; opensAt: number }
  | { state: "soon"; minutesUntil: number }
  | { state: "live"; minutesSince: number }
  | { state: "over" };

/** Join opens 10 minutes before the start and closes when the call ends. */
export function callStatus(call: UpcomingCall, now: number): CallStatus {
  const until = (call.slot.day - TODAY) * 1440 + call.slot.start - now;
  if (until > 10) return { state: "later", minutesUntil: until, opensAt: call.slot.start - 10 };
  if (until > 0) return { state: "soon", minutesUntil: until };
  if (-until < call.slot.duration) return { state: "live", minutesSince: -until };
  return { state: "over" };
}

function untilLabel(call: UpcomingCall, minutes: number) {
  if (call.slot.day === TODAY) return `in ${formatCountdown(minutes)}`;
  const days = call.slot.day - TODAY;
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

/* ---------- Dark "Next call" card ---------- */

export function NextCallCard({ call, now, onJoin }: { call?: UpcomingCall; now: number; onJoin: (call: UpcomingCall) => void }) {
  if (!call) {
    return (
      <section className="next-call" aria-label="Next call">
        <div className="next-call-top"><span className="next-call-tag">Next call</span></div>
        <p className="next-call-note">No calls booked yet. Accepted requests show up here.</p>
      </section>
    );
  }
  const status = callStatus(call, now);
  const live = status.state === "live";
  const first = call.name.split(" ")[0];
  return (
    <section className={`next-call ${live ? "is-live" : ""}`} aria-label="Next call">
      <div className="next-call-top">
        <span className="next-call-tag">{live ? "Live now" : "Next call"}</span>
        <span className="next-call-when">
          {status.state === "live" ? `Started ${status.minutesSince || 1} min ago` : status.state === "over" ? "Ended" : untilLabel(call, status.minutesUntil)}
        </span>
      </div>
      <div className="next-call-person">
        <span className="next-call-avatar" aria-hidden="true">{call.avatar ? <img src={call.avatar} alt="" /> : call.name[0]?.toUpperCase()}</span>
        <div>
          <strong>{call.name}</strong>
          <span>{relativeDay(call.slot.day)} · {formatTime(call.slot.start)} · {call.kind === "video" ? "Video" : "Voice"} · {formatDuration(call.slot.duration)}</span>
        </div>
      </div>
      {status.state === "later" && (
        <>
          <button type="button" className="next-call-btn waiting" disabled>
            Opens at {call.slot.day === TODAY ? "" : `${relativeDay(call.slot.day)}, `}{formatTime(status.opensAt)}
          </button>
          <p className="next-call-note">You can join 10 minutes before the call.</p>
        </>
      )}
      {status.state === "soon" && (
        <>
          <button type="button" className="next-call-btn" onClick={() => onJoin(call)}>Join call</button>
          <p className="next-call-note">Check your camera and mic in the lobby before {first} joins.</p>
        </>
      )}
      {status.state === "live" && (
        <>
          <button type="button" className="next-call-btn live" onClick={() => onJoin(call)}>Join now</button>
          <p className="next-call-note">{first} is waiting for you.</p>
        </>
      )}
    </section>
  );
}

/* ---------- Floating alerts on every dashboard page ---------- */

export function CallAlert({ call, now, onJoin, onDismiss, onSnooze }: {
  call: UpcomingCall;
  now: number;
  onJoin: () => void;
  onDismiss: () => void;
  onSnooze: () => void;
}) {
  const status = callStatus(call, now);
  if (status.state !== "soon" && status.state !== "live") return null;
  const first = call.name.split(" ")[0];
  const live = status.state === "live";
  return (
    <aside className={`call-alert ${live ? "is-live" : ""}`} role="alert">
      <div className="call-alert-head">
        <span className="call-alert-avatar" aria-hidden="true">{call.avatar ? <img src={call.avatar} alt="" /> : call.name[0]?.toUpperCase()}</span>
        <div className="call-alert-body">
          <p className="call-alert-tag">{live ? <><i />LIVE NOW</> : `STARTS IN ${status.minutesUntil} MIN`}</p>
          <strong>{live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}</strong>
          <span>{call.name} · {call.kind === "video" ? "Video" : "Voice"} · {formatDuration(call.slot.duration)}</span>
        </div>
        <button type="button" className="call-alert-close" aria-label="Close" onClick={onDismiss}>✕</button>
      </div>
      <div className="call-alert-actions">
        <button type="button" className="call-alert-btn" onClick={live ? onDismiss : onSnooze}>{live ? "Dismiss" : "Remind me in 5 min"}</button>
        <button type="button" className={`call-alert-btn ${live ? "red" : "dark"}`} onClick={onJoin}>
          <Icon name={call.kind === "video" ? "video" : "phone"} size={14} strokeWidth={1.6} />{live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </aside>
  );
}

/* ---------- Prototype time switcher ---------- */

const PHASE_LABELS: Record<CallPhase, string> = {
  later: "Kabir's call in 2h 15m",
  soon: "Kabir's call in 10 min",
  live: "Kabir's call is live",
};

export function DemoClock({ phase, onChange }: { phase: CallPhase; onChange: (phase: CallPhase) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div className="demo-clock" ref={root}>
      {open && (
        <div className="demo-clock-menu" role="menu">
          <p>Prototype: jump to a time today</p>
          {(Object.keys(PHASE_LABELS) as CallPhase[]).map((key) => (
            <button type="button" role="menuitemradio" aria-checked={phase === key} key={key} className={phase === key ? "on" : ""} onClick={() => { onChange(key); setOpen(false); }}>
              <b>{formatTime(PHASE_NOW[key])}</b><span>{PHASE_LABELS[key]}</span>
              {phase === key && <Icon name="check" size={16} />}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="demo-clock-pill" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="clock" size={16} /> Mon, Oct 5 · {formatTime(PHASE_NOW[phase])}
      </button>
    </div>
  );
}

/* ---------- Lobby + in-call ---------- */

export function CallRoom({ call, now, creatorName, creatorAvatar, onClose, onEnd }: {
  call: UpcomingCall;
  now: number;
  creatorName: string;
  creatorAvatar: string;
  onClose: () => void;
  onEnd: () => void;
}) {
  const [stage, setStage] = useState<"lobby" | "call">("lobby");
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(call.kind === "video");
  const [seconds, setSeconds] = useState(0);
  const first = call.name.split(" ")[0];
  const status = callStatus(call, now);
  const guestHere = status.state === "live" || stage === "call";

  useEffect(() => {
    if (stage !== "call") return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && stage === "lobby") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [stage, onClose]);

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const controls = (
    <div className="call-controls">
      <button type="button" className={`round-btn ${mic ? "" : "off"}`} aria-pressed={!mic} aria-label={mic ? "Mute microphone" : "Unmute microphone"} onClick={() => setMic((v) => !v)}>
        <Icon name={mic ? "mic" : "micOff"} size={22} />
      </button>
      {call.kind === "video" && (
        <button type="button" className={`round-btn ${cam ? "" : "off"}`} aria-pressed={!cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} onClick={() => setCam((v) => !v)}>
          <Icon name={cam ? "video" : "videoOff"} size={22} />
        </button>
      )}
      {stage === "call" && (
        <button type="button" className="round-btn end" aria-label="End call" onClick={onEnd}><Icon name="phoneOff" size={22} /></button>
      )}
    </div>
  );

  return (
    <div className="call-room" role="dialog" aria-modal="true" aria-label={`Call with ${call.name}`}>
      {stage === "lobby" ? (
        <div className="lobby">
          <button type="button" className="icon-button lobby-close" aria-label="Leave lobby" onClick={onClose}><Icon name="x" size={22} /></button>
          <div className="lobby-preview">
            {cam ? <div className="self-video"><Avatar name={creatorName} src={creatorAvatar} size={96} /><span className="self-label">You · camera on</span></div>
              : <div className="self-video off"><Avatar name={creatorName} src={creatorAvatar} size={96} /><span className="self-label">Camera is off</span></div>}
            {controls}
          </div>
          <div className="lobby-side">
            <p className="lobby-kicker">{call.kind === "video" ? "Video" : "Voice"} call · {formatDuration(call.slot.duration)}</p>
            <h2>Ready to join?</h2>
            <p className="lobby-status">
              {guestHere ? <><i className="live-dot" /> {first} is in the call and waiting</> : <>{first} hasn't joined yet — starts at {formatTime(call.slot.start)}</>}
            </p>
            <ul className="lobby-checks">
              <li><Icon name="check" size={16} /> Microphone {mic ? "working" : "muted"}</li>
              {call.kind === "video" && <li><Icon name="check" size={16} /> Camera {cam ? "on" : "off"}</li>}
              <li><Icon name="check" size={16} /> Connection is good</li>
            </ul>
            {call.note && <p className="lobby-note">“{call.note}”</p>}
            <button type="button" className={`btn btn-lg btn-block ${guestHere ? "btn-live" : "btn-dark"}`} onClick={() => setStage("call")} data-autofocus>Join now</button>
          </div>
        </div>
      ) : (
        <div className="in-call">
          <header className="in-call-top">
            <span><i className="live-dot" /> {call.name} · {clock}</span>
            <span>{formatDuration(call.slot.duration)} booked · ends at {formatTime(call.slot.start + call.slot.duration)}</span>
          </header>
          <div className="in-call-stage">
            <div className="remote-tile">
              <Avatar name={call.name} src={call.avatar} size={132} />
              <strong>{call.name}</strong>
              <span>{call.kind === "video" ? "Video" : "Voice"} call</span>
            </div>
            <div className={`pip ${cam ? "" : "off"}`}>
              <Avatar name={creatorName} src={creatorAvatar} size={54} />
              <span>You{mic ? "" : " · muted"}</span>
            </div>
          </div>
          {controls}
        </div>
      )}
    </div>
  );
}
