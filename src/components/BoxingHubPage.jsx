import { ChevronRight, Mic, Swords, Timer, Bell } from 'lucide-react';
import { playBoxingBell, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';

// Clean Boxing Hub Page floating over the expanded Muhammad Ali Fight Night wallpaper!
export function BoxingHubPage({ state, onOpenLiveCoach, onOpenDrills, onOpenConditioning }) {
  const doneDrills = (state.boxingCompletedDrills || []).length;

  const handleTestAudio = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, 'test', { delayMs: 1100 });
  };

  return (
    <div className="page-enter fight-home-page boxing-hub-page">
      {/* Vertical Right-Side Glass HUD (stays clear of phone notch/status bar & Ali's face) */}
      <div className="boxing-hero-stage">
        <aside className="boxing-side-hud" aria-label="Ali Fight Camp controls">
          <span className="boxing-side-icon" aria-hidden="true">🥊</span>
          <span className="boxing-side-title mono">ALI FIGHT CAMP</span>
          <span className="boxing-side-divider" />
          <button
            type="button"
            className="boxing-side-test-btn"
            onClick={handleTestAudio}
            title="Test Brass Bell & Voice Coach"
          >
            <Bell size={15} />
            <span className="mono">TEST</span>
          </button>
        </aside>
      </div>

      {/* Floating Frosted Glass Hub Sheet */}
      <div className="fight-planner-sheet">
        <button type="button" className="hub-big-card primary-hub" onClick={() => onOpenLiveCoach('all')}>
          <div className="hub-big-icon crimson">
            <Mic size={22} />
          </div>
          <div className="hub-big-body">
            <div className="hub-kicker mono">GLOVES-ON MODE • ZERO TOUCH</div>
            <h3>Hands-Free Voice Fight Coach</h3>
            <p>
              Speaks every Jab, Hook, Uppercut &amp; Combo out loud, rings the brass bell, and calls every break.
            </p>
          </div>
          <ChevronRight size={18} className="home-chevron" />
        </button>

        <button type="button" className="hub-big-card" onClick={onOpenDrills}>
          <div className="hub-big-icon amber">
            <Swords size={21} />
          </div>
          <div className="hub-big-body">
            <div className="hub-kicker mono">{doneDrills}/6 DRILLS COMPLETED</div>
            <h3>Muhammad Ali Drills &amp; Combos</h3>
            <p>
              Live 60fps Ali footwork animations, step-by-step form cues &amp; the 1–6 punch number key.
            </p>
          </div>
          <ChevronRight size={18} className="home-chevron" />
        </button>

        <button type="button" className="hub-big-card" onClick={onOpenConditioning}>
          <div className="hub-big-icon green">
            <Timer size={21} />
          </div>
          <div className="hub-big-body">
            <div className="hub-kicker mono">CARDIO &amp; RECOVERY</div>
            <h3>Rest Timer &amp; HIIT Bike Intervals</h3>
            <p>
              Gym rest countdown ring and spine-safe 30s sprint / 60s easy bike intervals.
            </p>
          </div>
          <ChevronRight size={18} className="home-chevron" />
        </button>
      </div>
    </div>
  );
}
