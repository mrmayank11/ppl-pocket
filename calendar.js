/**
 * Monthly calendar helpers — derived only from logged sessions (no schedule).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PPLCalendar = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function compareDate(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
  }

  /** @returns {'completed'|'partial'|'inactive'} */
  function sessionState(session, countSets) {
    const n = countSets(session);
    if (n <= 0 && !session.finished) return 'inactive';
    if (session.finished) return 'completed';
    return 'partial';
  }

  function sessionsOnDate(sessions, dateStr) {
    return Object.values(sessions || {})
      .filter((s) => s && s.date === dateStr && s.workout)
      .sort((a, b) => String(a.workout).localeCompare(String(b.workout)));
  }

  /**
   * Cell status for calendar visualization.
   * @returns {'future'|'empty'|'completed'|'partial'}
   */
  function dayStatus(dateStr, today, daySessions, countSets) {
    if (compareDate(dateStr, today) > 0) return 'future';
    const active = daySessions.filter((s) => countSets(s) > 0 || s.finished);
    if (!active.length) return 'empty';
    const states = active.map((s) => sessionState(s, countSets));
    if (states.every((x) => x === 'completed')) return 'completed';
    return 'partial';
  }

  function statusColors() {
    return {
      completed: { bg: '#243528', border: '#3d9a56', label: 'Completed' },
      partial: { bg: '#2e2a20', border: '#c9a227', label: 'Partial' },
      empty: { bg: '#1f2a24', border: '#34443a', label: 'No workout' },
      future: { bg: '#171e19', border: '#2a332e', label: 'Future' },
    };
  }

  function monthMatrix(year, month) {
    const dim = new Date(year, month + 1, 0).getDate();
    const first = new Date(year, month, 1);
    const pad = (first.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < pad; i++) cells.push(null);
    for (let d = 1; d <= dim; d++) {
      cells.push(
        `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      );
    }
    while (cells.length % 7) cells.push(null);
    return cells;
  }

  return {
    compareDate,
    sessionState,
    sessionsOnDate,
    dayStatus,
    statusColors,
    monthMatrix,
  };
});