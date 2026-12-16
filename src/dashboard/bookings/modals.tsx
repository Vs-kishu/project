import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Icon from "../../components/Icon";
import { Avatar, CloseButton, FieldError, Modal } from "../../components/ui";
import { openStartTimes } from "../../lib/slots";
import { formatDay, formatDuration, formatMoney, formatRange, formatTime, relativeDay, TODAY } from "../../lib/time";
import type { AvailabilitySettings, BookingRequest, Creator, PastCall, UpcomingCall } from "../../types";

const firstName = (name: string) => name.split(" ")[0];
const kindLabel = (kind: "video" | "voice") => (kind === "video" ? "Video call" : "Voice call");

/* ---------- Right-hand side panel ---------- */

/** "her" / "his" for the demo people; "their" otherwise. */
const PRONOUNS: Record<string, string> = { Priya: "her", Ananya: "her", Meera: "her", Rohan: "his", Kabir: "his", Ishaan: "his" };
const possessive = (name: string) => PRONOUNS[firstName(name)] ?? "their";

export function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <Modal onClose={onClose} labelledBy="drawer-title" className="bk-panel">
      <div className="bk-panel-head bk-panel-head-simple">
        <h2 id="drawer-title">{title}</h2>
      </div>
      <div className="bk-panel-rule" />
      <div className="bk-panel-body" tabIndex={-1} data-autofocus>{children}</div>
      {footer && <div className="bk-panel-foot">{footer}</div>}
      <button type="button" className="bk-x bk-x-abs" aria-label="Close" onClick={onClose}>✕</button>
    </Modal>
  );
}

function DetailRow({ icon, label, value, note }: { icon: "video" | "phone" | "calendar" | "wallet"; label: string; value: string; note?: string }) {
  return (
    <div className="bk-detail">
      <span className="bk-detail-icon"><Icon name={icon} size={15} strokeWidth={1.5} /></span>
      <div>
        <p className="bk-detail-label">{label}</p>
        <p className="bk-detail-value">{value}</p>
        {note && <p className="bk-detail-note">{note}</p>}
      </div>
    </div>
  );
}

