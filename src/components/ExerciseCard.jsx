import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Check,
  Maximize2,
  TrendingUp,
  Copy,
  Plus,
  Minus,
  Eye,
  ShieldAlert
} from 'lucide-react';
import { canLevelUp, getSetRows, parseNum } from '../lib/workout';
import { FormCanvas } from './FormCanvas';

export function ExerciseCard({
  ex,
  index,
  state,
  isOpen,
  onToggleOpen,
  onOpenFocus,
  onUpdateField,
  onToggleSet,
  onCopySetOne,
  onAdjustSets,
  onLevelUp
}) {
  const [showForm, setShowForm] = useState(true);
  const rows = getSetRows(ex, state);
  const doneCount = rows.filter((r) => r.done).length;
  const allDone = doneCount === rows.length && rows.length > 0;
  const readyForLevelUp = canLevelUp(ex, rows, state.todayPain);
  const pr = state.prs?.[ex.id];
  const isFa = state.lang === 'fa';

  const summaryWeight = rows[0]?.w ? `${rows[0].w} kg` : ex.timed ? `${ex.workSeconds}s` : 'Bodyweight';

  return (
    <article className={`ex-card ${isOpen ? 'open' : ''} ${allDone ? 'all-done' : ''}`}>
      {/* Header Row */}
      <div className="ex-card-head" onClick={onToggleOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onToggleOpen()}>
        <div className={`ex-index mono ${allDone ? 'done' : doneCount > 0 ? 'active' : ''}`}>
          {allDone ? <Check size={15} strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
        </div>

        <div className="ex-head-info">
          <div className="ex-title-row">
            <h3 className="ex-name">{ex.nameEn}</h3>
            {ex.superset && <span className="superset-tag">{ex.superset.replace('سوپرست ', 'SS ')}</span>}
          </div>
          <div className="ex-sub-row">
            <span className="mono">{doneCount}/{rows.length} sets • {summaryWeight}</span>
            {pr?.est1RM > 0 && <span className="pr-mini mono">1RM {pr.est1RM}kg</span>}
          </div>
          {isFa && <div className="ex-fa-sub fa-text">{ex.nameFa}</div>}
        </div>

        <div className="ex-head-right">
          {readyForLevelUp && <span className="levelup-dot" title="Ready to level up weight!" />}
          <button
            type="button"
            className="focus-launch-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFocus(ex);
            }}
            title="Fight Night Focus Mode"
          >
            <Maximize2 size={14} />
          </button>
          <span className="chevron-icon">{isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</span>
        </div>
      </div>

      {/* Expanded Pro Set Telemetry Table */}
      {isOpen && (
        <div className="ex-body">
          {/* Quick toolbar */}
          <div className="ex-toolbar">
            <button
              type="button"
              className={`tool-chip ${showForm ? 'active' : ''}`}
              onClick={() => setShowForm((v) => !v)}
            >
              <Eye size={13} />
              <span>{showForm ? 'Hide Mohammad Guide' : 'Mohammad Form Guide'}</span>
            </button>

            <button
              type="button"
              className="tool-chip primary-chip"
              onClick={() => onOpenFocus(ex)}
            >
              <Maximize2 size={13} />
              <span>Focus Mode</span>
            </button>

            {!ex.timed && (
              <button type="button" className="tool-chip" onClick={() => onCopySetOne(ex)} title="Copy Set 1 weight & reps to all sets">
                <Copy size={12} />
                <span>Copy S1</span>
              </button>
            )}
          </div>

          {/* 60fps Muhammad Ali Biomechanical Animation */}
          {showForm && (
            <div className="ex-form-panel">
              <FormCanvas animKey={ex.anim} accent="#e11d2e" />
              <div className="spine-tip-box">
                <ShieldAlert size={14} className="spine-tip-icon" />
                <span>{ex.spineTip}</span>
              </div>
              {ex.steps?.length > 0 && (
                <ul className="ex-steps">
                  {ex.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Double Progression Level-Up Banner */}
          {readyForLevelUp && (
            <button type="button" className="levelup-banner" onClick={() => onLevelUp(ex)}>
              <TrendingUp size={15} />
              <span>
                All sets hit {ex.maxReps} reps cleanly! Tap to level up <strong>+{ex.stepKg} kg</strong>
              </span>
            </button>
          )}

          {/* Deload notice when pain >= 4 */}
          {state.todayPain >= 4 && !ex.timed && (
            <div className="deload-notice">
              Back Guard Active: suggested weights auto-deloaded −15% for spine safety.
            </div>
          )}

          {/* Set Table (Concept 3: Smoked Noir Telemetry) */}
          <div className="set-table">
            <div className="set-row set-head mono">
              <span>SET</span>
              <span>PREV</span>
              <span>{ex.timed ? 'LOAD' : 'KG'}</span>
              <span>{ex.timed ? 'SEC' : 'REPS'}</span>
              <span className="col-done">✓</span>
            </div>

            {rows.map((row) => (
              <div key={row.index} className={`set-row ${row.done ? 'done' : ''}`}>
                <span className="set-num mono">{row.index + 1}</span>
                <span className="set-prev mono">{row.prevText}</span>

                <input
                  type="text"
                  inputMode="decimal"
                  className="set-input mono"
                  value={row.w}
                  placeholder={ex.timed ? '—' : '0'}
                  onChange={(e) => onUpdateField(ex, row.index, 'w', e.target.value)}
                  aria-label={`Set ${row.index + 1} weight`}
                />

                <input
                  type="text"
                  inputMode="numeric"
                  className="set-input mono"
                  value={row.r}
                  placeholder={String(ex.minReps || 10)}
                  onChange={(e) => onUpdateField(ex, row.index, 'r', e.target.value)}
                  aria-label={`Set ${row.index + 1} reps`}
                />

                <button
                  type="button"
                  className={`set-check-btn ${row.done ? 'checked' : ''}`}
                  onClick={() => onToggleSet(ex, row.index)}
                  aria-label={`Complete set ${row.index + 1}`}
                >
                  <Check size={15} strokeWidth={3} />
                </button>
              </div>
            ))}
          </div>

          {/* Footer: Add/Remove Set + Rest info */}
          <div className="ex-footer-bar">
            <div className="set-count-btns">
              <button type="button" className="mini-pill-btn" onClick={() => onAdjustSets(ex, 1)}>
                <Plus size={12} /> Set
              </button>
              {rows.length > 1 && (
                <button type="button" className="mini-pill-btn" onClick={() => onAdjustSets(ex, -1)}>
                  <Minus size={12} /> Set
                </button>
              )}
            </div>
            <span className="ex-rest-hint mono">
              Target {ex.minReps && ex.maxReps ? `${ex.minReps}–${ex.maxReps}` : ex.reps} • Rest {ex.restSeconds}s
              {rows.some((r) => r.done && !ex.timed) && (
                <> • {Math.round(rows.reduce((sum, r) => sum + (r.done ? parseNum(r.w) * parseNum(r.r) : 0), 0))} kg</>
              )}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
