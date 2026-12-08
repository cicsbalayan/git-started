---
title: Branching and merging
summary: Branches are labels on a DAG. Master merge types, resolve conflicts calmly, and delete branches without ceremony.
---

## Branch mechanics take 30 seconds

```bash
git switch -c feature/search     # create + switch (modern syntax)
git switch main                  # switch back
git branch -d feature/search     # delete after merge
git branch -m old-name new-name  # rename
git branch -a                    # list all, including remotes
```

> `git switch` / `git restore` (since git 2.23) each do *half* of the old overloaded `git checkout`: switch changes branches, restore discards file changes. Prefer them — checkout still works, but is ambiguous.

## Two kinds of merge

```bash
git switch main
git merge feature/search
```

- **Fast-forward** — main has no new commits, so git just slides the label forward. Linear history, no merge commit.
- **Three-way** — both branches diverged; git creates a merge commit with two parents, reconciling both snapshots.

Force a merge commit when you want the branch to remain visible in history:

```bash
git merge --no-ff feature/search
```

## Conflicts: read them, don't fear them

A conflict means both sides touched the same lines. Git marks the battleground:

```
<<<<<<< HEAD
const limit = 100;
=======
const limit = 50;
>>>>>>> feature/search
```

Resolve three ways:

- **By hand** — edit, keep what's correct, remove markers, `git add <file>`.
- **Take a side** — `git checkout --ours <file>` or `--theirs <file>`, then add.
- **Abort and rethink** — `git merge --abort` restores the pre-merge state. Always available, never a failure.

Useful during a conflicted merge:

```bash
git status          # lists unmerged files
git diff            # shows conflict markers in context
git log --merge     # commits from both sides touching the file
git mergetool       # if you configured a GUI/diff tool
```

> During a merge (or rebase), `--ours`/`--theirs` mean different things: in a merge, ours = the branch you're on. During a rebase, ours = the branch being rebased *onto* — the most common confusion in git. Verify with `git log --merge`.

## Delete fearlessly

Merged branches are just stale labels — deleting loses nothing:

```bash
git branch --merged main        # safe to delete
git branch --no-merged main     # keep these
git branch -d feature/search    # refuses if unmerged (a safety net)
git branch -D feature/wip       # force — actually discards unmerged work
```

:::check
Q: When does a merge produce a merge commit?
A: Only when both branches have diverged. If main hasn't moved, git fast-forwards unless you pass `--no-ff`.
Q: During a rebase conflict, which side is "ours"?
A: The branch you're rebasing *onto* (usually main) — counterintuitive, and the #1 source of wrongly-resolved conflicts.
Q: How do you undo a conflicted merge entirely?
A: `git merge --abort` — returns your repo to the exact pre-merge state.
Q: What does `git branch --merged main` show?
A: Every branch fully contained in main — all safe to delete with `-d`.
:::
