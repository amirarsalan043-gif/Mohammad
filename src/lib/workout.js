// Pure workout & progression math helpers

export const DAY_META_EN = {
  warmup: { short: 'WARM', label: 'Warm-Up', title: '8-Min Spine-Safe Warm-Up', focus: 'Hip mobility, deep core brace & 90-90 decompression' },
  day1: { short: 'D1', label: 'Chest+Tri', title: 'Chest & Triceps', focus: 'Upper/mid chest hypertrophy & triceps — zero bench arch' },
  day2: { short: 'D2', label: 'Shld+Abs', title: 'Shoulders & Abs', focus: '3D delts + anti-extension boxer core' },
  day3: { short: 'D3', label: 'Back+Bi', title: 'Back & Biceps', focus: 'Wide lats, thick mid-back & biceps — 100% supported' },
  day4: { short: 'D4', label: 'Leg Day', title: 'Leg Day', focus: 'Quads, glutes, hamstrings & calves — zero spinal load' }
};

export function toEnDigits(val) {
  return String(val ?? '')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/٫/g, '.');
}

export function parseNum(val, fallback = 0) {
  const n = parseFloat(toEnDigits(val).replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
}

export function roundHalf(num) {
  return Math.round(num * 2) / 2;
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getSetCount(ex, customSetCounts) {
  return customSetCounts?.[ex.id] || ex.sets || 3;
}

export function getDefaultWeight(ex, lastSession, todayPain) {
  const prevSets = lastSession?.[ex.id]?.sets;
  let base = prevSets?.[0]?.w ? parseNum(prevSets[0].w, ex.defaultWeight || 0) : (ex.defaultWeight || 0);
  // Pain Guard auto-deload: -15% when back pain is 4+
  if (todayPain >= 4 && base > 0) {
    base = roundHalf(base * 0.85);
  }
  return base;
}

export function getSetRows(ex, state) {
  const count = getSetCount(ex, state.customSetCounts);
  const savedLogs = state.setLogs?.[ex.id] || [];
  const savedDone = state.completedSets?.[ex.id] || [];
  const prevSets = state.lastSession?.[ex.id]?.sets || [];
  const defW = getDefaultWeight(ex, state.lastSession, state.todayPain);
  const defR = ex.minReps || ex.workSeconds || 10;

  return Array.from({ length: count }, (_, i) => {
    const prev = prevSets[i];
    const log = savedLogs[i];
    return {
      index: i,
      w: log?.w !== undefined ? log.w : (defW > 0 ? String(defW) : ''),
      r: log?.r !== undefined ? log.r : String(defR),
      done: Boolean(savedDone[i]),
      prevText: prev ? `${prev.w || 0}×${prev.r || 0}` : '—'
    };
  });
}

export function calcEst1RM(weight, reps) {
  const w = parseNum(weight, 0);
  const r = parseNum(reps, 0);
  if (w <= 0 || r <= 0) return 0;
  if (r === 1) return Math.round(w);
  return Math.round(w * (1 + r / 30));
}

export function canLevelUp(ex, rows, todayPain) {
  if (todayPain >= 4 || ex.timed || !ex.maxReps || !ex.stepKg) return false;
  if (!rows.length) return false;
  return rows.every((row) => row.done && parseNum(row.r, 0) >= ex.maxReps && parseNum(row.w, 0) > 0);
}

export function resolveExercise(ex, swappedExercises) {
  const altId = swappedExercises?.[ex.id];
  if (!altId || !ex.alternatives?.length) return ex;
  const alt = ex.alternatives.find((a) => a.id === altId);
  if (!alt) return ex;
  return {
    ...alt,
    originalId: ex.id,
    originalName: ex.nameEn,
    alternatives: ex.alternatives,
    superset: ex.superset
  };
}

export function getResolvedDayExercises(day, state) {
  const excluded = new Set(state.excludedExercises?.[day.id] || []);
  const kept = day.exercises
    .filter((ex) => !excluded.has(ex.id))
    .map((ex) => resolveExercise(ex, state.swappedExercises));
  return kept.length > 0 ? kept : [resolveExercise(day.exercises[0], state.swappedExercises)];
}

export function calcDayStats(day, state) {
  let totalSets = 0;
  let doneSets = 0;
  let totalVolume = 0;
  const exercises = getResolvedDayExercises(day, state);

  for (const ex of exercises) {
    const rows = getSetRows(ex, state);
    totalSets += rows.length;
    for (const row of rows) {
      if (row.done) {
        doneSets += 1;
        if (!ex.timed) {
          totalVolume += parseNum(row.w, 0) * parseNum(row.r, 0);
        }
      }
    }
  }

  return {
    totalSets,
    doneSets,
    totalVolume: Math.round(totalVolume),
    pct: totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0
  };
}

export function calcMacros(weightKg, heightCm, age) {
  const w = Math.max(40, parseNum(weightKg, 98));
  const h = Math.max(140, parseNum(heightCm, 191));
  const a = Math.max(16, parseNum(age, 26));
  // Mifflin-St Jeor (male) with moderate-active multiplier (5 gym days)
  const bmr = 10 * w + 6.25 * h - 5 * a + 5;
  const tdee = Math.round(bmr * 1.55);
  const cutKcal = Math.max(1700, tdee - 550);
  const proteinG = Math.round(Math.max(150, Math.min(200, w * 1.7)));
  const fatG = Math.round((cutKcal * 0.25) / 9);
  const carbsG = Math.max(80, Math.round((cutKcal - proteinG * 4 - fatG * 9) / 4));
  return { tdee, cutKcal, proteinG, fatG, carbsG };
}
