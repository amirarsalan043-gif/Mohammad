import { useRef } from 'react';
import { ShieldAlert, TrendingUp, Download, Upload, RotateCcw, ChevronRight, Database } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { PageHeader } from './PageHeader';

// Clean Guide Hub + Dedicated Sub-Pages
export function GuideView({ section = 'hub', onSelectSection, state, onImportState, onResetWeek, onNotify }) {
  const fileRef = useRef(null);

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
      <div className="page-enter padded-view">
        <div className="hub-page-head">
          <span className="crimson-pill">GUIDE &amp; SETTINGS</span>
          <h1>Safety &amp; Progression</h1>
          <p>Tap a topic to open its dedicated page.</p>
        </div>

        <div className="stack-view">
          <button type="button" className="hub-big-card" onClick={() => onSelectSection('progression')}>
            <div className="hub-big-icon green"><TrendingUp size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">DOUBLE PROGRESSION</div>
              <h3>How to Increase Weights Safely</h3>
              <p>Rep ceilings, 1-tap Level-Up &amp; Back Guard auto-deload.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>

          <button type="button" className="hub-big-card" onClick={() => onSelectSection('forbidden')}>
            <div className="hub-big-icon crimson"><ShieldAlert size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">SPINE PROTECTION</div>
              <h3>7 Forbidden Moves &amp; Safe Swaps</h3>
              <p>Movements that irritate the right lumbar facet and their alternatives.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>

          <button type="button" className="hub-big-card" onClick={() => onSelectSection('backup')}>
            <div className="hub-big-icon amber"><Database size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">DATA &amp; NEW WEEK</div>
              <h3>JSON Backup, Restore &amp; Weekly Reset</h3>
              <p>Export your logs or start a fresh week while keeping weights &amp; PRs.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>
        </div>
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
                <strong>1-Tap Level Up:</strong> Once all sets hit the ceiling cleanly, a green <strong>+2.5 kg Level Up</strong> banner unlocks automatically on that exercise.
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
            <button type="button" className="btn-glass wide" onClick={handleExport}>
              <Download size={14} /> Export JSON
            </button>
            <button type="button" className="btn-glass wide" onClick={() => fileRef.current?.click()}>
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
