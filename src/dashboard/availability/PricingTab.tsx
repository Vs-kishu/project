import Icon from "../../components/Icon";
import { formatDuration, formatMoney } from "../../lib/time";
import type { CallKind, PriceOption, Pricing } from "../../types";

const MIN_PRICE = 100;
const MAX_PRICE = 100000;

function priceError(price: number) {
  if (!Number.isFinite(price) || price <= 0) return "Enter a price";
  if (price < MIN_PRICE) return `Minimum is ${formatMoney(MIN_PRICE)}`;
  if (price > MAX_PRICE) return `Maximum is ${formatMoney(MAX_PRICE)}`;
  return "";
}

/** Every problem that should block saving the pricing tab. */
export function pricingErrors(pricing: Pricing) {
  const errors: string[] = [];
  const all = [...pricing.video, ...pricing.voice];
  if (!all.some((o) => o.enabled)) errors.push("Turn on at least one call option for fans");
  if (all.some((o) => o.enabled && priceError(o.price))) errors.push("Fix the highlighted prices");
  if (pricing.brandCall.enabled && priceError(pricing.brandCall.price)) errors.push("Fix the brand call price");
  return errors;
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`avail-toggle ${checked ? "on" : ""}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

function PriceInput({ value, onChange, disabled, label }: { value: number; onChange: (value: number) => void; disabled?: boolean; label: string }) {
  const error = disabled ? "" : priceError(value);
  return (
    <div className="price-wrap">
      <label className={`price-input ${error ? "is-invalid" : ""} ${disabled ? "is-disabled" : ""}`}>
        <span aria-hidden="true">₹</span>
        <input inputMode="numeric" aria-label={label} disabled={disabled} value={value ? value.toLocaleString("en-IN") : ""}
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 7)) || 0)} />
      </label>
      {error && <span className="price-error" role="alert">{error}</span>}
    </div>
  );
}

function OptionRow({ title, help, enabled, price, toggleLabel, priceLabel, onToggle, onPrice }: {
  title: string; help: string; enabled: boolean; price: number; toggleLabel: string; priceLabel: string;
  onToggle: (enabled: boolean) => void; onPrice: (price: number) => void;
}) {
  return (
    <li className={`price-row ${enabled ? "" : "is-off"}`}>
      <Toggle checked={enabled} onChange={onToggle} label={toggleLabel} />
      <div className="price-label">
        <strong>{title}</strong>
        <span>{help}</span>
      </div>
      <PriceInput value={price} disabled={!enabled} label={priceLabel} onChange={onPrice} />
    </li>
  );
}

function OptionList({ kind, options, onChange }: { kind: CallKind; options: PriceOption[]; onChange: (options: PriceOption[]) => void }) {
  const set = (index: number, patch: Partial<PriceOption>) => onChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)));
  return (
    <ul className="price-list">
      {options.map((option, index) => {
        const label = `${formatDuration(option.duration)} ${kind} call`;
        return (
          <OptionRow key={option.duration} title={formatDuration(option.duration)} help={option.enabled ? "Fans can book this" : "Hidden from your page"}
            enabled={option.enabled} price={option.price} toggleLabel={`Offer ${label}`} priceLabel={`Price for ${label}`}
            onToggle={(enabled) => set(index, { enabled })} onPrice={(price) => set(index, { price })} />
        );
      })}
    </ul>
  );
}

export default function PricingTab({ pricing, onChange, name }: { pricing: Pricing; onChange: (pricing: Pricing) => void; name: string }) {
  const errors = pricingErrors(pricing);
  const preview = [
    ...pricing.video.filter((o) => o.enabled).map((o) => ({ ...o, kind: "video" as const })),
    ...pricing.voice.filter((o) => o.enabled).map((o) => ({ ...o, kind: "voice" as const })),
  ];

  return (
    <div className="avail-grid">
      <div className="avail-col pricing-col">
        <section className="avail-card" aria-labelledby="video-title">
          <div className="avail-card-head with-icon">
            <span className="avail-card-icon"><Icon name="video" size={16} /></span>
            <div><h2 id="video-title">Video calls</h2><p>Face-to-face calls with fans.</p></div>
          </div>
          <OptionList kind="video" options={pricing.video} onChange={(video) => onChange({ ...pricing, video })} />
        </section>

        <section className="avail-card" aria-labelledby="voice-title">
          <div className="avail-card-head with-icon">
            <span className="avail-card-icon"><Icon name="phone" size={16} /></span>
            <div><h2 id="voice-title">Voice calls</h2><p>Audio-only — easy for quick questions.</p></div>
          </div>
          <OptionList kind="voice" options={pricing.voice} onChange={(voice) => onChange({ ...pricing, voice })} />
        </section>

        <section className="avail-card" aria-labelledby="brand-title">
          <div className="avail-card-head with-icon">
            <span className="avail-card-icon"><Icon name="handshake" size={16} /></span>
            <div><h2 id="brand-title">Brand discovery call</h2><p>Brands pay to pitch a collaboration. The fee is adjusted against the final deal.</p></div>
          </div>
          <ul className="price-list">
            <OptionRow title={`${formatDuration(pricing.brandCall.duration)} video`} help="Brands only" enabled={pricing.brandCall.enabled}
              price={pricing.brandCall.price} toggleLabel="Offer brand calls" priceLabel="Brand call price"
              onToggle={(enabled) => onChange({ ...pricing, brandCall: { ...pricing.brandCall, enabled } })}
              onPrice={(price) => onChange({ ...pricing, brandCall: { ...pricing.brandCall, price } })} />
          </ul>
          <div className="barter-row">
            <div>
              <strong>Open to barter collaborations</strong>
              <span>Brands can offer products instead of a fee. You decide on each request.</span>
            </div>
            <Toggle checked={pricing.barter} label="Open to barter collaborations" onChange={(barter) => onChange({ ...pricing, barter })} />
          </div>
        </section>
      </div>

      <aside className="avail-col avail-side">
        <section className="avail-card side-card fan-preview" aria-labelledby="preview-title">
          <h2 id="preview-title">What fans see</h2>
          <p className="side-card-lead">Book a call with {name.split(" ")[0]}</p>
          {preview.length ? (
            <ul>
              {preview.map((o) => (
                <li key={`${o.kind}-${o.duration}`}>
                  <Icon name={o.kind === "video" ? "video" : "phone"} size={14} />
                  <span>{formatDuration(o.duration)} {o.kind} call</span>
                  <strong>{o.price ? formatMoney(o.price) : "—"}</strong>
                </li>
              ))}
            </ul>
          ) : <p className="side-card-lead">No call options are on, so your booking page is hidden.</p>}
        </section>
        <div className="approval-note">
          <Icon name="rupee" size={14} />
          <p>You keep 90% of every booking. Payouts reach your bank every Monday.</p>
        </div>
        {errors.length > 0 && (
          <div className="pricing-errors" role="alert">
            <Icon name="alert" size={14} />
            <div>{errors.map((e) => <span key={e}>{e}</span>)}</div>
          </div>
        )}
      </aside>
    </div>
  );
}
