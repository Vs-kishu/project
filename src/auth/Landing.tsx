type LandingProps = { onSignIn?: () => void; onJoin?: () => void; inert?: boolean };

/** Lo-fi landing page. Also rendered (blurred, inert) behind the auth modals. */
export default function Landing({ onSignIn, onJoin, inert = false }: LandingProps) {
  return (
    <div className={`landing ${inert ? "landing-inert" : ""}`} aria-hidden={inert || undefined}>
      <header className="landing-header">
        <div className="landing-logo" role="img" aria-label="Creators.app" />
        <nav className="landing-nav" aria-label="Main">
          {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((label) => <a key={label} href="#top" tabIndex={inert ? -1 : undefined}>{label}</a>)}
        </nav>
        <div className="landing-actions">
          <button type="button" className="landing-signin" onClick={onSignIn} tabIndex={inert ? -1 : undefined}>Sign In</button>
          <button type="button" className="btn btn-dark landing-join" onClick={onJoin} tabIndex={inert ? -1 : undefined}>Join as a Creator</button>
        </div>
      </header>
      <section className="landing-hero" id="top">
        <p className="landing-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p className="landing-copy">Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
        <div className="landing-cta">
          <button type="button" className="btn landing-primary" onClick={onJoin} tabIndex={inert ? -1 : undefined}>Get Started</button>
          <button type="button" className="btn landing-secondary" onClick={onSignIn} tabIndex={inert ? -1 : undefined}>Learn More</button>
        </div>
        <div className="landing-image">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  );
}
