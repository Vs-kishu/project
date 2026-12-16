import { useState } from "react";
import Icon from "../../components/Icon";
import { Modal } from "../../components/ui";
import { dateOf, dayOf, formatDay, formatTime, monthShort, dateNumber, MONTHS, TODAY } from "../../lib/time";
import type { UnavailableRange, UpcomingCall } from "../../types";

/** "Oct 15 – 18" or "Oct 30 – Nov 2" or "Oct 15" */
export function formatDayRange(from: number, to: number) {
  if (from === to) return `${monthShort(from)} ${dateNumber(from)}`;
  if (monthShort(from) === monthShort(to)) return `${monthShort(from)} ${dateNumber(from)} – ${dateNumber(to)}`;
  return `${monthShort(from)} ${dateNumber(from)} – ${monthShort(to)} ${dateNumber(to)}`;
}

/** "Oct 15–18" (compact, used in hints) */
function compactRange(from: number, to: number) {
  if (from === to) return `${monthShort(from)} ${dateNumber(from)}`;
  if (monthShort(from) === monthShort(to)) return `${monthShort(from)} ${dateNumber(from)}–${dateNumber(to)}`;
  return `${monthShort(from)} ${dateNumber(from)}–${monthShort(to)} ${dateNumber(to)}`;
}

