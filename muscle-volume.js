/**
 * Muscle group volume from completed working sets (history is source of truth).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PPLMuscle = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const GROUPS = [
    { id: 'chest', label: 'Chest', views: ['front'] },
    { id: 'upper_chest', label: 'Upper chest', views: ['front'] },
    { id: 'front_delts', label: 'Front delts', views: ['front'] },
    { id: 'side_delts', label: 'Side delts', views: ['front'] },
    { id: 'biceps', label: 'Biceps', views: ['front'] },
    { id: 'forearms', label: 'Forearms', views: ['front'] },
    { id: 'abs', label: 'Abs', views: ['front'] },
    { id: 'quads', label: 'Quads', views: ['front'] },
    { id: 'calves', label: 'Calves', views: ['front'] },
    { id: 'rear_delts', label: 'Rear delts', views: ['back'] },
    { id: 'traps', label: 'Traps', views: ['back'] },
    { id: 'lats', label: 'Lats', views: ['back'] },
    { id: 'upper_back', label: 'Upper back', views: ['back'] },
    { id: 'triceps', label: 'Triceps', views: ['back'] },
    { id: 'hamstrings', label: 'Hamstrings', views: ['back'] },
    { id: 'glutes', label: 'Glutes', views: ['back'] },
    { id: 'brachialis', label: 'Brachialis', views: ['front'] },
  ];

  /** Exercise name → primary / secondary muscle group ids */
  const EXERCISE_MUSCLES = {
    'Flat barbell bench press': { primary: ['chest'], secondary: ['triceps', 'front_delts'] },
    'Incline dumbbell press': { primary: ['upper_chest'], secondary: ['chest', 'front_delts'] },
    'Pec deck fly': { primary: ['chest'], secondary: [] },
    'Cable lateral raise': { primary: ['side_delts'], secondary: [] },
    'Overhead cable extension': { primary: ['triceps'], secondary: [] },
    'Lat pulldown': { primary: ['lats'], secondary: ['biceps'] },
    'Chest-supported row': { primary: ['upper_back'], secondary: ['lats', 'biceps'] },
    'Single-arm cable row': { primary: ['lats'], secondary: ['biceps'] },
    'Reverse pec deck': { primary: ['rear_delts'], secondary: [] },
    'Incline dumbbell curl': { primary: ['biceps'], secondary: [] },
    'Hammer curl': { primary: ['brachialis'], secondary: ['biceps', 'forearms'] },
    'Barbell squat': { primary: ['quads'], secondary: ['glutes'] },
    'Leg press': { primary: ['quads'], secondary: ['glutes'] },
    'Seated leg curl': { primary: ['hamstrings'], secondary: [] },
    'Leg extension': { primary: ['quads'], secondary: [] },
    'Standing calf raise': { primary: ['calves'], secondary: [] },
    'Cable crunch': { primary: ['abs'], secondary: [] },
    'Seated dumbbell shoulder press': { primary: ['front_delts'], secondary: ['triceps'] },
    'Machine chest press': { primary: ['chest'], secondary: ['triceps'] },
    'Dumbbell lateral raise': { primary: ['side_delts'], secondary: [] },
    'Rope pushdown': { primary: ['triceps'], secondary: [] },
    'Pull-ups / assisted pull-ups': { primary: ['lats'], secondary: ['biceps'] },
    'Wide-grip seated cable row': { primary: ['upper_back'], secondary: ['lats', 'biceps'] },
    'Straight-arm pulldown': { primary: ['lats'], secondary: [] },
    'Rear delt cable fly': { primary: ['rear_delts'], secondary: [] },
    'Preacher curl': { primary: ['biceps'], secondary: [] },
    'Dumbbell shrugs': { primary: ['traps'], secondary: [] },
    'Romanian deadlift': { primary: ['hamstrings'], secondary: ['glutes'] },
    'Bulgarian split squat': { primary: ['quads'], secondary: ['glutes'] },
    'Lying leg curl': { primary: ['hamstrings'], secondary: [] },
    'Hip thrust': { primary: ['glutes'], secondary: ['hamstrings'] },
    'Seated calf raise': { primary: ['calves'], secondary: [] },
    'Hanging knee raise': { primary: ['abs'], secondary: [] },
  };

  function parseLocal(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function formatLocal(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDays(dateStr, days) {
    const d = parseLocal(dateStr);
    d.setDate(d.getDate() + days);
    return formatLocal(d);
  }

  function mondayOfWeek(dateStr) {
    const d = parseLocal(dateStr);
    const dow = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dow);
    return formatLocal(d);
  }

  function compareDate(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
  }

  function periodRange(filter, todayStr) {
    const mon = mondayOfWeek(todayStr);
    if (filter === 'this') return { start: mon, end: todayStr, weeks: 1 };
    if (filter === 'last') return { start: addDays(mon, -7), end: addDays(mon, -1), weeks: 1 };
    return { start: addDays(mon, -21), end: todayStr, weeks: 4 };
  }

  function emptyStats() {
    const stats = {};
    GROUPS.forEach((g) => {
      stats[g.id] = {
        direct: 0,
        indirect: 0,
        effective: 0,
        sessions: 0,
        lastDate: null,
        exercises: {},
      };
    });
    return stats;
  }

  function mappingForExercise(exerciseName) {
    return EXERCISE_MUSCLES[exerciseName] || { primary: [], secondary: [] };
  }

  function addSetToMuscle(stats, muscleId, amount, meta, kind) {
    if (!stats[muscleId]) return;
    if (kind === 'primary') stats[muscleId].direct += amount;
    else stats[muscleId].indirect += amount;
    stats[muscleId].effective += amount;
    const ex = meta.exerciseName;
    stats[muscleId].exercises[ex] = (stats[muscleId].exercises[ex] || 0) + amount;
    if (!stats[muscleId].lastDate || compareDate(meta.date, stats[muscleId].lastDate) > 0) {
      stats[muscleId].lastDate = meta.date;
    }
  }

  function computePeriodStats(sessions, plan, start, end, isCompleteSet) {
    const stats = emptyStats();
    const sessionHits = {};

    Object.values(sessions || {}).forEach((session) => {
      if (!session || !session.date || compareDate(session.date, start) < 0 || compareDate(session.date, end) > 0) return;
      if (!plan[session.workout]) return;

      plan[session.workout].forEach((exDef, i) => {
        const exSession = session.exercises[i];
        if (!exSession) return;
        const done = exSession.sets.filter((s, j) => j < exDef.sets && isCompleteSet(s)).length;
        if (!done) return;

        const map = mappingForExercise(exDef.name);
        const meta = { date: session.date, exerciseName: exDef.name };

        map.primary.forEach((m) => {
          addSetToMuscle(stats, m, done, meta, 'primary');
          sessionHits[m] = (sessionHits[m] || new Set());
          sessionHits[m].add(session.date + '|' + session.workout);
        });
        map.secondary.forEach((m) => {
          addSetToMuscle(stats, m, done * 0.5, meta, 'secondary');
          sessionHits[m] = (sessionHits[m] || new Set());
          sessionHits[m].add(session.date + '|' + session.workout);
        });
      });
    });

    GROUPS.forEach((g) => {
      stats[g.id].sessions = sessionHits[g.id] ? sessionHits[g.id].size : 0;
    });

    return stats;
  }

  function defaultWeeklyTargets(plan) {
    const direct = {};
    const effective = {};
    GROUPS.forEach((g) => {
      direct[g.id] = 0;
      effective[g.id] = 0;
    });

    Object.values(plan).forEach((exercises) => {
      exercises.forEach((ex) => {
        const map = mappingForExercise(ex.name);
        const sets = ex.sets;
        map.primary.forEach((m) => {
          direct[m] = (direct[m] || 0) + sets;
          effective[m] = (effective[m] || 0) + sets;
        });
        map.secondary.forEach((m) => {
          effective[m] = (effective[m] || 0) + sets * 0.5;
        });
      });
    });

    return { direct, effective };
  }

  function mergeTargets(custom, defaults) {
    const direct = { ...defaults.direct };
    const effective = { ...defaults.effective };
    if (custom?.direct) Object.assign(direct, custom.direct);
    if (custom?.effective) Object.assign(effective, custom.effective);
    return { direct, effective };
  }

  function coveragePct(done, target) {
    if (!target || target <= 0) return done > 0 ? 100 : 0;
    return (done / target) * 100;
  }

  function heatColor(pct) {
    if (pct <= 0) return '#7a8380';
    if (pct >= 100) return '#3d8f58';
    if (pct >= 75) return '#6da67f';
    if (pct >= 50) return '#c9a84a';
    return '#d97a52';
  }

  function heatLegend() {
    return [
      { color: '#3d8f58', label: 'Target reached' },
      { color: '#6da67f', label: '75–99%' },
      { color: '#c9a84a', label: '50–74%' },
      { color: '#d97a52', label: 'Below 50%' },
      { color: '#7a8380', label: 'Not trained' },
    ];
  }

  function weeklyHistory(sessions, plan, muscleId, todayStr, isCompleteSet, weeksBack) {
    const out = [];
    let mon = mondayOfWeek(todayStr);
    for (let w = 0; w < weeksBack; w++) {
      const start = mon;
      const end = addDays(mon, 6);
      const st = computePeriodStats(sessions, plan, start, end, isCompleteSet);
      out.unshift({
        weekMonday: start,
        direct: st[muscleId]?.direct || 0,
        indirect: st[muscleId]?.indirect || 0,
        effective: st[muscleId]?.effective || 0,
      });
      mon = addDays(mon, -7);
    }
    return out;
  }

  function summarize(stats, targets, weeks) {
    const rows = GROUPS.map((g) => {
      const s = stats[g.id];
      const directTarget = (targets.direct[g.id] || 0) * weeks;
      const effectiveTarget = (targets.effective[g.id] || 0) * weeks;
      const directPct = coveragePct(s.direct, directTarget);
      const effectivePct = coveragePct(s.effective, effectiveTarget);
      return {
        id: g.id,
        label: g.label,
        views: g.views,
        ...s,
        directTarget,
        effectiveTarget,
        directPct,
        effectivePct,
        heatPct: effectivePct,
        color: heatColor(effectivePct),
      };
    });
    return rows;
  }

  return {
    GROUPS,
    EXERCISE_MUSCLES,
    periodRange,
    computePeriodStats,
    defaultWeeklyTargets,
    mergeTargets,
    summarize,
    heatColor,
    heatLegend,
    weeklyHistory,
    mondayOfWeek,
    addDays,
  };
});