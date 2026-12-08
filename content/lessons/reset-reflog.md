---
title: reset, reflog, and time travel
summary: Undo commits three ways, understand what reset really moves, and recover "lost" work from the reflog.
---

## The three flavors of reset

`git reset` moves the current branch label (and optionally your index/worktree). The flavor decides *how much* it undoes:

```bash
git reset --soft HEAD~1    # move branch only — commit + changes stay staged
git reset HEAD~1           # (mixed, default) also unstage — changes stay in worktree
git reset --hard HEAD~1    # also wipe worktree — changes GONE (reflog saves you)
```

Visual: `--soft` rewinds the branch, `--mixed` also rewinds the index, `--hard` also rewinds the working tree.

Everyday translations:

- "Commit message was garbage" → `reset --soft HEAD~1`, recommit.
- "Committed too much, want to split it" → `reset HEAD~1`, re-stage pieces with `add -p`.
- "Last commit ruined everything" → `reset --hard HEAD~1` (deliberately).

> `git restore --staged file` unstages a file without touching history — the modern, safer spelling of `git reset HEAD <file>`. Use restore for files, reset for commits.

## Reflog: the safety net under everything

Every time HEAD moves, git writes it down. This log is your undo stack:

```bash
$ git reflog
f7a8b9c HEAD@{0}: commit: feat: add search
a41ece9 HEAD@{1}: rebase (finish): returning to refs/heads/main
7d2e9b4 HEAD@{2}: reset: moving to HEAD~2
```

Recovered work — no matter what you did to it:

```bash
git reset --hard HEAD@{2}          # restore branch to that state
git checkout -b rescue f7a8b9c     # or branch from it
```

> "Deleted" commits live in the object database for **~90 days** before garbage collection. Almost nothing in git is truly lost. The exception: `--hard` changes that were never staged or committed — those files never entered git's world.

## Clean the worktree deliberately

Untracked files (new files git isn't watching) are invisible to reset. Handle them explicitly:

```bash
git clean -nd          # DRY RUN: list what would be deleted — always start here
git clean -fd          # actually delete untracked files/dirs
git clean -fdi         # interactive: confirm each
```

## Reverting shared history

`reset` rewrites history — fine locally, forbidden on shared branches. To undo a *pushed* commit, create an inverse commit:

```bash
git revert f7a8b9c        # new commit that undoes it
git revert HEAD~2..HEAD   # revert a range, one commit each
```

Rule of thumb: **private branch → reset. Pushed/shared → revert.**

:::check
Q: You ran `git reset --hard HEAD~1` by mistake. Get the commit back?
A: `git reflog`, find the pre-reset entry, `git reset --hard HEAD@{1}`. The commit was never deleted — only the label moved.
Q: Difference between reset and revert?
A: reset moves branch labels (rewrites history); revert appends an inverse commit (preserves history). Use revert on anything pushed.
Q: What does `git reset --soft HEAD~1` leave where?
A: Branch moved back one commit; the changes sit in the index, ready to re-commit — the fastest "redo the commit message" path.
Q: Why does reset --hard not touch untracked files?
A: reset only manages tracked paths. Untracked files need `git clean` (use `-n` first to preview).
:::
