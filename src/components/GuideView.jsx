import { useRef } from 'react';
import {
  ChevronLeft,
  ShieldAlert,
  TrendingUp,
  Download,
  Upload,
  RotateCcw,
  Database,
  Globe,
  Volume2,
  VolumeX,
  Plus
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { PageHeader } from './PageHeader';

// Dark Neumorphic Guide & Settings Hub (opened via top-right Gear icon!) + Clean Sub-Pages
export function GuideView({
  section = 'hub',
  onSelectSection,
  onBackHome,
  state,
  onToggleSound,
  onToggleLang,
  onImportState,
  onResetWeek,
  onNotify
}) {
  const fileRef = useRef(null);
  const isFa = state.lang === 'fa';

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spinesafe-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup JSON downloaded');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportState(parsed);
        onNotify('Backup restored successfully!');
      } catch {
        onNotify('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (section === 'hub') {
    return (
      <div className="page-enter neu-page">
        <header className="neu-top-bar">
          <button type="button" className="neu-sq-btn mint-icon" onClick={onBackHome} aria-label="Back to Planner">
            <ChevronLeft size={18} />
          </button>
          <span className="neu-top-title">SETTINGS &amp; GUIDE</span>
          <span style={{ width: 38 }} />
        </header>

        {/* Open Ali Showcase Window */}
        <div className="neu-compact-spacer" />

        {/* Dual Reference Pills: Language + Sound */}
        <div className="neu-dual-pills">
          <button type="button" className="neu-pill-slate" onClick={onToggleLang}>
            <Globe size={14} />
            <span>{isFa ? 'English' : 'فارسی'}</span>
          </button>

          <button
            type="button"
            className={state.soundOn ? 'neu-pill-mint' : 'neu-pill-slate'}
            onClick={onToggleSound}
          >
            {state.soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>Sound {state.soundOn ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Compact 2-Column Guide Tiles */}
        <div className="neu-grid-2">
          <button type="button" className="neu-tile" onClick={() => onSelectSection('progression')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon teal"><TrendingUp size={18} /></div>
              <span className="neu-tile-stat teal mono">+2.5kg</span>
            </div>
            <div className="neu-tile-title">Progression</div>
            <div className="neu-tile-sub">Level-up &amp; deload rules</div>
          </button>

          <button type="button" className="neu-tile" onClick={() => onSelectSection('forbidden')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon warn"><ShieldAlert size={18} /></div>
              <span className="neu-tile-stat mono">7</span>
            </div>
            <div className="neu-tile-title">Forbidden Moves</div>
            <div className="neu-tile-sub">Spine-safe swaps</div>
          </button>
        </div>

        {/* Reference Bottom Action Tile (mint square icon + short text, just like left phone's "+" card!) */}
        <button type="button" className="neu-plus-card" onClick={() => onSelectSection('backup')}>
          <div className="neu-plus-badge gold">
            <Database size={18} />
          </div>
          <div className="neu-row-text">
            <strong>Backup, Restore &amp; Weekly Reset</strong>
            <span className="mono">Export JSON • Start fresh week</span>
          </div>
          <Plus size={16} className="accent-mint" />
        </button>
      </div>
    );
  }

  if (section === 'progression') {
    return (
      <div className="page-enter">
        <PageHeader title="Double Progression" subtitle="Weight Guide" backLabel="Guide" onBack={() => onSelectSection('hub')} />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <ol className="guide-list">
              <li>
                <strong>Master the rep ceiling:</strong> Keep weight steady until every set reaches the top rep target (e.g., 12 reps) with crisp neutral-spine form.
              </li>
              <li>
                <strong>1-Tap Level Up:</strong> Once all sets hit the ceiling cleanly, a mint <strong>+2.5 kg Level Up</strong> badge unlocks automatically on that exercise.
              </li>
              <li>
                <strong>Back Pain Guard:</strong> Set Back Guard to <strong>4+ Deload</strong> on stiff days to auto-reduce suggested loads by 15% and protect your right lumbar facet.
              </li>
            </ol>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'forbidden') {
    return (
      <div className="page-enter">
        <PageHeader title="7 Forbidden Moves" subtitle="Spine Safety" backLabel="Guide" onBack={() => onSelectSection('hub')} />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <div className="forbidden-list">
              {TRAINING_DATA.forbidden.map((item, idx) => (
                <div key={idx} className="forbidden-item">
                  <div className="forbidden-name">{item.name}</div>
                  <div className="forbidden-why fa-text" dir="rtl">{item.why}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader title="Backup & Weekly Reset" subtitle="Data Tools" backLabel="Guide" onBack={() => onSelectSection('hub')} />
      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <section className="glass-card">
          <div className="timer-action-row">
            <button type="button" className="neu-pill-slate wide" onClick={handleExport}>
              <Download size={14} /> Export JSON
            </button>
            <button type="button" className="neu-pill-mint wide" onClick={() => fileRef.current?.click()}>
              <Upload size={14} /> Restore JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleImport} />
          </div>
          <button
            type="button"
            className="btn-danger wide"
            onClick={() => {
              onResetWeek();
              onNotify('Set & drill checkmarks cleared — weights & PRs kept!');
            }}
          >
            <RotateCcw size={14} /> Reset This Week&apos;s Checkmarks (Keep Weights)
          </button>
        </section>
      </div>
    </div>
  );
}
