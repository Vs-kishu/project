import { useCallback, useEffect, useMemo, useState } from "react";
import Icon from "../components/Icon";
import { Modal, useToast } from "../components/ui";
import WebsiteSetup from "../auth/WebsiteSetup";
import { DEFAULT_AVAILABILITY, EARNED_THIS_MONTH, SEED_PAST, SEED_REQUESTS, SEED_UPCOMING } from "../lib/data";
import { competingRequests, sortByTime } from "../lib/slots";
import { formatMoney, PHASE_NOW, TODAY } from "../lib/time";
import type { AvailabilitySettings, BookingRequest, CallPhase, Creator, DashboardTab, PastCall, SiteTheme, UpcomingCall } from "../types";
import AvailabilityPage from "./availability/AvailabilityPage";
import type { AvailTab } from "./availability/AvailabilityPage";
import BookingsPage from "./bookings/BookingsPage";
import { ScheduleBrandCallModal } from "./bookings/modals";
import { CallAlert, CallRoom, callStatus, DemoClock } from "./calls";
import { DEMO_MODE } from "../lib/demo";
import HomePage from "./HomePage";
import PlaceholderPage from "./PlaceholderPage";
import Sidebar from "./Sidebar";

type View = "main" | "availability" | "website";

/** Where the creator wants to go when an unsaved-changes guard interrupts. */
type PendingNav =
  | { kind: "leave"; tab: DashboardTab | null; view: View }
  | { kind: "tab"; to: AvailTab };

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/* Demo data shown on Bookings: this week's calls. Brand requests stay in state (they compete for slots) but are listed in Brands & Work. */
const INITIAL_REQUESTS = SEED_REQUESTS;
const INITIAL_UPCOMING = SEED_UPCOMING.filter((c) => c.audience === "fan" && c.slot.day < TODAY + 7);
/** Calls booked beyond this week (and brand calls): not listed on Bookings, but they still block unavailable days. */
const LATER_BOOKED = SEED_UPCOMING.filter((c) => !INITIAL_UPCOMING.includes(c));

type Undo = { id: number; message: string; request: BookingRequest; index: number };

/** The parts of the settings each tab owns. */
function availabilityPart(s: AvailabilitySettings) {
  return JSON.stringify({ timezone: s.timezone, week: s.week, rules: s.rules, unavailable: s.unavailable });
}
function pricingPart(s: AvailabilitySettings) {
  return JSON.stringify(s.pricing);
}

type DashboardProps = {
  creator: Creator;
  theme: SiteTheme;
  onThemeChange: (theme: SiteTheme) => void;
  onSignOut: () => void;
};

