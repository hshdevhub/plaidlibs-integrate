import { Link } from 'react-router-dom';
import './playcta.css';

// Replaces the inline QuipChat on the persona detail page with a clear CTA
// that routes to the dedicated /dashboard/play/<slug> experience.
export default function PlayCta({ slug, name }) {
  return (
    <Link to={`/dashboard/play/${slug}`} className="playcta">
      <div className="playcta__left">
        <div className="playcta__pill">▶ Play</div>
        <div className="playcta__title">Play with {name}</div>
        <div className="playcta__sub">
          Story-craft (LibAte) or open chat (PlaidChat) — full chat experience in a clean room.
        </div>
      </div>
      <div className="playcta__cta">Open chat →</div>
    </Link>
  );
}
