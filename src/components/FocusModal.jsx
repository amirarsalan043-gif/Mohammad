import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Minus, Plus, Eye, Check } from 'lucide-react';
import { getSetRows, parseNum, roundHalf, fmtTime } from '../lib/workout';
import { FormCanvas } from './FormCanvas';

// Concept 1: Glassmorphic Fight Night — One-handed active set focus right over Ali!
export function FocusModal({
  ex,
  dayExercises,
  state,
  restTimer,
  onClose,
  onSelectExercise,
  onUpdateField,
  onToggleSet
}) {
  const [showAnim, setShowAnim] = useState(false);
  const rows = getSetRows(ex, state);
  const firstPendingIdx = rows.findIndex((r) => !r.done);
  const activeIdx = firstPendingIdx === -1 ? rows.length - 1 : firstPendingIdx;
  const activeRow = rows[activeIdx] || { w: '', r: '', done: false, prevText: '—' };
  const allDone = rows.every((r) => r.done);

  const curExIndex = dayExercises.findIndex((item) => item.id === ex.id);
  const prevEx = curExIndex > 0 ? dayExercises[curExIndex - 1] : null;
  const nextEx = curExIndex < dayExercises.length - 1 ? dayExercises[curExIndex + 1] : null;

  const stepKg = ex.stepKg || 2.5;
  const stepWeight = (delta) => {
    const next = Math.max(0, roundHalf(parseNum(activeRow.w, ex.defaultWeight || 0) + delta));
    onUpdateField(ex, activeIdx, 'w', String(next));
  };
  const stepReps = (delta) => {
    const next = Math.max(1, Math.round(parseNum(activeRow.r, ex.minReps || 10) + delta));
    onUpdateField(ex, activeIdx, 'r', String(next));
  };

  const handleLogSet = () => {
    if (allDone && nextEx) {
      onSelectExercise(nextEx);
      return;
    }
    onToggleSet(ex, activeIdx);
  };

  const ringR = 26;
  const ringCirc = 2 * Math.PI * ringR;

  return (
    <div className="focus-backdrop" role="dialog" aria-modal="true" aria-label={ex.nameEn}>
      <div className="focus-phone">
        <img src="./ali-bg.jpg" alt="" className="focus-bg-img" />
        <div className="focus-scrim" />

        <div className="focus-ui">
          {/* Top Floating Glass HUD */}
          <div className="focus-top-hud">
            <button type="button" className="glass-icon-btn" onClick={onClose} aria-label="Close focus mode">
              <X size={16} />
            </button>

            <div className="focus-hud-mid">
              <span className="focus-hud-kicker mono">
                MOVE {curExIndex + 1} / {dayExercises.length}
              </span>
              <span className="focus-hud-pain">
                {state.todayPain >= 4 ? 'DELOAD -15%' : 'SPINE SAFE'}
              </span>
            </div>

            <button
              type="button"
              className={`glass-icon-btn ${showAnim ? 'crimson-active' : ''}`}
              onClick={() => setShowAnim((v) => !v)}
              title="Toggle form animation"
            >
              <Eye size={16} />
            </button>
          </div>

          {/* Optional inline Form Demo over hero */}
          {showAnim && (
            <div className="focus-anim-drawer">
              <FormCanvas animKey={ex.anim} accent="#e11d2e" />
            </div>
          )}

          {/* Open center shows Muhammad Ali + "NEVER GIVE UP" */}
          <div className="focus-open-space" />

          {/* Bottom Frosted Glass Sheet */}
          <div className="focus-sheet">
            <div className="focus-sheet-head">
              <div className="focus-sheet-titles">
                <h2>{ex.nameEn}</h2>
                <p className="mono">
                  Set {activeIdx + 1} of {rows.length} • Prev {activeRow.prevText}
                </p>
              </div>

              {restTimer.running ? (
                <div className="focus-rest-ring" onClick={restTimer.skip} title="Tap to skip rest">
                  <svg width="60" height="60" viewBox="0 0 60 60">
                    <circle cx="30" cy="30" r={ringR} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="4.5" />
                    <circle
                      cx="30"
                      cy="30"
                      r={ringR}
                      fill="none"
                      stroke="#e11d2e"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - restTimer.progress)}
                      transform="rotate(-90 30 30)"
                    />
                  </svg>
                  <span className="mono">{fmtTime(restTimer.remainingSec)}</span>
                </div>
              ) : (
                <span className="crimson-pill">REST {ex.restSeconds}s</span>
              )}
            </div>

            {/* Set progress segments */}
            <div className="focus-set-dots">
              {rows.map((r) => (
                <div
                  key={r.index}
                  className={`focus-dot ${r.done ? 'done' : r.index === activeIdx ? 'now' : ''}`}
                />
              ))}
            </div>

            {/* Big one-handed steppers */}
            <div className="focus-steppers">
              <div className="focus-stepper-box">
                <span className="stepper-lbl">{ex.timed ? 'LOAD (KG)' : 'WEIGHT (KG)'}</span>
                <div className="stepper-row">
                  <button type="button" className="stepper-btn" onClick={() => stepWeight(-stepKg)}>
                    <Minus size={16} />
                  </button>
                  <strong className="mono stepper-val">{activeRow.w || '0'}</strong>
                  <button type="button" className="stepper-btn" onClick={() => stepWeight(stepKg)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="focus-stepper-box">
                <span className="stepper-lbl">{ex.timed ? 'SECONDS' : 'REPS'}</span>
                <div className="stepper-row">
                  <button type="button" className="stepper-btn" onClick={() => stepReps(ex.timed ? -5 : -1)}>
                    <Minus size={16} />
                  </button>
                  <strong className="mono stepper-val">{activeRow.r || '0'}</strong>
                  <button type="button" className="stepper-btn" onClick={() => stepReps(ex.timed ? 5 : 1)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Primary Crimson CTA */}
            <button type="button" className={`focus-cta ${allDone ? 'done-cta' : ''}`} onClick={handleLogSet}>
              <Check size={17} strokeWidth={3} />
              <span>
                {allDone
                  ? nextEx
                    ? `ALL SETS DONE • NEXT: ${nextEx.nameEn.toUpperCase()}`
                    : 'EXERCISE COMPLETE!'
                  : `LOG SET ${activeIdx + 1} & START ${ex.restSeconds}s REST`}
              </span>
            </button>

            {/* Quick Prev / Next Exercise Footer */}
            <div className="focus-nav-foot">
              <button
                type="button"
                className="focus-nav-btn"
                disabled={!prevEx}
                onClick={() => prevEx && onSelectExercise(prevEx)}
              >
                <ChevronLeft size={14} />
                <span>{prevEx ? prevEx.nameEn : 'Start'}</span>
              </button>
              <button
                type="button"
                className="focus-nav-btn right"
                disabled={!nextEx}
                onClick={() => nextEx && onSelectExercise(nextEx)}
              >
                <span>{nextEx ? nextEx.nameEn : 'Finish'}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
