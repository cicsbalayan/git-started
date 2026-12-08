// Sidebar: grouped lesson list with completion ticks.

import { sections } from '../content/course.js';
import { store } from './store.js';

export function renderSidebar(flat) {
  const nav = document.getElementById('sidebar');
  let n = 0;
  nav.innerHTML = sections.map((sec) => `
    <div class="side-group">
      <div class="side-title">${sec.title}</div>
      ${sec.lessons.map((id) => {
        const l = flat.find((x) => x.id === id);
        n++;
        return `<a href="#/lesson/${id}" data-lesson="${id}">
          <span class="num">${String(n).padStart(2, '0')}</span>
          <span class="name">${l ? l.title : id}</span>
          <span class="tick" data-tick="${id}" aria-hidden="true"></span>
        </a>`;
      }).join('')}
    </div>`).join('');
}

export function updateSidebar() {
  document.querySelectorAll('[data-tick]').forEach((el) => {
    const id = el.dataset.tick;
    el.textContent = store.has(id) ? '\u2713' : '';
    el.classList.toggle('on', store.has(id));
  });
}

export function setActive(id) {
  document.querySelectorAll('.sidebar a[data-lesson]').forEach((a) => {
    a.classList.toggle('active', a.dataset.lesson === id);
  });
}

export function initMobileMenu() {
  const btn = document.getElementById('menu-btn');
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const close = () => {
    sidebar.classList.remove('open');
    scrim.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    scrim.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  });
  scrim.addEventListener('click', close);
  sidebar.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
}
