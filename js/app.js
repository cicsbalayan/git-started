// Boot: load every lesson, then route between home, lesson and progress views.

import { sections } from '../content/course.js';
import { parseLesson } from './md.js';
import { store, courseProgress } from './store.js';
import { renderSidebar, updateSidebar, setActive, initMobileMenu } from './sidebar.js';
import { initSearch } from './search.js';

const main = document.getElementById('main');

async function loadCourse() {
  const ids = sections.flatMap((s) => s.lessons);
  const texts = await Promise.all(
    ids.map((id) =>
      fetch(`content/lessons/${id}.md`)
        .then((r) => (r.ok ? r.text() : null))
        .catch(() => null),
    ),
  );
  const flat = [];
  const bodies = new Map();
  let n = 0;
  for (const sec of sections) {
    for (const id of sec.lessons) {
      const text = texts[n++];
      const parsed = text ? parseLesson(text) : { meta: { title: id, summary: '(missing)' }, html: '<p>Lesson file not found.</p>' };
      flat.push({
        id,
        section: sec.title,
        title: parsed.meta.title || id,
        summary: parsed.meta.summary || '',
        num: flat.length + 1,
      });
      if (text) bodies.set(id, text);
    }
  }
  return { flat, bodies };
}

function renderHome(flat) {
  const p = courseProgress(flat);
  const groups = sections.map((sec, gi) => `
    <section class="home-section">
      <h2>${gi + 1}. ${sec.title} — <span class="muted">${sec.blurb}</span></h2>
      <div class="lesson-grid">
        ${sec.lessons.map((id) => {
          const l = flat.find((x) => x.id === id);
          const done = store.has(id) ? '<div class="done">✓ done</div>' : '';
          return `<a class="lesson-card" href="#/lesson/${id}">
            <h3><span class="num">${String(l.num).padStart(2, '0')}</span>${l.title}</h3>
            <p>${l.summary}</p>${done}
          </a>`;
        }).join('')}
      </div>
    </section>`).join('');

  main.innerHTML = `
    <div class="hero">
      <h1><span class="dollar">$</span> git-started</h1>
      <p>An advanced, terminal-driven course for <strong>git</strong> and the
      <strong>GitHub CLI</strong>. Learn what git actually stores, how to rewrite
      history safely, and how to run your whole GitHub workflow — repos, PRs,
      issues, releases — without ever opening the web UI.</p>
      <div class="cta-row">
        <a class="btn primary" href="#/lesson/setup">Start with setup →</a>
        <a class="btn" href="#/progress">Your progress</a>
        <span class="progress-pill">${p.done}/${p.total} lessons · ${p.pct}%</span>
      </div>
    </div>
    ${groups}`;
}

function renderLesson(flat, id) {
  const idx = flat.findIndex((l) => l.id === id);
  if (idx === -1) { main.innerHTML = '<div class="boot">Lesson not found.</div>'; return; }
  const l = flat[idx];
  const prev = flat[idx - 1];
  const next = flat[idx + 1];
  const body = window.__lessonBodies.get(id) || '';
  const parsed = parseLesson(body);

  main.innerHTML = `
    <article class="lesson">
      <div class="crumbs"><a href="#/">home</a> / ${l.section} / <span>${l.title.toLowerCase().replace(/\s+/g, '-')}</span></div>
      <h1>${l.title}</h1>
      <p class="summary">${l.summary}</p>
      ${parsed.html}
      <div class="mark-done">
        <button id="mark-done" class="${store.has(id) ? 'done' : ''}">
          ${store.has(id) ? '✓ Completed — click to unmark' : 'Mark as complete'}
        </button>
      </div>
      <nav class="pager">
        ${prev ? `<a href="#/lesson/${prev.id}"><span class="dir">← previous</span><span class="name">${prev.title}</span></a>` : '<span></span>'}
        ${next ? `<a class="next" href="#/lesson/${next.id}"><span class="dir">next →</span><span class="name">${next.title}</span></a>` : '<span></span>'}
      </nav>
    </article>`;

  document.getElementById('mark-done').addEventListener('click', () => {
    store.toggle(id);
    renderLesson(window.__flat, id);
    updateSidebar();
  });

  main.querySelectorAll('.copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pre = btn.closest('.code').querySelector('pre');
      navigator.clipboard.writeText(pre.textContent).then(() => {
        btn.textContent = 'copied!';
        setTimeout(() => { btn.textContent = 'copy'; }, 1200);
      });
    });
  });

  setActive(id);
  window.scrollTo(0, 0);
}

function renderProgress(flat) {
  const p = courseProgress(flat);
  main.innerHTML = `
    <div class="progress-view">
      <h1>Progress</h1>
      <div class="bar"><div style="width:${p.pct}%"></div></div>
      <div class="stat">${p.done} of ${p.total} lessons complete (${p.pct}%)</div>
      <ul>
        ${flat.map((l) => `<li class="${store.has(l.id) ? 'done' : ''}">
          <span class="dot"></span>
          <a href="#/lesson/${l.id}">${String(l.num).padStart(2, '0')} — ${l.title}</a>
        </li>`).join('')}
      </ul>
      <button class="reset" id="reset-progress">Reset progress</button>
    </div>`;
  document.getElementById('reset-progress').addEventListener('click', () => {
    if (confirm('Reset all progress?')) {
      store.clear();
      renderProgress(window.__flat);
      updateSidebar();
    }
  });
}

function route(flat) {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/lesson\/([\w-]+)/);
  updateSidebar();
  if (m) renderLesson(flat, m[1]);
  else if (hash === '#/progress') { renderProgress(flat); setActive(null); }
  else { renderHome(flat); setActive(null); }
}

initMobileMenu();

// Theme toggle: dark (default) <-> light.
document.getElementById('theme-btn').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  localStorage.setItem('gs-theme', next);
});

loadCourse().then(({ flat, bodies }) => {
  window.__flat = flat;
  window.__lessonBodies = bodies;
  renderSidebar(flat);
  initSearch(flat, bodies);
  window.addEventListener('hashchange', () => route(flat));
  route(flat);
});
