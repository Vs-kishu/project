/// <reference types="vite/client" />
import type { CSSProperties, ReactNode } from "react";
import Icon, { PhIcon } from "../components/Icon";
import { Avatar } from "../components/ui";
import type { SiteTheme } from "../types";
import coverImage from "./assets/website-cover.png";

export const THEME_COLORS = [
  { name: "Purple", value: "#592eff" },
  { name: "Charcoal", value: "#000100" },
  { name: "Orange", value: "#ff4d00" },
  { name: "Red", value: "#e9281f" },
];
export const THEME_FONTS = ["Geist", "Figtree", "DM Sans", "Urbanist"];

type WebsiteSetupProps = {
  name: string;
  username: string;
  avatarUrl: string;
  theme: SiteTheme;
  onThemeChange: (theme: SiteTheme) => void;
  onContinue: () => void;
  continueLabel: string;
  onBack?: () => void;
  /** Optional secondary action shown next to the primary button (e.g. "Skip to Dashboard"). */
  secondaryLabel?: string;
  onSecondary?: () => void;
};

export default function WebsiteSetup({ name, username, avatarUrl, theme, onThemeChange, onContinue, continueLabel, onBack, secondaryLabel, onSecondary }: WebsiteSetupProps) {
  const style = { "--site-accent": theme.color, "--site-font": `"${theme.font}", system-ui, sans-serif` } as CSSProperties;

  return (
    <main className="website-page" style={style}>
      {onBack && (
        <button type="button" className="back-link website-back" onClick={onBack}><Icon name="arrowLeft" size={18} /> Dashboard</button>
      )}
      <header className="website-header">
        <h1>Here's your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </header>

      <div className="website-layout">
        <section className="browser" aria-label="Website preview">
          <div className="browser-bar">
            <span className="dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="browser-url">creators.app/{username}</span>
          </div>
          <div className="browser-viewport" tabIndex={0} aria-label="Scrollable website preview">
            <SitePreview name={name} username={username} avatarUrl={avatarUrl} />
          </div>
        </section>

        <div className="website-side">
          <section className="panel customize-panel">
            <h2>Make it yours</h2>
            <p className="panel-lead">Pick a look for your site. You can change this anytime.</p>
            <fieldset>
              <legend>Color</legend>
              <div className="swatches">
                {THEME_COLORS.map((color) => (
                  <button
                    type="button"
                    key={color.name}
                    className={`swatch ${theme.color === color.value ? "selected" : ""}`}
                    aria-pressed={theme.color === color.value}
                    onClick={() => onThemeChange({ ...theme, color: color.value })}
                  >
                    <span className="swatch-ring"><span style={{ background: color.value }} /></span>
                    {color.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Font</legend>
              <div className="font-options">
                {THEME_FONTS.map((font) => (
                  <button
                    type="button"
                    key={font}
                    className={`font-option ${theme.font === font ? "selected" : ""}`}
                    aria-pressed={theme.font === font}
                    onClick={() => onThemeChange({ ...theme, font })}
                  >
                    <span style={{ fontFamily: `"${font}", system-ui, sans-serif` }}>Aa</span>{font}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>
          <section className="panel features-panel">
            <p><PhIcon name="image" size={19} /> Post exclusive content for your subscribers</p>
            <p><PhIcon name="creditCard" size={19} /> Sell memberships &amp; one-off unlocks</p>
            <p><PhIcon name="linkSimple" size={19} /> Replace every other bio link with this one</p>
          </section>
        </div>
      </div>

      <div className="website-actions">
        <button type="button" className="btn website-primary" onClick={onContinue}>{continueLabel}</button>
        {secondaryLabel && onSecondary && <button type="button" className="btn website-secondary" onClick={onSecondary}>{secondaryLabel}</button>}
      </div>
    </main>
  );
}

/* ---------- Creator website preview (Figma "1a — Creator Website Home", drawn at 1440 and zoomed to fit) ---------- */

function ImageTile({ className = "", size = 20, children }: { className?: string; size?: number; children?: ReactNode }) {
  return <span className={`sp-tile ${className}`}><PhIcon name="image" size={size} />{children}</span>;
}

function PostMeta({ time, children }: { time: string; children?: ReactNode }) {
  return <div className="sp-meta"><span>{time}</span>{children}</div>;
}

function SitePreview({ name, username, avatarUrl }: { name: string; username: string; avatarUrl: string }) {
  const displayName = name.trim() || "Your Name";
  return (
    <div className="site" aria-hidden="true">
      <nav className="sp-nav">
        <span className="sp-tab active">Home</span>
        <span className="sp-tab">Exclusive</span>
        <span className="sp-spacer" />
        <span className="sp-login">Log In</span>
        <span className="sp-btn sp-join">Join</span>
        <span className="sp-share"><PhIcon name="paperPlaneTilt" size={15} /></span>
      </nav>

      <div className="sp-body">
        <div className="sp-col-profile">
          <div className="sp-profile">
            <div className="sp-cover" style={{ backgroundImage: `url(${coverImage})` }} />
            <div className="sp-profile-info">
              <div className="sp-identity">
                <span className="sp-avatar">
                  {avatarUrl ? <img src={avatarUrl} alt="" /> : <Avatar name={displayName} size={95} />}
                </span>
                <span className="sp-name">{displayName} <PhIcon name="sealCheck" size={18} /></span>
              </div>
              <p className="sp-bio">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time <b>see more</b></p>
              <div className="sp-profile-actions">
                <span className="sp-btn">Send Enquiry</span>
                <span className="sp-connect">Connect <PhIcon name="caretDown" size={13} /></span>
              </div>
            </div>
          </div>
          <div className="sp-highlights">
            <strong>Highlights</strong>
            <div>{["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((label) => <span key={label}><i />{label}</span>)}</div>
          </div>
        </div>

        <div className="sp-feed">
          <div className="sp-chips"><span className="on">All</span><span>Members Only</span><span>Public</span></div>
          <p className="sp-section">Recent</p>
          <article className="sp-post">
            <PostMeta time="1h ago"><span className="sp-pinned"><PhIcon name="pushPin" size={13} /> Pinned</span></PostMeta>
            <div className="sp-grid sp-grid-5">
              <ImageTile className="big" size={24} /><ImageTile /><ImageTile /><ImageTile /><ImageTile className="more"><b>+3</b></ImageTile>
            </div>
            <p className="sp-title">Sunday market haul + what’s in my studio bag this week</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="2h ago" />
            <p className="sp-title sp-clamp">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the…</p>
            <b className="sp-see-more">see more</b>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="5h ago" />
            <div className="sp-grid sp-grid-3"><ImageTile className="big" size={24} /><ImageTile size={24} /><ImageTile size={24} /></div>
            <p className="sp-title">Studio shoot</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="18h ago" />
            <div className="sp-reel"><span className="sp-play"><PhIcon name="play" size={16} /></span><span className="sp-duration">0:48</span></div>
            <p className="sp-title">Quick tip: reset your breath before a hard set</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="20h ago"><span className="sp-badge sp-badge-new">New Post</span></PostMeta>
            <p className="sp-title">“Zone 2 cardio this week — who’s in?”</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="2 days ago"><span className="sp-badge sp-badge-ppv"><PhIcon name="lock" size={11} /> PPV</span></PostMeta>
            <div className="sp-video">
              <span className="sp-duration sp-ratio">16:9</span>
              <span className="sp-unlock"><PhIcon name="lock" size={24} /><span>Unlock · ₹99</span></span>
              <span className="sp-duration">0:32</span>
            </div>
            <p className="sp-title">Full studio walkthrough + gear list (members bonus cut)</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="2d ago" />
            <div className="sp-poll"><span style={{ width: "65%" }} /><b>HIIT</b><em>62%</em></div>
            <div className="sp-poll"><span style={{ width: "40%" }} /><b>Yoga Flow</b><em>38%</em></div>
            <p className="sp-title">Which workout style should I cover next week?</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="4 days ago"><span className="sp-badge sp-badge-members">Members</span></PostMeta>
            <div className="sp-grid sp-grid-5 locked">
              <ImageTile className="big" size={24}><span className="sp-unlock-pill"><PhIcon name="lock" size={13} /> Unlock · ₹99</span></ImageTile>
              <ImageTile /><ImageTile /><ImageTile /><ImageTile />
            </div>
            <p className="sp-title">Behind the scenes prepping for next month’s workshop</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="4d ago" />
            <div className="sp-audio">
              <span className="sp-audio-play"><PhIcon name="play" size={13} /></span>
              <span className="sp-wave">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ height: [6, 20, 27, 24, 13, 13, 24, 27, 18][i % 9] }} />)}</span>
              <em>1:12</em>
            </div>
            <p className="sp-title">Voice note: staying consistent when motivation dips</p>
          </article>
          <hr />
          <article className="sp-post">
            <PostMeta time="6d ago" />
            <div className="sp-photo"><ImageTile size={24} /></div>
            <p className="sp-title">Morning routine flatlay</p>
          </article>
          <hr />
        </div>

        <aside className="sp-col-side">
          <div className="sp-event">
            <span className="sp-event-tag"><i /> UPCOMING EVENT</span>
            <strong>Live Q&amp;A: Building a<br />Slow Morning Routine</strong>
            <span className="sp-event-date">Sun, Aug 24 · 7:00 PM</span>
            <span className="sp-event-btn">Set Reminder</span>
          </div>
          <div className="sp-dots"><i className="on" /><i /><i /></div>
          <div className="sp-subs-head"><strong>Subscriptions</strong><span>View all ›</span></div>
          <div className="sp-plan">
            <strong>Community</strong>
            <p><b>₹199</b> /mo</p>
            <small>Community posts &amp; Lives</small>
            <span className="sp-btn">Subscribe</span>
          </div>
          <div className="sp-plan sp-plan-tight">
            <strong>Inner Circle</strong>
            <p><b>₹599</b> /mo</p>
            <small>Everything + 1:1 access</small>
            <span className="sp-btn">Subscribe</span>
          </div>
        </aside>
      </div>

      <footer className="sp-footer">
        <div className="sp-footer-top">
          <span className="sp-powered"><PhIcon name="lightning" size={15} /> Powered by Creator-O</span>
          <span className="sp-subscribers">2.4K Subscribers</span>
        </div>
        <hr />
        <div className="sp-footer-bottom">
          <span>© 2026 {displayName} · creators.app/{username}</span>
          <span className="sp-footer-cta">Create your own website</span>
        </div>
      </footer>
    </div>
  );
}
