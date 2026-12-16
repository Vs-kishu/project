import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import type { IconName } from "../components/Icon";
import { initials } from "../components/ui";
import type { Creator, DashboardTab } from "../types";

const GROUPS: { label: string; items: { tab: DashboardTab; icon: IconName }[] }[] = [
  { label: "OVERVIEW", items: [{ tab: "Home", icon: "home" }, { tab: "Bookings", icon: "calendar" }, { tab: "Messages", icon: "message" }, { tab: "Analytics", icon: "chart" }] },
  { label: "MAIN", items: [{ tab: "Brands & Work", icon: "handshake" }, { tab: "DM Automation", icon: "zap" }, { tab: "Scheduling Posts", icon: "images" }] },
  { label: "MORE", items: [{ tab: "Wallet & Earnings", icon: "wallet" }, { tab: "Learn & Earn", icon: "book" }] },
];

type SidebarProps = {
  creator: Creator;
  active: DashboardTab;
  open: boolean;
  badges: Partial<Record<DashboardTab, number>>;
  onSelect: (tab: DashboardTab) => void;
  onOpenWebsite: () => void;
  onSignOut: () => void;
  onClose: () => void;
};

function Initials({ name, src }: { name: string; src?: string }) {
  return (
    <span className="sb-avatar" aria-hidden="true">
      {src ? <img src={src} alt="" /> : initials(name) || "C"}
    </span>
  );
}

export default function Sidebar({ creator, active, open, badges, onSelect, onOpenWebsite, onSignOut, onClose }: SidebarProps) {
  const name = `${creator.firstName} ${creator.lastName}`.trim();
  const [accountOpen, setAccountOpen] = useState(false);
  const account = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const close = (event: MouseEvent) => { if (!account.current?.contains(event.target as Node)) setAccountOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setAccountOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", onKey); };
  }, [accountOpen]);

  return (
    <>
      <div className={`sidebar-scrim ${open ? "open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Dashboard navigation">
        <div className="sidebar-brand"><span className="brand-mark" aria-hidden="true" />Creators.app</div>

        <div className="sb-website">
          <p className="sb-label sb-label-flush">YOUR WEBSITE</p>
          <button type="button" className="website-chip" onClick={onOpenWebsite}>
            <Initials name={name} src={creator.avatarUrl} />
            <span className="website-chip-url">creators.app/{creator.username}</span>
            <Icon name="chevronRight" size={16} strokeWidth={1.5} />
          </button>
        </div>

        {GROUPS.map((group) => (
          <nav key={group.label} className="nav-group" aria-label={group.label.toLowerCase()}>
            <p className="sb-label">{group.label}</p>
            {group.items.map((item) => (
              <button
                type="button"
                key={item.tab}
                className={`nav-item ${active === item.tab ? "active" : ""}`}
                aria-current={active === item.tab ? "page" : undefined}
                onClick={() => onSelect(item.tab)}
              >
                <Icon name={item.icon} size={16} strokeWidth={1.5} />
                <span>{item.tab}</span>
                {badges[item.tab] ? <span className="nav-badge">{badges[item.tab]}</span> : null}
              </button>
            ))}
          </nav>
        ))}

        <div className="sb-spacer" />

        <div className="sb-account" ref={account}>
          {accountOpen && (
            <div className="sb-account-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); onOpenWebsite(); }}>
                <Icon name="globe" size={16} strokeWidth={1.5} /> Edit website
              </button>
              <button type="button" role="menuitem" onClick={() => { setAccountOpen(false); onSignOut(); }}>
                <Icon name="logout" size={16} strokeWidth={1.5} /> Sign out
              </button>
            </div>
          )}
          <button type="button" className="sb-account-btn" aria-haspopup="menu" aria-expanded={accountOpen} onClick={() => setAccountOpen((v) => !v)}>
            <Initials name={name} src={creator.avatarUrl} />
            <span className="sb-account-text">
              <strong>{name || creator.username}</strong>
              <span>{creator.email || creator.phone}</span>
            </span>
            <span className="sb-account-carets" aria-hidden="true">
              <Icon name="chevronUp" size={16} strokeWidth={1.5} />
              <Icon name="chevronDown" size={16} strokeWidth={1.5} />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
