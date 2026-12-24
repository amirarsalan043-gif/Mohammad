import { useState, useEffect, useRef, useCallback } from 'react';
import { playRestFinished } from '../lib/sound';

// Wall-clock rest timer: never drifts even when phone screen sleeps
export function useRestTimer(soundOn) {
  const [totalSec, setTotalSec] = useState(60);
  const [remainingSec, setRemainingSec] = useState(0);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(0);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    if (!running) return undefined;
    const tick = () => {
      const left = Math.max(0, (endAtRef.current - Date.now()) / 1000);
      setRemainingSec(left);
      if (left <= 0) {
        setRunning(false);
        playRestFinished(soundRef.current);
      }
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [running]);

  const start = useCallback((seconds = 60) => {
    const dur = Math.max(5, Math.round(seconds));
    setTotalSec(dur);
    setRemainingSec(dur);
    endAtRef.current = Date.now() + dur * 1000;
    setRunning(true);
  }, []);

  const adjust = useCallback((deltaSec) => {
    setRemainingSec((cur) => {
      const next = Math.max(0, cur + deltaSec);
      endAtRef.current = Date.now() + next * 1000;
      setTotalSec((t) => Math.max(t, Math.ceil(next)));
      if (next <= 0) setRunning(false);
      return next;
    });
  }, []);

  const skip = useCallback(() => {
    setRunning(false);
    setRemainingSec(0);
  }, []);

  const progress = totalSec > 0 ? Math.min(1, Math.max(0, remainingSec / totalSec)) : 0;

  return { running, remainingSec, totalSec, progress, start, adjust, skip };
}
