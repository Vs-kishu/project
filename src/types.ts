export type AuthMethod = "email" | "phone";

export type DashboardTab =
  | "Home"
  | "Bookings"
  | "Messages"
  | "Analytics"
  | "Brands & Work"
  | "DM Automation"
  | "Scheduling Posts"
  | "Wallet & Earnings"
  | "Learn & Earn";

export type Creator = {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string;
  email: string;
  phone: string;
  isNew: boolean;
};

export type SiteTheme = { color: string; font: string };

/* ---------- Bookings ---------- */

export type CallKind = "video" | "voice";
export type Audience = "fan" | "brand";

/** A moment in demo time: day-of-October-2026 plus minutes since midnight. */
export type CallSlot = { day: number; start: number; duration: number };

export type BookingRequest = {
  id: string;
  audience: Audience;
  name: string;
  handle: string;
  history: string;
  kind: CallKind;
  slot: CallSlot;
  price: number;
  respondWithin: number; // hours
  message: string;
  fanSince?: string;
  avatar?: string;
};

export type UpcomingCall = {
  id: string;
  audience: Audience;
  name: string;
  handle: string;
  kind: CallKind;
  slot: CallSlot;
  price: number;
  note?: string;
  avatar?: string;
};

export type PastCall = UpcomingCall & { outcome: "Completed" | "Cancelled" | "Declined" };

/* ---------- Availability ---------- */

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type TimeRange = { start: number; end: number }; // minutes since midnight
export type DaySchedule = { enabled: boolean; slots: TimeRange[] };
export type UnavailableRange = { id: string; from: number; to: number; note: string }; // days of Oct 2026 (or day index)

export type BookingRules = { breakMinutes: number; noticeHours: number; bookAheadDays: number };

export type PriceOption = { duration: number; price: number; enabled: boolean };
export type Pricing = {
  video: PriceOption[];
  voice: PriceOption[];
  brandCall: { duration: number; price: number; enabled: boolean };
  barter: boolean;
};

export type AvailabilitySettings = {
  timezone: string;
  week: Record<DayKey, DaySchedule>;
  rules: BookingRules;
  unavailable: UnavailableRange[];
  pricing: Pricing;
};

export type CallPhase = "later" | "soon" | "live";
