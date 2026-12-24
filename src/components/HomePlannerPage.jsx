import { Volume2, VolumeX, ChevronRight, Check, Flame, Swords, Lock } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcDayStats, getResolvedDayExercises } from '../lib/workout';

// Clean Fight Night Home Planner: Expanded Ali wallpaper + Floating Glass Top HUD + Frosted Bottom Sheet
export function HomePlannerPage({ state, onOpenDay, onOpenBoxing, onToggleSound, onToggleLang }) {
  const isFa = state.lang === 'fa';
  const warmupStats = calcDayStats(TRAINING_DATA.warmup, state);
  const completedDays = TRAINING_DATA.days.filter((d) => calcDayStats(d, state).pct === 100).length;
  const boxingDoneCount = (state.boxingCompletedDrills || []).length;

  return (
    <div className="page-enter fight-home-page">
      {/* Slim Top Floating Glass HUD (same Fight Night DNA as workout screen!) */}
      <div className="fight-hud-card" style={{ marginTop: 12 }}>
        <div className="fight-hud-left">
          <div className="fight-hud-title">SPINESAFE PRO</div>
          <div className="fight-hud-sub mono">
            WEEKLY SPLIT • {completedDays}/4 DAYS DONE
          </div>
        </div>

        <div className="hero-actions">
          <button type="button" className="glass-pill-btn" onClick={onToggleLang}>
            {isFa ? 'EN' : 'فارسی'}
          </button>
          <button type="button" className="glass-icon-btn" onClick={onToggleSound} title="Toggle audio & voice">
            {state.soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {/* Open Expanded Muhammad Ali + "NEVER GIVE UP" Showcase Window */}
      <div className="fight-ali-spacer" />

      {/* Floating Frosted Glass Planner Sheet */}
      <div className="fight-planner-sheet">
        <div className="section-label-row">
          <span className="section-label-kicker mono">4-DAY TRAINING PLANNER</span>
          <span className="fight-pain-inline mono">● BACK {state.todayPain}/10</span>
        </div>

        <div className="home-day-list">
          {TRAINING_DATA.days.map((day) => {
            const dStats = calcDayStats(day, state);
            const keptMoves = getResolvedDayExercises(day, state).length;
            const isLocked = Boolean(state.lockedDays?.[day.id]);
            const isDone = dStats.pct === 100;
            return (
              <button
                key={day.id}
                type="button"
                className={`home-day-card ${isDone ? 'done' : ''}`}
                onClick={() => onOpenDay(day.id)}
              >
                <div className={`home-day-badge mono ${isDone ? 'done' : ''}`}>
                  {isDone ? <Check size={16} strokeWidth={3} /> : day.short}
                </div>

                <div className="home-day-info">
                  <div className={`home-day-title ${isFa ? 'fa-text' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{isFa ? day.titleFa : day.title}</span>
                    {isLocked && !isDone && (
                      <span className="in-progress-pill mono">
                        <Lock size={9} /> LIVE
                      </span>
                    )}
                  </div>
                  <div className="home-day-meta mono">
                    {keptMoves} moves • {day.duration} • {dStats.doneSets}/{dStats.totalSets} sets
                  </div>
                  <div className="planner-mini-bar">
                    <div className={`planner-mini-fill ${isDone ? 'green' : ''}`} style={{ width: `${dStats.pct}%` }} />
                  </div>
                </div>

                <ChevronRight size={17} className="home-chevron" />
              </button>
            );
          })}
        </div>

        <div className="section-label-row" style={{ marginTop: 4 }}>
          <span className="section-label-kicker mono">BOXING &amp; WARM-UP</span>
        </div>

        <button type="button" className="home-feature-card boxing-feature" onClick={onOpenBoxing}>
          <div className="home-feature-icon crimson">
            <Swords size={19} />
          </div>
          <div className="home-day-info">
            <div className="home-day-title">Ali Boxing Camp (Hands-Free Voice)</div>
            <div className="home-day-meta">
              Gloves-on voice coach, brass ring bell &amp; {boxingDoneCount}/6 drills
            </div>
          </div>
          <ChevronRight size={17} className="home-chevron" />
        </button>

        <button type="button" className="home-feature-card" onClick={() => onOpenDay('warmup')}>
          <div className="home-feature-icon green">
            <Flame size={18} />
          </div>
          <div className="home-day-info">
            <div className="home-day-title">8-Min Warm-Up &amp; 90-90 Decompression</div>
            <div className="home-day-meta mono">
              {warmupStats.doneSets}/{warmupStats.totalSets} done • Spine mobility
            </div>
          </div>
          <ChevronRight size={17} className="home-chevron" />
        </button>
      </div>
    </div>
  );
}
