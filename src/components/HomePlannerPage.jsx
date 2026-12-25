import { useState, useEffect } from 'react';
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
  ChevronRight,
  Bell,
  Mic,
  Timer
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcDayStats, getResolvedDayExercises } from '../lib/workout';
import { playBoxingBell, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';
import { OrbCarousel, useSwipeSlides } from './OrbCarousel';

const DAY_ICONS = {
  day1: Flame,
  day2: Zap,
  day3: Dumbbell,
  day4: Footprints
};

const SLIDE_THEMES = ['red', 'copper', 'gold']; // #b33131 | #bc511c | #bfaf1a

// Swipeable 3-Orb Home Planner: each orb has its own color and the entire slide content follows it!
export function HomePlannerPage({
  state,
  onOpenDay,
  onOpenBoxing,
  onOpenLiveCoach,
  onOpenDrills,
  onOpenConditioning,
  onOpenGuide,
  onToggleSound,
  onToggleLang,
  onSlideThemeBg
}) {
  const [slideIdx, setSlideIdx] = useState(1); // 0: Warm-Up (#b33131), 1: Gym Split (#bc511c), 2: Boxing (#bfaf1a)
  const [slideDir, setSlideDir] = useState('left');
  const isFa = state.lang === 'fa';

  useEffect(() => {
    onSlideThemeBg?.(slideIdx === 2 ? 'boxing' : 'gym');
  }, [slideIdx, onSlideThemeBg]);

  const completedDays = TRAINING_DATA.days.filter((d) => calcDayStats(d, state).pct === 100).length;
  const warmupStats = calcDayStats(TRAINING_DATA.warmup, state);
  const boxingDoneCount = (state.boxingCompletedDrills || []).length;
  const nextDay =
    TRAINING_DATA.days.find((d) => calcDayStats(d, state).pct < 100) || TRAINING_DATA.days[0];

  const handleSlideChange = (nextIdx, dir = 'left') => {
    setSlideDir(dir);
    setSlideIdx(nextIdx);
  };

  const swipeHandlers = useSwipeSlides(3, slideIdx, handleSlideChange);

  const orbItems = [
    {
      id: 'warmup',
      label: 'Warm-Up',
      icon: Flame,
      accent: 'red',
      badge: `${warmupStats.doneSets}/${warmupStats.totalSets}`,
      onCenterTap: () => onOpenDay('warmup')
    },
    {
      id: 'gym',
      label: 'Split',
      icon: Dumbbell,
      accent: 'copper',
      badge: `${completedDays}/4`,
      onCenterTap: () => onOpenDay(nextDay.id)
    },
    {
      id: 'boxing',
      label: 'Boxing',
      icon: Swords,
      accent: 'gold',
      badge: `${boxingDoneCount}/6`,
      onCenterTap: onOpenBoxing
    }
  ];

  const captions = [
    `8-Min Warm-Up & 90-90 • ${warmupStats.doneSets}/${warmupStats.totalSets} done • Swipe left/right`,
    isFa
      ? `برنامه ۴ روزه • درد کمر ${state.todayPain}/10 • به چپ یا راست بکشید`
      : `4-Day Split • Back Guard ${state.todayPain}/10 • Swipe left/right`,
    `Ali Fight Camp • Hands-free voice coach • Swipe left/right`
  ];

  const titles = ['WARM-UP', 'SPINESAFE', 'BOXING'];

  const handleTestVoice = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, 'test', { delayMs: 1100 });
  };

  return (
    <div className={`page-enter neu-page theme-slide-${SLIDE_THEMES[slideIdx]}`} {...swipeHandlers}>
      {/* Top Safe-Area Bar */}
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

        <span className="neu-top-title">{titles[slideIdx]}</span>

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

      {/* Interactive Swipeable 3-Orb Carousel */}
      <OrbCarousel
        items={orbItems}
        activeIndex={slideIdx}
        onSelect={handleSlideChange}
        caption={captions[slideIdx]}
      />

      {/* Active Slide Content — ALL icons, buttons, bars & badges follow this slide's color! */}
      <div key={slideIdx} className={`slide-deck slide-${slideDir}`}>
        {/* SLIDE 0: WARM-UP (#b33131) */}
        {slideIdx === 0 && (
          <>
            <div className="neu-dual-pills">
              <button type="button" className="neu-pill-slate" onClick={() => handleSlideChange(1, 'left')}>
                <Dumbbell size={14} />
                <span>4-Day Split</span>
              </button>
              <button type="button" className="neu-pill-mint" onClick={() => onOpenDay('warmup')}>
                <span>Start Warm-Up</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="neu-grid-2">
              {TRAINING_DATA.warmup.exercises.map((ex, i) => {
                const done = (state.completedSets?.[ex.id] || []).filter(Boolean).length >= (ex.sets || 1);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    className={`neu-tile ${done ? 'done' : ''}`}
                    onClick={() => onOpenDay('warmup')}
                  >
                    <div className="neu-tile-top">
                      <div className={`neu-circle-icon ${done ? 'glow' : ''}`}>
                        <Flame size={17} />
                      </div>
                      <div className={`neu-inset-box ${done ? 'checked' : ''}`}>
                        {done ? <Check size={14} strokeWidth={3} /> : <span className="mono">0{i + 1}</span>}
                      </div>
                    </div>
                    <div className="neu-tile-title">{ex.nameEn}</div>
                    <div className="neu-tile-sub mono">{ex.reps}</div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* SLIDE 1: 4-DAY GYM SPLIT (#bc511c) */}
        {slideIdx === 1 && (
          <>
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
                      <div className={`neu-circle-icon ${isDone ? 'glow' : ''}`}>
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
          </>
        )}

        {/* SLIDE 2: ALI BOXING CAMP (#bfaf1a) */}
        {slideIdx === 2 && (
          <>
            <div className="neu-dual-pills">
              <button type="button" className="neu-pill-slate" onClick={handleTestVoice}>
                <Bell size={14} />
                <span>Test Voice</span>
              </button>
              <button type="button" className="neu-pill-mint" onClick={() => onOpenLiveCoach('all')}>
                <span>Start Fight</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="neu-compact-list">
              <button type="button" className="neu-row-card" onClick={() => onOpenLiveCoach('all')}>
                <div className="neu-circle-icon glow"><Mic size={18} /></div>
                <div className="neu-row-text">
                  <strong>Hands-Free Voice Coach</strong>
                  <span className="mono">Gloves-on • Bell &amp; combos</span>
                </div>
                <div className="neu-inset-box checked"><ChevronRight size={15} /></div>
              </button>

              <button type="button" className="neu-row-card" onClick={onOpenDrills}>
                <div className="neu-circle-icon"><Swords size={18} /></div>
                <div className="neu-row-text">
                  <strong>Ali Drills &amp; Combos</strong>
                  <span className="mono">{boxingDoneCount}/6 drills • 60fps guide</span>
                </div>
                <div className="neu-inset-box"><span className="mono">{boxingDoneCount}/6</span></div>
              </button>

              <button type="button" className="neu-row-card" onClick={onOpenConditioning}>
                <div className="neu-circle-icon"><Timer size={18} /></div>
                <div className="neu-row-text">
                  <strong>Rest Ring &amp; HIIT Bike</strong>
                  <span className="mono">30s sprint / 60s easy</span>
                </div>
                <div className="neu-inset-box"><ChevronRight size={15} /></div>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
