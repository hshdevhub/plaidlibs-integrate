import { Link } from 'react-router-dom';
import './playcta.css';

// Replaces the inline QuipChat on the persona detail page with a clear CTA.
// Points at the dashboard chat, carrying the persona through as a query param —
// the previous /dashboard/play/<slug> target was never a registered route.
export default function PlayCta({ slug, name }) {
  return (
    <Link to={`/dashboard/chat?quip=${slug}`} className="playcta">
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
