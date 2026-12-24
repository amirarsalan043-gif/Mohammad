import { useState } from 'react';
import { Droplets, Plus, RotateCcw, Trophy, Scale, Flame, Calculator, ChevronRight } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcMacros, fmtTime, parseNum, todayKey } from '../lib/workout';
import { PageHeader } from './PageHeader';

const PROTEIN_GOAL = 160;
const WATER_GOAL = 3.5;

function TrendChart({ logs }) {
  if (!logs.length) {
    return <p className="empty-hint">Log your first weight &amp; back pain entry to see your trend curve.</p>;
  }
  const pts = [...logs].slice(0, 14).reverse();
  const weights = pts.map((p) => p.weight);
  const minW = Math.min(...weights) - 1;
  const maxW = Math.max(...weights) + 1;
  const wSpan = Math.max(1, maxW - minW);

  const W = 320;
  const H = 120;
  const padX = 16;
  const padY = 14;

  const xAt = (i) => (pts.length === 1 ? W / 2 : padX + (i / (pts.length - 1)) * (W - padX * 2));
  const yWeight = (val) => H - padY - ((val - minW) / wSpan) * (H - padY * 2);
  const yPain = (val) => H - padY - (Math.min(10, Math.max(0, val)) / 10) * (H - padY * 2);

  const weightPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yWeight(p.weight)}`).join(' ');
  const painPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yPain(p.pain)}`).join(' ');

  return (
    <div className="trend-chart-wrap">
      <div className="trend-legend">
        <span><i className="dot-crimson" /> Weight (kg)</span>
        <span><i className="dot-green" /> Back Pain (0–10)</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="trend-svg">
        <line x1={padX} y1={H - padY} x2={W - padX} y2={H - padY} stroke="rgba(255,255,255,0.08)" />
        <path d={painPath} fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
        <path d={weightPath} fill="none" stroke="#e11d2e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={p.date} cx={xAt(i)} cy={yWeight(p.weight)} r="3.5" fill="#e11d2e" />
        ))}
      </svg>
    </div>
  );
}

