import { Link } from 'react-router-dom';
import './usagemeter.css';

const Bar = ({ used, limit, color }) => {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className="usagemeter__bar">
      <div className="usagemeter__fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
};

const planTitle = (slug) => {
  if (!slug) return 'Free';
  return slug.charAt(0).toUpperCase() + slug.slice(1);
};

export default function UsageMeter({ me, compact = false }) {
  if (!me) return null;
  const plan = me.plan || 'free';
  const planName = planTitle(plan);
  const period = plan === 'free' ? 'week' : 'month';
  const storiesUsed = me.usage?.stories_used ?? 0;
  const storyCap = me.usage?.story_cap ?? 0;
  const imagesUsed = me.usage?.images_used ?? 0;
  const imageCap = me.usage?.image_cap ?? 0;
  const credits = me.credits_balance ?? 0;

  return (
    <div className={`usagemeter ${compact ? 'usagemeter--compact' : ''}`}>
      <div className="usagemeter__head">
        <div>
          <div className="usagemeter__plan">{planName} plan</div>
          <div className="usagemeter__sub">Resets each {period}</div>
        </div>
        <Link to="/dashboard/subscription" className="usagemeter__manage">
          {plan === 'free' ? 'Upgrade' : 'Manage'}
        </Link>
      </div>

      <div className="usagemeter__row">
        <div className="usagemeter__label">
          <span>Stories</span>
          <span>{storiesUsed} / {storyCap}</span>
        </div>
        <Bar used={storiesUsed} limit={storyCap} color="#A72939" />
      </div>

      <div className="usagemeter__row">
        <div className="usagemeter__label">
          <span>Images</span>
          <span>{imagesUsed} / {imageCap}</span>
        </div>
        <Bar used={imagesUsed} limit={imageCap} color="#b88500" />
      </div>

      {credits > 0 && (
        <div className="usagemeter__credits">+ {credits} credits available</div>
      )}
    </div>
  );
}
