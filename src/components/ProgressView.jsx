import { useState } from 'react';
import {
  ChevronLeft,
  Settings,
  Droplets,
  Plus,
  RotateCcw,
  Trophy,
  Scale,
  Flame,
  Calculator
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { calcDayStats, calcMacros, fmtTime, parseNum, todayKey } from '../lib/workout';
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
        <span><i className="dot-mint" /> Weight (kg)</span>
        <span><i className="dot-crimson" /> Back Pain (0–10)</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="trend-svg">
        <line x1={padX} y1={H - padY} x2={W - padX} y2={H - padY} stroke="rgba(255,255,255,0.08)" />
        <path d={painPath} fill="none" stroke="#ff6b78" strokeWidth="2" strokeDasharray="4 3" />
        <path d={weightPath} fill="none" stroke="var(--main-color)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={p.date} cx={xAt(i)} cy={yWeight(p.weight)} r="3.5" fill="var(--main-color)" />
        ))}
      </svg>
    </div>
  );
}

// Reference Left & Right Screen Inspired Fuel & Stats Hub + Clean Sub-Pages
export function ProgressView({
  section = 'hub',
  onSelectSection,
  onOpenGuide,
  onBackHome,
  state,
  onAddNutrition,
  onResetNutrition,
  onAddHealthLog,
  onUpdateCalc,
  onNotify
}) {
  const today = state.dailyNutrition?.[todayKey()] || { protein: 0, waterL: 0 };
  const [chartTab, setChartTab] = useState('split'); // 'split' | 'weight'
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
    // Build compact vertical mint bar data matching the reference chart
    const splitBars = [
      ...TRAINING_DATA.days.map((d) => {
        const s = calcDayStats(d, state);
        return { label: d.short, val: `${s.pct}%`, height: Math.max(14, s.pct) };
      }),
      {
        label: 'BOX',
        val: `${(state.boxingCompletedDrills || []).length}/6`,
        height: Math.max(14, Math.round(((state.boxingCompletedDrills || []).length / 6) * 100))
      },
      {
        label: 'PRO',
        val: `${protPct}%`,
        height: Math.max(14, protPct)
      }
    ];

    const recentWeights = (state.healthLogs || []).slice(0, 6).reverse();
    const weightBars = recentWeights.length
      ? recentWeights.map((l) => ({
          label: l.date.slice(5),
          val: `${l.weight}`,
          height: Math.max(24, Math.min(100, Math.round(((l.weight - 65) / 50) * 100)))
        }))
      : [
          { label: 'PRO', val: `${macros.proteinG}g`, height: 82 },
          { label: 'CARB', val: `${macros.carbsG}g`, height: 68 },
          { label: 'FAT', val: `${macros.fatG}g`, height: 36 },
          { label: 'H2O', val: `${waterPct}%`, height: Math.max(18, waterPct) },
          { label: 'PAIN', val: `${state.todayPain}`, height: Math.max(14, state.todayPain * 10) }
        ];

    const bars = chartTab === 'split' ? splitBars : weightBars;

    return (
      <div className="page-enter neu-page">
        {/* Reference Top Bar */}
        <header className="neu-top-bar">
          <button type="button" className="neu-sq-btn mint-icon" onClick={onBackHome} aria-label="Back to Planner">
            <ChevronLeft size={18} />
          </button>
          <span className="neu-top-title">STATS</span>
          <button type="button" className="neu-sq-btn mint-icon" onClick={onOpenGuide} aria-label="Guide & Settings">
            <Settings size={17} />
          </button>
        </header>

        {/* Reference Top Summary Card (like the "Running | 17 Mar" card!) */}
        <button type="button" className="neu-summary-card" onClick={() => onSelectSection('fuel')}>
          <div className="neu-summary-row">
            <span className="neu-summary-title">
              <Flame size={15} className="accent-mint" /> Today&apos;s Fuel
            </span>
            <span className="neu-summary-date mono">{todayKey()}</span>
          </div>
          <div className="neu-summary-metrics mono">
            <span>{today.protein} / {PROTEIN_GOAL}g pro</span>
            <span>{today.waterL.toFixed(1)} / {WATER_GOAL}L water</span>
          </div>
        </button>

        {/* Reference Segmented Tab + Glowing Mint Vertical Bar Chart */}
        <div className="neu-chart-panel">
          <div className="neu-seg-bar">
            <button
              type="button"
              className={`neu-seg-btn ${chartTab === 'split' ? 'active' : ''}`}
              onClick={() => setChartTab('split')}
            >
              Weekly
            </button>
            <button
              type="button"
              className={`neu-seg-btn ${chartTab === 'weight' ? 'active' : ''}`}
              onClick={() => setChartTab('weight')}
            >
              {recentWeights.length ? 'Weight' : 'Macros'}
            </button>
          </div>

          <div className="neu-bars-wrap">
            {bars.map((b, i) => (
              <div key={`${b.label}-${i}`} className="neu-bar-col">
                <span className="neu-bar-val mono">{b.val}</span>
                <div className="neu-bar-track">
                  <div className="neu-bar-pill" style={{ height: `${b.height}%` }} />
                </div>
                <span className="neu-bar-lbl mono">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compact 2x2 Icon Grid for the 4 Trackers (short, zero long bars!) */}
        <div className="neu-grid-2">
          <button type="button" className="neu-tile" onClick={() => onSelectSection('fuel')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon glow"><Flame size={18} /></div>
              <span className="neu-tile-stat mono">{protPct}%</span>
            </div>
            <div className="neu-tile-title">Fuel &amp; Water</div>
            <div className="neu-tile-sub mono">{today.protein}g • {today.waterL.toFixed(1)}L</div>
          </button>

          <button type="button" className="neu-tile" onClick={() => onSelectSection('weight')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon teal"><Scale size={18} /></div>
              <span className="neu-tile-stat teal mono">{latestWeight}kg</span>
            </div>
            <div className="neu-tile-title">Weight &amp; Pain</div>
            <div className="neu-tile-sub mono">Goal {TRAINING_DATA.profile.goalWeightKg}kg</div>
          </button>

          <button type="button" className="neu-tile" onClick={() => onSelectSection('history')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon gold"><Trophy size={18} /></div>
              <span className="neu-tile-stat gold mono">{state.history?.length || 0}</span>
            </div>
            <div className="neu-tile-title">History</div>
            <div className="neu-tile-sub mono">Saved sessions</div>
          </button>

          <button type="button" className="neu-tile" onClick={() => onSelectSection('macros')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon"><Calculator size={18} /></div>
              <span className="neu-tile-stat mono">{macros.cutKcal}</span>
            </div>
            <div className="neu-tile-title">Cut Macros</div>
            <div className="neu-tile-sub mono">kcal / day</div>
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
                  <div className="bar-fill green" style={{ width: `${protPct}%` }} />
                </div>
              </div>

              <div className="macro-bar-item">
                <div className="macro-bar-head">
                  <span>Hydration</span>
                  <strong className="mono">{today.waterL.toFixed(1)} / {WATER_GOAL}L ({waterPct}%)</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill mint" style={{ width: `${waterPct}%` }} />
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
                className="neu-pill-mint wide"
                onClick={() => {
                  onAddNutrition(0, 0.5);
                  onNotify('+0.5L water logged');
                }}
              >
                <Droplets size={14} /> +0.5L Water
              </button>
              <button
                type="button"
                className="neu-pill-slate wide"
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
              <button type="submit" className="neu-pill-mint" style={{ height: 36, padding: '0 14px' }}>Log</button>
            </form>

            <TrendChart logs={state.healthLogs || []} />

            {state.healthLogs?.length > 0 && (
              <div className="history-list">
                {state.healthLogs.slice(0, 10).map((log) => (
                  <div key={log.date} className="history-row mono">
                    <span>{log.date}</span>
                    <strong>{log.weight} kg</strong>
                    <span className={log.pain >= 4 ? 'accent-crimson' : 'accent-mint'}>Pain {log.pain}/10</span>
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