const WEEK_HEAD = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export default function UnavailableDaysModal({ existing, booked, onClose, onAdd }: {
  existing: UnavailableRange[];
  booked: UpcomingCall[];
  onClose: () => void;
  onAdd: (range: UnavailableRange) => void;
}) {
  const [month, setMonth] = useState(0); // 0 = October 2026
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const first = dayOf(new Date(2026, 9 + month, 1));
  const daysInMonth = new Date(2026, 10 + month, 0).getDate();
  const last = first + daysInMonth - 1;
  const lead = (dateOf(first).getDay() + 6) % 7;
  const title = `${MONTHS[dateOf(first).getMonth()]} ${dateOf(first).getFullYear()}`;

  const end = to ?? (from !== null && hover !== null && hover >= from ? hover : from);
  const blocked = (day: number) => existing.find((r) => day >= r.from && day <= r.to);

  const pick = (day: number) => {
    if (from === null || to !== null || day < from) { setFrom(day); setTo(null); return; }
    setTo(day);
  };

  const rangeEnd = to ?? from;
  const clashes = from !== null && rangeEnd !== null
    ? booked.filter((c) => c.slot.day >= from && c.slot.day <= rangeEnd).sort((a, b) => a.slot.day - b.slot.day || a.slot.start - b.slot.start)
    : [];
  const overlapsExisting = from !== null && rangeEnd !== null && existing.some((r) => from <= r.to && r.from <= rangeEnd);
  const count = from !== null && rangeEnd !== null ? rangeEnd - from + 1 : 0;
  const inMonth = existing.filter((r) => r.from <= last && r.to >= first).sort((a, b) => a.from - b.from);

  const cells: (number | null)[] = [...Array.from({ length: lead }, () => null), ...Array.from({ length: daysInMonth }, (_, i) => first + i)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <Modal onClose={onClose} labelledBy="unavail-title" className="unavail-modal">
      <div className="unavail-modal-head">
        <div>
          <h2 id="unavail-title">Add unavailable days</h2>
          <p>Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <button type="button" className="unavail-close" aria-label="Close" onClick={onClose}><Icon name="x" size={15} strokeWidth={1.6} /></button>
      </div>

      <div className="calendar">
        <div className="calendar-head">
          <button type="button" aria-label="Previous month" disabled={month === 0} onClick={() => setMonth((m) => m - 1)}><Icon name="chevronLeft" size={14} /></button>
          <strong aria-live="polite">{title}</strong>
          <button type="button" aria-label="Next month" disabled={month === 2} onClick={() => setMonth((m) => m + 1)}><Icon name="chevronRight" size={14} /></button>
        </div>
        <div className="calendar-grid" role="grid" onMouseLeave={() => setHover(null)}>
          <div className="calendar-week calendar-weekdays" role="row">
            {WEEK_HEAD.map((d) => <span key={d} className="calendar-weekday" role="columnheader">{d}</span>)}
          </div>
          {weeks.map((week, w) => (
            <div key={w} className="calendar-week" role="row">
              {week.map((day, i) => {
                if (day === null) return <span key={`pad-${i}`} className="calendar-pad" />;
                const past = day < TODAY;
                const taken = blocked(day);
                const selected = from !== null && end !== null && day >= from && day <= end;
                const isStart = day === from;
                const isEnd = day === end;
                const hasCall = booked.some((c) => c.slot.day === day);
                const cls = ["calendar-day"];
                if (selected) cls.push(isStart || isEnd ? "edge" : "in-range");
                if (selected && isStart) cls.push("start");
                if (selected && isEnd) cls.push("end");
                if (taken) cls.push("taken");
                return (
                  <button
                    type="button"
                    key={day}
                    role="gridcell"
                    disabled={past || !!taken}
                    aria-selected={selected}
                    aria-label={`${formatDay(day)}${taken ? ", already unavailable" : ""}${hasCall ? ", has a booked call" : ""}`}
                    className={cls.join(" ")}
                    onClick={() => pick(day)}
                    onMouseEnter={() => setHover(day)}
                  >
                    {dateNumber(day)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        {inMonth.length > 0 && (
          <p className="calendar-hint">
            {inMonth.length === 1
              ? `${compactRange(inMonth[0].from, inMonth[0].to)} is already unavailable${inMonth[0].note ? ` (${inMonth[0].note})` : ""}`
              : `${inMonth.map((r) => `${compactRange(r.from, r.to)}${r.note ? ` (${r.note})` : ""}`).join(", ")} are already unavailable`}
          </p>
        )}
      </div>

      <div className={`unavail-summary ${from === null ? "is-empty" : ""}`}>
        <Icon name="calendar" size={14} />
        {from !== null && rangeEnd !== null ? (
          <span>
            {from === rangeEnd ? formatDay(from) : `${formatDay(from)} – ${formatDay(rangeEnd)}`} · {count} {count === 1 ? "day" : "days"} unavailable
            {overlapsExisting && " · overlaps days you’ve already blocked"}
          </span>
        ) : <span>Pick a start date, then an end date</span>}
      </div>

      <div className="unavail-note">
        <label htmlFor="unavail-note">Note for yourself (optional)</label>
        <input id="unavail-note" placeholder="e.g. Travelling, Exams, Shoot day" value={note} maxLength={40} onChange={(e) => setNote(e.target.value)} />
      </div>

      {clashes.length > 0 && (
        <div className="affected-calls" role="alert">
          <p className="affected-title"><Icon name="alert" size={14} /> {clashes.length} booked {clashes.length > 1 ? "calls fall" : "call falls"} on these days</p>
          {clashes.map((c) => (
            <p key={c.id} className="affected-call">
              <strong>{c.name}</strong>
              <span>{formatDay(c.slot.day)} · {formatTime(c.slot.start)} · {c.kind === "video" ? "Video" : "Voice"}</span>
            </p>
          ))}
          <p className="affected-foot">
            {clashes.length > 1
              ? "These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time."
              : "This call stays booked. If you can’t make it, cancel it from Upcoming — they’ll get your booking link to pick another time."}
          </p>
        </div>
      )}

      <div className="unavail-actions">
        <button type="button" className="avail-btn avail-btn-outline" onClick={onClose}>Cancel</button>
        <button type="button" className="avail-btn avail-btn-dark" disabled={from === null || overlapsExisting}
          onClick={() => from !== null && onAdd({ id: `un-${Date.now()}`, from, to: rangeEnd ?? from, note: note.trim() })}>
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}
