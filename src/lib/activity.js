// Workout Activity & Friend Comparison Engine
// Extracts exact exercises + weights (today in-progress & past sessions) and builds You vs Friend comparison charts.

import { TRAINING_DATA } from '../data/program';
import { getResolvedDayExercises, getSetRows, parseNum, todayKey } from './workout';

const ALL_DAYS = [TRAINING_DATA.warmup, ...TRAINING_DATA.days];

// Build fast lookup catalog of every exercise & alternative across the entire program
function buildExerciseCatalog() {
  const map = new Map();
  for (const day of ALL_DAYS) {
    for (const ex of day.exercises) {
      map.set(ex.id, {
        id: ex.id,
        slotId: ex.id,
        nameEn: ex.nameEn,
        shortName: shortenExerciseName(ex.nameEn),
        dayId: day.id,
        dayTitle: day.title,
        timed: Boolean(ex.timed)
      });
      if (Array.isArray(ex.alternatives)) {
        for (const alt of ex.alternatives) {
          map.set(alt.id, {
            id: alt.id,
            slotId: ex.id, // Maps swapped equivalent back to the same muscle slot for fair comparison!
            nameEn: alt.nameEn,
            shortName: shortenExerciseName(alt.nameEn),
            dayId: day.id,
            dayTitle: day.title,
            timed: Boolean(alt.timed || ex.timed)
          });
        }
      }
    }
  }
  return map;
}

function shortenExerciseName(name = '') {
  return String(name)
    .replace(/\(.*?\)/g, '')
    .replace(/Chest-Supported /i, '')
    .replace(/Seated Machine /i, 'Machine ')
    .replace(/Dumbbell /i, 'DB ')
    .replace(/Single-Arm /i, '1-Arm ')
    .replace(/Cable Rope /i, 'Rope ')
    .trim();
}

export const EXERCISE_CATALOG = buildExerciseCatalog();

