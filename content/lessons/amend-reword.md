---
title: Amend and reword: fixing the last commit
summary: The gentlest history rewrites — patch the most recent commit's files, message, or author in one command.
---

## Amend changes the tip, safely

`git commit --amend` replaces the last commit with a corrected copy. Use it when:

- You forgot a file: stage it, then `git commit --amend --no-edit`
- The message is wrong: `git commit --amend -m "feat: real message"`
- Both: stage files, then `git commit --amend` (opens editor for message)

```bash
$ git commit --amend --no-edit
[main f7a8b9c] feat: add search     # new hash — the old commit is orphaned
 Date: Sat Dec 7 14:00:00 2025 +0800
 2 files changed, 15 insertions(+)
```

> Same golden rule as rebase: amending a *pushed* commit rewrites shared history. If you must, push with `--force-with-lease` and tell your team — but the habit to build is: **amend before pushing, push once, done.**

## Reword without touching files

For messages only, with zero risk of accidentally staging something:

```bash
git commit --amend -m "fix: correct session expiry check"
```

Fix the *author* of the last commit (e.g. you committed with the wrong identity):

```bash
git commit --amend --author="Jasper <jasper@example.com>" --no-edit
git commit --amend --reset-author --no-edit    # or stamp your current config
```

## The empty-commit trick

Sometimes you want a commit with no changes — a marker, a CI retrigger, a convention anchor:

```bash
git commit --allow-empty -m "chore: trigger CI rerun"
```

## When amend isn't enough

Amend only reaches the last commit. For anything deeper — messages, ordering, splitting, deleting commits — that's interactive rebase's territory:

- last commit → `--amend`
- last N commits → `git rebase -i HEAD~N`
- everything since it diverged from main → `git rebase -i main`

:::check
Q: You committed, then noticed a debug console.log. Fastest fix?
A: Delete the line, `git add -p` (or add the file), then `git commit --amend --no-edit`.
Q: What happens to the old commit after amend?
A: Nothing destructive — it becomes unreachable from any ref but still exists in the object database, recoverable via reflog for ~90 days.
Q: How do you fix a typo in the message of the 3rd-to-last commit?
A: `git rebase -i HEAD~3`, change `pick` to `reword` on that line.
Q: You amended a pushed commit. Now what?
A: `git push --force-with-lease` (safer than `--force` — it refuses if someone else pushed meanwhile), and coordinate with anyone who already pulled.
:::
