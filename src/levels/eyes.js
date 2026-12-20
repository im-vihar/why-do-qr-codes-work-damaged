import { el } from '../lib/dom.js';
import { createQR, drawQR, decodeCanvas, QUIET } from '../lib/qr.js';

const MSG = 'you found it. now try to break me';
const LEVEL = 'H';
const PX = 8;

export function mountEyes(root) {
  const qr = createQR(MSG, LEVEL);
  const n = qr.size;
  const W = (n + QUIET * 2) * PX;

  const canvas = el('canvas', { class: 'qr-canvas', width: W, height: W });
  canvas.style.width = Math.min(W, 360) + 'px';
  canvas.style.height = Math.min(W, 360) + 'px';
  const ctx = canvas.getContext('2d');

  const statusEl = el('span', {});

  // regions: finder patterns (3 corners), timing patterns, data area
  const regions = {
    finderTL: { label: 'Top-left eye', color: 'rgba(239, 68, 68, 0.75)', checked: false },
    finderTR: { label: 'Top-right eye', color: 'rgba(239, 68, 68, 0.75)', checked: false },
    finderBL: { label: 'Bottom-left eye', color: 'rgba(239, 68, 68, 0.75)', checked: false },
    timing: { label: 'Timing strips', color: 'rgba(255, 165, 0, 0.7)', checked: false },
    data: { label: 'Data block (center)', color: 'rgba(28, 25, 23, 0.55)', checked: false },
  };

  function isFinderTL(r, c) { return r < 9 && c < 9; }
  function isFinderTR(r, c) { return r < 9 && c >= n - 8; }
  function isFinderBL(r, c) { return r >= n - 8 && c < 9; }
  function isTiming(r, c) {
    return (r === 6 && c >= 8 && c <= n - 9) || (c === 6 && r >= 8 && r <= n - 9);
  }
  function isDataCenter(r, c) {
    return r >= 9 && r <= n - 9 && c >= 9 && c <= n - 9;
  }

  function redraw() {
    drawQR(ctx, qr.modules, PX);

    // overlay damage for checked regions
    for (const [key, reg] of Object.entries(regions)) {
      if (!reg.checked) continue;
      ctx.fillStyle = reg.color;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          let hit = false;
          if (key === 'finderTL') hit = isFinderTL(r, c);
          else if (key === 'finderTR') hit = isFinderTR(r, c);
          else if (key === 'finderBL') hit = isFinderBL(r, c);
          else if (key === 'timing') hit = isTiming(r, c);
          else if (key === 'data') hit = isDataCenter(r, c);
          if (hit) {
            ctx.fillRect((c + QUIET) * PX, (r + QUIET) * PX, PX, PX);
          }
        }
      }
    }

    // decode check
    const decoded = decodeCanvas(canvas);
    if (decoded) {
      statusEl.className = 'alive';
      statusEl.textContent = 'Alive, it still decodes';
    } else {
      statusEl.className = 'dead';
      statusEl.textContent = 'Dead, it cannot decode';
    }
  }

  redraw();

  const checkboxes = Object.entries(regions).map(([key, reg]) => {
    const cb = el('input', {
      type: 'checkbox',
      onchange: () => {
        reg.checked = cb.checked;
        redraw();
      },
    });
    return el('label', {}, cb, ' Cover ' + reg.label);
  });

  root.append(
    el('p', { class: 'sim-label' }, 'cover a region and see what actually kills it'),
    canvas,
    el('div', { class: 'qr-status' }, statusEl),
    el('div', { class: 'eyes-controls' }, ...checkboxes),
  );
}