// Format date string cleanly ("Today", "Yesterday", or "Dec 24")
export function formatActivityDate(dateStr) {
  if (!dateStr) return 'Recent';
  const today = todayKey();
  if (dateStr === today) return 'Today';

  const d = new Date(`${dateStr}T00:00:00`);
  const t = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((t - d) / 86400000);
  if (diffDays === 1) return 'Yesterday';
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Extract live checked-off exercises & weights currently in progress on the user's board
// (Skips days that have already been finalized into `state.history` on that same date to avoid double-counting!)
export function extractActiveExercises(state = {}) {
  const activeDate = state.lastActiveLogDate || todayKey();
  const finishedOnActiveDate = new Set(
    (state.history || [])
      .filter((h) => h && h.date === activeDate && h.dayId)
      .map((h) => h.dayId)
  );
  const days = [];

  for (const day of ALL_DAYS) {
    if (finishedOnActiveDate.has(day.id) && !state.lockedDays?.[day.id]) continue;
    const resolved = getResolvedDayExercises(day, state);
    const completedExercises = [];
    let dayVolume = 0;
    let daySets = 0;

    for (const ex of resolved) {
      const rows = getSetRows(ex, state);
      const doneRows = rows.filter((r) => r.done);
      if (!doneRows.length) continue;

      const sets = doneRows.map((r) => ({
        w: ex.timed ? 0 : parseNum(r.w, 0),
        r: parseNum(r.r, 0)
      }));
      const topWeight = ex.timed ? 0 : Math.max(0, ...sets.map((s) => s.w));
      const volume = ex.timed ? 0 : Math.round(sets.reduce((acc, s) => acc + s.w * s.r, 0));

      daySets += sets.length;
      dayVolume += volume;

      completedExercises.push({
        id: ex.id,
        slotId: ex.originalId || ex.id,
        nameEn: ex.nameEn,
        timed: Boolean(ex.timed),
        sets,
        topWeight,
        volume
      });
    }

    if (completedExercises.length > 0) {
      days.push({
        id: `live-${day.id}`,
        isLive: true,
        date: activeDate,
        dayId: day.id,
        dayTitle: day.title,
        doneSets: daySets,
        totalVolume: dayVolume,
        exercises: completedExercises
      });
    }
  }

  // Also include checked boxing drills if any
  const doneDrills = state.boxingCompletedDrills || [];
  if (doneDrills.length > 0) {
    const drillItems = TRAINING_DATA.boxing.drills
      .filter((d) => doneDrills.includes(d.id))
      .map((d) => ({
        id: d.id,
        slotId: d.id,
        nameEn: `${d.nameEn} (${d.combo})`,
        timed: true,
        isBoxingDrill: true,
        sets: [{ w: 0, r: 1, label: d.rounds }],
        topWeight: 0,
        volume: 0
      }));

    if (drillItems.length) {
      days.push({
        id: 'live-boxing-drills',
        isLive: true,
        date: activeDate,
        dayId: 'boxing',
        dayTitle: '🥊 Ali Boxing Drills (Checked)',
        doneSets: drillItems.length,
        totalVolume: 0,
        exercises: drillItems
      });
    }
  }

  return days;
}

// Reconstruct exercises for older history entries that didn't store `entry.exercises` directly
function recoverExercisesFromLastSession(entry, state = {}) {
  if (Array.isArray(entry.exercises) && entry.exercises.length > 0) {
    return entry.exercises;
  }
  const lastSession = state.lastSession || {};
  const recovered = [];

  for (const [exId, sess] of Object.entries(lastSession)) {
    if (!sess || sess.date !== entry.date) continue;
    const meta = EXERCISE_CATALOG.get(exId);
    if (meta && entry.dayId && meta.dayId !== entry.dayId) continue;

    const sets = (sess.sets || []).map((s) => ({
      w: meta?.timed ? 0 : parseNum(s.w, 0),
      r: parseNum(s.r, 0)
    }));
    const topWeight = meta?.timed ? 0 : Math.max(0, ...sets.map((s) => s.w));
    const volume = meta?.timed ? 0 : Math.round(sets.reduce((acc, s) => acc + s.w * s.r, 0));

    recovered.push({
      id: exId,
      slotId: meta?.slotId || exId,
      nameEn: meta?.nameEn || exId,
      timed: Boolean(meta?.timed),
      sets,
      topWeight,
      volume
    });
  }

  return recovered;
}

// Build complete chronological activity feed (Today's live workout + saved history sessions)
export function buildActivityFeed(state = {}, sqlLogs = []) {
  const liveSessions = extractActiveExercises(state);
  const historyList = Array.isArray(state.history) ? state.history : [];

  // Merge SQLite logs with state.history by date + dayTitle so nothing is missed
  const sqlExerciseMap = new Map();
  for (const row of sqlLogs) {
    if (Array.isArray(row.exercises) && row.exercises.length) {
      sqlExerciseMap.set(`${row.date}:${row.dayId}:${row.doneSets}`, row.exercises);
    }
  }

  const pastSessions = historyList.map((entry) => {
    const fromSql = sqlExerciseMap.get(`${entry.date}:${entry.dayId}:${entry.doneSets}`);
    const exercises =
      (Array.isArray(entry.exercises) && entry.exercises.length && entry.exercises) ||
      fromSql ||
      recoverExercisesFromLastSession(entry, state);

    return {
      id: entry.id,
      isLive: false,
      date: entry.date,
      dayId: entry.dayId,
      dayTitle: entry.dayTitle,
      durationSec: entry.durationSec || 0,
      doneSets: entry.doneSets || 0,
      totalVolume: entry.totalVolume || 0,
      pain: entry.pain || 0,
      exercises
    };
  });

  const today = todayKey();
  const all = [...liveSessions, ...pastSessions];
  const todayItems = all.filter((s) => s.date === today || s.isLive);
  const previousItems = all.filter((s) => s.date !== today && !s.isLive);

  return {
    todayItems,
    previousItems,
    allItems: all
  };
}

// Compute best weight (kg) per muscle/exercise slot across PRs, lastSession, history & today's active sets
export function extractBestWeightsBySlot(state = {}) {
  const bestBySlot = new Map(); // slotId -> { maxWeight, bestReps, nameEn, shortName }

  const recordWeight = (exId, weightVal, repsVal = 0, customName = '') => {
    const w = parseNum(weightVal, 0);
    const r = parseNum(repsVal, 0);
    if (w <= 0) return;

    const meta = EXERCISE_CATALOG.get(exId);
    if (meta?.timed) return;
    const slotId = meta?.slotId || exId;
    const slotMeta = EXERCISE_CATALOG.get(slotId) || meta;
    const prev = bestBySlot.get(slotId);

    if (!prev || w > prev.maxWeight || (w === prev.maxWeight && r > prev.bestReps)) {
      bestBySlot.set(slotId, {
        slotId,
        maxWeight: w,
        bestReps: r,
        nameEn: customName || meta?.nameEn || slotMeta?.nameEn || exId,
        shortName: slotMeta?.shortName || shortenExerciseName(customName || exId)
      });
    }
  };

  // 1. PRs
  for (const [exId, pr] of Object.entries(state.prs || {})) {
    if (pr?.maxWeight > 0) {
      recordWeight(exId, pr.maxWeight, pr.bestRepsAtMax || 0);
    }
  }

  // 2. Last session records
  for (const [exId, sess] of Object.entries(state.lastSession || {})) {
    for (const s of sess?.sets || []) {
      recordWeight(exId, s.w, s.r);
    }
  }

  // 3. History entries with detailed exercises
  for (const h of state.history || []) {
    for (const ex of h?.exercises || []) {
      for (const s of ex?.sets || []) {
        recordWeight(ex.id, s.w, s.r, ex.nameEn);
      }
    }
  }

  // 4. Today's live checked sets
  for (const day of TRAINING_DATA.days) {
    const resolved = getResolvedDayExercises(day, state);
    for (const ex of resolved) {
      if (ex.timed) continue;
      const rows = getSetRows(ex, state);
      for (const row of rows) {
        if (row.done) {
          recordWeight(ex.id, row.w, row.r, ex.nameEn);
        }
      }
    }
  }

  return bestBySlot;
}

// Build last-7-days daily volume & sets comparison + side-by-side exercise weight comparison
export function buildComparisonData(myState = {}, friendState = {}) {
  const myBest = extractBestWeightsBySlot(myState);
  const friendBest = extractBestWeightsBySlot(friendState);

  // Ordered canonical benchmark lifts across all 4 days
  const canonicalOrder = [];
  for (const day of TRAINING_DATA.days) {
    for (const ex of day.exercises) {
      if (!ex.timed) canonicalOrder.push(ex);
    }
  }

  const liftComparisons = [];
  for (const baseEx of canonicalOrder) {
    const mine = myBest.get(baseEx.id);
    const theirs = friendBest.get(baseEx.id);
    if (!mine && !theirs) continue;
    liftComparisons.push({
      slotId: baseEx.id,
      label: shortenExerciseName(baseEx.nameEn),
      fullName: baseEx.nameEn,
      myKg: mine?.maxWeight || 0,
      myReps: mine?.bestReps || 0,
      friendKg: theirs?.maxWeight || 0,
      friendReps: theirs?.bestReps || 0
    });
  }

  // Sort: shared lifts first, then highest combined weight, top 8 for crisp chart readability
  liftComparisons.sort((a, b) => {
    const aBoth = a.myKg > 0 && a.friendKg > 0 ? 1 : 0;
    const bBoth = b.myKg > 0 && b.friendKg > 0 ? 1 : 0;
    if (bBoth !== aBoth) return bBoth - aBoth;
    return b.myKg + b.friendKg - (a.myKg + a.friendKg);
  });

  // Build 7-day daily volume & sets trend (oldest -> today)
  const days7 = [];
  const baseDate = new Date(`${todayKey()}T00:00:00`);
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(baseDate.getTime() - offset * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const shortLbl = offset === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
    days7.push({ date: key, label: shortLbl, myVol: 0, friendVol: 0, mySets: 0, friendSets: 0 });
  }

  const bucketFor = (st) => {
    const volByDate = new Map();
    const setsByDate = new Map();

    for (const h of st.history || []) {
      if (!h?.date) continue;
      volByDate.set(h.date, (volByDate.get(h.date) || 0) + (Number(h.totalVolume) || 0));
      setsByDate.set(h.date, (setsByDate.get(h.date) || 0) + (Number(h.doneSets) || 0));
    }

    // Add live checked-off sets not yet finished
    for (const live of extractActiveExercises(st)) {
      const dt = live.date || todayKey();
      volByDate.set(dt, (volByDate.get(dt) || 0) + (Number(live.totalVolume) || 0));
      setsByDate.set(dt, (setsByDate.get(dt) || 0) + (Number(live.doneSets) || 0));
    }
    return { volByDate, setsByDate };
  };

  const myBuckets = bucketFor(myState);
  const friendBuckets = bucketFor(friendState);

  let my7dVol = 0;
  let friend7dVol = 0;
  let my7dSets = 0;
  let friend7dSets = 0;

  for (const slot of days7) {
    slot.myVol = Math.round(myBuckets.volByDate.get(slot.date) || 0);
    slot.friendVol = Math.round(friendBuckets.volByDate.get(slot.date) || 0);
    slot.mySets = myBuckets.setsByDate.get(slot.date) || 0;
    slot.friendSets = friendBuckets.setsByDate.get(slot.date) || 0;

    my7dVol += slot.myVol;
    friend7dVol += slot.friendVol;
    my7dSets += slot.mySets;
    friend7dSets += slot.friendSets;
  }

  return {
    lifts: liftComparisons.slice(0, 7),
    days7,
    summary: {
      mySessions: (myState.history || []).length,
      friendSessions: (friendState.history || []).length,
      my7dVol,
      friend7dVol,
      my7dSets,
      friend7dSets
    }
  };
}
