const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Cal = require('./calendar.js');

const count = (s) => s.n || 0;

describe('calendar day status', () => {
  it('future dates are neutral', () => {
    assert.equal(Cal.dayStatus('2099-01-01', '2026-01-01', [], count), 'future');
  });

  it('past empty dates are grey', () => {
    assert.equal(Cal.dayStatus('2020-01-01', '2026-01-01', [], count), 'empty');
  });

  it('finished session is completed', () => {
    assert.equal(
      Cal.dayStatus('2025-06-01', '2026-01-01', [{ finished: true, n: 10, workout: 'Push A' }], count),
      'completed'
    );
  });

  it('in-progress session is partial', () => {
    assert.equal(
      Cal.dayStatus('2025-06-01', '2026-01-01', [{ finished: false, n: 3, workout: 'Push A' }], count),
      'partial'
    );
  });

  it('lists multiple sessions per date', () => {
    const list = Cal.sessionsOnDate(
      {
        '2025-06-01|Push A': { date: '2025-06-01', workout: 'Push A' },
        '2025-06-01|Pull B': { date: '2025-06-01', workout: 'Pull B' },
      },
      '2025-06-01'
    );
    assert.equal(list.length, 2);
  });
});