import { greetingFor } from "../lib/time";
import type { Creator } from "../types";

type Props = {
  creator: Creator;
  now: number;
};

/** Home is a placeholder dashboard in the design — greeting plus content placeholders. */
export default function HomePage({ creator, now }: Props) {
  return (
    <main className="page home-page">
      <h1 className="home-title">{greetingFor(now)}, {creator.firstName || "there"}</h1>
      <p className="home-lead">Here’s what’s happening with your page today.</p>
      <div className="home-stats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <div key={i} className="home-ph"><i className="ph-label" /><i className="ph-value" /></div>)}
      </div>
      <div className="home-row" aria-hidden="true">
        {[0, 1].map((i) => (
          <div key={i} className="home-ph home-ph-lg">
            {[320, 220, 320, 220, 320, 220].map((w, j) => <i key={j} className={j === 0 ? "ph-head" : "ph-line"} style={{ width: w }} />)}
          </div>
        ))}
      </div>
    </main>
  );
}
