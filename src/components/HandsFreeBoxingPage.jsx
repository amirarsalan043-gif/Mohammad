import { useState, useEffect, useRef, useMemo } from 'react';
import { Bell, Square, Volume2, VolumeX, Mic, Zap, ShieldCheck } from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { fmtTime } from '../lib/workout';
import {
  playBoxingBell,
  playTenSecondClapper,
  playCoachClips,
  preloadCoachClips,
  stopSpeaking,
  unlockAudioAndSpeech,
  beep
} from '../lib/sound';
import { PageHeader } from './PageHeader';
import { FormCanvas } from './FormCanvas';

const FOCUS_MODES = [
  { id: 'all', label: 'Full Ali Mix (All Punches)', filter: () => true },
  { id: 'jab', label: 'Jabs & Speed (1 / 1-2)', filter: (c) => ['aliJab', 'aliOneTwo'].includes(c.anim) },
  { id: 'uppercut', label: 'Uppercuts & Power (5-6 / 1-6-3)', filter: (c) => c.anim === 'aliUppercut' || c.anim === 'aliHook' },
  { id: 'defense', label: 'Ali Shuffle & Pull Counter', filter: (c) => ['aliShuffle', 'aliSlipCounter', 'aliJab'].includes(c.anim) }
];

// Dedicated Full Hands-Free Boxing Coach Page (designed for wearing boxing gloves — zero touch needed!)
export function HandsFreeBoxingPage({
  initialFocus = 'all',
  soundOn,
  onToggleSound,
  onBack,
  onLogBoxingSession,
  onNotify
}) {
  const [focusMode, setFocusMode] = useState(initialFocus);
  const [rounds, setRounds] = useState(6);
  const [roundSec, setRoundSec] = useState(180);
  const [restSec, setRestSec] = useState(60);
  const [callPaceSec, setCallPaceSec] = useState(8);
  const [voiceOn, setVoiceOn] = useState(true);

  // Phase: 'setup' | 'prep' | 'fight' | 'break' | 'finished'
  const [phase, setPhase] = useState('setup');
  const [curRound, setCurRound] = useState(1);
  const [leftSec, setLeftSec] = useState(180);
  const [comboIdx, setComboIdx] = useState(0);
  const [lastSpoken, setLastSpoken] = useState('Tap Start, put your gloves on — the coach will guide every second.');

  const phaseEndRef = useRef(0);
  const nextComboAtRef = useRef(0);
  const flagsRef = useRef({ halfway: false, tenSec: false, c3: false, c2: false, c1: false });
  const wakeLockRef = useRef(null);
  const voiceRef = useRef(voiceOn && soundOn);
  const soundRef = useRef(soundOn);
  voiceRef.current = voiceOn && soundOn;
  soundRef.current = soundOn;

  const comboPool = useMemo(() => {
    const mode = FOCUS_MODES.find((m) => m.id === focusMode) || FOCUS_MODES[0];
    const filtered = TRAINING_DATA.boxing.liveCombos.filter(mode.filter);
    return filtered.length ? filtered : TRAINING_DATA.boxing.liveCombos;
  }, [focusMode]);

  const activeCombo = comboPool[comboIdx % comboPool.length];

  const announce = (clipIds, transcriptText, opts = {}) => {
    setLastSpoken(transcriptText);
    playCoachClips(voiceRef.current, clipIds, opts);
  };

  // Preload core voice clips when entering the Fight Coach page
  useEffect(() => {
    preloadCoachClips([
      'test', 'prep', 'c3', 'c2', 'c1', 'round-1', 'round-2', 'round-3',
      'combo-jab', 'combo-12', 'combo-123', 'combo-slip', 'combo-uppercut',
      'combo-shuffle', 'combo-uppercut-solo', 'halfway', 'ten-sec',
      'break', 'break-half', 'break-ten', 'fight-over'
    ]);
  }, []);

  // Screen Wake Lock so phone stays awake while wearing boxing gloves
  useEffect(() => {
    const active = phase === 'prep' || phase === 'fight' || phase === 'break';
    if (active && navigator.wakeLock?.request) {
      navigator.wakeLock
        .request('screen')
        .then((lock) => {
          wakeLockRef.current = lock;
        })
        .catch(() => {});
    } else if (!active && wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [phase]);

  // Cleanup voice clips if leaving page
  useEffect(() => () => stopSpeaking(), []);

  // Main Hands-Free Wall-Clock Engine
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'fight' && phase !== 'break') return undefined;

    const id = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, (phaseEndRef.current - now) / 1000);
      setLeftSec(left);

      const flags = flagsRef.current;

      if (phase === 'prep') {
        const ceilS = Math.ceil(left);
        if (ceilS === 3 && !flags.c3) { flags.c3 = true; beep(soundRef.current, 660, 0.08); announce('c3', 'Three!'); }
        if (ceilS === 2 && !flags.c2) { flags.c2 = true; beep(soundRef.current, 660, 0.08); announce('c2', 'Two!'); }
        if (ceilS === 1 && !flags.c1) { flags.c1 = true; beep(soundRef.current, 880, 0.1); announce('c1', 'One!'); }

        if (left <= 0) {
          // START ROUND 1!
          playBoxingBell(soundRef.current, 2);
          const first = comboPool[0];
          setComboIdx(0);
          flagsRef.current = { halfway: false, tenSec: false, c3: false, c2: false, c1: false };
          phaseEndRef.current = Date.now() + roundSec * 1000;
          nextComboAtRef.current = Date.now() + callPaceSec * 1000;
          setPhase('fight');
          setLeftSec(roundSec);
          announce(['round-1', first.id], `Round one. Fight! ${first.voice}`, { delayMs: 1100 });
        }
        return;
      }

      if (phase === 'fight') {
        // Halfway callout
        if (!flags.halfway && roundSec >= 60 && left <= roundSec / 2 && left > 14) {
          flags.halfway = true;
          announce('halfway', 'Halfway. Keep your hands up.');
          nextComboAtRef.current = now + 4800;
        }

        // 10-second wooden clapper + push cue
        if (!flags.tenSec && left <= 10.2 && left > 4) {
          flags.tenSec = true;
          playTenSecondClapper(soundRef.current);
          announce('ten-sec', 'Ten seconds. Fast hands!', { delayMs: 420 });
        }

        // 3-2-1 countdown to break
        if (left <= 3.2 && left > 2.2 && !flags.c3) { flags.c3 = true; announce('c3', 'Three!'); }
        if (left <= 2.2 && left > 1.2 && !flags.c2) { flags.c2 = true; announce('c2', 'Two!'); }
        if (left <= 1.2 && left > 0.2 && !flags.c1) { flags.c1 = true; announce('c1', 'One!'); }

        // Automatic Live Combo Callouts (only when > 13s left so it never collides with clapper)
        if (left > 13 && now >= nextComboAtRef.current) {
          nextComboAtRef.current = now + callPaceSec * 1000;
          setComboIdx((prev) => {
            const nextIdx = (prev + 1) % comboPool.length;
            const nextCombo = comboPool[nextIdx];
            announce(nextCombo.id, nextCombo.voice);
            return nextIdx;
          });
        }

        // Round Ended!
        if (left <= 0) {
          if (curRound >= rounds) {
            playBoxingBell(soundRef.current, 3);
            setPhase('finished');
            onLogBoxingSession(rounds, rounds * roundSec, comboPool.length);
            announce('fight-over', 'Time. Fight over. Great work, champ.', { delayMs: 1500 });
          } else {
            playBoxingBell(soundRef.current, 2);
            flagsRef.current = { halfway: false, tenSec: false, c3: false, c2: false, c1: false };
            phaseEndRef.current = Date.now() + restSec * 1000;
            setPhase('break');
            setLeftSec(restSec);
            announce('break', 'Time. Take a break. Drop your hands and breathe.', { delayMs: 1100 });
          }
        }
        return;
      }

      if (phase === 'break') {
        if (!flags.halfway && restSec >= 40 && left <= restSec / 2 && left > 13) {
          flags.halfway = true;
          announce('break-half', 'Halfway through your break. Drink some water.');
        }
        if (!flags.tenSec && left <= 10.2 && left > 4) {
          flags.tenSec = true;
          playTenSecondClapper(soundRef.current);
          announce('break-ten', 'Ten seconds. Gloves back up.', { delayMs: 420 });
        }
        if (left <= 3.2 && left > 2.2 && !flags.c3) { flags.c3 = true; beep(soundRef.current, 660, 0.08); announce('c3', 'Three!'); }
        if (left <= 2.2 && left > 1.2 && !flags.c2) { flags.c2 = true; beep(soundRef.current, 660, 0.08); announce('c2', 'Two!'); }
        if (left <= 1.2 && left > 0.2 && !flags.c1) { flags.c1 = true; beep(soundRef.current, 880, 0.1); announce('c1', 'One!'); }

        if (left <= 0) {
          const nextR = curRound + 1;
          setCurRound(nextR);
          playBoxingBell(soundRef.current, 2);
          flagsRef.current = { halfway: false, tenSec: false, c3: false, c2: false, c1: false };
          phaseEndRef.current = Date.now() + roundSec * 1000;
          nextComboAtRef.current = Date.now() + callPaceSec * 1000;
          setPhase('fight');
          setLeftSec(roundSec);
          const roundClip = nextR <= 6 ? `round-${nextR}` : 'next-round';
          setComboIdx((prev) => {
            const nextIdx = (prev + 1) % comboPool.length;
            const c = comboPool[nextIdx];
            announce([roundClip, c.id], `Round ${nextR}. Fight! ${c.voice}`, { delayMs: 1100 });
            return nextIdx;
          });
        }
      }
    }, 200);

    return () => clearInterval(id);
  }, [phase, curRound, rounds, roundSec, restSec, callPaceSec, comboPool, onLogBoxingSession]);

  const handleStartFight = () => {
    unlockAudioAndSpeech();
    if (!soundOn) {
      onToggleSound();
      soundRef.current = true;
      voiceRef.current = voiceOn;
    }
    setCurRound(1);
    flagsRef.current = { halfway: false, tenSec: false, c3: false, c2: false, c1: false };
    phaseEndRef.current = Date.now() + 5000;
    setLeftSec(5);
    setPhase('prep');
    playBoxingBell(true, 1);
    setLastSpoken('Gloves up. Round one starts in five seconds.');
    playCoachClips(voiceOn, 'prep', { delayMs: 700 });
  };

  const handleStopFight = () => {
    stopSpeaking();
    setPhase('setup');
    setLeftSec(roundSec);
    setLastSpoken('Session stopped. Ready whenever you are.');
  };

  const handleTestVoiceAndBell = () => {
    unlockAudioAndSpeech();
    playBoxingBell(true, 2);
    playCoachClips(true, ['round-1', 'combo-123'], { delayMs: 1100 });
    onNotify('Playing brass bell + real voice coach');
  };

  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const totalForPhase = phase === 'prep' ? 5 : phase === 'break' ? restSec : roundSec;
  const progress = phase === 'setup' ? 1 : Math.min(1, Math.max(0, leftSec / Math.max(1, totalForPhase)));

  return (
    <div className="page-enter">
      <PageHeader
        title="Hands-Free Voice Coach"
        subtitle={phase === 'setup' ? 'Gloves-On Setup' : `Round ${curRound} / ${rounds}`}
        backLabel="Boxing"
        onBack={() => {
          stopSpeaking();
          onBack();
        }}
        rightSlot={
          <button type="button" className="glass-icon-btn" onClick={onToggleSound} title="Toggle Sound">
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        }
      />

      <div className="matte-deck" style={{ paddingTop: 12 }}>
        {phase === 'setup' ? (
          <>
            {/* Open Expanded Ali Window + Clean Frosted Setup Card */}
            <div className="fight-ali-spacer" style={{ minHeight: 165 }} />

            <section className="fight-bottom-sheet">
              <div className="card-head-row">
                <div>
                  <span className="crimson-pill">🥊 GLOVES-ON MODE</span>
                  <h3 style={{ marginTop: 6, fontSize: 17, fontWeight: 900 }}>Hands-Free Fight Setup</h3>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="tool-chip" onClick={handleTestVoiceAndBell}>
                    <Bell size={13} /> Test
                  </button>
                  <button
                    type="button"
                    className={`tool-chip ${voiceOn ? 'active' : ''}`}
                    onClick={() => setVoiceOn((v) => !v)}
                  >
                    <Mic size={13} /> {voiceOn ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="focus-mode-grid">
                {FOCUS_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mode-choice-btn ${focusMode === m.id ? 'active' : ''}`}
                    onClick={() => setFocusMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="timer-selects triple full-width">
                <label>
                  <span>Rounds</span>
                  <select value={rounds} onChange={(e) => setRounds(Number(e.target.value))}>
                    {[3, 4, 6, 8, 12].map((n) => <option key={n} value={n}>{n} Rds</option>)}
                  </select>
                </label>
                <label>
                  <span>Round Time</span>
                  <select value={roundSec} onChange={(e) => { setRoundSec(Number(e.target.value)); setLeftSec(Number(e.target.value)); }}>
                    <option value={120}>2:00</option>
                    <option value={150}>2:30</option>
                    <option value={180}>3:00</option>
                  </select>
                </label>
                <label>
                  <span>Break</span>
                  <select value={restSec} onChange={(e) => setRestSec(Number(e.target.value))}>
                    <option value={30}>0:30</option>
                    <option value={60}>1:00</option>
                  </select>
                </label>
              </div>

              <label className="input-field">
                <span>Voice Combo Callout Speed</span>
                <select
                  className="styled-select"
                  value={callPaceSec}
                  onChange={(e) => setCallPaceSec(Number(e.target.value))}
                >
                  <option value={6}>Fast Pace (every 6s)</option>
                  <option value={8}>Fight Pace (every 8s)</option>
                  <option value={11}>Heavy Bag Power (every 11s)</option>
                </select>
              </label>

              <button type="button" className="focus-cta" onClick={handleStartFight}>
                <Bell size={17} /> START HANDS-FREE FIGHT (5s PREP)
              </button>
            </section>
          </>
        ) : (
          <>
            {/* ACTIVE HANDS-FREE RING SCREEN — BIG, CLEAR, READABLE FROM 2 METERS AWAY */}
            <div className={`live-ring-panel ${phase}`}>
              <div className="live-ring-status-row">
                <span className={`status-pill mono ${phase === 'break' ? 'green' : 'crimson'}`}>
                  {phase === 'prep' && '🧤 GET READY — GLOVES UP'}
                  {phase === 'fight' && `🥊 ROUND ${curRound} OF ${rounds} • FIGHT`}
                  {phase === 'break' && `💧 CORNER BREAK • NEXT: R${curRound + 1}`}
                  {phase === 'finished' && '🏆 FIGHT COMPLETE'}
                </span>
                <span className="wake-badge mono">
                  <ShieldCheck size={11} /> SCREEN AWAKE
                </span>
              </div>

              {/* Giant Countdown Ring */}
              <div className="live-clock-row">
                <div className="rest-ring-hero">
                  <svg width="136" height="136" viewBox="0 0 136 136">
                    <circle cx="68" cy="68" r={ringR} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="7" />
                    <circle
                      cx="68"
                      cy="68"
                      r={ringR}
                      fill="none"
                      stroke={phase === 'break' || phase === 'finished' ? 'var(--accent-teal)' : 'var(--main-color)'}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - progress)}
                      transform="rotate(-90 68 68)"
                      style={{ transition: 'stroke-dashoffset 0.2s linear' }}
                    />
                  </svg>
                  <div className="rest-ring-center">
                    <strong className="mono">{phase === 'prep' ? `0${Math.ceil(leftSec)}` : fmtTime(leftSec)}</strong>
                    <span>{phase === 'break' ? 'REST' : phase === 'prep' ? 'PREP' : 'TIME'}</span>
                  </div>
                </div>

                {/* Live Spoken Combo Callout */}
                <div className="live-combo-readout">
                  <span className="combo-kicker"><Zap size={12} /> {phase === 'break' ? 'CORNER COACH' : 'THROW THIS NOW'}</span>
                  <div className="live-combo-big mono">
                    {phase === 'break' ? 'BREATHE' : phase === 'finished' ? 'CHAMP!' : activeCombo.code}
                  </div>
                  <div className="live-combo-name">
                    {phase === 'break'
                      ? 'Drop hands, shake arms out'
                      : phase === 'finished'
                        ? `${rounds} rounds logged to history`
                        : activeCombo.label}
                  </div>
                </div>
              </div>

              {/* Live Muhammad Ali Boxer Model synced to the current spoken combo! */}
              {phase !== 'break' && phase !== 'finished' && (
                <FormCanvas animKey={activeCombo.anim} />
              )}

              {/* Voice Coach Transcript Pill */}
              <div className="voice-transcript-bar">
                <Mic size={14} className="accent-gold" />
                <span>“{lastSpoken}”</span>
              </div>

              <button
                type="button"
                className={phase === 'finished' ? 'focus-cta done-cta' : 'btn-danger wide'}
                onClick={handleStopFight}
              >
                <Square size={14} /> {phase === 'finished' ? 'BACK TO FIGHT SETUP' : 'STOP FIGHT SESSION'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