export function BookingDrawer({ item, mode, competing, onClose, onAccept, onDecline, onCancel, onJoin, canJoin }: {
  item: BookingRequest | UpcomingCall;
  mode: "request" | "upcoming";
  competing: BookingRequest[];
  canJoin: boolean;
  onClose: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
  onCancel?: () => void;
  onJoin?: () => void;
}) {
  const request = mode === "request" ? (item as BookingRequest) : null;
  const message = request ? request.message : (item as UpcomingCall).note;
  const first = firstName(item.name);
  const brand = item.audience === "brand";
  const sub = request?.fanSince ? `${item.handle} · Fan since ${request.fanSince}` : item.handle;
  const when = `${formatDay(item.slot.day)} · ${formatRange({ start: item.slot.start, end: item.slot.start + item.slot.duration })} IST`;
  const conflict = competing.length
    ? `${competing.length} other request${competing.length > 1 ? "s" : ""} for this time — the first one you accept gets the slot`
    : undefined;
  const paidNote = request
    ? `Held safely until you accept. Refunded to ${first} automatically if you decline.`
    : `Paid out to your wallet after the call. ${first} is refunded in full if you cancel.`;

  return (
    <Modal onClose={onClose} labelledBy="panel-title" className="bk-panel">
      <div className="bk-panel-head">
        <span className="bk-av bk-av-xl" aria-hidden="true">{item.avatar ? <img src={item.avatar} alt="" /> : item.name[0]?.toUpperCase()}</span>
        <div className="bk-panel-who">
          <h2 id="panel-title">{item.name}</h2>
          <p>{sub}</p>
          <div className="bk-panel-chips">
            {request && <span className="bk-chip bk-chip-soft">{request.history}</span>}
            {request && <span className="bk-chip bk-chip-warn"><Icon name="clock" size={11} strokeWidth={1.8} />Respond in {request.respondWithin}h</span>}
            {!request && <span className="bk-chip bk-chip-soft">{relativeDay(item.slot.day) === "Today" ? "Today" : "Upcoming"}</span>}
          </div>
        </div>
      </div>
      <div className="bk-panel-rule" />
      <div className="bk-panel-body" tabIndex={-1} data-autofocus>
        <div className="bk-details">
          <DetailRow icon={item.kind === "video" ? "video" : "phone"} label="Call" value={`${kindLabel(item.kind)} · ${formatDuration(item.slot.duration)}`} />
          <DetailRow icon="calendar" label="When" value={when} note={conflict} />
          <DetailRow icon="wallet" label="Payment" value={item.price ? `${formatMoney(item.price)} ${brand ? "discovery fee" : "paid"}` : "Free"} note={item.price ? paidNote : undefined} />
        </div>
        {message && (
          <div className="bk-message">
            <p>{request ? `Message from ${first}` : "What it's about"}</p>
            <blockquote>“{message.replace(/'/g, "’")}”</blockquote>
          </div>
        )}
      </div>
      <div className="bk-panel-foot">
        {mode === "request" ? (
          <>
            <button type="button" className="bk-btn bk-btn-lg bk-btn-danger-outline" onClick={onDecline}>Decline</button>
            <button type="button" className="bk-btn bk-btn-lg bk-btn-dark" onClick={onAccept}>Accept</button>
          </>
        ) : (
          <>
            <button type="button" className="bk-btn bk-btn-lg bk-btn-danger-outline" onClick={onCancel}>Cancel call</button>
            <button type="button" className="bk-btn bk-btn-lg bk-btn-dark" disabled={!canJoin} onClick={onJoin}>{canJoin ? "Join call" : `Opens at ${formatTime(item.slot.start - 10)}`}</button>
          </>
        )}
      </div>
      <button type="button" className="bk-x bk-x-abs" aria-label="Close" onClick={onClose}>✕</button>
    </Modal>
  );
}

/* ---------- Decline ---------- */

const FAN_REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const BRAND_REASONS = ["I’m not available then", "Not the right fit", "Budget too low", "Other"];

export function DeclineModal({ request, onClose, onConfirm }: { request: BookingRequest; onClose: () => void; onConfirm: () => void }) {
  const reasons = request.audience === "brand" ? BRAND_REASONS : FAN_REASONS;
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const first = firstName(request.name);
  const textarea = useRef<HTMLTextAreaElement>(null);
  // Runs after Modal's own autofocus (child effects run first), so the message box gets focus like the design.
  useEffect(() => { textarea.current?.focus(); }, []);

  return (
    <Modal onClose={onClose} labelledBy="decline-title" className="bk-decline">
      <div className="bk-decline-head">
        <div>
          <h2 id="decline-title">Decline {first}’s request?</h2>
          <p>{formatDay(request.slot.day)} · {formatTime(request.slot.start)} · {request.kind === "video" ? "Video" : "Voice"} · {formatDuration(request.slot.duration)} · {formatMoney(request.price)}</p>
        </div>
      </div>

      <div className="bk-decline-group">
        <p className="bk-decline-label" id="reason-label">Reason</p>
        <div className="bk-reasons" role="radiogroup" aria-labelledby="reason-label">
          {reasons.map((r) => (
            <button type="button" key={r} role="radio" aria-checked={reason === r} className={`bk-reason ${reason === r ? "on" : ""}`} onClick={() => setReason(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="bk-decline-group bk-decline-msg">
        <label className="bk-decline-label" htmlFor="decline-msg">Message for {first} <span>(optional)</span></label>
        <p className="bk-decline-hint">{first} will see this. A short note on why helps.</p>
        <div className="bk-textarea">
          <textarea id="decline-msg" ref={textarea} rows={2} maxLength={300}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            value={message} onChange={(e) => setMessage(e.target.value)} />
          <span>{message.length} / 300</span>
        </div>
      </div>

      <label className="bk-check">
        <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
        <span className="bk-check-box" aria-hidden="true"><Icon name="check" size={12} strokeWidth={2.4} /></span>
        <span className="bk-check-text">
          <strong>Send my booking link so {first} can pick another time</strong>
          <span>They’ll see your open times for the next 30 days.</span>
        </span>
      </label>

      <div className="bk-decline-info">
        <Icon name="wallet" size={14} strokeWidth={1.5} />
        <p>{first} gets {possessive(request.name)} {formatMoney(request.price)} back automatically. The slot opens up for others.</p>
      </div>

      <div className="bk-decline-foot">
        <button type="button" className="bk-btn bk-btn-lg bk-btn-outline" onClick={onClose}>Cancel</button>
        <button type="button" className="bk-btn bk-btn-lg bk-btn-red" onClick={onConfirm}>Decline request</button>
      </div>
      <button type="button" className="bk-x bk-x-abs" aria-label="Close" onClick={onClose}>✕</button>
    </Modal>
  );
}

/* ---------- Cancel an upcoming call ---------- */

export function CancelModal({ call, onClose, onConfirm }: { call: UpcomingCall; onClose: () => void; onConfirm: () => void }) {
  const [message, setMessage] = useState("");
  return (
    <Modal onClose={onClose} labelledBy="cancel-title" className="confirm-modal">
      <span className="confirm-icon danger"><Icon name="phoneOff" size={22} /></span>
      <h2 id="cancel-title">Cancel your call with {firstName(call.name)}?</h2>
      <p>{relativeDay(call.slot.day)} at {formatTime(call.slot.start)} · {firstName(call.name)} gets a full refund of {formatMoney(call.price)}. Frequent cancellations lower your page ranking.</p>
      <textarea className="field textarea" rows={3} maxLength={300} aria-label="Message" placeholder="Let them know why (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
      <div className="confirm-actions">
        <button type="button" className="btn btn-danger" onClick={onConfirm}>Cancel call</button>
        <button type="button" className="btn btn-ghost" onClick={onClose} data-autofocus>Keep call</button>
      </div>
    </Modal>
  );
}

/* ---------- Schedule a brand call ---------- */

export function ScheduleBrandCallModal({ settings, booked, now, onClose, onSchedule }: {
  settings: AvailabilitySettings;
  booked: UpcomingCall[];
  now: number;
  onClose: () => void;
  onSchedule: (call: UpcomingCall) => void;
}) {
  const duration = settings.pricing.brandCall.duration;
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => TODAY + i)
    .map((day) => ({ day, times: openStartTimes(day, duration, settings, booked, now) }))
    .filter((d) => d.times.length), [duration, settings, booked, now]);
  const [brand, setBrand] = useState("");
  const [email, setEmail] = useState("");
  const [day, setDay] = useState(days[0]?.day ?? null);
  const [time, setTime] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const times = days.find((d) => d.day === day)?.times ?? [];
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  const ok = brand.trim() && emailOk && day !== null && time !== null;

  return (
    <Modal onClose={onClose} labelledBy="schedule-title" className="schedule-modal">
      <div className="modal-head">
        <div>
          <h2 id="schedule-title">Schedule a brand call</h2>
          <p>{formatDuration(duration)} video call · we'll email the invite and calendar hold.</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="form-grid">
        <label>
          <span className="field-label">Brand name</span>
          <input className={`field ${tried && !brand.trim() ? "is-invalid" : ""}`} value={brand} placeholder="e.g. Nykaa" onChange={(e) => setBrand(e.target.value)} data-autofocus />
        </label>
        <label>
          <span className="field-label">Contact email</span>
          <input className={`field ${tried && !emailOk ? "is-invalid" : ""}`} type="email" value={email} placeholder="name@brand.com" onChange={(e) => setEmail(e.target.value)} />
        </label>
      </div>
      {tried && (!brand.trim() || !emailOk) && <FieldError>Add the brand name and a valid email.</FieldError>}
      <p className="field-label">Pick a day</p>
      {days.length ? (
        <div className="day-scroller">
          {days.map((d) => (
            <button type="button" key={d.day} className={`day-pill ${day === d.day ? "on" : ""}`} onClick={() => { setDay(d.day); setTime(null); }}>
              <span>{relativeDay(d.day) === formatDay(d.day) ? formatDay(d.day).split(",")[0] : relativeDay(d.day)}</span>
              <strong>{formatDay(d.day).split(" ").pop()}</strong>
            </button>
          ))}
        </div>
      ) : <p className="muted">No open slots in the next 2 weeks. Add more hours in Availability.</p>}
      {day !== null && (
        <>
          <p className="field-label">Open times <span className="muted">· follows your hours, breaks and notice period</span></p>
          <div className="chip-group">
            {times.map((t) => <button type="button" key={t} className={`choice-chip ${time === t ? "on" : ""}`} onClick={() => setTime(t)}>{formatTime(t)}</button>)}
          </div>
          {tried && time === null && <FieldError>Pick a time.</FieldError>}
        </>
      )}
      <label className="field-label" htmlFor="brand-note">Agenda <span className="muted">(optional)</span></label>
      <input id="brand-note" className="field" value={note} placeholder="What do you want to discuss?" onChange={(e) => setNote(e.target.value)} />
      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-dark" onClick={() => {
          setTried(true);
          if (!ok || day === null || time === null) return;
          onSchedule({ id: `u-brand-${Date.now()}`, audience: "brand", name: brand.trim(), handle: email.trim(), kind: "video", slot: { day, start: time, duration }, price: 0, note: note.trim() || undefined });
        }}>Send invite</button>
      </div>
    </Modal>
  );
}

/* ---------- Booking page preview ---------- */

export function PreviewModal({ creator, settings, onClose }: { creator: Creator; settings: AvailabilitySettings; onClose: () => void }) {
  const name = `${creator.firstName} ${creator.lastName}`.trim();
  const options = [
    ...settings.pricing.video.filter((o) => o.enabled).map((o) => ({ ...o, kind: "video" as const })),
    ...settings.pricing.voice.filter((o) => o.enabled).map((o) => ({ ...o, kind: "voice" as const })),
  ];
  const [picked, setPicked] = useState(0);
  return (
    <Modal onClose={onClose} labelledBy="preview-title" className="preview-modal">
      <div className="browser-bar"><span /><span /><span /><p>creators.app/{creator.username}/book</p><CloseButton onClick={onClose} /></div>
      <div className="booking-preview">
        <Avatar name={name} src={creator.avatarUrl} size={72} />
        <h2 id="preview-title">Book a call with {creator.firstName}</h2>
        <p className="muted">Usually responds within a day · refunded if declined</p>
        <ul>
          {options.map((o, i) => (
            <li key={`${o.kind}${o.duration}`}>
              <button type="button" className={picked === i ? "on" : ""} onClick={() => setPicked(i)}>
                <Icon name={o.kind === "video" ? "video" : "phone"} size={18} />
                <span>{formatDuration(o.duration)} {o.kind} call</span>
                <strong>{formatMoney(o.price)}</strong>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-dark btn-block" disabled>Choose a time</button>
        <p className="preview-foot">This is a preview — bookings are disabled.</p>
      </div>
    </Modal>
  );
}

/* ---------- Past calls ---------- */

export function PastCallsDrawer({ past, onClose }: { past: PastCall[]; onClose: () => void }) {
  return (
    <Drawer title="Past calls" onClose={onClose}>
      {past.length ? (
        <ul className="past-list">
          {past.map((call) => (
            <li key={call.id}>
              <Avatar name={call.name} src={call.avatar} size={40} />
              <div><strong>{call.name}</strong><span>{formatDay(call.slot.day)} · {kindLabel(call.kind)} · {formatDuration(call.slot.duration)}</span></div>
              <div className="past-right">
                <strong>{call.outcome === "Completed" && call.price ? formatMoney(call.price) : "—"}</strong>
                <span className={`status-chip ${call.outcome.toLowerCase()}`}>{call.outcome}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="muted">No past calls yet.</p>}
    </Drawer>
  );
}

/* ---------- AI agent summaries ---------- */

const SUMMARIES = [
  { brand: "Zomato", when: "Yesterday", text: "Creator marketing team. ₹60k budget for 2 reels in November around their winter menu. Asked for your media kit — shared. They booked a discovery call for Mon, Oct 12." },
  { brand: "Lenskart", when: "2 days ago", text: "Summer frames launch, 3-reel campaign, flexible budget. Prefers a call this week; requested Thu, Oct 8 at 4:00 PM." },
];

export function AiSummariesModal({ onClose }: { onClose: () => void }) {
  return (
    <Drawer title="AI agent conversations" onClose={onClose}>
      <p className="muted">Your agent answers brand DMs, shares your rates and books discovery calls. Here's what it handled this week.</p>
      <ul className="summary-list">
        {SUMMARIES.map((s) => (
          <li key={s.brand}>
            <div className="summary-head"><Avatar name={s.brand} size={36} /><strong>{s.brand}</strong><span className="muted">{s.when}</span></div>
            <p>{s.text}</p>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
