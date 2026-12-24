import { useState, useEffect, useRef } from 'react';
import { Play, Square, RotateCcw, Flame } from 'lucide-react';
import { fmtTime } from '../lib/workout';
import { playHiitCue, playRestFinished, playCoachClips, unlockAudioAndSpeech } from '../lib/sound';
import { PageHeader } from './PageHeader';

const REST_PRESETS = [30, 45, 60, 90, 120];

// Dedicated Rest Timer & HIIT Bike Page (with voice sprint/easy cues!)
export function ConditioningPage({ restTimer, soundOn, onBack }) {
  const [selectedRest, setSelectedRest] = useState(60);
  const [hiitRounds, setHiitRounds] = useState(8);
  const [hiitWork, setHiitWork] = useState(30);
  const [hiitRest, setHiitRest] = useState(60);
  const [hiitState, setHiitState] = useState({ running: false, round: 1, phase: 'sprint', left: 30 });
  const hiitEndRef = useRef(0);

  useEffect(() => {
    if (!hiitState.running) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, (hiitEndRef.current - Date.now()) / 1000);
      if (left > 0) {
        setHiitState((s) => ({ ...s, left }));
      } else {
        setHiitState((s) => {
          if (s.phase === 'sprint') {
            playHiitCue(soundOn, false);
            playCoachClips(soundOn, 'hiit-easy', { delayMs: 280 });
            hiitEndRef.current = Date.now() + hiitRest * 1000;
            return { ...s, phase: 'easy', left: hiitRest };
          }
          if (s.round >= hiitRounds) {
            playRestFinished(soundOn);
            playCoachClips(soundOn, 'hiit-done', { delayMs: 420 });
            return { running: false, round: 1, phase: 'sprint', left: hiitWork };
          }
          playHiitCue(soundOn, true);
          playCoachClips(soundOn, 'hiit-sprint', { delayMs: 360 });
          hiitEndRef.current = Date.now() + hiitWork * 1000;
          return { ...s, round: s.round + 1, phase: 'sprint', left: hiitWork };
        });
      }
    }, 200);
    return () => clearInterval(id);
  }, [hiitState.running, hiitRounds, hiitWork, hiitRest, soundOn]);

  const startHiit = () => {
    unlockAudioAndSpeech();
    playHiitCue(soundOn, true);
    playCoachClips(soundOn, 'hiit-sprint', { delayMs: 360 });
    hiitEndRef.current = Date.now() + hiitWork * 1000;
    setHiitState({ running: true, round: 1, phase: 'sprint', left: hiitWork });
  };

  const stopHiit = () => {
    setHiitState({ running: false, round: 1, phase: 'sprint', left: hiitWork });
  };

  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const restDisplay = restTimer.running ? restTimer.remainingSec : selectedRest;
  const restProgress = restTimer.running ? restTimer.progress : 1;

  return (
    <div className="page-enter">
      <PageHeader title="Rest & HIIT Bike" subtitle="Conditioning" backLabel="Boxing" onBack={onBack} />

      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <section className="glass-card">
          <div className="card-head-row">
            <h3>Gym Rest Timer</h3>
            <span className="crimson-pill mono">{restTimer.running ? 'RUNNING' : `${selectedRest}s`}</span>
          </div>

          <div className="conditioning-ring-center">
            <div className="rest-ring-hero">
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r={ringR} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="var(--main-color)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringCirc * (1 - restProgress)}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div className="rest-ring-center">
                <strong className="mono">{fmtTime(restDisplay)}</strong>
                <span>REST</span>
              </div>
            </div>

            <div className="preset-row">
              {REST_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`preset-pill mono ${selectedRest === sec ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedRest(sec);
                    if (restTimer.running) restTimer.start(sec);
                  }}
                >
                  {sec}s
                </button>
              ))}
            </div>

            <div className="timer-action-row">
              <button type="button" className="btn-crimson wide" onClick={() => restTimer.start(selectedRest)}>
                <Play size={14} /> Start Rest
              </button>
              <button type="button" className="btn-glass" onClick={() => restTimer.adjust(-15)}>−15s</button>
              <button type="button" className="btn-glass" onClick={() => restTimer.adjust(15)}>+15s</button>
              <button type="button" className="btn-glass" onClick={restTimer.skip} title="Reset">
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </section>

        <section className="glass-card">
          <div className="card-head-row">
            <div className="card-title-group">
              <Flame size={16} className="accent-green" />
              <h3>HIIT Bike Intervals (Voice Guided)</h3>
            </div>
            <span className={`status-pill mono ${hiitState.running ? (hiitState.phase === 'sprint' ? 'crimson' : 'green') : ''}`}>
              {hiitState.running
                ? `${hiitState.phase.toUpperCase()} • R${hiitState.round}/${hiitRounds}`
                : `${hiitWork}s / ${hiitRest}s`}
            </span>
          </div>

          <p className="card-hint">Zero spinal impact: explosive bike sprint followed by relaxed recovery spin.</p>

          <div className="timer-readout-row">
            <div className="big-timer-val mono">{fmtTime(hiitState.running ? hiitState.left : hiitWork)}</div>
            <div className="timer-selects triple">
              <label>
                <span>Rounds</span>
                <select value={hiitRounds} disabled={hiitState.running} onChange={(e) => setHiitRounds(Number(e.target.value))}>
                  {[6, 8, 10, 12].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label>
                <span>Sprint</span>
                <select value={hiitWork} disabled={hiitState.running} onChange={(e) => setHiitWork(Number(e.target.value))}>
                  {[20, 30, 40].map((n) => <option key={n} value={n}>{n}s</option>)}
                </select>
              </label>
              <label>
                <span>Easy</span>
                <select value={hiitRest} disabled={hiitState.running} onChange={(e) => setHiitRest(Number(e.target.value))}>
                  {[45, 60, 90].map((n) => <option key={n} value={n}>{n}s</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="timer-action-row">
            {!hiitState.running ? (
              <button type="button" className="btn-crimson wide" onClick={startHiit}>
                <Play size={14} /> Launch HIIT Bike
              </button>
            ) : (
              <button type="button" className="btn-glass wide" onClick={stopHiit}>
                <Square size={14} /> Stop HIIT
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
