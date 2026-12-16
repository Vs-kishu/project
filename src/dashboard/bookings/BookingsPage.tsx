import { useEffect, useRef, useState } from "react";
import Icon from "../../components/Icon";
import { competingRequests } from "../../lib/slots";
import { dateNumber, formatCountdown, formatDay, formatDuration, formatMoney, formatRange, TODAY, weekdayShort } from "../../lib/time";
import type { AvailabilitySettings, BookingRequest, Creator, PastCall, UpcomingCall } from "../../types";
import { callStatus, NextCallCard } from "../calls";
import { AiSummariesModal, BookingDrawer, CancelModal, DeclineModal, PastCallsDrawer } from "./modals";

type Props = {
  creator: Creator;
  configured: boolean;
  settings: AvailabilitySettings;
  requests: BookingRequest[];
  upcoming: UpcomingCall[];
  past: PastCall[];
  now: number;
  onSetup: () => void;
  onManage: () => void;
  onAccept: (request: BookingRequest) => void;
  onDecline: (request: BookingRequest) => void;
  onCancel: (call: UpcomingCall) => void;
  onJoin: (call: UpcomingCall) => void;
};

const kindShort = (kind: "video" | "voice") => (kind === "video" ? "Video" : "Voice");
const slotRange = (slot: { start: number; duration: number }) => formatRange({ start: slot.start, end: slot.start + slot.duration });

