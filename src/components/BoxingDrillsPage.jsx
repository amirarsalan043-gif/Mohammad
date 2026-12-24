import { Check, Volume2, Mic, Zap, Swords, Shield, Footprints, Flame, Target } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { playCoachClips, unlockAudioAndSpeech } from '../lib/sound';
import { PageHeader } from './PageHeader';
import { FormCanvas } from './FormCanvas';

const DRILL_CLIP_MAP = {
  aliJab: 'combo-jab',
  aliOneTwo: 'combo-12',
  aliHook: 'combo-123',
  aliSlipCounter: 'combo-slip',
  aliShuffle: 'combo-shuffle',
  aliUppercut: 'combo-uppercut'
};

const DRILL_ICONS = {
  aliJab: Zap,
  aliOneTwo: Target,
  aliHook: Swords,
  aliSlipCounter: Shield,
  aliShuffle: Footprints,
  aliUppercut: Flame
};

// Compact 2x3 Neumorphic Ali Drills Grid (short icon tiles instead of 6 long bars!)
export function BoxingDrillsListPage({ state, onBack, onOpenDrill, onToggleDrill }) {
  const drills = TRAINING_DATA.boxing.drills;
  const completed = state.boxingCompletedDrills || [];

  return (
    <div className="page-enter">
      <PageHeader
        title="Ali Drills"
        subtitle={`${completed.length}/${drills.length} completed`}
        backLabel="Boxing"
        onBack={onBack}
      />

      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <div className="neu-grid-2">
          {drills.map((drill) => {
            const Icon = DRILL_ICONS[drill.anim] || Swords;
            const isDone = completed.includes(drill.id);
            return (
              <div
                key={drill.id}
                className={`neu-tile ${isDone ? 'done' : ''}`}
                onClick={() => onOpenDrill(drill.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpenDrill(drill.id)}
              >
                <div className="neu-tile-top">
                  <div className={`neu-circle-icon ${isDone ? 'glow' : ''}`}>
                    <Icon size={17} strokeWidth={2.3} />
                  </div>
                  <button
                    type="button"
                    className={`neu-inset-box ${isDone ? 'checked' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleDrill(drill.id);
                    }}
                    aria-label={`Mark ${drill.nameEn} complete`}
                  >
                    {isDone ? <Check size={14} strokeWidth={3} /> : null}
                  </button>
                </div>

                <span className="neu-combo-tag mono">{drill.combo}</span>
                <div className="neu-tile-title">{drill.nameEn}</div>
                <div className="neu-tile-sub mono">{drill.level}</div>
              </div>
            );
          })}
        </div>

        <section className="glass-card" style={{ marginTop: 4 }}>
          <div className="card-head-row">
            <h3>Punch Number System</h3>
            <span className="muted-sm mono">1 – 6 KEY</span>
          </div>
          <div className="punch-key-grid">
            {TRAINING_DATA.boxing.punchKey.map((p) => (
              <div key={p.num} className="punch-key-tile">
                <strong className="mono">{p.num}</strong>
                <span>{p.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// Dedicated Single Drill Page with full-size Muhammad Ali Animation + Voice Demo + Launch Hands-Free
export function BoxingDrillDetailPage({ drill, state, onBack, onToggleDrill, onTrainHandsFree }) {
  const isDone = (state.boxingCompletedDrills || []).includes(drill.id);
  const isFa = state.lang === 'fa';

  const handleSpeakDrill = () => {
    unlockAudioAndSpeech();
    playCoachClips(true, DRILL_CLIP_MAP[drill.anim] || 'combo-123');
  };

  const focusMap = {
    aliJab: 'jab',
    aliOneTwo: 'jab',
    aliHook: 'uppercut',
    aliUppercut: 'uppercut',
    aliSlipCounter: 'defense',
    aliShuffle: 'defense'
  };

  return (
    <div className="page-enter">
      <PageHeader
        title={drill.nameEn}
        subtitle={`${drill.combo} • ${drill.rounds}`}
        backLabel="Drills"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            className={`set-check-btn ${isDone ? 'checked' : ''}`}
            onClick={() => onToggleDrill(drill.id)}
            title="Mark drill complete"
          >
            <Check size={15} strokeWidth={3} />
          </button>
        }
      />

      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <FormCanvas animKey={drill.anim} accent="#e11d2e" />

        <section className="glass-card">
          <div className="card-head-row">
            <div>
              <h3>{drill.nameEn}</h3>
              {isFa && <div className="ex-fa-sub fa-text" style={{ textAlign: 'left' }}>{drill.nameFa}</div>}
            </div>
            <span className="crimson-pill mono">{drill.combo}</span>
          </div>

          <ul className="ex-steps">
            {drill.cues.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>

          <div className="spine-tip-box">
            <span>🛡️ {drill.spineTip}</span>
          </div>

          <div className="timer-action-row">
            <button type="button" className="btn-glass wide" onClick={handleSpeakDrill}>
              <Volume2 size={14} /> Hear Voice Cue
            </button>
            <button
              type="button"
              className="btn-crimson wide"
              onClick={() => onTrainHandsFree(focusMap[drill.anim] || 'all')}
            >
              <Mic size={14} /> Train Hands-Free
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