export default function Dashboard({ creator, theme, onThemeChange, onSignOut }: DashboardProps) {
  const { notify } = useToast();
  const [tab, setTab] = useState<DashboardTab>(creator.isNew ? "Bookings" : "Home");
  const [view, setView] = useState<View>("main");
  const [availTab, setAvailTab] = useState<AvailTab>("availability");
  const [configured, setConfigured] = useState(!creator.isNew);
  const [saved, setSaved] = useState<AvailabilitySettings>(() => clone(DEFAULT_AVAILABILITY));
  const [draft, setDraft] = useState<AvailabilitySettings>(() => clone(DEFAULT_AVAILABILITY));
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<PendingNav | null>(null);

  const [requests, setRequests] = useState<BookingRequest[]>(INITIAL_REQUESTS);
  const [upcoming, setUpcoming] = useState<UpcomingCall[]>(INITIAL_UPCOMING);
  const [past, setPast] = useState<PastCall[]>(SEED_PAST);
  const [, setEarned] = useState(EARNED_THIS_MONTH);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [scheduling, setScheduling] = useState(false);

  const [phase, setPhase] = useState<CallPhase>("later");
  const now = PHASE_NOW[phase];
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [room, setRoom] = useState<UpcomingCall | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const name = `${creator.firstName} ${creator.lastName}`.trim();
  const availabilityDirty = availabilityPart(draft) !== availabilityPart(saved);
  const pricingDirty = pricingPart(draft) !== pricingPart(saved);
  const dirty = availabilityDirty || pricingDirty;
  const tabDirty = availTab === "availability" ? availabilityDirty : pricingDirty;

  const sortedUpcoming = useMemo(() => sortByTime(upcoming), [upcoming]);
  const alertCall = configured
    ? sortedUpcoming.find((call) => {
        const status = callStatus(call, now);
        return (status.state === "soon" || status.state === "live") && !dismissed.includes(`${call.id}:${status.state}`);
      })
    : undefined;

  /* ---------- Navigation with the unsaved-changes guard ---------- */

  const go = useCallback((nextTab: DashboardTab | null, nextView: View) => {
    if (nextTab) setTab(nextTab);
    setView(nextView);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const navigate = (nextTab: DashboardTab | null, nextView: View) => {
    if (view === "availability" && dirty) {
      setPending({ kind: "leave", tab: nextTab, view: nextView });
      setMenuOpen(false);
      return;
    }
    go(nextTab, nextView);
  };

  const switchAvailTab = (to: AvailTab) => {
    if (to === availTab) return;
    if (tabDirty) { setPending({ kind: "tab", to }); return; }
    setAvailTab(to);
  };

  const openAvailability = (to: AvailTab = "availability") => {
    setAvailTab(to);
    go(null, "availability");
  };

  /* ---------- Saving ---------- */

  const commit = (which: AvailTab | "all") => {
    setSaved((current) => {
      const next = clone(current);
      if (which !== "pricing") {
        next.timezone = draft.timezone;
        next.week = clone(draft.week);
        next.rules = { ...draft.rules };
        next.unavailable = clone(draft.unavailable);
      }
      if (which !== "availability") next.pricing = clone(draft.pricing);
      return next;
    });
    if (!configured) {
      setConfigured(true);
      notify("Bookings are live — fans can now book you", "success");
    } else {
      notify(which === "pricing" ? "Pricing saved" : which === "all" ? "Changes saved" : "Availability saved · Your booked calls stay as they are", "success");
    }
  };

  const save = (which: AvailTab | "all", then?: () => void) => {
    setSaving(true);
    window.setTimeout(() => {
      commit(which);
      setSaving(false);
      then?.();
    }, 900);
  };

  const discard = (which: AvailTab | "all") => {
    setDraft((current) => {
      const next = clone(current);
      if (which !== "pricing") {
        next.timezone = saved.timezone;
        next.week = clone(saved.week);
        next.rules = { ...saved.rules };
        next.unavailable = clone(saved.unavailable);
      }
      if (which !== "availability") next.pricing = clone(saved.pricing);
      return next;
    });
  };

  const resolvePending = (action: "save" | "discard") => {
    if (!pending) return;
    const target = pending;
    setPending(null);
    if (target.kind === "leave") {
      const leave = () => go(target.tab, target.view);
      if (action === "save") save("all", leave);
      else { discard("all"); leave(); }
    } else {
      const which = availTab;
      if (action === "save") save(which, () => setAvailTab(target.to));
      else { discard(which); setAvailTab(target.to); }
    }
  };

  /* ---------- Bookings actions ---------- */

  const accept = (request: BookingRequest) => {
    const losers = competingRequests(request, requests);
    setRequests((current) => current.filter((item) => item.id !== request.id && !losers.some((l) => l.id === item.id)));
    setUpcoming((current) => [...current, {
      id: `u-${request.id}`, audience: request.audience, name: request.name, handle: request.handle,
      kind: request.kind, slot: request.slot, price: request.price, note: request.message, avatar: request.avatar,
    }]);
    const first = request.name.split(" ")[0];
    notify(losers.length
      ? `Accepted ${first}'s call · ${losers.length} overlapping request${losers.length > 1 ? "s" : ""} declined and refunded`
      : `Accepted — ${first} has been notified`, "success");
  };

  const decline = (request: BookingRequest) => {
    const index = requests.findIndex((item) => item.id === request.id);
    setRequests((current) => current.filter((item) => item.id !== request.id));
    setPast((current) => [{ ...request, id: `p-${request.id}`, outcome: "Declined" }, ...current]);
    setUndo({ id: Date.now(), request, index, message: `Request declined · ${request.name.split(" ")[0]} is refunded ${formatMoney(request.price)}` });
  };

  const undoDecline = () => {
    if (!undo) return;
    const { request, index } = undo;
    setUndo(null);
    setPast((current) => current.filter((item) => item.id !== `p-${request.id}`));
    setRequests((current) => {
      if (current.some((item) => item.id === request.id)) return current;
      const next = [...current];
      next.splice(Math.min(Math.max(index, 0), next.length), 0, request);
      return next;
    });
    notify(`${request.name.split(" ")[0]}'s request is back`);
  };

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const cancel = (call: UpcomingCall) => {
    setUpcoming((current) => current.filter((item) => item.id !== call.id));
    setPast((current) => [{ ...call, outcome: "Cancelled" }, ...current]);
    notify(`Call with ${call.name.split(" ")[0]} cancelled · full refund issued`);
  };

  const schedule = (call: UpcomingCall) => {
    setUpcoming((current) => [...current, call]);
    notify(`Brand call with ${call.name} scheduled · invite sent`, "success");
  };

  const endCall = (call: UpcomingCall) => {
    setRoom(null);
    setUpcoming((current) => current.filter((item) => item.id !== call.id));
    setPast((current) => [{ ...call, outcome: "Completed" }, ...current]);
    setEarned((value) => value + call.price);
    notify(`Call with ${call.name.split(" ")[0]} completed · ₹${call.price.toLocaleString("en-IN")} added to your wallet`, "success");
  };

  /* ---------- Render ---------- */

  if (view === "website") {
    return (
      <WebsiteSetup
        name={name}
        username={creator.username}
        avatarUrl={creator.avatarUrl}
        theme={theme}
        onThemeChange={onThemeChange}
        continueLabel="Save changes"
        onContinue={() => { notify("Website updated", "success"); go(null, "main"); }}
        onBack={() => go(null, "main")}
      />
    );
  }

  const badges: Partial<Record<DashboardTab, number>> = { "Brands & Work": 3 };

  let page;
  if (view === "availability") {
    page = (
      <AvailabilityPage
        tab={availTab}
        onTabChange={switchAvailTab}
        draft={draft}
        saved={saved}
        onChange={setDraft}
        dirty={tabDirty}
        saving={saving}
        firstSetup={!configured}
        booked={[...upcoming, ...LATER_BOOKED]}
        name={name}
        onSave={() => save(availTab)}
        onBack={() => navigate("Bookings", "main")}
      />
    );
  } else if (tab === "Home") {
    page = (
      <HomePage creator={creator} now={now} />
    );
  } else if (tab === "Bookings") {
    page = (
      <BookingsPage
        creator={creator}
        configured={configured}
        settings={saved}
        requests={requests}
        upcoming={sortedUpcoming}
        past={past}
        now={now}
        onSetup={() => openAvailability()}
        onManage={() => openAvailability()}
        onAccept={accept}
        onDecline={decline}
        onCancel={cancel}
        onJoin={setRoom}
      />
    );
  } else {
    page = (
      <PlaceholderPage
        tab={tab}
        actions={tab === "Brands & Work" && configured ? (
          <button type="button" className="bk-btn bk-btn-dark bk-btn-lg" onClick={() => setScheduling(true)}>
            <Icon name="handshake" size={16} strokeWidth={1.5} /> Schedule a brand call
          </button>
        ) : undefined}
      />
    );
  }

  /* Unsaved-changes guard copy (Figma C41 / C42) */
  const guardScope: AvailTab | "all" = pending?.kind === "tab" ? availTab : availabilityDirty && pricingDirty ? "all" : availabilityDirty ? "availability" : "pricing";
  const guardChanged = (() => {
    const differs = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
    const parts: string[] = [];
    if (guardScope !== "pricing") {
      if (differs(draft.week, saved.week)) parts.push("weekly hours");
      if (differs(draft.unavailable, saved.unavailable)) parts.push("unavailable days");
      if (differs(draft.rules, saved.rules)) parts.push("booking rules");
      if (draft.timezone !== saved.timezone) parts.push("timezone");
    }
    if (guardScope !== "availability" && differs(draft.pricing, saved.pricing)) parts.push("prices");
    const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0] ?? "settings";
    return `You changed your ${list}.`;
  })();
  const pendingTitle = guardScope === "all" ? "Save your changes?" : `Save changes to ${guardScope}?`;

  return (
    <div className="dashboard">
      <Sidebar
        creator={creator}
        active={view === "availability" ? "Bookings" : tab}
        open={menuOpen}
        badges={badges}
        onSelect={(next) => navigate(next, "main")}
        onOpenWebsite={() => navigate(null, "website")}
        onSignOut={onSignOut}
        onClose={() => setMenuOpen(false)}
      />
      <div className="dashboard-main">
        <header className="mobile-bar">
          <button type="button" className="icon-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Icon name="menu" size={22} /></button>
          <span className="sidebar-brand"><span className="brand-mark" aria-hidden="true" />Creators.app</span>
        </header>
        {page}
      </div>

      {undo && (
        <div className="bk-toast" role="status" key={undo.id}>
          <Icon name="check" size={16} strokeWidth={2} />
          <span>{undo.message}</span>
          <button type="button" onClick={undoDecline}>Undo</button>
        </div>
      )}

      {scheduling && (
        <ScheduleBrandCallModal settings={saved} booked={upcoming} now={now} onClose={() => setScheduling(false)}
          onSchedule={(call) => { schedule(call); setScheduling(false); }} />
      )}

      {alertCall && !room && (
        <CallAlert
          call={alertCall}
          now={now}
          onJoin={() => setRoom(alertCall)}
          onDismiss={() => setDismissed((d) => [...d, `${alertCall.id}:${callStatus(alertCall, now).state}`])}
          onSnooze={() => {
            setDismissed((d) => [...d, `${alertCall.id}:soon`]);
            notify("We'll remind you again in 5 min");
          }}
        />
      )}

      {configured && DEMO_MODE && <DemoClock phase={phase} onChange={(next) => { setPhase(next); setDismissed([]); }} />}

      {room && (
        <CallRoom
          call={room}
          now={now}
          creatorName={name}
          creatorAvatar={creator.avatarUrl}
          onClose={() => setRoom(null)}
          onEnd={() => endCall(room)}
        />
      )}

      {pending && (
        <Modal onClose={() => setPending(null)} labelledBy="guard-title" className="guard-modal">
          <h2 id="guard-title">{pendingTitle}</h2>
          <p>
            {pending.kind === "tab"
              ? `${guardChanged} Save them before you switch to ${pending.to === "pricing" ? "Pricing" : "Availability"}, or they’ll be lost.`
              : `${guardChanged} If you leave now, these changes won’t be saved.`}
          </p>
          <div className="guard-actions">
            <button type="button" className="avail-btn avail-btn-outline" onClick={() => resolvePending("discard")}>Discard</button>
            <button type="button" className="avail-btn avail-btn-dark" onClick={() => resolvePending("save")} data-autofocus>
              {pending.kind === "tab" ? `Save ${availTab}` : "Save and leave"}
            </button>
          </div>
          <button type="button" className="guard-stay" onClick={() => setPending(null)}>
            {pending.kind === "tab" ? `Stay on ${availTab === "availability" ? "Availability" : "Pricing"}` : "Keep editing"}
          </button>
        </Modal>
      )}
    </div>
  );
}
