import type { AvailabilitySettings, BookingRequest, CallSlot, DaySchedule, TimeRange, UpcomingCall } from "../types";
import { dayKeyOf, TODAY } from "./time";

export const slotEnd = (slot: CallSlot) => slot.start + slot.duration;
export const absoluteStart = (slot: CallSlot) => slot.day * 1440 + slot.start;

export function sameSlot(a: CallSlot, b: CallSlot) {
  return a.day === b.day && a.start < slotEnd(b) && b.start < slotEnd(a);
}

export function sortByTime<T extends { slot: CallSlot }>(items: T[]) {
  return [...items].sort((a, b) => absoluteStart(a.slot) - absoluteStart(b.slot));
}

/** Requests that compete for the same time as `request`. */
export function competingRequests(request: BookingRequest, all: BookingRequest[]) {
  return all.filter((other) => other.id !== request.id && sameSlot(other.slot, request.slot));
}

export function isUnavailable(day: number, settings: AvailabilitySettings) {
  return settings.unavailable.some((range) => day >= range.from && day <= range.to);
}

export function sortRanges(ranges: TimeRange[]) {
  return [...ranges].sort((a, b) => a.start - b.start);
}

export function sameHours(a: DaySchedule, b: DaySchedule) {
  if (!a.enabled || !b.enabled) return false;
  return JSON.stringify(sortRanges(a.slots)) === JSON.stringify(sortRanges(b.slots));
}

/** Bookable start times on a given day, honouring hours, unavailable days, existing calls, break and notice rules. */
export function openStartTimes(day: number, duration: number, settings: AvailabilitySettings, booked: UpcomingCall[], nowMinutes: number) {
  if (isUnavailable(day, settings)) return [];
  const schedule = settings.week[dayKeyOf(day)];
  if (!schedule.enabled) return [];
  const earliest = TODAY * 1440 + nowMinutes + settings.rules.noticeHours * 60;
  const gap = settings.rules.breakMinutes;
  const times: number[] = [];
  for (const range of sortRanges(schedule.slots)) {
    for (let start = range.start; start + duration <= range.end; start += 30) {
      if (day * 1440 + start < earliest) continue;
      const clash = booked.some((call) => call.slot.day === day && start < slotEnd(call.slot) + gap && call.slot.start < start + duration + gap);
      if (!clash) times.push(start);
    }
  }
  return times;
}
