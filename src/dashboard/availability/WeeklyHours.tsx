import { useEffect, useRef, useState } from "react";
import Icon from "../../components/Icon";
import { DAY_KEYS, DAY_NAMES, formatRange, formatTime, TIME_OPTIONS } from "../../lib/time";
import { sameHours, sortRanges } from "../../lib/slots";
import type { DayKey, DaySchedule, TimeRange } from "../../types";

type Week = Record<DayKey, DaySchedule>;

/** Two blocks clash if they overlap or touch — touching blocks should just be one longer block. */
const clashes = (a: TimeRange, b: TimeRange) => a.start <= b.end && b.start <= a.end;

const SHORT: Record<DayKey, string> = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

function listJoin(items: string[]) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/* ---------- Click-outside helper ---------- */

function useDismiss(open: boolean, onClose: () => void, withParent = false) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      const scope = withParent ? ref.current?.parentElement : ref.current;
      if (!scope?.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, onClose, withParent]);
  return ref;
}

/* ---------- Time picker with "In use" options ---------- */

function TimePicker({ label, value, onChange, options, inUse }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  options: number[];
  inUse: (value: number) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open || !list.current) return;
    const selected = list.current.querySelector<HTMLElement>("[aria-selected='true']");
    // Show the two options before the current value so its neighbourhood is visible.
    if (selected) list.current.scrollTop = Math.max(0, selected.offsetTop - list.current.offsetTop - 2 * 33);
  }, [open]);

  return (
    <div className="time-picker" ref={ref}>
      <button type="button" className={`time-picker-button ${open ? "open" : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${formatTime(value)}`} onClick={() => setOpen((v) => !v)}>
        {formatTime(value)} <Icon name="chevronDown" size={11} strokeWidth={2} />
      </button>
      {open && (
        <div className="time-menu">
          <ul role="listbox" aria-label={label} ref={list}>
            {options.map((option) => {
              const used = inUse(option);
              return (
                <li key={option} role="option" aria-selected={option === value} aria-disabled={used}>
                  <button type="button" disabled={used} className={option === value ? "selected" : ""} onClick={() => { onChange(option); setOpen(false); }}>
                    <span>{formatTime(option)}</span>
                    {used ? <em>In use</em> : option === value ? <Icon name="check" size={12} strokeWidth={2} /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="time-menu-note">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}

/* ---------- Inline start/end editor ---------- */

function SlotEditor({ initial, others, onApply, onCancel }: {
  initial: TimeRange;
  others: TimeRange[];
  onApply: (range: TimeRange) => void;
  onCancel: () => void;
}) {
  const [range, setRange] = useState(initial);
  const endOptions = [...TIME_OPTIONS.slice(1), 1440];
  const valid = range.end > range.start && !others.some((other) => clashes(other, range));
  const error = range.end <= range.start ? "End time must be after start" : !valid ? "Overlaps your other hours" : "";

  return (
    <div className="slot-editor-wrap">
      <div className="slot-editor" role="group" aria-label="Edit hours">
        <TimePicker label="Start time" value={range.start} options={TIME_OPTIONS} onChange={(start) => setRange((r) => ({ start, end: r.end > start ? r.end : Math.min(start + 60, 1440) }))}
          inUse={(t) => others.some((o) => t >= o.start && t <= o.end)} />
        <span className="slot-editor-dash">–</span>
        <TimePicker label="End time" value={range.end} options={endOptions} onChange={(end) => setRange((r) => ({ ...r, end }))}
          inUse={(t) => t <= range.start || others.some((o) => clashes(o, { start: range.start, end: t }))} />
        <button type="button" className="slot-apply" aria-label="Apply" disabled={!valid} onClick={() => onApply(range)}><Icon name="check" size={14} strokeWidth={2.2} /></button>
        <button type="button" className="slot-cancel" aria-label="Cancel" onClick={onCancel}><Icon name="x" size={11} strokeWidth={2} /></button>
      </div>
      {error && <span className="slot-editor-error" role="alert">{error}</span>}
    </div>
  );
}

/* ---------- Copy hours popover ---------- */

function CopyPopover({ from, week, onCopy, onClose }: { from: DayKey; week: Week; onCopy: (days: DayKey[]) => void; onClose: () => void }) {
  const [picked, setPicked] = useState<DayKey[]>([]);
  const ref = useDismiss(true, onClose, true);
  const source = week[from];
  const targets = DAY_KEYS.filter((day) => day !== from);
  const same = targets.filter((day) => sameHours(week[day], source));

  return (
    <div className="copy-popover" ref={ref} role="dialog" aria-label={`Copy ${DAY_NAMES[from]}’s hours`}>
      <p className="copy-title">Copy {DAY_NAMES[from]}’s hours to</p>
      <p className="copy-source">{sortRanges(source.slots).map(formatRange).join(", ")}</p>
      {same.length > 0 && (
        <p className="copy-note">
          {same.length === targets.length
            ? "Every other day already has these hours — nothing to copy."
            : `${listJoin(same.map((d) => SHORT[d]))} already ${same.length === 1 ? "has" : "have"} these hours — nothing to copy there.`}
        </p>
      )}
      {targets.map((day) => {
        const isSame = same.includes(day);
        const checked = picked.includes(day);
        return (
          <label key={day} className={`copy-row ${isSame ? "is-same" : ""}`}>
            <input type="checkbox" disabled={isSame} checked={checked}
              onChange={(e) => setPicked((p) => e.target.checked ? [...p, day] : p.filter((d) => d !== day))} />
            <span className={`copy-check ${checked ? "on" : ""}`} aria-hidden="true">{(checked || isSame) && <Icon name="check" size={12} strokeWidth={2} />}</span>
            <span className="copy-day">{DAY_NAMES[day]}</span>
            {isSame ? <em>Same hours</em> : !week[day].enabled ? <em>Turns it on</em> : null}
          </label>
        );
      })}
      <p className="copy-foot">Replaces the hours on the days you pick.</p>
      <div className="copy-actions">
        <button type="button" className="avail-btn avail-btn-outline avail-btn-sm" onClick={onClose}>Cancel</button>
        <button type="button" className="avail-btn avail-btn-dark avail-btn-sm" disabled={!picked.length} onClick={() => onCopy(picked)}>
          {picked.length === 1 ? `Copy to ${DAY_NAMES[picked[0]]}` : picked.length ? `Copy to ${picked.length} days` : "Copy"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Weekly hours card ---------- */

type Editing = { day: DayKey; index: number | "new" } | null;

export default function WeeklyHours({ week, onChange }: { week: Week; onChange: (week: Week) => void }) {
  const [editing, setEditing] = useState<Editing>(null);
  const [copying, setCopying] = useState<DayKey | null>(null);

  const update = (day: DayKey, schedule: DaySchedule) => onChange({ ...week, [day]: schedule });

  const toggle = (day: DayKey, enabled: boolean) => {
    const current = week[day];
    update(day, { enabled, slots: enabled && !current.slots.length ? [{ start: 600, end: 1080 }] : current.slots });
    if (!enabled && editing?.day === day) setEditing(null);
  };

  const nextFreeRange = (slots: TimeRange[]): TimeRange => {
    const sorted = sortRanges(slots);
    const lastEnd = sorted.length ? sorted[sorted.length - 1].end : 540;
    const start = Math.min(lastEnd + 60, 1320);
    return { start, end: Math.min(start + 120, 1440) };
  };

  return (
    <section className="avail-card weekly-card" aria-labelledby="weekly-title">
      <div className="avail-card-head">
        <h2 id="weekly-title">Weekly hours</h2>
        <p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
      </div>
      <ul className="week-list">
        {DAY_KEYS.map((day) => {
          const schedule = week[day];
          const slots = sortRanges(schedule.slots);
          const addingHere = editing?.day === day && editing.index === "new";
          return (
            <li key={day} className={`week-row ${schedule.enabled ? "" : "is-off"}`}>
              <label className="day-toggle">
                <input type="checkbox" checked={schedule.enabled} onChange={(e) => toggle(day, e.target.checked)} />
                <span className="checkmark" aria-hidden="true"><Icon name="check" size={13} strokeWidth={2.2} /></span>
                <span className="day-name">{DAY_NAMES[day]}</span>
              </label>
              <div className="day-slots">
                {!schedule.enabled && <span className="day-off">Unavailable</span>}
                {schedule.enabled && slots.map((slot, index) => {
                  const others = slots.filter((_, i) => i !== index);
                  return editing?.day === day && editing.index === index ? (
                    <SlotEditor key={index} initial={slot} others={others} onCancel={() => setEditing(null)}
                      onApply={(range) => { update(day, { ...schedule, slots: sortRanges([...others, range]) }); setEditing(null); }} />
                  ) : (
                    <span key={index} className="slot-chip">
                      <button type="button" onClick={() => setEditing({ day, index })} aria-label={`Edit ${formatRange(slot)}`}>{formatRange(slot)}</button>
                      <button type="button" className="slot-remove" aria-label={`Remove ${formatRange(slot)}`}
                        onClick={() => update(day, { enabled: slots.length > 1, slots: others })}><Icon name="x" size={10} strokeWidth={2.4} /></button>
                    </span>
                  );
                })}
                {addingHere && (
                  <SlotEditor initial={nextFreeRange(slots)} others={slots} onCancel={() => setEditing(null)}
                    onApply={(range) => { update(day, { ...schedule, slots: sortRanges([...slots, range]) }); setEditing(null); }} />
                )}
                {schedule.enabled && !addingHere && (
                  <button type="button" className="slot-add" aria-label={`Add hours on ${DAY_NAMES[day]}`} onClick={() => setEditing({ day, index: "new" })}>+</button>
                )}
              </div>
              <div className="copy-wrap">
                <button type="button" className={`copy-link ${copying === day ? "active" : ""}`} aria-label={`Copy ${DAY_NAMES[day]}’s hours`} disabled={!schedule.enabled}
                  aria-expanded={copying === day} onClick={() => setCopying(copying === day ? null : day)}>
                  Copy
                </button>
                {copying === day && (
                  <CopyPopover from={day} week={week} onClose={() => setCopying(null)} onCopy={(days) => {
                    const next = { ...week };
                    for (const target of days) next[target] = { enabled: true, slots: schedule.slots.map((s) => ({ ...s })) };
                    onChange(next);
                    setCopying(null);
                  }} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="approval-note">
        <Icon name="shield" size={14} />
        <p>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
      </div>
    </section>
  );
}
