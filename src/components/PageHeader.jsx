import { ArrowLeft } from 'lucide-react';

export function PageHeader({ title, subtitle, backLabel = 'Back', onBack, rightSlot }) {
  return (
    <header className="subpage-header">
      <button type="button" className="back-pill-btn" onClick={onBack}>
        <ArrowLeft size={15} />
        <span>{backLabel}</span>
      </button>

      <div className="subpage-header-mid">
        <h2>{title}</h2>
        {subtitle && <span className="mono">{subtitle}</span>}
      </div>

      <div className="subpage-header-right">{rightSlot || <span style={{ width: 32 }} />}</div>
    </header>
  );
}
