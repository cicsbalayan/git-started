// Progress state, persisted in localStorage.

const KEY = 'gs-progress';

function load() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); }
  catch { return new Set(); }
}

export const store = {
  done: load(),
  has(id) { return this.done.has(id); },
  toggle(id) {
    this.done.has(id) ? this.done.delete(id) : this.done.add(id);
    this.save();
  },
  save() {
    localStorage.setItem(KEY, JSON.stringify([...this.done]));
  },
  clear() {
    this.done.clear();
    this.save();
  },
};

export function courseProgress(lessons) {
  const done = lessons.filter((l) => store.has(l.id)).length;
  return { done, total: lessons.length, pct: Math.round((done / lessons.length) * 100) };
}
