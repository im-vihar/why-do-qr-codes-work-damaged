import { el } from '../lib/dom.js';

/**
 * Simple Reed-Solomon-ish demo: a row of data values with parity checks.
 * Delete values and watch them get rebuilt from the checks.
 *
 * We use a toy version: data values + 2 parity values (sum mod 256, weighted sum mod 256).
 * Can recover up to 2 missing values from 2 parity checks.
 * For the demo we keep it at 1-erasure recovery to stay simple.
 */

export function mountSpare(root) {
  const DATA_COUNT = 5;
  const PARITY_COUNT = 2;
  const TOTAL = DATA_COUNT + PARITY_COUNT;

  let original = [42, 17, 88, 3, 65];
  let deleted = new Set();
  let rebuilt = new Set();

  // parity: sum and weighted sum mod 256
  function computeParity(vals) {
    let sum = 0, wsum = 0;
    for (let i = 0; i < DATA_COUNT; i++) {
      sum = (sum + vals[i]) & 0xff;
      wsum = (wsum + vals[i] * (i + 1)) & 0xff;
    }
    return [sum, wsum];
  }

  const parities = computeParity(original);
  const allValues = [...original, ...parities];

  const msg = el('p', { class: 'checksum-msg' }, 'Tap a data cell to delete it. The check values will rebuild it, watch.');

  function rebuildOne() {
    // find which data index is deleted
    const missing = [...deleted];
    if (missing.length === 0) return;
    if (missing.length === 1 && missing[0] < DATA_COUNT) {
      // recover from sum parity
      const idx = missing[0];
      let partialSum = 0;
      for (let i = 0; i < DATA_COUNT; i++) {
        if (i !== idx) partialSum = (partialSum + original[i]) & 0xff;
      }
      const recovered = (parities[0] - partialSum + 256) & 0xff;
      return { idx, val: recovered };
    }
    return null;
  }

  function render() {
    cellsContainer.innerHTML = '';
    labelsContainer.innerHTML = '';
    rebuilt.clear();

    // try rebuild
    const recovery = deleted.size === 1 ? rebuildOne() : null;
    if (recovery) rebuilt.add(recovery.idx);

    for (let i = 0; i < TOTAL; i++) {
      const isCheck = i >= DATA_COUNT;
      const isDel = deleted.has(i);
      const isRebuilt = rebuilt.has(i);
      const val = isRebuilt ? recovery.val : allValues[i];

      let cls = 'checksum-cell';
      if (isCheck) cls += ' check';
      if (isDel && !isRebuilt) cls += ' deleted';
      if (isRebuilt) cls += ' rebuilt';

      const cell = el('div', {
        class: cls,
        onclick: () => {
          if (isCheck) return; // don't delete parity
          if (deleted.has(i)) {
            deleted.delete(i);
          } else if (deleted.size < PARITY_COUNT) {
            deleted.add(i);
          }
          render();
        },
      }, isDel && !isRebuilt ? '?' : String(val));

      cellsContainer.append(cell);

      const label = el('div', { class: 'checksum-label' },
        isCheck ? (i === DATA_COUNT ? 'sum' : 'w.sum') : 'd' + (i + 1),
      );
      labelsContainer.append(label);
    }

    if (deleted.size === 0) {
      msg.textContent = 'Tap a data cell to delete it. The check values will rebuild it, watch.';
      msg.className = 'checksum-msg';
    } else if (recovery) {
      msg.textContent = `Recovered d${recovery.idx + 1} = ${recovery.val} from the sum check. One parity value is enough to fix one missing number.`;
      msg.className = 'checksum-msg ok';
    } else if (deleted.size >= PARITY_COUNT) {
      msg.textContent = `${deleted.size} values deleted. With ${PARITY_COUNT} parity checks, we can only recover up to ${PARITY_COUNT}. That's the limit.`;
      msg.className = 'checksum-msg';
    }
  }

  const cellsContainer = el('div', { class: 'checksum-row' });
  const labelsContainer = el('div', { class: 'checksum-row' });

  render();

  const randomBtn = el('button', {
    class: 'btn-secondary',
    onclick: () => {
      original = Array.from({ length: DATA_COUNT }, () => Math.floor(Math.random() * 100));
      const p = computeParity(original);
      parities[0] = p[0]; parities[1] = p[1];
      for (let i = 0; i < DATA_COUNT; i++) allValues[i] = original[i];
      allValues[DATA_COUNT] = p[0]; allValues[DATA_COUNT + 1] = p[1];
      deleted.clear();
      render();
    },
  }, 'new numbers, please');

  const resetBtn = el('button', {
    class: 'btn-secondary',
    onclick: () => { deleted.clear(); render(); },
  }, 'reset, no judgement');

  root.append(
    el('p', { class: 'sim-label' }, 'data first, then the check values on the right'),
    cellsContainer,
    labelsContainer,
    msg,
    el('div', { class: 'qr-actions' }, randomBtn, resetBtn),
    el('p', { class: 'muted small', style: 'margin-top: 12px;' },
      'A real QR code uses Reed-Solomon over GF(256), which can correct many more errors. The idea is the same: extra check values carry enough information to rebuild what goes missing.',
    ),
  );
}
