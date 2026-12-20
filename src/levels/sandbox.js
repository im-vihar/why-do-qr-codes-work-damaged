import { el } from '../lib/dom.js';
import { createQR, drawQR, decodeCanvas, damagePercent, QUIET } from '../lib/qr.js';

export function mountSandbox(root) {
  let currentMsg = 'scan me with your phone';
  let currentLevel = 'H';
  let PX = 8;
  let qr, n, W, originalData;

  const canvas = el('canvas', { class: 'qr-canvas' });
  const ctx = () => canvas.getContext('2d');

  const statusLabel = el('span');
  const decodedLabel = el('span', { class: 'qr-decoded' });
  const barFill = el('span');
  const bar = el('div', { class: 'damage-bar' }, barFill);
  const pctLabel = el('span', {}, '0%');

  function generate() {
    try {
      qr = createQR(currentMsg, currentLevel);
    } catch (e) {
      statusLabel.className = 'dead';
      statusLabel.textContent = 'Message too long for this level';
      return;
    }
    n = qr.size;
    // scale PX so canvas isn't too big or too small
    PX = Math.max(3, Math.min(10, Math.floor(360 / (n + QUIET * 2))));
    W = (n + QUIET * 2) * PX;
    canvas.width = W;
    canvas.height = W;
    canvas.style.width = Math.min(W, 400) + 'px';
    canvas.style.height = Math.min(W, 400) + 'px';
    drawQR(ctx(), qr.modules, PX);
    originalData = ctx().getImageData(0, 0, W, W).data.slice();
    update();
  }

  function update() {
    if (!qr) return;
    const pct = damagePercent(canvas, originalData, qr.modules, PX);
    const decoded = decodeCanvas(canvas);
    barFill.style.width = Math.round(pct * 100) + '%';
    pctLabel.textContent = Math.round(pct * 100) + '% damaged';
    if (decoded) {
      statusLabel.className = 'alive';
      statusLabel.textContent = 'Alive';
      decodedLabel.textContent = decoded;
    } else {
      statusLabel.className = 'dead';
      statusLabel.textContent = 'Dead';
      decodedLabel.textContent = '';
    }
  }

  // painting
  let painting = false;
  function paint(x, y) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const cx = (x - rect.left) * sx;
    const cy = (y - rect.top) * sy;
    const c = ctx();
    c.fillStyle = '#ef4444';
    c.globalAlpha = 0.85;
    c.beginPath();
    c.arc(cx, cy, PX * 2, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }

  function onDown(e) {
    e.preventDefault();
    painting = true;
    const t = e.touches ? e.touches[0] : e;
    paint(t.clientX, t.clientY);
  }
  function onMove(e) {
    if (!painting) return;
    e.preventDefault();
    const t = e.touches ? e.touches[0] : e;
    paint(t.clientX, t.clientY);
    update();
  }
  function onUp() {
    if (painting) { painting = false; update(); }
  }

  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);

  // controls
  const textInput = el('input', {
    type: 'text',
    value: currentMsg,
    placeholder: 'your message here',
    oninput: (e) => {
      currentMsg = e.target.value || 'hello';
      generate();
    },
  });

  const levelSelect = el('select', {
    onchange: (e) => {
      currentLevel = e.target.value;
      generate();
    },
  },
    el('option', { value: 'L' }, 'Level L (~7%)'),
    el('option', { value: 'M' }, 'Level M (~15%)'),
    el('option', { value: 'Q' }, 'Level Q (~25%)'),
    el('option', { value: 'H', selected: true }, 'Level H (~30%)'),
  );

  const resetBtn = el('button', { class: 'btn-secondary', onclick: generate }, 'reset, no judgement');

  root.append(
    el('div', { class: 'sandbox-input' }, textInput, levelSelect, resetBtn),
    el('p', { class: 'sim-label' }, 'your code, damage it however you like'),
    canvas,
    el('div', { class: 'qr-status' }, statusLabel, bar, pctLabel),
    el('div', { class: 'qr-status' }, decodedLabel),
  );

  generate();
}
