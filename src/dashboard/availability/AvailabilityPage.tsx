import { useState } from "react";
import Icon from "../../components/Icon";
import { Select } from "../../components/ui";
import { RECOMMENDED_RULES, TIMEZONES } from "../../lib/data";
import { dateNumber, monthShort } from "../../lib/time";
import type { AvailabilitySettings, BookingRules, UnavailableRange, UpcomingCall } from "../../types";
import PricingTab, { pricingErrors } from "./PricingTab";
import UnavailableDaysModal from "./UnavailableDaysModal";
import WeeklyHours from "./WeeklyHours";

export type AvailTab = "availability" | "pricing";

type Props = {
  tab: AvailTab;
  onTabChange: (tab: AvailTab) => void;
  draft: AvailabilitySettings;
  saved: AvailabilitySettings;
  onChange: (settings: AvailabilitySettings) => void;
  dirty: boolean;
  saving: boolean;
  firstSetup: boolean;
  booked: UpcomingCall[];
  name: string;
  onSave: () => void;
  onBack: () => void;
};

const BREAKS = [0, 10, 15, 30].map((v) => ({ value: v, label: v ? `${v} min` : "No break" }));
const NOTICE = [2, 12, 24, 48].map((v) => ({ value: v, label: `${v} hours` }));
const AHEAD = [7, 14, 30, 60].map((v) => ({ value: v, label: `${v} days ahead` }));

function RulesCard({ rules, onChange }: { rules: BookingRules; onChange: (rules: BookingRules) => void }) {
  const rows: { key: keyof BookingRules; title: string; options: { value: number; label: string }[] }[] = [
    { key: "breakMinutes", title: "Break between calls", options: BREAKS },
    { key: "noticeHours", title: "Notice before a booking", options: NOTICE },
    { key: "bookAheadDays", title: "Book up to", options: AHEAD },
  ];
  return (
    <section className="avail-card side-card rules-card" aria-labelledby="rules-title">
      <h2 id="rules-title">Booking rules</h2>
      <p className="side-card-lead">Recommended settings — most creators keep these.</p>
      {rows.map((row) => (
        <div key={row.key} className="rule-row">
          <span>{row.title}</span>
          <Select label={row.title} className="rule-select" value={rules[row.key]} options={row.options}
            onChange={(value) => onChange({ ...rules, [row.key]: value })} />
        </div>
      ))}
      <button type="button" className="text-action" onClick={() => onChange({ ...RECOMMENDED_RULES })}>Reset to recommended</button>
    </section>
  );
}

function UnavailableItem({ range, onRemove }: { range: UnavailableRange; onRemove: () => void }) {
  const sameMonth = monthShort(range.from) === monthShort(range.to);
  const month = sameMonth ? monthShort(range.from) : `${monthShort(range.from)}–${monthShort(range.to)}`;
  const days = range.from === range.to ? `${dateNumber(range.from)}` : `${dateNumber(range.from)}–${dateNumber(range.to)}`;
  const count = range.to - range.from + 1;
  const label = `${monthShort(range.from)} ${days}`;
  return (
    <li>
      <span className="unavail-date"><small>{month}</small><strong>{days}</strong></span>
      <span className="unavail-text">
        <strong>{range.note || (count === 1 ? "1 day" : `${count} days`)}</strong>
        <span>Unavailable all day</span>
      </span>
      <button type="button" className="unavail-remove" aria-label={`Remove ${label}`} onClick={onRemove}><Icon name="x" size={12} strokeWidth={1.8} /></button>
    </li>
  );
}

