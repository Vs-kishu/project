import type { ReactNode } from "react";
import Icon from "../components/Icon";
import type { DashboardTab } from "../types";

const COPY: Partial<Record<DashboardTab, string>> = {
  Messages: "One inbox for fan DMs, brand enquiries and booking chats.",
  Analytics: "Followers, reach and earnings across every platform.",
  "Brands & Work": "Track pitches, contracts and deliverables for every brand deal.",
  "DM Automation": "Auto-reply to comments and DMs with links, rates and FAQs.",
  "Scheduling Posts": "Plan and publish reels, posts and stories from one calendar.",
  "Wallet & Earnings": "Payouts, invoices and tax documents in one place.",
  "Learn & Earn": "Short courses from top creators — and paid challenges from brands.",
};

export default function PlaceholderPage({ tab, actions }: { tab: DashboardTab; actions?: ReactNode }) {
  return (
    <main className="page bk-page">
      <header className="bk-header">
        <div className="bk-title"><h1>{tab}</h1><p>{COPY[tab]}</p></div>
        {actions}
      </header>
      <section className="placeholder-panel">
        <span className="card-icon"><Icon name="sparkles" size={20} /></span>
        <h2>Coming soon</h2>
        <p>This section is outside the current prototype. Bookings, availability and pricing are fully interactive.</p>
      </section>
    </main>
  );
}
