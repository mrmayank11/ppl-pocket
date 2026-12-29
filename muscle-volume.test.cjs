const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const M = require('./muscle-volume.js');

const PLAN = {
  'Push A': [
    { name: 'Flat barbell bench press', sets: 3 },
    { name: 'Incline dumbbell press', sets: 3 },
  ],
};

const complete = (s) => s.done;

describe('muscle volume', () => {
  it('counts primary and secondary sets', () => {
    const sessions = {
      '2026-01-05|Push A': {
        date: '2026-01-05',
        workout: 'Push A',
        exercises: [
          {
            sets: [
              { done: true },
              { done: true },
              { done: true },
            ],
          },
          { sets: [] },
        ],
      },
    };
    const stats = M.computePeriodStats(sessions, PLAN, '2026-01-01', '2026-01-10', complete);
    assert.equal(stats.chest.direct, 3);
    assert.equal(stats.triceps.indirect, 1.5);
    assert.equal(stats.chest.effective, 3);
  });

  it('colors heat by coverage', () => {
    assert.equal(M.heatColor(0), '#7a8380');
    assert.equal(M.heatColor(100), '#3d8f58');
    assert.equal(M.heatColor(80), '#6da67f');
  });
});