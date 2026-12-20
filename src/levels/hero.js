import { el } from '../lib/dom.js';
import { createQR, drawQR, decodeCanvas, damagePercent, QUIET } from '../lib/qr.js';

const MSG = 'you found it. now try to break me';
const LEVEL = 'H';
const PX = 10;

export function mountHero(root) {
  const qr = createQR(MSG, LEVEL);
  const n = qr.size;
  const W = (n + QUIET * 2) * PX;

  const canvas = el('canvas', { class: 'qr-canvas', width: W, height: W });
  canvas.style.width = Math.min(W, 400) + 'px';
  canvas.style.height = Math.min(W, 400) + 'px';

  const ctx = canvas.getContext('2d');
  drawQR(ctx, qr.modules, PX);

  // save original pixel data for damage comparison
  const originalData = ctx.getImageData(0, 0, W, W).data.slice();

  const statusLabel = el('span', {}, '');
  const decodedLabel = el('span', { class: 'qr-decoded' }, '');
  const barFill = el('span');
  const bar = el('div', { class: 'damage-bar' }, barFill);
  const pctLabel = el('span', {}, '0%');

  function update() {
    const pct = damagePercent(canvas, originalData, qr.modules, PX);
    const decoded = decodeCanvas(canvas);
    barFill.style.width = Math.round(pct * 100) + '%';
    pctLabel.textContent = Math.round(pct * 100) + '% damaged';
    const livePct = document.getElementById('hero-damage');
    const liveNote = document.getElementById('hero-damage-note');
    if (livePct) livePct.textContent = Math.round(pct * 100) + '%';
    if (liveNote) {
      liveNote.textContent = !decoded
        ? 'That killed it. Reset and try a smaller scribble.'
        : pct > 0
          ? 'Still scans, somehow.'
          : 'Go on, scribble on it.';
    }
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

  update();

  // painting
  let painting = false;
  const BRUSH = PX * 2.5;

  function paint(x, y) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const cx = (x - rect.left) * sx;
    const cy = (y - rect.top) * sy;
    ctx.fillStyle = '#ef4444';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(cx, cy, BRUSH, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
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
    if (painting) {
      painting = false;
      update();
    }
  }

  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);

  function reset() {
    drawQR(ctx, qr.modules, PX);
    update();
  }

  root.append(
    el('p', { class: 'sim-label' }, 'scribble on me, I can take it'),
    canvas,
    el('div', { class: 'qr-status' },
      statusLabel,
      bar,
      pctLabel,
    ),
    el('div', { class: 'qr-status' }, decodedLabel),
    el('div', { class: 'qr-actions' },
      el('button', { class: 'btn-secondary', onclick: reset }, 'reset, no judgement'),
    ),
  );

  // expose for guess section
  root._heroReset = reset;
  root._heroPct = () => damagePercent(canvas, originalData, qr.modules, PX);
}
