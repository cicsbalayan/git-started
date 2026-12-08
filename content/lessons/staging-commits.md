---
title: Staging and commits with intent
summary: Stage precisely with add -p, write commits that pass git log --oneline's test, and fix mistakes before they exist.
---

## Stage surgically, not wholesale

`git add .` is the blunt instrument. The advanced habit is staging *pieces* of files:

```bash
$ git add -p index.html
@@ -12,6 +12,10 @@ function render() {
+  const items = list.map(renderItem);
Stage this hunk [y,n,q,a,d,s,e,?]?
```

The hunk prompt:

- `y` — stage this hunk
- `n` — skip it
- `s` — **split** it into smaller hunks (the most useful key)
- `e` — manually edit the hunk in your editor
- `q` — quit, leaving staged what you accepted

> `git diff` shows unstaged changes; `git diff --staged` (or `--cached`) shows what is already staged. Running both before every commit is the professional reflex.

## Commit messages that earn their bytes

Follow the industry-standard convention:

```bash
git commit -m "feat(auth): add session expiry check"
```

Rules that scale:

- **Subject line**: imperative mood, ≤ 50 chars, no trailing period. "add X", not "added X" or "adds X".
- **Body** (blank line after subject): *what* and *why*, not *how* — the diff shows how.
- **Conventional Commits prefixes** (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`) let tools generate changelogs and version bumps automatically.

Write the body properly by committing without `-m`, which opens your editor:

```bash
git commit
```

## Commit early, commit small

Two small commits beat one big one: they bisect better, review better, and revert better. A useful rhythm:

1. Make one logical change.
2. `git diff` — read your own work.
3. `git add -p` — stage only that change.
4. `git commit` — describe why.

## Trace a commit's identity

Every commit's hash depends on its content, parents, author, and timestamp. You can prove a commit is reproducibly yours:

```bash
$ git show --stat HEAD | head -5
commit a41ece9a1b2c3d4e5f6...
Author: Jasper <you@example.com>
Date:   Sat Dec 7 14:00:00 2025 +0800

    init
```

> Commits are immutable. "Editing history" never mutates an object — it creates *new* commits and moves refs. This idea powers everything in the next lessons.

:::check
Q: What is the difference between `git diff`, `git diff --staged`, and `git diff HEAD`?
A: worktree vs index; index vs last commit; worktree+index vs last commit (everything not yet committed).
Q: When is `git add -A` wrong?
A: When it sweeps in debug files, secrets, or unrelated WIP. Prefer `git add -p` or explicit paths so each commit stays intentional.
Q: Why write commit subjects in imperative mood?
A: Git itself completes the sentence "this commit will…". "add login form" reads correctly; "added login form" does not.
Q: How do you stage part of a single line's change?
A: `git add -p`, then press `e` to hand-edit the hunk.
:::
