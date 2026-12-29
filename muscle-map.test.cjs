const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const M = require('./muscle-map.js');

describe('muscle map', () => {
  it('maps svg slugs to app muscle ids', () => {
    assert.equal(M.appId('chest'), 'chest');
    assert.equal(M.appId('side-delts'), 'side_delts');
    assert.equal(M.appId('upper_back'), 'upper_back');
    assert.equal(M.appId('lower-back'), 'upper_back');
    assert.equal(M.appId('obliques'), 'abs');
  });
});