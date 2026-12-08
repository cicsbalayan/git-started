---
title: Cherry-pick and recovery drills
summary: Rescue specific commits across branches, rebuild a repo from a bare remote, and rehearse disasters before they happen.
---

## Cherry-pick: surgical commit transplants

Copy one commit (a hotfix, a lost change on a deleted branch) onto wherever it's needed:

```bash
git cherry-pick 5e4f3a2            # apply + commit onto current branch
git cherry-pick --no-commit 5e4f3a2   # apply to index/worktree only
git cherry-pick -x 5e4f3a2         # add "(cherry picked from hash)" to the message
git cherry-pick --continue         # after resolving conflicts
git cherry-pick --abort
```

Typical rescue: a fix was committed to the wrong branch.

```bash
git switch main
git cherry-pick 5e4f3a2            # transplant from feature branch
git switch feature
git rebase --onto main 5e4f3a2 feature  # and remove it from the old branch
```

## Drill 1: "I committed to the wrong branch"

```bash
# changes are on main, they belong on feature:
git branch feature                 # mark where they should go
git reset --hard HEAD~3            # main: remove the 3 commits (reflog has them)
git switch feature
git cherry-pick main@{1}~2..main@{1}   # or cherry-pick the hashes from reflog
```

The pattern is always: **reflog to locate, cherry-pick or branch to rescue.**

## Drill 2: "I deleted a branch with unmerged work"

```bash
$ git branch -D feature/wip
Deleted branch feature/wip (was f3a2b1c).
$ git reflog                       # find f3a2b1c
$ git switch -c feature/wip f3a2b1c
```

`-D` deletes the label, never the commits. Anything you did within the reflog window (~90 days default) is recoverable.

## Drill 3: "The remote is my only copy"

If your laptop dies but you pushed, everything reconstructs from the bare-ish remote copy:

```bash
gh repo clone you/project          # that's it — commits, branches, tags return
```

Notice what does *not* survive: stashes, reflog, hooks, unpushed commits. Which is the argument for `git push` early and often, even to a WIP branch.

## Drill 4: "Detached HEAD — what just happened"

```bash
$ git checkout a41ece9
You are in 'detached HEAD' state...
```

HEAD points at a commit directly instead of a branch. Commits you make now are orphaned when you switch away — unless you anchor them first:

```bash
git switch -c rescue-branch        # keep the work before leaving
# or, if you already switched away:
git reflog                         # find the hash, branch from it
```

> Detached HEAD is *normal* during bisect and when inspecting old commits. It's only dangerous if you commit and wander off without a branch.

## The mindset

Advanced git users aren't careful because they fear git — they're fast *because* they've drilled recovery. Reflog + cherry-pick + branch-from-hash recover nearly every mistake. Rehearse on a scratch repo until "oh no" becomes "one command".

:::check
Q: Commit landed on main that belongs on a feature branch. Recover?
A: Note the hash (`git rev-parse HEAD`), `git reset --hard HEAD~1` on main, switch to feature, `git cherry-pick <hash>`.
Q: Is a hard-deleted branch gone forever?
A: No — the commits remain reachable via reflog (~90 days). `git switch -c name <hash>` resurrects it.
Q: Why does detached HEAD matter?
A: New commits aren't anchored to a branch and become unreachable when you switch. Anchor with `git switch -c` before moving on.
Q: What does `-x` on cherry-pick add?
A: A provenance line "(cherry picked from …)" so reviewers can trace where the commit came from.
:::
