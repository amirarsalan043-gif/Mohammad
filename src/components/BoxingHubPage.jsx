import { ChevronLeft, Settings, Mic, Swords, Timer, Bell, Check, ChevronRight } from 'lucide-react';
import { playBoxingBell, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';

// Dark Neumorphic + Glowing Mint Boxing Hub (Reference Center Phone Layout!)
export function BoxingHubPage({
  state,
  onOpenLiveCoach,
  onOpenDrills,
  onOpenConditioning,
  onOpenGuide,
  onBack
}) {
  const doneDrills = (state.boxingCompletedDrills || []).length;

  const handleTestAudio = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, 'test', { delayMs: 1100 });
  };

  return (
    <div className="page-enter neu-page">
      {/* Reference Top Bar: < Back | BOXING | Gear */}
      <header className="neu-top-bar">
        <button type="button" className="neu-sq-btn mint-icon" onClick={onBack} aria-label="Back to Planner">
          <ChevronLeft size={18} />
        </button>

        <span className="neu-top-title">BOXING</span>

        <button type="button" className="neu-sq-btn mint-icon" onClick={onOpenGuide} aria-label="Guide & Settings">
          <Settings size={17} />
        </button>
      </header>

      {/* 3 Circular Glowing Mint Orbs */}
      <div className="neu-orb-stage">
        <div className="neu-orb-trio">
          <button type="button" className="neu-orb sm gold" onClick={onOpenDrills} title="Ali Drills">
            <Swords size={21} />
            <span className="neu-orb-lbl">Drills</span>
          </button>

          <button
            type="button"
            className="neu-orb lg"
            onClick={() => onOpenLiveCoach('all')}
            title="Start Hands-Free Voice Coach"
          >
            <Mic size={31} strokeWidth={2.3} />
          </button>

          <button type="button" className="neu-orb sm teal" onClick={onOpenConditioning} title="Rest & HIIT">
            <Timer size={21} />
            <span className="neu-orb-lbl">HIIT</span>
          </button>
        </div>

        <p className="neu-hero-caption">
          Gloves-on voice coach, brass ring bell &amp; Ali drills
        </p>
      </div>

      {/* Dual Reference Pills: Test Voice (Slate) + Start Fight (Glowing Mint) */}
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

      {/* 3 Compact Icon-Orb Neumorphic Rows (exact middle-screen reference!) */}
      <div className="neu-compact-list">
        <button type="button" className="neu-row-card" onClick={() => onOpenLiveCoach('all')}>
          <div className="neu-circle-icon glow">
            <Mic size={18} />
          </div>
          <div className="neu-row-text">
            <strong>Hands-Free Voice Coach</strong>
            <span className="mono">Zero-touch • Bell &amp; combos</span>
          </div>
          <div className="neu-inset-box checked">
            <ChevronRight size={15} />
          </div>
        </button>

        <button type="button" className="neu-row-card" onClick={onOpenDrills}>
          <div className="neu-circle-icon gold">
            <Swords size={18} />
          </div>
          <div className="neu-row-text">
            <strong>Ali Drills &amp; Combos</strong>
            <span className="mono">{doneDrills}/6 completed • 60fps guide</span>
          </div>
          <div className={`neu-inset-box ${doneDrills === 6 ? 'checked' : ''}`}>
            {doneDrills === 6 ? <Check size={15} strokeWidth={3} /> : <span className="mono">{doneDrills}/6</span>}
          </div>
        </button>

        <button type="button" className="neu-row-card" onClick={onOpenConditioning}>
          <div className="neu-circle-icon teal">
            <Timer size={18} />
          </div>
          <div className="neu-row-text">
            <strong>Rest Ring &amp; HIIT Bike</strong>
            <span className="mono">30s sprint / 60s easy</span>
          </div>
          <div className="neu-inset-box">
            <ChevronRight size={15} />
          </div>
        </button>
      </div>
    </div>
  );
}
