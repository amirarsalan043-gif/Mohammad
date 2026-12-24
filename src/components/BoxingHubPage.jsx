import { useState } from 'react';
import {
  ChevronLeft,
  Settings,
  Mic,
  Swords,
  Timer,
  Bell,
  Check,
  ChevronRight,
  Zap,
  Target,
  Shield,
  Footprints,
  Flame,
  Play
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { playBoxingBell, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';
import { OrbCarousel, useSwipeSlides } from './OrbCarousel';

const DRILL_ICONS = {
  aliJab: Zap,
  aliOneTwo: Target,
  aliHook: Swords,
  aliSlipCounter: Shield,
  aliShuffle: Footprints,
  aliUppercut: Flame
};

const BOXING_THEMES = ['gold', 'copper', 'red']; // #bfaf1a | #bc511c | #b33131

// Swipeable 3-Orb Boxing Hub: each orb has its own color and the entire slide content follows it!
export function BoxingHubPage({
  state,
  restTimer,
  onOpenLiveCoach,
  onOpenDrills,
  onOpenDrillDetail,
  onToggleDrill,
  onOpenConditioning,
  onOpenGuide,
  onBack
}) {
  const [slideIdx, setSlideIdx] = useState(1); // 0: Drills (#bfaf1a), 1: Voice Coach (#bc511c), 2: HIIT (#b33131)
  const [slideDir, setSlideDir] = useState('left');
  const drills = TRAINING_DATA.boxing.drills;
  const completed = state.boxingCompletedDrills || [];
  const doneDrills = completed.length;

  const handleSlideChange = (nextIdx, dir = 'left') => {
    setSlideDir(dir);
    setSlideIdx(nextIdx);
  };

  const swipeHandlers = useSwipeSlides(3, slideIdx, handleSlideChange);

  const handleTestAudio = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, 'test', { delayMs: 1100 });
  };

  const orbItems = [
    {
      id: 'drills',
      label: 'Drills',
      icon: Swords,
      accent: 'gold',
      badge: `${doneDrills}/6`,
      onCenterTap: onOpenDrills
    },
    {
      id: 'coach',
      label: 'Coach',
      icon: Mic,
      accent: 'copper',
      badge: 'VOICE',
      onCenterTap: () => onOpenLiveCoach('all')
    },
    {
      id: 'hiit',
      label: 'HIIT',
      icon: Timer,
      accent: 'red',
      badge: '30/60',
      onCenterTap: onOpenConditioning
    }
  ];

  const titles = ['ALI DRILLS', 'BOXING', 'REST & HIIT'];
  const captions = [
    `${doneDrills}/6 Ali Drills • Tap any tile for 60fps model • Swipe left/right`,
    `Gloves-on voice coach & brass bell • Swipe left/right`,
    `Gym Rest Ring & 30s/60s HIIT Bike • Swipe left/right`
  ];

  return (
    <div className={`page-enter neu-page theme-slide-${BOXING_THEMES[slideIdx]}`} {...swipeHandlers}>
      {/* Reference Top Bar */}
      <header className="neu-top-bar">
        <button type="button" className="neu-sq-btn mint-icon" onClick={onBack} aria-label="Back to Planner">
          <ChevronLeft size={18} />
        </button>

        <span className="neu-top-title">{titles[slideIdx]}</span>

        <button type="button" className="neu-sq-btn mint-icon" onClick={onOpenGuide} aria-label="Guide & Settings">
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

      {/* Active Slide Content — ALL icons, buttons, tags & badges follow this slide's color! */}
      <div key={slideIdx} className={`slide-deck slide-${slideDir}`}>
        {/* SLIDE 0: ALI DRILLS (#bfaf1a) */}
        {slideIdx === 0 && (
          <>
            <div className="neu-dual-pills">
              <button type="button" className="neu-pill-slate" onClick={onOpenDrills}>
                <Swords size={14} />
                <span>Punch Key (1–6)</span>
              </button>
              <button type="button" className="neu-pill-mint" onClick={() => onOpenLiveCoach('all')}>
                <span>Train All</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="neu-grid-2">
              {drills.map((drill) => {
                const Icon = DRILL_ICONS[drill.anim] || Swords;
                const isDone = completed.includes(drill.id);
                return (
                  <div
                    key={drill.id}
                    className={`neu-tile ${isDone ? 'done' : ''}`}
                    onClick={() => onOpenDrillDetail(drill.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onOpenDrillDetail(drill.id)}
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
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* SLIDE 1: HANDS-FREE VOICE COACH (#bc511c) */}
        {slideIdx === 1 && (
          <>
            <div className="neu-dual-pills">
              <button type="button" className="neu-pill-slate" onClick={handleTestAudio}>
                <Bell size={14} />
                <span>Test Bell &amp; Voice</span>
              </button>

              <button type="button" className="neu-pill-mint" onClick={() => onOpenLiveCoach('all')}>
                <span>Start Fight</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="neu-grid-2">
              <button type="button" className="neu-tile" onClick={() => onOpenLiveCoach('all')}>
                <div className="neu-tile-top">
                  <div className="neu-circle-icon glow"><Mic size={18} /></div>
                  <span className="neu-tile-stat mono">ALL</span>
                </div>
                <div className="neu-tile-title">Full Ali Mix</div>
                <div className="neu-tile-sub">Jabs, hooks, uppercuts</div>
              </button>

              <button type="button" className="neu-tile" onClick={() => onOpenLiveCoach('jab')}>
                <div className="neu-tile-top">
                  <div className="neu-circle-icon"><Zap size={18} /></div>
                  <span className="neu-tile-stat mono">1–2</span>
                </div>
                <div className="neu-tile-title">Jabs &amp; Speed</div>
                <div className="neu-tile-sub">Fast hands &amp; range</div>
              </button>

              <button type="button" className="neu-tile" onClick={() => onOpenLiveCoach('uppercut')}>
                <div className="neu-tile-top">
                  <div className="neu-circle-icon"><Flame size={18} /></div>
                  <span className="neu-tile-stat mono">5–6</span>
                </div>
                <div className="neu-tile-title">Uppercut Power</div>
                <div className="neu-tile-sub">Heavy bag rips</div>
              </button>

              <button type="button" className="neu-tile" onClick={() => onOpenLiveCoach('defense')}>
                <div className="neu-tile-top">
                  <div className="neu-circle-icon"><Footprints size={18} /></div>
                  <span className="neu-tile-stat mono">SLIP</span>
                </div>
                <div className="neu-tile-title">Ali Shuffle</div>
                <div className="neu-tile-sub">Footwork &amp; counters</div>
              </button>
            </div>
          </>
        )}

        {/* SLIDE 2: REST RING & HIIT BIKE (#b33131) */}
        {slideIdx === 2 && (
          <>
            <div className="neu-dual-pills">
              <button type="button" className="neu-pill-slate" onClick={() => restTimer?.start(60)}>
                <Play size={14} />
                <span>Quick 60s Rest</span>
              </button>
              <button type="button" className="neu-pill-mint" onClick={onOpenConditioning}>
                <span>Open HIIT Bike</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="neu-grid-2">
              {[30, 45, 60, 90].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className="neu-tile"
                  onClick={() => restTimer?.start(sec)}
                >
                  <div className="neu-tile-top">
                    <div className="neu-circle-icon"><Timer size={18} /></div>
                    <span className="neu-tile-stat mono">{sec}s</span>
                  </div>
                  <div className="neu-tile-title">{sec}s Rest</div>
                  <div className="neu-tile-sub">Tap to start chime</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
