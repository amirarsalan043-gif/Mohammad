import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  List,
  Lock,
  Minus,
  Play,
  Plus,
  RotateCcw,
  TrendingUp,
  Trophy
} from 'lucide-react';
import {
  calcDayStats,
  canLevelUp,
  fmtTime,
  getResolvedDayExercises,
  getSetRows,
  parseNum,
  resolveExercise,
  roundHalf
} from '../lib/workout';
import { FormCanvas } from './FormCanvas';
import { ExerciseCard } from './ExerciseCard';

const PAIN_CYCLE = [
  { val: 0, label: 'BACK 0/10', cls: 'safe' },
  { val: 2, label: 'BACK 2/10', cls: 'mild' },
  { val: 3, label: 'BACK 3/10', cls: 'mod' },
  { val: 5, label: 'DELOAD -15%', cls: 'warn' }
];

// Two-Stage Day Workout Page:
// 1) Pre-Workout Overview & Manager (keep/remove exercises + swap equivalent suggestions)
// 2) Active Locked Workout (Glassmorphic Fight Night UI — exercises locked once started!)
export function DayWorkoutPage({
  day,
  state,
  sessionSec,
  restTimer,
  onBack,
  onSetPain,
  onToggleKeep,
  onSwapExercise,
  onStartWorkout,
  onUpdateField,
  onToggleSet,
  onCopySetOne,
  onAdjustSets,
  onLevelUp,
  onFinishSession
}) {
  const isFa = state.lang === 'fa';
  const isLocked = Boolean(state.lockedDays?.[day.id]);
  const excludedSet = useMemo(() => new Set(state.excludedExercises?.[day.id] || []), [state.excludedExercises, day.id]);
  const activeExercises = useMemo(() => getResolvedDayExercises(day, state), [day, state]);
  const stats = calcDayStats(day, state);

  // Pre-workout manager UI state
  const [swapOpenForId, setSwapOpenForId] = useState(null);
  const [previewAnimExId, setPreviewAnimExId] = useState(null);

  // Active locked workout UI state
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [viewMode, setViewMode] = useState('fight'); // 'fight' | 'list'
  const [showAliGuide, setShowAliGuide] = useState(false);
  const [openListExId, setOpenListExId] = useState(null);

  // Sync active index when entering day or when locked exercises change
  useEffect(() => {
    const firstPending = activeExercises.findIndex((ex) => {
      const done = state.completedSets?.[ex.id] || [];
      return done.filter(Boolean).length < (state.customSetCounts?.[ex.id] || ex.sets || 3);
    });
    const idx = firstPending >= 0 ? firstPending : 0;
    setActiveExIdx(idx);
    setOpenListExId(activeExercises[idx]?.id || null);
    setViewMode('fight');
    setShowAliGuide(false);
    setSwapOpenForId(null);
    setPreviewAnimExId(null);
  }, [day.id, isLocked]);

  const painInfo =
    PAIN_CYCLE.find((p) => p.val === state.todayPain) ||
    (state.todayPain >= 4 ? PAIN_CYCLE[3] : PAIN_CYCLE[0]);

  const cyclePain = () => {
    const idx = PAIN_CYCLE.findIndex((p) => p.val === painInfo.val);
    const next = PAIN_CYCLE[(idx + 1) % PAIN_CYCLE.length];
    onSetPain(next.val);
  };

  const dayTitle = (isFa ? day.titleFa || day.title : day.title).toUpperCase();

  /* ==============================================================
     STAGE 1: PRE-WORKOUT OVERVIEW & MANAGER (BEFORE STARTING)
     ============================================================== */
  if (!isLocked) {
    const keptCount = activeExercises.length;
    const totalCount = day.exercises.length;
    const totalPlannedSets = activeExercises.reduce(
      (sum, item) => sum + (state.customSetCounts?.[item.id] || item.sets || 3),
      0
    );

    return (
      <div className="page-enter fight-day-page">
        <div className="fight-top-meta">
          <button type="button" className="fight-ghost-btn" onClick={onBack}>
            <ArrowLeft size={14} />
            <span>Planner</span>
          </button>
          <span className="fight-day-kicker mono">{day.short} • PLAN REVIEW</span>
          <span className="setup-pill mono">EDITABLE</span>
        </div>

        {/* Floating Glass Top HUD */}
        <div className="fight-hud-card">
          <div className="fight-hud-left">
            <div className={`fight-hud-title ${isFa ? 'fa-text' : ''}`}>{dayTitle}</div>
            <div className="fight-hud-sub mono">
              {keptCount}/{totalCount} KEPT • {totalPlannedSets} SETS • {day.duration}
            </div>
          </div>
          <button
            type="button"
            className={`fight-pain-pill ${painInfo.cls}`}
            onClick={cyclePain}
            title="Tap to change Back Pain Guard"
          >
            <span className="fight-pain-dot" />
            <span>{painInfo.label}</span>
          </button>
        </div>

        {/* Clean Frosted Overview & Manager Sheet */}
        <section className="fight-planner-sheet manager-sheet">
          <div className="manager-intro">
            <strong>Manage Today&apos;s Workouts</strong>
            <span>
              Keep the exercises you want or tap <b>Swap</b> for equivalent suggestions. Once you start, your workout locks in.
            </span>
          </div>

          <div className="manager-list">
            {day.exercises.map((origEx, idx) => {
              const isKept = !excludedSet.has(origEx.id);
              const resolved = resolveExercise(origEx, state.swappedExercises);
              const isSwapped = Boolean(state.swappedExercises?.[origEx.id]);
              const hasAlts = Boolean(origEx.alternatives?.length);
              const swapOpen = swapOpenForId === origEx.id;
              const animOpen = previewAnimExId === origEx.id;

              return (
                <div key={origEx.id} className={`manager-item ${isKept ? 'kept' : 'skipped'} ${swapOpen ? 'swap-open' : ''}`}>
                  <div className="manager-row">
                    {/* Keep / Remove Toggle */}
                    <button
                      type="button"
                      className={`manager-keep-btn ${isKept ? 'checked' : ''}`}
                      onClick={() => onToggleKeep(day.id, origEx.id, totalCount)}
                      aria-label={isKept ? `Remove ${resolved.nameEn}` : `Keep ${resolved.nameEn}`}
                      title={isKept ? 'Tap to skip this exercise today' : 'Tap to include this exercise'}
                    >
                      {isKept ? <Check size={14} strokeWidth={3} /> : <span className="mono">{idx + 1}</span>}
                    </button>

                    {/* Exercise Info */}
                    <div className="manager-info" onClick={() => onToggleKeep(day.id, origEx.id, totalCount)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onToggleKeep(day.id, origEx.id, totalCount)}>
                      <div className="manager-name-row">
                        <span className="manager-name">{resolved.nameEn}</span>
                        {isSwapped && <span className="swapped-badge">Swapped</span>}
                      </div>
                      <div className="manager-meta mono">
                        {resolved.sets} × {resolved.reps}
                        {resolved.defaultWeight ? ` • ${resolved.defaultWeight}kg` : ''}
                        {resolved.restSeconds ? ` • Rest ${resolved.restSeconds}s` : ''}
                      </div>
                      {isFa && <div className="ex-fa-sub fa-text" style={{ textAlign: 'left' }}>{resolved.nameFa}</div>}
                    </div>

                    {/* Preview Ali Form + Equivalent Swap Actions */}
                    <div className="manager-actions">
                      <button
                        type="button"
                        className={`manager-icon-btn ${animOpen ? 'active' : ''}`}
                        onClick={() => setPreviewAnimExId((cur) => (cur === origEx.id ? null : origEx.id))}
                        title="Preview Ali form animation"
                      >
                        <Eye size={14} />
                      </button>

                      {hasAlts && isKept && (
                        <button
                          type="button"
                          className={`manager-swap-btn ${swapOpen ? 'active' : ''}`}
                          onClick={() => setSwapOpenForId((cur) => (cur === origEx.id ? null : origEx.id))}
                        >
                          <ArrowLeftRight size={12} />
                          <span>Swap</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Optional Ali Form Preview */}
                  {animOpen && (
                    <div className="manager-preview-box">
                      <FormCanvas animKey={resolved.anim} accent="#e11d2e" />
                      <div className="spine-tip-box" style={{ marginTop: 6 }}>
                        <span>🛡️ {resolved.spineTip}</span>
                      </div>
                    </div>
                  )}

                  {/* Equivalent Exercise Suggestions Drawer */}
                  {swapOpen && hasAlts && (
                    <div className="swap-drawer">
                      <div className="swap-drawer-head">
                        <span className="mono">EQUIVALENT SUGGESTIONS</span>
                        {isSwapped && (
                          <button
                            type="button"
                            className="swap-reset-btn"
                            onClick={() => {
                              onSwapExercise(day.id, origEx.id, null);
                              setSwapOpenForId(null);
                            }}
                          >
                            <RotateCcw size={11} /> Restore Original
                          </button>
                        )}
                      </div>

                      {/* Original option when swapped */}
                      {isSwapped && (
                        <button
                          type="button"
                          className="swap-option-card"
                          onClick={() => {
                            onSwapExercise(day.id, origEx.id, null);
                            setSwapOpenForId(null);
                          }}
                        >
                          <div className="swap-opt-top">
                            <strong>{origEx.nameEn}</strong>
                            <span className="swap-tag mono">ORIGINAL</span>
                          </div>
                          <span className="swap-opt-reason">Switch back to the default recommended movement.</span>
                        </button>
                      )}

                      {/* Equivalent Alternatives */}
                      {origEx.alternatives.map((alt) => {
                        const chosen = state.swappedExercises?.[origEx.id] === alt.id;
                        return (
                          <button
                            key={alt.id}
                            type="button"
                            className={`swap-option-card ${chosen ? 'chosen' : ''}`}
                            onClick={() => {
                              onSwapExercise(day.id, origEx.id, alt.id);
                              setSwapOpenForId(null);
                            }}
                          >
                            <div className="swap-opt-top">
                              <strong>{alt.nameEn}</strong>
                              <span className={`swap-tag mono ${chosen ? 'active' : ''}`}>
                                {chosen ? 'SELECTED ✓' : 'USE THIS'}
                              </span>
                            </div>
                            <span className="swap-opt-reason">{alt.reason}</span>
                            <span className="swap-opt-meta mono">
                              {alt.sets} × {alt.reps}{alt.defaultWeight ? ` • ${alt.defaultWeight}kg` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Primary Start & Lock Workout CTA */}
          <button
            type="button"
            className="fight-cta-btn"
            onClick={() => onStartWorkout(day.id, keptCount)}
          >
            <Play size={16} fill="currentColor" />
            <span>LOCK PLAN &amp; START WORKOUT ({keptCount} MOVES)</span>
          </button>
        </section>
      </div>
    );
  }

  /* ==============================================================
     STAGE 2: ACTIVE LOCKED WORKOUT (FIGHT NIGHT GLASS SCREENSHOT!)
     Exercises cannot be added, removed, or swapped once started.
     ============================================================== */
  const safeIdx = Math.min(activeExIdx, activeExercises.length - 1);
  const ex = activeExercises[safeIdx] || activeExercises[0];
  const rows = getSetRows(ex, state);
  const firstPendingSetIdx = rows.findIndex((r) => !r.done);
  const activeSetIdx = firstPendingSetIdx === -1 ? rows.length - 1 : firstPendingSetIdx;
  const activeRow = rows[activeSetIdx] || { w: '', r: '', done: false, prevText: '—' };
  const allExSetsDone = rows.length > 0 && rows.every((r) => r.done);
  const readyForLevelUp = canLevelUp(ex, rows, state.todayPain);

  const prevEx = safeIdx > 0 ? activeExercises[safeIdx - 1] : null;
  const nextEx = safeIdx < activeExercises.length - 1 ? activeExercises[safeIdx + 1] : null;

  const stepKg = ex.stepKg || 2.5;
  const stepWeight = (delta) => {
    const next = Math.max(0, roundHalf(parseNum(activeRow.w, ex.defaultWeight || 0) + delta));
    onUpdateField(ex, activeSetIdx, 'w', String(next));
  };
  const stepReps = (delta) => {
    const next = Math.max(1, Math.round(parseNum(activeRow.r, ex.minReps || 10) + delta));
    onUpdateField(ex, activeSetIdx, 'r', String(next));
  };

  const handlePrimaryCta = () => {
    if (allExSetsDone) {
      if (nextEx) {
        setActiveExIdx(safeIdx + 1);
      } else {
        onFinishSession();
      }
      return;
    }
    onToggleSet(ex, activeSetIdx);
  };

  return (
    <div className="page-enter fight-day-page">
      {/* Slim Top Status Row with LOCKED indicator */}
      <div className="fight-top-meta">
        <button type="button" className="fight-ghost-btn" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Planner</span>
        </button>

        <span className="locked-status-pill mono">
          <Lock size={10} /> LOCKED • {safeIdx + 1}/{activeExercises.length}
        </span>

        <button
          type="button"
          className={`fight-ghost-btn ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => setViewMode((m) => (m === 'fight' ? 'list' : 'fight'))}
          title="Switch between Focus Sheet and Locked Exercise List"
        >
          <List size={14} />
          <span>{viewMode === 'fight' ? 'All' : 'Focus'}</span>
        </button>
      </div>

      {/* Floating Frosted Glass Top HUD Bar */}
      <div className="fight-hud-card">
        <div className="fight-hud-left">
          <div className={`fight-hud-title ${isFa ? 'fa-text' : ''}`}>{dayTitle}</div>
          <div className="fight-hud-sub mono">
            {fmtTime(sessionSec)} • {stats.doneSets}/{stats.totalSets} SETS
            {stats.totalVolume > 0 ? ` • ${stats.totalVolume.toLocaleString()} KG` : ''}
          </div>
        </div>

        <div className="fight-hud-right">
          <button
            type="button"
            className={`fight-pain-pill ${painInfo.cls}`}
            onClick={cyclePain}
            title="Tap to change Back Pain Guard level"
          >
            <span className="fight-pain-dot" />
            <span>{painInfo.label}</span>
          </button>
          {stats.doneSets > 0 && (
            <button type="button" className="fight-save-icon" onClick={onFinishSession} title="Finish & Save Session">
              <CheckCircle2 size={16} />
            </button>
          )}
        </div>
      </div>

      {viewMode === 'fight' ? (
        <>
          {/* Open Expanded Muhammad Ali Center Stage */}
          <div className="fight-ali-window">
            {showAliGuide && (
              <div className="fight-anim-overlay">
                <FormCanvas animKey={ex.anim} accent="#e11d2e" />
                <div className="spine-tip-box" style={{ marginTop: 6 }}>
                  <span>🛡️ {ex.spineTip}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              className={`ali-guide-fab ${showAliGuide ? 'active' : ''}`}
              onClick={() => setShowAliGuide((v) => !v)}
            >
              <Eye size={13} />
              <span>{showAliGuide ? 'Show Ali Photo' : 'Ali Form Guide'}</span>
            </button>
          </div>

          {/* Floating Frosted Glass Bottom Sheet */}
          <section className="fight-bottom-sheet">
            <div className="fight-sheet-head">
              <div className="fight-sheet-titles">
                <h2>{ex.nameEn}</h2>
                <p className="mono">
                  Set {activeSetIdx + 1} of {rows.length} • Prev {activeRow.prevText}
                </p>
                {isFa && <div className="ex-fa-sub fa-text" style={{ textAlign: 'left' }}>{ex.nameFa}</div>}
              </div>

              {readyForLevelUp ? (
                <button type="button" className="fight-pr-pill green-pr" onClick={() => onLevelUp(ex)}>
                  <TrendingUp size={11} /> +{ex.stepKg}KG UP
                </button>
              ) : restTimer?.running ? (
                <button type="button" className="fight-pr-pill mono" onClick={restTimer.skip} title="Tap to skip rest">
                  REST {fmtTime(restTimer.remainingSec)}
                </button>
              ) : (
                <span className="fight-pr-pill mono">
                  {state.prs?.[ex.id]?.maxWeight
                    ? `PR ${state.prs[ex.id].maxWeight}KG`
                    : `TARGET ${ex.minReps || ex.workSeconds}${ex.maxReps && ex.maxReps !== ex.minReps ? `–${ex.maxReps}` : ''}`}
                </span>
              )}
            </div>

            <div className="fight-set-bars">
              {rows.map((r) => (
                <button
                  key={r.index}
                  type="button"
                  className={`fight-set-bar ${r.done ? 'done' : r.index === activeSetIdx ? 'now' : ''}`}
                  onClick={() => onToggleSet(ex, r.index)}
                  title={`Toggle Set ${r.index + 1}`}
                />
              ))}
            </div>

            <div className="fight-steppers">
              <div className="fight-stepper-card">
                <span className="fight-stepper-lbl">{ex.timed ? 'LOAD (KG)' : 'WEIGHT (KG)'}</span>
                <div className="fight-stepper-row">
                  <button type="button" className="fight-step-btn" onClick={() => stepWeight(-stepKg)}>
                    <Minus size={15} />
                  </button>
                  <strong className="fight-step-val mono">{activeRow.w || '0'}</strong>
                  <button type="button" className="fight-step-btn" onClick={() => stepWeight(stepKg)}>
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <div className="fight-stepper-card">
                <span className="fight-stepper-lbl">{ex.timed ? 'SECONDS' : 'REPS'}</span>
                <div className="fight-stepper-row">
                  <button type="button" className="fight-step-btn" onClick={() => stepReps(ex.timed ? -5 : -1)}>
                    <Minus size={15} />
                  </button>
                  <strong className="fight-step-val mono">{activeRow.r || '0'}</strong>
                  <button type="button" className="fight-step-btn" onClick={() => stepReps(ex.timed ? 5 : 1)}>
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              className={`fight-cta-btn ${allExSetsDone ? 'done' : ''}`}
              onClick={handlePrimaryCta}
            >
              {allExSetsDone ? (
                nextEx ? (
                  <>
                    <Check size={16} strokeWidth={3} />
                    <span>DONE • NEXT: {nextEx.nameEn.toUpperCase()}</span>
                  </>
                ) : (
                  <>
                    <Trophy size={16} />
                    <span>WORKOUT COMPLETE • SAVE SESSION</span>
                  </>
                )
              ) : (
                <span>LOG SET &amp; START {ex.restSeconds}s REST</span>
              )}
            </button>

            <div className="fight-sheet-foot">
              <button
                type="button"
                className="fight-ex-nav"
                disabled={!prevEx}
                onClick={() => prevEx && setActiveExIdx(safeIdx - 1)}
              >
                <ChevronLeft size={14} />
                <span>{prevEx ? prevEx.nameEn : 'First move'}</span>
              </button>

              <button
                type="button"
                className="fight-ex-nav right"
                disabled={!nextEx}
                onClick={() => nextEx && setActiveExIdx(safeIdx + 1)}
              >
                <span>{nextEx ? nextEx.nameEn : 'Last move'}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </section>
        </>
      ) : (
        /* Locked Full Exercise List (read-only lineup — no swapping/removing!) */
        <div className="fight-list-wrap">
          <div className="locked-list-banner mono">
            <Lock size={12} /> Workout started — exercise list is locked until you finish &amp; save.
          </div>

          {stats.pct === 100 && (
            <div className="done-banner">
              <div className="done-banner-text">
                <strong><Trophy size={15} /> {day.title} Complete!</strong>
                <span>Save this session to lock in PRs.</span>
              </div>
              <button type="button" className="btn-crimson" onClick={onFinishSession}>Save</button>
            </div>
          )}

          <div className="exercise-list">
            {activeExercises.map((item, idx) => (
              <ExerciseCard
                key={item.id}
                ex={item}
                index={idx}
                state={state}
                isOpen={openListExId === item.id}
                onToggleOpen={() => setOpenListExId((cur) => (cur === item.id ? null : item.id))}
                onOpenFocus={(target) => {
                  const targetIdx = activeExercises.findIndex((x) => x.id === target.id);
                  if (targetIdx >= 0) setActiveExIdx(targetIdx);
                  setViewMode('fight');
                }}
                onUpdateField={onUpdateField}
                onToggleSet={onToggleSet}
                onCopySetOne={onCopySetOne}
                onAdjustSets={onAdjustSets}
                onLevelUp={onLevelUp}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
