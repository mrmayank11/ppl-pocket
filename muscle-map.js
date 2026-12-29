/** Load muscle-heatmap.svg and apply coverage colours to [data-muscle] shapes. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PPLMuscleMap = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const NEUTRAL = '#7a8380';
  const SRC = './muscle-heatmap.svg';

  /** SVG slug → app muscle id (muscle-volume GROUPS). */
  const SLUG_TO_ID = {
    'side-delts': 'side_delts',
    'rear-delts': 'rear_delts',
    'lower-back': 'upper_back',
    obliques: 'abs',
  };

  let rootEl = null;
  let loadPromise = null;

  function appId(slug) {
    if (!slug) return '';
    const s = String(slug).trim();
    if (SLUG_TO_ID[s]) return SLUG_TO_ID[s];
    return s.replace(/-/g, '_');
  }

  function applyColors(svg, colorById) {
    svg.querySelectorAll('[data-muscle]').forEach((el) => {
      const id = appId(el.getAttribute('data-muscle'));
      el.setAttribute('data-muscle', id);
      el.setAttribute('fill', colorById[id] || NEUTRAL);
      el.classList.add('mc-poly');
      if (!el.hasAttribute('role')) {
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
      }
    });
    svg.classList.add('mc-heatmap-svg');
    svg.removeAttribute('width');
  }

  function preload() {
    if (rootEl) return Promise.resolve(rootEl);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(SRC)
      .then((r) => {
        if (!r.ok) throw new Error('muscle-heatmap.svg');
        return r.text();
      })
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const svg = doc.querySelector('svg');
        if (!svg) throw new Error('invalid muscle svg');
        rootEl = document.importNode(svg, true);
        return rootEl;
      });
    return loadPromise;
  }

  function isReady() {
    return !!rootEl;
  }

  /** Returns outer HTML of a coloured clone (call after preload). */
  function render(colorById) {
    if (!rootEl) return '';
    const svg = rootEl.cloneNode(true);
    applyColors(svg, colorById || {});
    return svg.outerHTML;
  }

  return { preload, isReady, render, applyColors, appId, NEUTRAL, SRC };
});