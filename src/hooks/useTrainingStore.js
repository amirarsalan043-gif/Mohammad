import { useState, useEffect, useCallback, useRef } from 'react';
import { TRAINING_DATA } from '../data/program';
import { getSetRows, getResolvedDayExercises, parseNum, roundHalf, calcEst1RM, todayKey } from '../lib/workout';
import {
  registerCloudUser,
  loginCloudUser,
  logoutCloudUser,
  pullCloudUserState,
  pushCloudUserState
} from '../lib/cloudSync';

const GUEST_STORE_KEY = 'spinesafe_state_v2';
const AUTH_STORE_KEY = 'spinesafe_cloud_auth_v1';
const SAVED_PROFILES_KEY = 'spinesafe_saved_profiles_v1';

const DEFAULT_STATE = {
  selectedDayId: 'day1',
  lang: 'en', // 'en' or 'fa'
  soundOn: true,
  todayPain: 0,
  lastActiveLogDate: '',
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

function userStoreKey(username) {
  return `spinesafe_user_state_${String(username || '').toLowerCase()}`;
}

function loadSavedAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token && parsed?.user?.username ? parsed : null;
  } catch {
    return null;
  }
}

function loadSavedProfiles() {
  try {
    const raw = localStorage.getItem(SAVED_PROFILES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((p) => p?.token && p?.user?.username) : [];
  } catch {
    return [];
  }
}

function loadStateForKey(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function hasAnyLocalProgress(st) {
  return (
    (st?.history?.length || 0) > 0 ||
    Object.keys(st?.completedSets || {}).length > 0 ||
    Object.keys(st?.prs || {}).length > 0
  );
}

function loadInitialState() {
  const auth = loadSavedAuth();
  if (auth?.user?.username) {
    return loadStateForKey(userStoreKey(auth.user.username));
  }
  return loadStateForKey(GUEST_STORE_KEY);
}

export function useTrainingStore() {
  const [cloudAuth, setCloudAuth] = useState(loadSavedAuth);
  const [savedProfiles, setSavedProfiles] = useState(loadSavedProfiles);
  const [state, setState] = useState(loadInitialState);
  // 'local' | 'synced' | 'syncing' | 'offline' | 'error'
  const [syncStatus, setSyncStatus] = useState(() => (loadSavedAuth() ? 'synced' : 'local'));
  const [syncVersion, setSyncVersion] = useState(() => loadSavedAuth()?.version || 0);
  const [incomingRequestsCount, setIncomingRequestsCount] = useState(0);

  const dirtyRef = useRef(false);
  const pushTimerRef = useRef(null);
  const stateRef = useRef(state);
  const authRef = useRef(cloudAuth);
  stateRef.current = state;
  authRef.current = cloudAuth;

  const persistAuth = useCallback((nextAuth) => {
    setCloudAuth(nextAuth);
    authRef.current = nextAuth;
    try {
      if (nextAuth) {
        localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(nextAuth));
        setSavedProfiles((prev) => {
          const filtered = prev.filter((p) => p.user.username !== nextAuth.user.username);
          const updated = [nextAuth, ...filtered].slice(0, 8);
          localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(updated));
          return updated;
        });
      } else {
        localStorage.removeItem(AUTH_STORE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const mutateUserState = useCallback((updater) => {
    dirtyRef.current = true;
    setState(updater);
  }, []);

  // Persist to per-user localStorage immediately & schedule debounced Cloud SQLite push
  useEffect(() => {
    const activeAuth = authRef.current;
    const key = activeAuth?.user?.username ? userStoreKey(activeAuth.user.username) : GUEST_STORE_KEY;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }

    if (!activeAuth?.token || !dirtyRef.current) return undefined;

    setSyncStatus('syncing');
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);

    pushTimerRef.current = setTimeout(async () => {
      const curAuth = authRef.current;
      if (!curAuth?.token) return;
      try {
        const res = await pushCloudUserState(curAuth.token, stateRef.current);
        dirtyRef.current = false;
        setSyncStatus('synced');
        setSyncVersion(res.version || 1);
        if (res.userCode && !curAuth.user.userCode) {
          persistAuth({ ...curAuth, user: { ...curAuth.user, userCode: res.userCode } });
        }
      } catch (err) {
        if (err?.status === 401) {
          setSyncStatus('error');
        } else {
          setSyncStatus('offline');
        }
      }
    }, 700);

    return () => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    };
  }, [state, persistAuth]);

  // Pull latest state & User ID + incoming friend request count from Cloudflare D1 SQLite
  const syncNow = useCallback(async () => {
    const curAuth = authRef.current;
    if (!curAuth?.token) return { ok: false, reason: 'not-signed-in' };

    setSyncStatus('syncing');
    try {
      if (dirtyRef.current) {
        const res = await pushCloudUserState(curAuth.token, stateRef.current);
        dirtyRef.current = false;
        setSyncStatus('synced');
        setSyncVersion(res.version || 1);
        if (res.userCode && curAuth.user.userCode !== res.userCode) {
          persistAuth({ ...curAuth, user: { ...curAuth.user, userCode: res.userCode } });
        }
        return { ok: true, mode: 'pushed', version: res.version };
      }

      const remote = await pullCloudUserState(curAuth.token);
      if (remote?.user?.userCode && curAuth.user.userCode !== remote.user.userCode) {
        persistAuth({
          ...curAuth,
          user: { ...curAuth.user, ...remote.user },
          version: remote.version || 1
        });
      }
      if (typeof remote?.incomingRequestsCount === 'number') {
        setIncomingRequestsCount(remote.incomingRequestsCount);
      }
      if (remote?.state && typeof remote.state === 'object') {
        const merged = { ...DEFAULT_STATE, ...remote.state };
        dirtyRef.current = false;
        setState(merged);
        try {
          localStorage.setItem(userStoreKey(curAuth.user.username), JSON.stringify(merged));
        } catch {}
      }
      setSyncStatus('synced');
      setSyncVersion(remote.version || 1);
      return { ok: true, mode: 'pulled', version: remote.version };
    } catch (err) {
      if (err?.status === 401) {
        persistAuth(null);
        setSyncStatus('local');
        return { ok: false, error: 'Session expired — please log in again' };
      }
      setSyncStatus('offline');
      return { ok: false, error: err?.message || 'Offline — changes cached locally' };
    }
  }, [persistAuth]);

  useEffect(() => {
    if (cloudAuth?.token) {
      syncNow();
    } else {
      setIncomingRequestsCount(0);
    }
    const onOnline = () => {
      if (authRef.current?.token) syncNow();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && authRef.current?.token && !dirtyRef.current) {
        syncNow();
      }
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [cloudAuth?.token, syncNow]);

  // Register a brand-new user in Cloudflare D1 SQLite (no email required; generates unique GYM-XXXXXX User ID!)
  const registerAccount = useCallback(
    async ({ username, pin, keepCurrentData }) => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      const guestCache = loadStateForKey(GUEST_STORE_KEY);
      const shouldSeed =
        keepCurrentData !== undefined
          ? keepCurrentData
          : !authRef.current && savedProfiles.length === 0 && hasAnyLocalProgress(guestCache);
      const seedState = shouldSeed ? guestCache : { ...DEFAULT_STATE };

      setSyncStatus('syncing');
      const res = await registerCloudUser({ username, pin, initialState: seedState });
      const merged = { ...DEFAULT_STATE, ...(res.state || seedState) };
      dirtyRef.current = false;
      try {
        localStorage.setItem(userStoreKey(res.user.username), JSON.stringify(merged));
      } catch {}
      persistAuth({ token: res.token, user: res.user, version: res.version || 1 });
      setState(merged);
      setIncomingRequestsCount(0);
      setSyncVersion(res.version || 1);
      setSyncStatus('synced');
      return res.user;
    },
    [persistAuth, savedProfiles.length]
  );

  // Sign in to an existing user in Cloudflare D1 SQLite
  const loginAccount = useCallback(
    async ({ username, pin }) => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      if (dirtyRef.current && authRef.current?.token) {
        await pushCloudUserState(authRef.current.token, stateRef.current).catch(() => {});
      }
      setSyncStatus('syncing');
      const res = await loginCloudUser({ username, pin });
      const merged = { ...DEFAULT_STATE, ...(res.state || {}) };
      dirtyRef.current = false;
      try {
        localStorage.setItem(userStoreKey(res.user.username), JSON.stringify(merged));
      } catch {}
      persistAuth({ token: res.token, user: res.user, version: res.version || 1 });
      setState(merged);
      setSyncVersion(res.version || 1);
      setSyncStatus('synced');
      return res.user;
    },
    [persistAuth]
  );

  // Instant 1-tap switch between saved user profiles on this device
  const switchSavedProfile = useCallback(
    async (profile) => {
      if (!profile?.token || !profile?.user?.username) return false;
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      if (dirtyRef.current && authRef.current?.token) {
        await pushCloudUserState(authRef.current.token, stateRef.current).catch(() => {});
      }
      dirtyRef.current = false;
      const cached = loadStateForKey(userStoreKey(profile.user.username));
      persistAuth(profile);
      setState(cached);
      setSyncStatus('syncing');
      try {
        const remote = await pullCloudUserState(profile.token);
        const merged = { ...DEFAULT_STATE, ...(remote.state || cached) };
        dirtyRef.current = false;
        setState(merged);
        localStorage.setItem(userStoreKey(profile.user.username), JSON.stringify(merged));
        if (remote?.user?.userCode) {
          persistAuth({ ...profile, user: { ...profile.user, ...remote.user } });
        }
        if (typeof remote?.incomingRequestsCount === 'number') {
          setIncomingRequestsCount(remote.incomingRequestsCount);
        }
        setSyncVersion(remote.version || 1);
        setSyncStatus('synced');
        return true;
      } catch (err) {
        if (err?.status === 401) {
          setSavedProfiles((prev) => {
            const next = prev.filter((p) => p.user.username !== profile.user.username);
            try {
              localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(next));
            } catch {}
            return next;
          });
          persistAuth(null);
          setSyncStatus('local');
          throw new Error('Saved session expired — please log in with PIN');
        }
        setSyncStatus('offline');
        return true;
      }
    },
    [persistAuth]
  );

  // Sign out (returns to the Auth Gate Screen!)
  const logoutAccount = useCallback(
    async ({ removeSaved = false } = {}) => {
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      const cur = authRef.current;
      if (dirtyRef.current && cur?.token) {
        await pushCloudUserState(cur.token, stateRef.current).catch(() => {});
      }
      if (removeSaved && cur?.token) {
        await logoutCloudUser(cur.token);
        setSavedProfiles((prev) => {
          const next = prev.filter((p) => p.user.username !== cur.user.username);
          try {
            localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });
      }
      dirtyRef.current = false;
      persistAuth(null);
      setIncomingRequestsCount(0);
      setSyncVersion(0);
      setSyncStatus('local');
    },
    [persistAuth]
  );

  const setSelectedDayId = useCallback((id) => {
    mutateUserState((prev) => ({ ...prev, selectedDayId: id }));
  }, [mutateUserState]);

  const toggleLang = useCallback(() => {
    mutateUserState((prev) => ({ ...prev, lang: prev.lang === 'en' ? 'fa' : 'en' }));
  }, [mutateUserState]);

  const toggleSound = useCallback(() => {
    mutateUserState((prev) => ({ ...prev, soundOn: !prev.soundOn }));
  }, [mutateUserState]);

  const setTodayPain = useCallback((pain) => {
    mutateUserState((prev) => ({ ...prev, todayPain: pain }));
  }, [mutateUserState]);

  const updateSetField = useCallback((ex, setIdx, field, value) => {
    mutateUserState((prev) => {
      const rows = getSetRows(ex, prev);
      const nextLogs = rows.map((row, idx) => ({
        w: idx === setIdx && field === 'w' ? String(value) : row.w,
        r: idx === setIdx && field === 'r' ? String(value) : row.r
      }));
      return {
        ...prev,
        lastActiveLogDate: todayKey(),
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs }
      };
    });
  }, [mutateUserState]);

  const toggleSetDone = useCallback((ex, setIdx) => {
    let becameDone = false;
    mutateUserState((prev) => {
      const rows = getSetRows(ex, prev);
      const nextLogs = rows.map((row) => ({ w: row.w, r: row.r }));
      const nextDone = rows.map((row, idx) => (idx === setIdx ? !row.done : row.done));
      becameDone = nextDone[setIdx];
      return {
        ...prev,
        lastActiveLogDate: todayKey(),
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs },
        completedSets: { ...prev.completedSets, [ex.id]: nextDone }
      };
    });
    return becameDone;
  }, [mutateUserState]);

  const copySetOneToAll = useCallback((ex) => {
    mutateUserState((prev) => {
      const rows = getSetRows(ex, prev);
      if (!rows.length) return prev;
      const first = rows[0];
      const nextLogs = rows.map(() => ({ w: first.w, r: first.r }));
      return {
        ...prev,
        setLogs: { ...prev.setLogs, [ex.id]: nextLogs }
      };
    });
  }, [mutateUserState]);

  const adjustSetCount = useCallback((ex, delta) => {
    mutateUserState((prev) => {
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
  }, [mutateUserState]);

  const applyLevelUp = useCallback((ex) => {
    mutateUserState((prev) => {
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
  }, [mutateUserState]);

  const toggleKeepExercise = useCallback((dayId, originalExId, totalDayExercises) => {
    mutateUserState((prev) => {
      if (prev.lockedDays?.[dayId]) return prev;
      const curExcluded = prev.excludedExercises?.[dayId] || [];
      const isExcluded = curExcluded.includes(originalExId);
      if (!isExcluded && curExcluded.length >= totalDayExercises - 1) {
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
  }, [mutateUserState]);

  const swapExercise = useCallback((dayId, originalExId, altIdOrNull) => {
    mutateUserState((prev) => {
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
  }, [mutateUserState]);

  const lockDayWorkout = useCallback((dayId) => {
    mutateUserState((prev) => ({
      ...prev,
      lockedDays: { ...prev.lockedDays, [dayId]: true }
    }));
  }, [mutateUserState]);

  // Saves full per-exercise + exact set weights breakdown into history & SQLite!
  const finishSession = useCallback((day, durationSec) => {
    mutateUserState((prev) => {
      const date = todayKey();
      const nextLast = { ...prev.lastSession };
      const nextPrs = { ...prev.prs };
      let doneSets = 0;
      let totalVolume = 0;
      const activeExercises = getResolvedDayExercises(day, prev);
      const sessionExercises = [];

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

          const loggedSets = [];
          let exTopW = 0;
          let exVol = 0;

          for (const r of completed) {
            const wNum = ex.timed ? 0 : parseNum(r.w, 0);
            const rNum = parseNum(r.r, 0);
            loggedSets.push({ w: wNum, r: rNum });

            if (!ex.timed) {
              exTopW = Math.max(exTopW, wNum);
              exVol += wNum * rNum;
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

          sessionExercises.push({
            id: ex.id,
            slotId: ex.originalId || ex.id,
            nameEn: ex.nameEn,
            timed: Boolean(ex.timed),
            sets: loggedSets,
            topWeight: exTopW,
            volume: Math.round(exVol)
          });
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
        pain: prev.todayPain,
        exercises: sessionExercises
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
  }, [mutateUserState]);

  const addNutrition = useCallback((proteinDelta, waterDeltaL = 0) => {
    mutateUserState((prev) => {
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
  }, [mutateUserState]);

  const resetTodayNutrition = useCallback(() => {
    mutateUserState((prev) => ({
      ...prev,
      dailyNutrition: { ...prev.dailyNutrition, [todayKey()]: { protein: 0, waterL: 0 } }
    }));
  }, [mutateUserState]);

  const addHealthLog = useCallback((weight, pain) => {
    mutateUserState((prev) => {
      const date = todayKey();
      const filtered = (prev.healthLogs || []).filter((l) => l.date !== date);
      return {
        ...prev,
        todayPain: pain,
        calcWeight: weight || prev.calcWeight,
        healthLogs: [{ date, weight, pain }, ...filtered].slice(0, 45)
      };
    });
  }, [mutateUserState]);

  const updateCalc = useCallback((field, value) => {
    mutateUserState((prev) => ({ ...prev, [field]: value }));
  }, [mutateUserState]);

  const toggleBoxingDrill = useCallback((drillId) => {
    mutateUserState((prev) => {
      const cur = prev.boxingCompletedDrills || [];
      const exists = cur.includes(drillId);
      return {
        ...prev,
        lastActiveLogDate: todayKey(),
        boxingCompletedDrills: exists ? cur.filter((id) => id !== drillId) : [...cur, drillId]
      };
    });
  }, [mutateUserState]);

  const logBoxingSession = useCallback((roundsDone, durationSec, drillCount) => {
    mutateUserState((prev) => {
      const date = todayKey();
      const entry = {
        id: `boxing-${date}-${Date.now()}`,
        date,
        dayId: 'boxing',
        dayTitle: `🥊 Ali Boxing Camp (${roundsDone} rds • ${drillCount} drills)`,
        durationSec: Math.round(durationSec),
        doneSets: roundsDone + drillCount,
        totalVolume: 0,
        pain: prev.todayPain,
        exercises: [
          {
            id: 'boxing-rounds',
            slotId: 'boxing-rounds',
            nameEn: `Hands-Free Boxing Rounds`,
            timed: true,
            sets: [{ w: 0, r: roundsDone, label: `${roundsDone} rounds (${Math.round(durationSec / 60)} min)` }],
            topWeight: 0,
            volume: 0
          }
        ]
      };
      return {
        ...prev,
        history: [entry, ...(prev.history || [])].slice(0, 60)
      };
    });
  }, [mutateUserState]);

  const resetWeekChecks = useCallback(() => {
    mutateUserState((prev) => ({ ...prev, completedSets: {}, lockedDays: {}, boxingCompletedDrills: [] }));
  }, [mutateUserState]);

  const importFullState = useCallback((parsed) => {
    mutateUserState({ ...DEFAULT_STATE, ...parsed });
  }, [mutateUserState]);

  return {
    state,
    cloudAuth,
    savedProfiles,
    syncStatus,
    syncVersion,
    incomingRequestsCount,
    setIncomingRequestsCount,
    syncNow,
    registerAccount,
    loginAccount,
    switchSavedProfile,
    logoutAccount,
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
