import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ChevronRight, ChevronDown, Check, Flame, Swords, Lock, Globe } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcDayStats, getResolvedDayExercises } from '../lib/workout';

// Clean Fight Night Home Planner: Expanded Ali wallpaper + Lowered Right-Corner Dropdown + Frosted Sheet
export function HomePlannerPage({ state, onOpenDay, onOpenBoxing, onToggleSound, onToggleLang }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const isFa = state.lang === 'fa';
  const warmupStats = calcDayStats(TRAINING_DATA.warmup, state);
  const completedDays = TRAINING_DATA.days.filter((d) => calcDayStats(d, state).pct === 100).length;
  const boxingDoneCount = (state.boxingCompletedDrills || []).length;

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

  return (
    <div className="page-enter fight-home-page">
      {/* Lowered Right-Corner Dropdown (safe below phone notch/status bar & clear of Ali's face) */}
      <div className="boxing-hero-stage">
        <div className="boxing-corner-menu" ref={menuRef}>
          <button
            type="button"
            className={`boxing-dropdown-trigger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
          >
            <span className="brand-dot" />
            <span>SpineSafe Pro</span>
            <ChevronDown size={14} className={`dropdown-caret ${menuOpen ? 'open' : ''}`} />
          </button>

          {menuOpen && (
            <div className="boxing-dropdown-panel" role="menu">
              <div className="boxing-dropdown-head">
                <strong>SPINESAFE PRO</strong>
                <span className="mono">WEEKLY SPLIT • {completedDays}/4 DAYS DONE</span>
              </div>

              <button
                type="button"
                className="boxing-dropdown-item accent"
                onClick={() => {
                  onToggleLang();
                  setMenuOpen(false);
                }}
              >
                <Globe size={14} />
                <span>{isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}</span>
              </button>

              <button
                type="button"
                className="boxing-dropdown-item"
                onClick={() => {
                  onToggleSound();
                  setMenuOpen(false);
                }}
              >
                {state.soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{state.soundOn ? 'Sound & Voice: ON' : 'Sound & Voice: OFF'}</span>
              </button>

              <button
                type="button"
                className="boxing-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBoxing();
                }}
              >
                <Swords size={14} />
                <span>{isFa ? 'کمپ بوکس محمد علی' : 'Ali Boxing Camp'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Frosted Glass Planner Sheet */}
      <div className="fight-planner-sheet">
        <div className="section-label-row">
          <span className={`section-label-kicker ${isFa ? 'fa-text' : 'mono'}`}>
            {isFa ? 'برنامه ۴ روزه تمرین' : '4-DAY TRAINING PLANNER'}
          </span>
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
          <span className={`section-label-kicker ${isFa ? 'fa-text' : 'mono'}`}>
            {isFa ? 'بوکس و گرم کردن' : 'BOXING & WARM-UP'}
          </span>
        </div>

        <button type="button" className="home-feature-card boxing-feature" onClick={onOpenBoxing}>
          <div className="home-feature-icon crimson">
            <Swords size={19} />
          </div>
          <div className="home-day-info">
            <div className={`home-day-title ${isFa ? 'fa-text' : ''}`}>
              {isFa ? 'کمپ بوکس محمد علی (مربی صوتی)' : 'Ali Boxing Camp (Hands-Free Voice)'}
            </div>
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
            <div className={`home-day-title ${isFa ? 'fa-text' : ''}`}>
              {isFa ? 'گرم کردن ۸ دقیقه‌ای + سرد کردن ۹۰-۹۰' : '8-Min Warm-Up & 90-90 Decompression'}
            </div>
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
