// Ctrl-K search across lesson titles, summaries and body text.

import { escHtml } from './md.js';

export function initSearch(flat, bodies) {
  const dialog = document.getElementById('search-dialog');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const btn = document.getElementById('search-btn');
  const closeBtn = document.getElementById('search-close');

  const open = () => {
    dialog.showModal();
    input.value = '';
    render('');
    input.focus();
  };

  btn.addEventListener('click', open);
  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dialog.open ? dialog.close() : open();
    }
  });

  input.addEventListener('input', () => render(input.value));

  function render(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      results.innerHTML = '<div class="empty">Type to search lessons — try “rebase”, “reflog” or “gh pr”.</div>';
      return;
    }
    const hits = [];
    for (const l of flat) {
      const text = bodies.get(l.id) || '';
      const hay = (l.title + ' ' + l.summary + ' ' + text).toLowerCase();
      if (hay.includes(q)) {
        const at = text.toLowerCase().indexOf(q);
        const snippet = at >= 0 ? text.slice(Math.max(0, at - 40), at + 70).replace(/\s+/g, ' ') : l.summary;
        hits.push({ l, snippet });
      }
      if (hits.length >= 12) break;
    }
    results.innerHTML = hits.length
      ? hits.map((h) => `<a class="hit" href="#/lesson/${h.l.id}">
          <span class="t">${escHtml(h.l.title)}</span>
          <span class="s">…${escHtml(h.snippet)}…</span>
        </a>`).join('')
      : '<div class="empty">No matches.</div>';
    results.querySelectorAll('a.hit').forEach((a) =>
      a.addEventListener('click', () => dialog.close()));
  }
}
