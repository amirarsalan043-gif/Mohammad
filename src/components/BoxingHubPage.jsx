import { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronDown, Mic, Swords, Timer, Bell } from 'lucide-react';
import { playBoxingBell, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';

// Clean Boxing Hub Page floating over the expanded Muhammad Ali Fight Night wallpaper!
export function BoxingHubPage({ state, onOpenLiveCoach, onOpenDrills, onOpenConditioning }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const doneDrills = (state.boxingCompletedDrills || []).length;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutsideClick);
    return () => document.removeEventListener('pointerdown', onOutsideClick);
  }, [menuOpen]);

  const handleTestAudio = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, 'test', { delayMs: 1100 });
    setMenuOpen(false);
  };

  return (
    <div className="page-enter fight-home-page boxing-hub-page">
      {/* Right-Corner Dropdown (positioned safely below phone notch / status bar) */}
      <div className="boxing-hero-stage">
        <div className="boxing-corner-menu" ref={menuRef}>
          <button
            type="button"
            className={`boxing-dropdown-trigger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
          >
            <span>🥊</span>
            <span>Fight Camp</span>
            <ChevronDown size={14} className={`dropdown-caret ${menuOpen ? 'open' : ''}`} />
          </button>

          {menuOpen && (
            <div className="boxing-dropdown-panel" role="menu">
              <div className="boxing-dropdown-head">
                <strong>🥊 ALI FIGHT CAMP</strong>
                <span className="mono">HANDS-FREE BOXING &amp; HIIT</span>
              </div>

              <button type="button" className="boxing-dropdown-item accent" onClick={handleTestAudio}>
                <Bell size={14} />
                <span>Test Bell &amp; Voice</span>
              </button>

              <button
                type="button"
                className="boxing-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenLiveCoach('all');
                }}
              >
                <Mic size={14} />
                <span>Hands-Free Coach</span>
              </button>

              <button
                type="button"
                className="boxing-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenDrills();
                }}
              >
                <Swords size={14} />
                <span>Ali Drills ({doneDrills}/6)</span>
              </button>

              <button
                type="button"
                className="boxing-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenConditioning();
                }}
              >
                <Timer size={14} />
                <span>Rest &amp; HIIT Bike</span>
              </button>
            </div>
          )}
        </div>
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
