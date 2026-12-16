import type { AvailabilitySettings, BookingRequest, Creator, PastCall, UpcomingCall } from "../types";

/** Demo account that already exists — log in with it to see a set-up dashboard. */
export const DEMO_ACCOUNT = {
  email: "aanya@example.com",
  phoneDigits: "919876543210",
  password: "Aanya@123",
  creator: {
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya",
    avatarUrl: "",
    email: "aanya@example.com",
    phone: "+91 98765 43210",
    isNew: false,
  } satisfies Creator,
};

export const DEMO_OTP = "123456";
export const TAKEN_USERNAMES = ["aanya", "admin", "creators", "support"];

export const SEED_REQUESTS: BookingRequest[] = [
  {
    id: "r-priya", audience: "fan", name: "Priya Sharma", handle: "@priya.wellness", history: "First-time booking",
    kind: "video", slot: { day: 8, start: 16 * 60, duration: 30 }, price: 1500, respondWithin: 22, fanSince: "Aug 2026",
    message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
  },
  {
    id: "r-rohan", audience: "fan", name: "Rohan Mehta", handle: "@rohan.lifts", history: "Booked 2 calls before",
    kind: "voice", slot: { day: 9, start: 11 * 60, duration: 15 }, price: 800, respondWithin: 40, fanSince: "Mar 2026",
    message: "Quick fitness Q&A, following up on your last reel.",
  },
  {
    id: "r-lenskart", audience: "brand", name: "Lenskart", handle: "Brand partnerships · lenskart.com", history: "Collab enquiry",
    kind: "video", slot: { day: 8, start: 16 * 60, duration: 30 }, price: 2500, respondWithin: 30,
    message: "We'd love to talk about a 3-reel campaign for our new summer frames. Budget is flexible for the right fit.",
  },
  {
    id: "r-zomato", audience: "brand", name: "Zomato", handle: "Creator marketing · zomato.com", history: "Spoke with your AI agent",
    kind: "video", slot: { day: 12, start: 15 * 60, duration: 30 }, price: 2500, respondWithin: 46,
    message: "Following up on the summary your AI agent shared — ₹60k budget for 2 reels in November.",
  },
];

export const SEED_UPCOMING: UpcomingCall[] = [
  { id: "u-kabir", audience: "fan", name: "Kabir Singh", handle: "@kabir.builds", kind: "video", slot: { day: 5, start: 16 * 60, duration: 30 }, price: 1500, note: "Wants feedback on starting a YouTube channel." },
  { id: "u-ananya", audience: "fan", name: "Ananya Rao", handle: "@ananya.reads", kind: "voice", slot: { day: 7, start: 18 * 60, duration: 15 }, price: 800, note: "Book recommendations for a slow-living reading list." },
  { id: "u-meera", audience: "fan", name: "Meera Iyer", handle: "@meera.moves", kind: "video", slot: { day: 10, start: 12 * 60, duration: 30 }, price: 1500, note: "Morning routine deep-dive." },
  { id: "u-ananya-2", audience: "fan", name: "Ananya Rao", handle: "@ananya.reads", kind: "voice", slot: { day: 21, start: 18 * 60, duration: 15 }, price: 800, note: "Follow-up on the reading list." },
  { id: "u-mamaearth", audience: "brand", name: "Mamaearth", handle: "Brand partnerships", kind: "video", slot: { day: 22, start: 14 * 60, duration: 30 }, price: 2500, note: "Skincare launch — 2 reels + 1 story." },
];

export const SEED_PAST: PastCall[] = [
  { id: "p-1", audience: "fan", name: "Sara Khan", handle: "@sara.cooks", kind: "video", slot: { day: 2, start: 17 * 60, duration: 30 }, price: 1500, outcome: "Completed" },
  { id: "p-2", audience: "brand", name: "boAt", handle: "Brand partnerships", kind: "video", slot: { day: 1, start: 12 * 60, duration: 30 }, price: 2500, outcome: "Completed" },
  { id: "p-3", audience: "fan", name: "Dev Patel", handle: "@dev.runs", kind: "voice", slot: { day: -2, start: 19 * 60, duration: 15 }, price: 800, outcome: "Completed" },
  { id: "p-4", audience: "fan", name: "Nisha Gupta", handle: "@nisha.g", kind: "voice", slot: { day: -4, start: 11 * 60, duration: 15 }, price: 800, outcome: "Cancelled" },
];

export const EARNED_THIS_MONTH = 24300;

export const RECOMMENDED_RULES = { breakMinutes: 15, noticeHours: 24, bookAheadDays: 30 };

export const DEFAULT_AVAILABILITY: AvailabilitySettings = {
  timezone: "Asia/Kolkata (IST)",
  week: {
    mon: { enabled: true, slots: [{ start: 600, end: 780 }, { start: 900, end: 1080 }] },
    tue: { enabled: true, slots: [{ start: 600, end: 780 }, { start: 840, end: 1080 }] },
    wed: { enabled: true, slots: [{ start: 600, end: 1080 }] },
    thu: { enabled: true, slots: [{ start: 660, end: 780 }, { start: 840, end: 1080 }] },
    fri: { enabled: true, slots: [{ start: 600, end: 960 }] },
    sat: { enabled: true, slots: [{ start: 660, end: 840 }] },
    sun: { enabled: false, slots: [] },
  },
  rules: { ...RECOMMENDED_RULES },
  unavailable: [{ id: "un-1", from: 15, to: 18, note: "Travelling" }],
  pricing: {
    video: [
      { duration: 15, price: 800, enabled: false },
      { duration: 30, price: 1500, enabled: true },
      { duration: 60, price: 2800, enabled: true },
    ],
    voice: [
      { duration: 15, price: 800, enabled: true },
      { duration: 30, price: 1200, enabled: true },
    ],
    brandCall: { duration: 30, price: 2500, enabled: true },
    barter: true,
  },
};

export const TIMEZONES = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (BST)", "America/New_York (EDT)", "Asia/Singapore (SGT)"];
