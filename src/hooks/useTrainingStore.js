import { useState, useEffect, useCallback } from 'react';
import { TRAINING_DATA } from '../data/program';
import { getSetRows, getResolvedDayExercises, parseNum, roundHalf, calcEst1RM, todayKey } from '../lib/workout';

const STORE_KEY = 'spinesafe_state_v2';

const DEFAULT_STATE = {
  selectedDayId: 'day1',
  lang: 'en', // 'en' or 'fa'
  soundOn: true,
  todayPain: 0,
  completedSets: {},
  setLogs: {},
  customSetCounts: {},
  excludedExercises: {}, // { [dayId]: [originalExId, ...] }
  swappedExercises: {},  // { [originalExId]: altId }
  lockedDays: {},        // { [dayId]: true } once user starts workout (cannot edit exercises!)
  boxingCompletedDrills: [],
  lastSession: {},
  prs: {},
  history: [],
  dailyNutrition: {},
  healthLogs: [],
  calcWeight: TRAINING_DATA.profile.weightKg,
  calcHeight: TRAINING_DATA.profile.heightCm,
  calcAge: TRAINING_DATA.profile.age
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function useTrainingStore() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const setSelectedDayId = useCallback((id) => {
    setState((prev) => ({ ...prev, selectedDayId: id }));
  }, []);

  const toggleLang = useCallback(() => {
    setState((prev) => ({ ...prev, lang: prev.lang === 'en' ? 'fa' : 'en' }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundOn: !prev.soundOn }));
  }, []);

  const setTodayPain = useCallback((pain) => {
    setState((prev) => ({ ...prev, todayPain: pain }));
  }, []);

  const updateSetField = useCallback((ex, setIdx, field, value) => {
    setState((prev) => {
      const rows = getSetRows(ex, prev);
      const nextLogs = rows.map((row, idx) => ({
        w: idx === setIdx && field === 'w' ? String(value) : row.w,
        r: idx === setIdx && field === 'r' ? String(value) : row.r
      }));
      return {
        ...prev,
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs }
      };
    });
  }, []);

  const toggleSetDone = useCallback((ex, setIdx) => {
    let becameDone = false;
    setState((prev) => {
      const rows = getSetRows(ex, prev);
      const nextLogs = rows.map((row) => ({ w: row.w, r: row.r }));
      const nextDone = rows.map((row, idx) => (idx === setIdx ? !row.done : row.done));
      becameDone = nextDone[setIdx];
      return {
        ...prev,
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs },
        completedSets: { ...prev.completedSets, [ex.id]: nextDone }
      };
    });
    return becameDone;
  }, []);

  const copySetOneToAll = useCallback((ex) => {
    setState((prev) => {
      const rows = getSetRows(ex, prev);
      if (!rows.length) return prev;
      const first = rows[0];
      const nextLogs = rows.map(() => ({ w: first.w, r: first.r }));
      return {
        ...prev,
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs }
      };
    });
  }, []);

  const adjustSetCount = useCallback((ex, delta) => {
    setState((prev) => {
      const rows = getSetRows(ex, prev);
      const nextCount = Math.max(1, Math.min(8, rows.length + delta));
      const last = rows[rows.length - 1] || { w: String(ex.defaultWeight || ''), r: String(ex.minReps || 10) };
      const nextLogs = Array.from({ length: nextCount }, (_, i) =>
        rows[i] ? { w: rows[i].w, r: rows[i].r } : { w: last.w, r: last.r }
      );
      const nextDone = Array.from({ length: nextCount }, (_, i) => Boolean(rows[i]?.done));
      return {
        ...prev,
        customSetCounts: { ...prev.customSetCounts, [ex.id]: nextCount },
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs },
        completedSets: { ...prev.completedSets, [ex.id]: nextDone }
      };
    });
  }, []);

  const applyLevelUp = useCallback((ex) => {
    setState((prev) => {
      const rows = getSetRows(ex, prev);
      const step = ex.stepKg || 2.5;
      const baseW = parseNum(rows[0]?.w, ex.defaultWeight || 0);
      const newW = String(roundHalf(baseW + step));
      const resetReps = String(ex.minReps || 8);
      const nextLogs = rows.map(() => ({ w: newW, r: resetReps }));
      const nextDone = rows.map(() => false);
      return {
        ...prev,
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs },
        completedSets: { ...prev.completedSets, [ex.id]: nextDone }
      };
    });
  }, []);

  const toggleKeepExercise = useCallback((dayId, originalExId, totalDayExercises) => {
    setState((prev) => {
      // Strictly locked once workout has started
      if (prev.lockedDays?.[dayId]) return prev;
      const curExcluded = prev.excludedExercises?.[dayId] || [];
      const isExcluded = curExcluded.includes(originalExId);
      if (!isExcluded && curExcluded.length >= totalDayExercises - 1) {
        // Must keep at least 1 exercise
        return prev;
      }
      const nextExcluded = isExcluded
        ? curExcluded.filter((id) => id !== originalExId)
        : [...curExcluded, originalExId];
      return {
        ...prev,
        excludedExercises: { ...prev.excludedExercises, [dayId]: nextExcluded }
      };
    });
  }, []);

  const swapExercise = useCallback((dayId, originalExId, altIdOrNull) => {
    setState((prev) => {
      // Strictly locked once workout has started
      if (prev.lockedDays?.[dayId]) return prev;
      const nextSwaps = { ...prev.swappedExercises };
      if (!altIdOrNull) {
        delete nextSwaps[originalExId];
      } else {
        nextSwaps[originalExId] = altIdOrNull;
      }
      return {
        ...prev,
        swappedExercises: nextSwaps
      };
    });
  }, []);

  const lockDayWorkout = useCallback((dayId) => {
    setState((prev) => ({
      ...prev,
      lockedDays: { ...prev.lockedDays, [dayId]: true }
    }));
  }, []);

  const finishSession = useCallback((day, durationSec) => {
    setState((prev) => {
      const date = todayKey();
      const nextLast = { ...prev.lastSession };
      const nextPrs = { ...prev.prs };
      let doneSets = 0;
      let totalVolume = 0;
      const activeExercises = getResolvedDayExercises(day, prev);

      for (const ex of activeExercises) {
        const rows = getSetRows(ex, prev);
        const completed = rows.filter((r) => r.done);
        if (completed.length > 0) {
          doneSets += completed.length;
          nextLast[ex.id] = {
            date,
            pain: prev.todayPain,
            sets: rows.map((r) => ({ w: r.w, r: r.r }))
          };
          if (!ex.timed) {
            for (const r of completed) {
              const wNum = parseNum(r.w, 0);
              const rNum = parseNum(r.r, 0);
              totalVolume += wNum * rNum;
              const est = calcEst1RM(wNum, rNum);
              const oldPr = nextPrs[ex.id] || { maxWeight: 0, bestRepsAtMax: 0, est1RM: 0 };
              if (wNum > oldPr.maxWeight || (wNum === oldPr.maxWeight && rNum > oldPr.bestRepsAtMax) || est > oldPr.est1RM) {
                nextPrs[ex.id] = {
                  maxWeight: Math.max(wNum, oldPr.maxWeight),
                  bestRepsAtMax: wNum >= oldPr.maxWeight ? rNum : oldPr.bestRepsAtMax,
                  est1RM: Math.max(est, oldPr.est1RM)
                };
              }
            }
          }
        }
      }

      if (doneSets === 0) return prev;

      const entry = {
        id: `${date}-${Date.now()}`,
        date,
        dayId: day.id,
        dayTitle: day.title,
        durationSec: Math.round(durationSec),
        doneSets,
        totalVolume: Math.round(totalVolume),
        pain: prev.todayPain
      };

      const nextLocked = { ...prev.lockedDays };
      delete nextLocked[day.id];

      return {
        ...prev,
        lastSession: nextLast,
        prs: nextPrs,
        lockedDays: nextLocked,
        history: [entry, ...(prev.history || [])].slice(0, 60)
      };
    });
  }, []);

  const addNutrition = useCallback((proteinDelta, waterDeltaL = 0) => {
    setState((prev) => {
      const k = todayKey();
      const cur = prev.dailyNutrition?.[k] || { protein: 0, waterL: 0 };
      return {
        ...prev,
        dailyNutrition: {
          ...prev.dailyNutrition,
          [k]: {
            protein: Math.max(0, Math.round(cur.protein + proteinDelta)),
            waterL: Math.max(0, Math.round((cur.waterL + waterDeltaL) * 10) / 10)
          }
        }
      };
    });
  }, []);

  const resetTodayNutrition = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dailyNutrition: { ...prev.dailyNutrition, [todayKey()]: { protein: 0, waterL: 0 } }
    }));
  }, []);

  const addHealthLog = useCallback((weight, pain) => {
    setState((prev) => {
      const date = todayKey();
      const filtered = (prev.healthLogs || []).filter((l) => l.date !== date);
      return {
        ...prev,
        todayPain: pain,
        calcWeight: weight || prev.calcWeight,
        healthLogs: [{ date, weight, pain }, ...filtered].slice(0, 45)
      };
    });
  }, []);

  const updateCalc = useCallback((field, value) => {
    setState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const toggleBoxingDrill = useCallback((drillId) => {
    setState((prev) => {
      const cur = prev.boxingCompletedDrills || [];
      const exists = cur.includes(drillId);
      return {
        ...prev,
        boxingCompletedDrills: exists ? cur.filter((id) => id !== drillId) : [...cur, drillId]
      };
    });
  }, []);

  const logBoxingSession = useCallback((roundsDone, durationSec, drillCount) => {
    setState((prev) => {
      const date = todayKey();
      const entry = {
        id: `boxing-${date}-${Date.now()}`,
        date,
        dayId: 'boxing',
        dayTitle: `🥊 Ali Boxing Camp (${roundsDone} rds • ${drillCount} drills)`,
        durationSec: Math.round(durationSec),
        doneSets: roundsDone + drillCount,
        totalVolume: 0,
        pain: prev.todayPain
      };
      return {
        ...prev,
        history: [entry, ...(prev.history || [])].slice(0, 60)
      };
    });
  }, []);

  const resetWeekChecks = useCallback(() => {
    setState((prev) => ({ ...prev, completedSets: {}, lockedDays: {}, boxingCompletedDrills: [] }));
  }, []);

  const importFullState = useCallback((parsed) => {
    setState({ ...DEFAULT_STATE, ...parsed });
  }, []);

  return {
    state,
    setSelectedDayId,
    toggleLang,
    toggleSound,
    setTodayPain,
    updateSetField,
    toggleSetDone,
    copySetOneToAll,
    adjustSetCount,
    applyLevelUp,
    toggleKeepExercise,
    swapExercise,
    lockDayWorkout,
    finishSession,
    addNutrition,
    resetTodayNutrition,
    addHealthLog,
    updateCalc,
    toggleBoxingDrill,
    logBoxingSession,
    resetWeekChecks,
    importFullState
  };
}