// Clean Hub + Dedicated Sub-Pages for Fuel, Weight, History & Macros
export function ProgressView({
  section = 'hub',
  onSelectSection,
  state,
  onAddNutrition,
  onResetNutrition,
  onAddHealthLog,
  onUpdateCalc,
  onNotify
}) {
  const today = state.dailyNutrition?.[todayKey()] || { protein: 0, waterL: 0 };
  const [weightInput, setWeightInput] = useState(String(state.calcWeight || 98));
  const [painInput, setPainInput] = useState(String(state.todayPain ?? 0));

  const protPct = Math.min(100, Math.round((today.protein / PROTEIN_GOAL) * 100));
  const waterPct = Math.min(100, Math.round((today.waterL / WATER_GOAL) * 100));
  const macros = calcMacros(state.calcWeight, state.calcHeight, state.calcAge);
  const latestWeight = state.healthLogs?.[0]?.weight || state.calcWeight;

  const handleSaveHealth = (e) => {
    e.preventDefault();
    const w = parseNum(weightInput, 0);
    const p = Math.min(10, Math.max(0, Math.round(parseNum(painInput, 0))));
    if (w < 30 || w > 250) {
      onNotify('Enter a valid body weight (kg)');
      return;
    }
    onAddHealthLog(w, p);
    onNotify(`Logged ${w} kg • Back Pain ${p}/10`);
  };

  if (section === 'hub') {
    return (
      <div className="page-enter padded-view">
        <div className="hub-page-head">
          <span className="crimson-pill">FUEL &amp; STATS</span>
          <h1>Track Progress</h1>
          <p>Tap any tracker below to open its dedicated view.</p>
        </div>

        <div className="stack-view">
          <button type="button" className="hub-big-card" onClick={() => onSelectSection('fuel')}>
            <div className="hub-big-icon crimson"><Flame size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">{today.protein}/{PROTEIN_GOAL}g PROTEIN • {today.waterL.toFixed(1)}/{WATER_GOAL}L</div>
              <h3>Daily Protein &amp; Water</h3>
              <p>Quick-tap protein foods &amp; hydration progress bars.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>

          <button type="button" className="hub-big-card" onClick={() => onSelectSection('weight')}>
            <div className="hub-big-icon green"><Scale size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">{latestWeight} KG • GOAL {TRAINING_DATA.profile.goalWeightKg} KG</div>
              <h3>Weight &amp; Back Pain Trend</h3>
              <p>Daily weigh-in log with dual weight &amp; pain curve.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>

          <button type="button" className="hub-big-card" onClick={() => onSelectSection('history')}>
            <div className="hub-big-icon amber"><Trophy size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">{state.history?.length || 0} SESSIONS LOGGED</div>
              <h3>Workout &amp; Boxing History</h3>
              <p>Review saved gym workouts, volume totals &amp; boxing camps.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>

          <button type="button" className="hub-big-card" onClick={() => onSelectSection('macros')}>
            <div className="hub-big-icon crimson"><Calculator size={20} /></div>
            <div className="hub-big-body">
              <div className="hub-kicker mono">{macros.cutKcal} KCAL / DAY • {macros.proteinG}g PRO</div>
              <h3>Fat-Loss Macro Calculator</h3>
              <p>Personalized cutting calories, protein, carbs &amp; fats.</p>
            </div>
            <ChevronRight size={17} className="home-chevron" />
          </button>
        </div>
      </div>
    );
  }

  if (section === 'fuel') {
    return (
      <div className="page-enter">
        <PageHeader
          title="Daily Fuel Tracker"
          subtitle={`${today.protein}g / ${PROTEIN_GOAL}g`}
          backLabel="Stats"
          onBack={() => onSelectSection('hub')}
          rightSlot={
            <button type="button" className="mini-pill-btn" onClick={onResetNutrition}>
              <RotateCcw size={11} /> Reset
            </button>
          }
        />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <div className="macro-bars">
              <div className="macro-bar-item">
                <div className="macro-bar-head">
                  <span>Protein Target</span>
                  <strong className="mono">{today.protein} / {PROTEIN_GOAL}g ({protPct}%)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill crimson" style={{ width: `${protPct}%` }} />
                </div>
              </div>

              <div className="macro-bar-item">
                <div className="macro-bar-head">
                  <span>Hydration</span>
                  <strong className="mono">{today.waterL.toFixed(1)} / {WATER_GOAL}L ({waterPct}%)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill green" style={{ width: `${waterPct}%` }} />
                </div>
              </div>
            </div>

            <div className="quick-food-grid">
              {TRAINING_DATA.quickFoods.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  className="food-btn"
                  onClick={() => {
                    onAddNutrition(food.protein, 0);
                    onNotify(`+${food.protein}g protein added`);
                  }}
                >
                  <span className="food-label">{food.label}</span>
                  <strong className="mono">+{food.protein}g</strong>
                </button>
              ))}
            </div>

            <div className="timer-action-row">
              <button
                type="button"
                className="btn-crimson wide"
                onClick={() => {
                  onAddNutrition(0, 0.5);
                  onNotify('+0.5L water logged');
                }}
              >
                <Droplets size={14} /> +0.5L Water
              </button>
              <button
                type="button"
                className="btn-glass wide"
                onClick={() => {
                  onAddNutrition(10, 0);
                  onNotify('+10g protein added');
                }}
              >
                <Plus size={14} /> +10g Protein
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'weight') {
    return (
      <div className="page-enter">
        <PageHeader
          title="Weight & Back Pain"
          subtitle={`Goal: ${TRAINING_DATA.profile.goalWeightKg} kg`}
          backLabel="Stats"
          onBack={() => onSelectSection('hub')}
        />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <form className="inline-form" onSubmit={handleSaveHealth}>
              <label className="input-field">
                <span>Weight (kg)</span>
                <input type="text" inputMode="decimal" className="mono" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
              </label>
              <label className="input-field">
                <span>Pain (0–10)</span>
                <input type="text" inputMode="numeric" className="mono" value={painInput} onChange={(e) => setPainInput(e.target.value)} />
              </label>
              <button type="submit" className="btn-crimson">Log</button>
            </form>

            <TrendChart logs={state.healthLogs || []} />

            {state.healthLogs?.length > 0 && (
              <div className="history-list">
                {state.healthLogs.slice(0, 10).map((log) => (
                  <div key={log.date} className="history-row mono">
                    <span>{log.date}</span>
                    <strong>{log.weight} kg</strong>
                    <span className={log.pain >= 4 ? 'accent-crimson' : 'accent-green'}>Pain {log.pain}/10</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  if (section === 'history') {
    return (
      <div className="page-enter">
        <PageHeader
          title="Session History"
          subtitle={`${state.history?.length || 0} logged`}
          backLabel="Stats"
          onBack={() => onSelectSection('hub')}
        />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            {!state.history?.length ? (
              <p className="empty-hint">Complete a workout or Hands-Free Boxing session to build your history.</p>
            ) : (
              <div className="history-list">
                {state.history.slice(0, 20).map((item, idx) => (
                  <div key={item.id || idx} className="session-log-item">
                    <div>
                      <div className="session-log-title">{item.dayTitle}</div>
                      <div className="session-log-sub mono">
                        {item.date} • {fmtTime(item.durationSec || 0)} • Pain {item.pain ?? 0}/10
                      </div>
                    </div>
                    <div className="session-log-right mono">
                      <strong>{item.totalVolume > 0 ? `${item.totalVolume.toLocaleString()} kg` : 'BOXING'}</strong>
                      <span>{item.doneSets} sets/rds</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader
        title="Macro Targets"
        subtitle={`${macros.cutKcal} kcal/day`}
        backLabel="Stats"
        onBack={() => onSelectSection('hub')}
      />
      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <section className="glass-card">
          <div className="calc-inputs">
            <label className="input-field">
              <span>Weight (kg)</span>
              <input type="text" inputMode="decimal" className="mono" value={state.calcWeight} onChange={(e) => onUpdateCalc('calcWeight', e.target.value)} />
            </label>
            <label className="input-field">
              <span>Height (cm)</span>
              <input type="text" inputMode="numeric" className="mono" value={state.calcHeight} onChange={(e) => onUpdateCalc('calcHeight', e.target.value)} />
            </label>
            <label className="input-field">
              <span>Age</span>
              <input type="text" inputMode="numeric" className="mono" value={state.calcAge} onChange={(e) => onUpdateCalc('calcAge', e.target.value)} />
            </label>
          </div>

          <div className="macro-kpis mono">
            <div className="macro-kpi">
              <span>Protein</span>
              <strong>{macros.proteinG}g</strong>
            </div>
            <div className="macro-kpi">
              <span>Carbs</span>
              <strong>{macros.carbsG}g</strong>
            </div>
            <div className="macro-kpi">
              <span>Fat</span>
              <strong>{macros.fatG}g</strong>
            </div>
          </div>

          <p className="card-hint">Maintenance TDEE: ~{macros.tdee} kcal • Cut target: {macros.cutKcal} kcal/day (−550 deficit).</p>
        </section>
      </div>
    </div>
  );
}
