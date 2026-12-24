import {
  Settings,
  Volume2,
  VolumeX,
  Check,
  Flame,
  Swords,
  Dumbbell,
  Zap,
  Footprints,
  Lock,
  Globe,
  ChevronRight
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcDayStats, getResolvedDayExercises } from '../lib/workout';

const DAY_ICONS = {
  day1: Flame,       // Chest & Triceps
  day2: Zap,         // Shoulders & Abs
  day3: Dumbbell,    // Back & Biceps
  day4: Footprints   // Leg Day
};

const DAY_ACCENTS = {
  day1: '',      // Main Burnt Copper
  day2: 'gold',  // Warm Gold (Shoulders & Abs)
  day3: 'teal',  // Cool Teal (Back & Biceps)
  day4: ''       // Main Burnt Copper (Leg Day)
};

// Dark Neumorphic + Glowing Mint Home Planner (Reference Center Screen + Compact 2x2 Day Grid)
export function HomePlannerPage({
  state,
  onOpenDay,
  onOpenBoxing,
  onOpenGuide,
  onToggleSound,
  onToggleLang
}) {
  const isFa = state.lang === 'fa';
  const completedDays = TRAINING_DATA.days.filter((d) => calcDayStats(d, state).pct === 100).length;
  const warmupStats = calcDayStats(TRAINING_DATA.warmup, state);
  const nextDay =
    TRAINING_DATA.days.find((d) => calcDayStats(d, state).pct < 100) || TRAINING_DATA.days[0];

  return (
    <div className="page-enter neu-page">
      {/* Top Safe-Area Bar (matches reference top corners) */}
      <header className="neu-top-bar">
        <button
          type="button"
          className="neu-sq-btn"
          onClick={onToggleSound}
          title={state.soundOn ? 'Sound ON' : 'Sound OFF'}
          aria-label="Toggle sound"
        >
          {state.soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <span className="neu-top-title">SPINESAFE</span>

        <button
          type="button"
          className="neu-sq-btn mint-icon"
          onClick={onOpenGuide}
          title="Guide & Settings"
          aria-label="Guide & Settings"
        >
          <Settings size={17} />
        </button>
      </header>

      {/* Open Ali Showcase + 3 Circular Glowing Mint Orbs (from reference center phone!) */}
      <div className="neu-orb-stage">
        <div className="neu-orb-trio">
          <button
            type="button"
            className="neu-orb sm teal"
            onClick={() => onOpenDay('warmup')}
            title="8-Min Warm-Up & 90-90"
          >
            <Flame size={21} />
            <span className="neu-orb-lbl">Warm-Up</span>
          </button>

          <button
            type="button"
            className="neu-orb lg"
            onClick={() => onOpenDay(nextDay.id)}
            title={`Open ${nextDay.title}`}
          >
            <Dumbbell size={32} strokeWidth={2.3} />
            <span className="neu-orb-badge mono">{completedDays}/4</span>
          </button>

          <button
            type="button"
            className="neu-orb sm gold"
            onClick={onOpenBoxing}
            title="Ali Boxing Camp"
          >
            <Swords size={21} />
            <span className="neu-orb-lbl">Boxing</span>
          </button>
        </div>

        <p className="neu-hero-caption">
          {isFa
            ? `برنامه ۴ روزه • گرم‌کردن ${warmupStats.doneSets}/${warmupStats.totalSets} • درد کمر ${state.todayPain}/10`
            : `4-Day Split • Back Guard ${state.todayPain}/10 • Tap any card to plan`}
        </p>
      </div>

      {/* Dual Reference Pills (Slate + Glowing Mint) */}
      <div className="neu-dual-pills">
        <button type="button" className="neu-pill-slate" onClick={onToggleLang}>
          <Globe size={14} />
          <span>{isFa ? 'English' : 'فارسی'}</span>
        </button>

        <button type="button" className="neu-pill-mint" onClick={() => onOpenDay(nextDay.id)}>
          <span>{nextDay.short}: {nextDay.label}</span>
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Compact 2x2 Neumorphic Muscle Split Grid (short, icon-first cards!) */}
      <div className="neu-grid-2">
        {TRAINING_DATA.days.map((day) => {
          const Icon = DAY_ICONS[day.id] || Dumbbell;
          const dStats = calcDayStats(day, state);
          const keptMoves = getResolvedDayExercises(day, state).length;
          const isLocked = Boolean(state.lockedDays?.[day.id]);
          const isDone = dStats.pct === 100;

          return (
            <button
              key={day.id}
              type="button"
              className={`neu-tile ${isDone ? 'done' : ''}`}
              onClick={() => onOpenDay(day.id)}
            >
              <div className="neu-tile-top">
                <div className={`neu-circle-icon ${DAY_ACCENTS[day.id] || ''} ${isDone ? 'glow' : ''}`}>
                  <Icon size={18} strokeWidth={2.3} />
                </div>

                <div className={`neu-inset-box ${isDone ? 'checked' : ''}`}>
                  {isDone ? (
                    <Check size={14} strokeWidth={3} />
                  ) : isLocked ? (
                    <Lock size={12} className="accent-mint" />
                  ) : (
                    <span className="mono">{day.short}</span>
                  )}
                </div>
              </div>

              <div className={`neu-tile-title ${isFa ? 'fa-text' : ''}`}>
                {isFa ? day.titleFa : day.title}
              </div>

              <div className="neu-tile-sub mono">
                {keptMoves} moves • {dStats.doneSets}/{dStats.totalSets}
              </div>

              <div className="neu-mini-track">
                <div className="neu-mini-bar" style={{ width: `${dStats.pct}%` }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