function BookingLinkPill({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  const slug = (name.split(" ")[0] || "you").toLowerCase().replace(/[^a-z0-9]/g, "");
  const url = `creator.link/${slug}`;
  return (
    <div className="booking-link-pill">
      <Icon name="globe" size={16} />
      <span className="booking-link-text"><small>Your booking page</small><strong>{url}</strong></span>
      <button type="button" className="pill-btn pill-btn-outline" onClick={() => {
        void navigator.clipboard?.writeText(`https://${url}`).catch(() => undefined);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}>{copied ? "Copied" : "Copy"}</button>
      <a className="pill-btn pill-btn-dark" href={`https://${url}`} target="_blank" rel="noreferrer"><Icon name="arrowUpRight" size={14} /> Open</a>
    </div>
  );
}

export default function AvailabilityPage({ tab, onTabChange, draft, saved, onChange, dirty, saving, firstSetup, booked, name, onSave, onBack }: Props) {
  const [adding, setAdding] = useState(false);
  const invalid = tab === "pricing" && pricingErrors(draft.pricing).length > 0;
  const canSave = (dirty || firstSetup) && !saving && !invalid;

  return (
    <main className="page availability-page">
      <button type="button" className="back-link" onClick={onBack}><Icon name="arrowLeft" size={14} /> Bookings</button>
      <header className="page-header">
        <div>
          <h1>{firstSetup ? "Set up bookings" : "Availability & pricing"}</h1>
          <p className="page-lead">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="page-header-actions">
          <Select label="Timezone" className="tz-select" value={draft.timezone} icon={<Icon name="globe" size={14} />}
            options={TIMEZONES.map((t) => ({ value: t, label: t }))} onChange={(timezone) => onChange({ ...draft, timezone })} />
          <button type="button" className={`avail-btn avail-btn-dark save-btn ${saving ? "is-saving" : ""}`} disabled={!canSave} onClick={onSave} aria-live="polite">
            {saving ? "Saving…" : tab === "pricing" ? "Save pricing" : "Save availability"}
          </button>
        </div>
      </header>

      <div className="avail-tabs" role="tablist" aria-label="Settings">
        {(["availability", "pricing"] as AvailTab[]).map((key) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={`avail-tab ${tab === key ? "active" : ""}`} onClick={() => onTabChange(key)}>
            <Icon name={key === "availability" ? "calendar" : "currency"} size={15} />
            {key === "availability" ? "Availability" : "Pricing"}
          </button>
        ))}
      </div>

      {tab === "availability" ? (
        <div className="avail-grid">
          <div className="avail-col">
            <WeeklyHours week={draft.week} onChange={(week) => onChange({ ...draft, week })} />
          </div>
          <div className="avail-col avail-side">
            <section className="avail-card side-card" aria-labelledby="unavail-card-title">
              <h2 id="unavail-card-title">Unavailable days</h2>
              <p className="side-card-lead">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              {draft.unavailable.length ? (
                <ul className="unavail-list">
                  {[...draft.unavailable].sort((a, b) => a.from - b.from).map((range) => (
                    <UnavailableItem key={range.id} range={range}
                      onRemove={() => onChange({ ...draft, unavailable: draft.unavailable.filter((r) => r.id !== range.id) })} />
                  ))}
                </ul>
              ) : <p className="unavail-empty">No days blocked. You’re bookable every week.</p>}
              <button type="button" className="avail-btn avail-btn-outline avail-btn-sm avail-btn-block" onClick={() => setAdding(true)}>Add unavailable days</button>
            </section>

            <RulesCard rules={draft.rules} onChange={(rules) => onChange({ ...draft, rules })} />

            <section className="avail-card side-card barter-card" aria-labelledby="barter-title">
              <h2 id="barter-title">Barter collaborations</h2>
              <p className="side-card-lead">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className={`barter-status ${saved.pricing.barter ? "" : "is-off"}`}><i aria-hidden="true" />
                {saved.pricing.barter ? "Available to you — under 10,000 Instagram followers" : "Turned off — you can switch it on in Pricing"}</p>
              <p className="side-card-lead">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </div>
        </div>
      ) : (
        <PricingTab pricing={draft.pricing} name={name} onChange={(pricing) => onChange({ ...draft, pricing })} />
      )}

      <BookingLinkPill name={name} />

      {adding && (
        <UnavailableDaysModal existing={draft.unavailable} booked={booked} onClose={() => setAdding(false)}
          onAdd={(range) => { onChange({ ...draft, unavailable: [...draft.unavailable, range] }); setAdding(false); }} />
      )}
    </main>
  );
}
