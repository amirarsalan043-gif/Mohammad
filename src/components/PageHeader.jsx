import { ChevronLeft } from 'lucide-react';

export function PageHeader({ title, subtitle, backLabel = 'Back', onBack, rightSlot }) {
  return (
    <header className="subpage-header neu-subpage-header">
      <button type="button" className="neu-sq-btn mint-icon" onClick={onBack} aria-label={backLabel} title={backLabel}>
        <ChevronLeft size={18} />
      </button>

      <div className="subpage-header-mid">
        <h2>{title}</h2>
        {subtitle && <span className="mono">{subtitle}</span>}
      </div>

      <div className="subpage-header-right">{rightSlot || <span style={{ width: 38 }} />}</div>
    </header>
  );
}