/** Round letter avatar used across the bookings screens. */
export function LetterAvatar({ name, src, className = "" }: { name: string; src?: string; className?: string }) {
  return (
    <span className={`bk-av ${className}`} aria-hidden="true">
      {src ? <img src={src} alt="" /> : name.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

/* ---------- First visit: intro hero + get started ---------- */

function EmptyBookings({ onSetup }: { onSetup: () => void }) {
  return (
    <main className="page bk-page bk-intro-page">
      <header className="bk-intro-head">
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className="bk-hero" aria-labelledby="bk-hero-title">
        <div className="bk-hero-copy">
          <p className="bk-hero-eyebrow">BOOKINGS · 1:1 CALLS</p>
          <h2 id="bk-hero-title">Get paid for your time,<br />and let brands come to you</h2>
          <p className="bk-hero-text">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
          <div>
            <button type="button" className="bk-hero-cta" onClick={onSetup}>Set up bookings <Icon name="arrowUpRight" size={16} strokeWidth={1.6} /></button>
          </div>
          <p className="bk-hero-note">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <div className="bk-hero-visual" aria-hidden="true">
          <span className="bk-ring r1" /><span className="bk-ring r2" /><span className="bk-ring r3" />
          <div className="bk-hero-card">
            <div className="bk-hero-card-top">
              <span className="bk-av bk-av-tiny">P</span>
              <div><strong>Priya Sharma</strong><span>Video · 30 min · Thu 4:00 PM</span></div>
              <b>₹1,500</b>
            </div>
            <div className="bk-hero-card-actions"><span className="bk-fake-btn">Decline</span><span className="bk-fake-btn dark">Accept</span></div>
          </div>
          <div className="bk-hero-tag"><Icon name="handshake" size={12} strokeWidth={1.6} /> Nike wants a collab call</div>
        </div>
      </section>

      <section className="bk-start" aria-labelledby="bk-start-title">
        <div className="bk-start-head">
          <h2 id="bk-start-title">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2>
          <span className="bk-start-bars" aria-hidden="true"><i /><i /></span>
          <span className="bk-start-count">0 of 2 done</span>
        </div>
        <ol className="bk-start-steps">
          <li>
            <span className="bk-step-num">1</span>
            <h3>Set your hours &amp; prices</h3>
            <p>Pick when people can book you and what each call costs — all on one page.</p>
            <div>
              <button type="button" className="bk-btn bk-btn-dark bk-btn-step" onClick={onSetup}><Icon name="calendar" size={14} strokeWidth={1.6} /> Set hours &amp; prices</button>
            </div>
          </li>
          <li>
            <span className="bk-step-num">2</span>
            <h3>Let AI take brand calls <span className="bk-chip bk-chip-soft">Optional</span></h3>
            <p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </li>
        </ol>
      </section>
    </main>
  );
}

/* ---------- Request card ---------- */

function RequestCard({ request, competing, selected, onView, onDecline, onAccept }: {
  request: BookingRequest;
  competing: BookingRequest[];
  selected: boolean;
  onView: () => void;
  onDecline: () => void;
  onAccept: () => void;
}) {
  return (
    <article className={`bk-request ${selected ? "is-selected" : ""}`}>
      <div className="bk-request-top">
        <LetterAvatar name={request.name} src={request.avatar} />
        <div className="bk-request-who">
          <div className="bk-request-name">
            <strong>{request.name}</strong>
            <span className="bk-chip"><Icon name={request.kind === "video" ? "video" : "phone"} size={12} strokeWidth={1.6} />{kindShort(request.kind)} · {formatDuration(request.slot.duration)}</span>
          </div>
          <span className="bk-request-handle">{request.handle} · {request.history}</span>
        </div>
        <div className="bk-request-price">
          <strong>{formatMoney(request.price)}</strong>
          <span className="bk-chip bk-chip-warn"><Icon name="clock" size={11} strokeWidth={1.8} />Respond in {request.respondWithin}h</span>
        </div>
      </div>
      <div className="bk-request-meta">
        <p className="bk-when"><Icon name="calendar" size={14} strokeWidth={1.5} />{formatDay(request.slot.day)} · {slotRange(request.slot)}</p>
        {competing.length > 0 && (
          <p className="bk-conflict"><Icon name="clock" size={11} strokeWidth={1.8} />{competing.length} other request{competing.length > 1 ? "s" : ""} for this time · the first one you accept gets the slot</p>
        )}
      </div>
      <div className="bk-request-actions">
        <button type="button" className="bk-text-link" onClick={onView}>View details <Icon name="chevronRight" size={12} strokeWidth={1.8} /></button>
        <span className="spacer" />
        <button type="button" className="bk-btn bk-btn-outline" onClick={onDecline}>Decline</button>
        <button type="button" className="bk-btn bk-btn-dark" onClick={onAccept}>Accept</button>
      </div>
    </article>
  );
}

/* ---------- Upcoming row ---------- */

function RowMenu({ name, onCancel }: { name: string; onCancel: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div className="bk-more-wrap" ref={ref}>
      <button type="button" className="bk-more" aria-label={`More actions for ${name}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>⋯</button>
      {open && (
        <div className="bk-more-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onCancel(); }}>Cancel call</button>
        </div>
      )}
    </div>
  );
}

function UpcomingRow({ call, now, onDetails, onJoin, onCancel }: {
  call: UpcomingCall;
  now: number;
  onDetails: () => void;
  onJoin: () => void;
  onCancel: () => void;
}) {
  const status = callStatus(call, now);
  const today = call.slot.day === TODAY;
  return (
    <li className="bk-row">
      <span className={`bk-date ${today ? "is-today" : ""}`}>
        <small>{today ? "TODAY" : weekdayShort(call.slot.day).toUpperCase()}</small>
        <strong>{dateNumber(call.slot.day)}</strong>
      </span>
      <button type="button" className="bk-row-who" onClick={onDetails} aria-label={`Details for your call with ${call.name}`}>
        <LetterAvatar name={call.name} src={call.avatar} />
        <span className="bk-row-info">
          <strong>{call.name}</strong>
          <span><Icon name={call.kind === "video" ? "video" : "phone"} size={13} strokeWidth={1.5} />{slotRange(call.slot)} · {kindShort(call.kind)} · {formatDuration(call.slot.duration)} · {call.price ? formatMoney(call.price) : "Free"}</span>
        </span>
      </button>
      {status.state === "live" && (
        <>
          <span className="bk-pill bk-pill-live"><i />Live</span>
          <button type="button" className="bk-btn bk-btn-red bk-btn-icon" onClick={onJoin}><Icon name="video" size={14} strokeWidth={1.6} />Join now</button>
        </>
      )}
      {status.state === "soon" && (
        <>
          <span className="bk-pill bk-pill-soon"><Icon name="clock" size={12} strokeWidth={1.7} />Starts in {status.minutesUntil} min</span>
          <button type="button" className="bk-btn bk-btn-dark bk-btn-icon" onClick={onJoin}><Icon name="video" size={14} strokeWidth={1.6} />Join</button>
        </>
      )}
      {status.state === "later" && today && <span className="bk-pill"><Icon name="clock" size={12} strokeWidth={1.7} />Starts in {formatCountdown(status.minutesUntil)}</span>}
      {!today && <button type="button" className="bk-btn bk-btn-outline" onClick={onDetails}>Details</button>}
      <RowMenu name={call.name} onCancel={onCancel} />
    </li>
  );
}

/* ---------- Page ---------- */

const STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];

type Dialog =
  | { kind: "request"; request: BookingRequest }
  | { kind: "upcoming"; call: UpcomingCall }
  | { kind: "decline"; request: BookingRequest }
  | { kind: "cancel"; call: UpcomingCall }
  | { kind: "past" | "ai" }
  | null;

export default function BookingsPage(props: Props) {
  const { configured, requests, upcoming, past, now } = props;
  const [dialog, setDialog] = useState<Dialog>(null);

  if (!configured) return <EmptyBookings onSetup={props.onSetup} />;

  const fanRequests = requests.filter((r) => r.audience === "fan");
  const nextCall = upcoming.find((c) => callStatus(c, now).state !== "over");
  const close = () => setDialog(null);
  const selectedId = dialog?.kind === "request" ? dialog.request.id : null;

  return (
    <main className="page bk-page">
      <header className="bk-header">
        <div className="bk-title">
          <h1>Bookings</h1>
          <p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <button type="button" className="bk-btn bk-btn-outline bk-btn-lg" onClick={props.onManage}>
          <Icon name="calendar" size={16} strokeWidth={1.5} /> Manage availability &amp; Pricing
        </button>
      </header>

      <section className="bk-stats" aria-label="Summary">
        {STATS.map((label) => (
          <div key={label} className="bk-stat">
            <div className="bk-stat-box">
              <span className="bk-stat-icon"><Icon name="radio" size={15} strokeWidth={1.6} /></span>
              <div><p>{label}</p><strong>1,000</strong></div>
            </div>
            <p className="bk-stat-trend">
              <span className="bk-stat-trend-icon"><Icon name="trendingUp" size={17} strokeWidth={1.5} /></span>
              <span><b>+12</b> <span>from last week</span></span>
            </p>
          </div>
        ))}
      </section>
      <hr className="bk-rule" />

      <div className="bk-body">
        <div className="bk-left">
          <div className="bk-toolbar">
            <button type="button" className="bk-text-link bk-past-link" onClick={() => setDialog({ kind: "past" })}>Past calls <Icon name="chevronRight" size={12} strokeWidth={1.8} /></button>
          </div>

          <section className="bk-section" aria-labelledby="needs-title">
            <div className="bk-section-head">
              <h2 id="needs-title">NEEDS YOUR RESPONSE</h2>
              <span className="bk-count">{fanRequests.length}</span>
              <span className="spacer" />
              <p>Unanswered requests expire after 48h, or 2h before the call</p>
            </div>
            {fanRequests.length ? fanRequests.map((r) => (
              <RequestCard key={r.id} request={r} competing={competingRequests(r, requests)} selected={selectedId === r.id}
                onView={() => setDialog({ kind: "request", request: r })}
                onDecline={() => setDialog({ kind: "decline", request: r })}
                onAccept={() => props.onAccept(r)} />
            )) : <div className="bk-empty"><Icon name="check" size={16} /> You're all caught up — no requests waiting.</div>}
          </section>

          <section className="bk-section" aria-labelledby="upcoming-title">
            <div className="bk-section-head">
              <h2 id="upcoming-title">UPCOMING</h2>
              <span className="bk-count">{upcoming.length}</span>
            </div>
            {upcoming.length ? (
              <ul className="bk-upcoming">
                {upcoming.map((c) => (
                  <UpcomingRow key={c.id} call={c} now={now}
                    onDetails={() => setDialog({ kind: "upcoming", call: c })}
                    onJoin={() => props.onJoin(c)}
                    onCancel={() => setDialog({ kind: "cancel", call: c })} />
                ))}
              </ul>
            ) : <div className="bk-empty">No upcoming calls. Share your link to get booked.</div>}
          </section>
        </div>

        <aside className="bk-right">
          <NextCallCard call={nextCall} now={now} onJoin={props.onJoin} />
          <section className="bk-ai">
            <Icon name="sparkle" size={16} strokeWidth={1.5} />
            <p>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <button type="button" className="bk-text-link bk-strong" onClick={() => setDialog({ kind: "ai" })}>View all <Icon name="chevronRight" size={12} strokeWidth={1.8} /></button>
          </section>
        </aside>
      </div>

      {dialog?.kind === "request" && (
        <BookingDrawer item={dialog.request} mode="request" canJoin={false} competing={competingRequests(dialog.request, requests)} onClose={close}
          onAccept={() => { props.onAccept(dialog.request); close(); }}
          onDecline={() => setDialog({ kind: "decline", request: dialog.request })} />
      )}
      {dialog?.kind === "upcoming" && (() => {
        const state = callStatus(dialog.call, now).state;
        return (
          <BookingDrawer item={dialog.call} mode="upcoming" competing={[]} canJoin={state === "soon" || state === "live"} onClose={close}
            onJoin={() => { props.onJoin(dialog.call); close(); }}
            onCancel={() => setDialog({ kind: "cancel", call: dialog.call })} />
        );
      })()}
      {dialog?.kind === "decline" && <DeclineModal request={dialog.request} onClose={close} onConfirm={() => { props.onDecline(dialog.request); close(); }} />}
      {dialog?.kind === "cancel" && <CancelModal call={dialog.call} onClose={close} onConfirm={() => { props.onCancel(dialog.call); close(); }} />}
      {dialog?.kind === "past" && <PastCallsDrawer past={past} onClose={close} />}
      {dialog?.kind === "ai" && <AiSummariesModal onClose={close} />}
    </main>
  );
}
