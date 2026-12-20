import { el } from '../lib/dom.js';
import { createQR, drawQR, QUIET } from '../lib/qr.js';

const MSG = 'nothing is free';

const LEVELS = [
  { code: 'L', name: 'L (Low)', recovery: '~7%' },
  { code: 'M', name: 'M (Medium)', recovery: '~15%' },
  { code: 'Q', name: 'Q (Quartile)', recovery: '~25%' },
  { code: 'H', name: 'H (High)', recovery: '~30%' },
];

export function mountTradeoff(root) {
  const PX = 5;

  const list = el('div', { class: 'tradeoff-list' });

  for (const lv of LEVELS) {
    const qr = createQR(MSG, lv.code);
    const n = qr.size;
    const W = (n + QUIET * 2) * PX;

    const canvas = el('canvas', { width: W, height: W });
    canvas.style.width = Math.min(W, 130) + 'px';
    canvas.style.height = Math.min(W, 130) + 'px';
    canvas.style.imageRendering = 'pixelated';

    const ctx = canvas.getContext('2d');
    drawQR(ctx, qr.modules, PX);

    const row = el('div', { class: 'tradeoff-row' + (lv.code === 'H' ? ' is-h' : '') },
      canvas,
      el('div', {},
        el('p', { class: 'level-label' }, lv.name),
        el('p', { class: 'level-info' }, n + ' x ' + n + ' modules, version ' + qr.version + '.'),
        el('p', { class: 'level-info' }, 'Recovers ' + lv.recovery + ' damage.'),
      ),
    );

    list.append(row);
  }

  root.append(
    el('p', { class: 'muted small', style: 'margin-bottom: 8px;' },
      'Same message ("' + MSG + '") at all four error correction levels:',
    ),
    list,
  );
}
