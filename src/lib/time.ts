import type { CallPhase, DayKey, TimeRange } from "../types";

/** Demo calendar: day numbers count from October 2026 (day 1 = Oct 1, day 32 = Nov 1). */
export const TODAY = 5; // Monday, Oct 5 2026

export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_NAMES: Record<DayKey, string> = {
  mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday",
};
const SHORT_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function dateOf(day: number) {
  return new Date(2026, 9, day);
}

export function dayOf(date: Date) {
  const base = Date.UTC(2026, 9, 0);
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - base) / 86400000);
}

export function dayKeyOf(day: number): DayKey {
  const weekday = dateOf(day).getDay(); // 0 = Sunday
  return DAY_KEYS[(weekday + 6) % 7];
}

export function weekdayShort(day: number) {
  return SHORT_WEEKDAYS[dateOf(day).getDay()];
}

export function monthShort(day: number) {
  return SHORT_MONTHS[dateOf(day).getMonth()];
}

export function dateNumber(day: number) {
  return dateOf(day).getDate();
}

/** "Thu, Oct 8" */
export function formatDay(day: number) {
  return `${weekdayShort(day)}, ${monthShort(day)} ${dateNumber(day)}`;
}

/** "Today", "Tomorrow" or "Thu, Oct 8" */
export function relativeDay(day: number) {
  if (day === TODAY) return "Today";
  if (day === TODAY + 1) return "Tomorrow";
  return formatDay(day);
}

/** 600 -> "10:00 AM" */
export function formatTime(minutes: number) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Range label matching the design: "10:00 AM – 1:00 PM", but "3:00 – 6:00 PM" when both share AM/PM in the afternoon. */
export function formatRange(range: TimeRange) {
  const start = formatTime(range.start);
  const end = formatTime(range.end);
  const half = (minutes: number) => (minutes % 1440 >= 720 ? "PM" : "AM");
  if (half(range.start) === half(range.end)) return `${start.replace(/ [AP]M$/, "")} – ${end}`;
  return `${start} – ${end}`;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return Number.isInteger(hours) ? `${hours} hr` : `${minutes} min`;
}

export function formatMoney(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Demo "now" in minutes on TODAY for each simulated phase of the next call (4:00 PM). */
export const PHASE_NOW: Record<CallPhase, number> = {
  later: 13 * 60 + 45, // 1:45 PM -> in 2h 15m
  soon: 15 * 60 + 50, // 3:50 PM -> in 10 min (join window just opened)
  live: 16 * 60 + 2, // 4:02 PM -> started 2 min ago
};

export function formatCountdown(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function greetingFor(minutes: number) {
  if (minutes < 12 * 60) return "Good morning";
  if (minutes < 17 * 60) return "Good afternoon";
  return "Good evening";
}

/** Half-hour options from 6:00 AM to 11:30 PM. */
export const TIME_OPTIONS = Array.from({ length: 36 }, (_, index) => 360 + index * 30);
