import { el } from '../lib/dom.js';

// Section 1: one prediction, not a quiz set. Pick an answer, get the
// feedback and the level table, then guess again if you want.
export function mountGuess(root) {
  const options = [5, 15, 30, 50];
  const answer = 30;
  let picked = null;
  let revealed = false;

  const msg = el('p', { class: 'guess-result', 'aria-live': 'polite' });
  const revealBox = el('div');
  const restart = el(
    'button',
    {
      type: 'button',
      class: 'btn-secondary',
      hidden: true,
      onclick: () => reset(),
    },
    'guess again',
  );

  const btns = options.map((pct) => {
    const b = el(
      'button',
      {
        type: 'button',
        class: 'btn-secondary',
        onclick: () => {
          if (revealed) return;
          picked = pct;
          reveal();
        },
      },
      pct + '%',
    );
    return b;
  });

  function reveal() {
    if (revealed) return;
    revealed = true;

    const levels = [
      { name: 'L', pct: 7 },
      { name: 'M', pct: 15 },
      { name: 'Q', pct: 25 },
      { name: 'H', pct: 30 },
    ];

    // Lock the options in. The pick stays marked, and so does the
    // closest answer, so it is clear what the feedback is about.
    btns.forEach((b, i) => {
      b.disabled = true;
      b.classList.toggle('selected', options[i] === picked);
      b.classList.toggle('correct', options[i] === answer);
    });

    const close = picked <= 15 ? 'close' : picked <= 30 ? 'right on' : 'generous';
    msg.textContent = `You guessed ${picked}%. That's ${close}. The QR code above uses level H, which survives about 30% damage.`;

    const table = el(
      'div',
      { style: 'margin-top: 12px; font-size: 15px;' },
      ...levels.map((l) =>
        el(
          'div',
          { style: 'display: flex; gap: 10px; align-items: center; margin: 4px 0;' },
          el('span', { style: 'font-weight: bold; width: 30px;' }, l.name),
          el('div', {
            style: `height: 12px; width: ${l.pct * 3}px; background: ${l.name === 'H' ? '#ef4444' : '#78716c'}; border-radius: 2px;`,
          }),
          el('span', { class: 'muted' }, '~' + l.pct + '% recoverable'),
        ),
      ),
    );

    revealBox.replaceChildren(table);
    restart.hidden = false;
  }

  function reset() {
    picked = null;
    revealed = false;
    msg.textContent = '';
    revealBox.replaceChildren();
    restart.hidden = true;
    btns.forEach((b) => {
      b.disabled = false;
      b.classList.remove('selected', 'correct');
    });
  }

  root.append(
    el('p', { class: 'muted', style: 'margin-bottom: 4px;' }, 'What percent can you destroy and still scan it?'),
    el('div', { class: 'guess-options' }, ...btns),
    msg,
    revealBox,
    restart,
  );
}
