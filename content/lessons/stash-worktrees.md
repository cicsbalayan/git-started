---
title: Stash and worktrees: juggling context switches
summary: Park half-finished work, or run two branches side by side in separate folders — without a second clone.
---

## Stash: the shelf for WIP

You're mid-change when an urgent fix lands. Park everything (tracked changes, staged, untracked with `-u`):

```bash
git stash -u                     # -u includes untracked files
git stash push -m "search WIP"   # named stashes are findable stashes
```

Come back and pop:

```bash
git stash list                   # stash@{0} newest first
git stash pop                    # apply + remove newest
git stash pop stash@{2}          # a specific one
git stash apply                  # apply but KEEP in list
git stash drop stash@{1}         # discard one
git stash clear                  # nuke all
```

Stash is a stack with real commits underneath — each stash is a commit object, so even dropped stashes sit in the reflog for a while.

> Stashes don't travel and don't merge well across branches. They're for *hours*, not days. For anything longer, commit to a WIP branch instead.

## Partial stash

Only some changes are worth parking:

```bash
git stash push -p                # choose hunks, like add -p
git stash push -m css-only -- css/   # stash specific paths only
```

And pull a single file out of a stash:

```bash
git checkout stash@{0} -- index.html
```

## Worktrees: two branches, one repo

A **worktree** checks out a second branch into another folder — same object database, same remotes, no re-clone:

```bash
git worktree add ../hotfix hotfix-main     # new dir, new branch
git worktree add ../review origin/main     # dir for reviewing a PR locally
git worktree list
git worktree remove ../hotfix
```

```bash
$ git worktree list
/home/asper/projects/git-started       a41ece9 [main]
/home/asper/projects/hotfix            7d2e9b4 [hotfix-main]
```

Why this beats stashing:

- Build/run tests on `main` while your feature stays open in the editor — no stash round-trips.
- Review a PR without abandoning local work.
- Long-running tests on one branch, coding on the other, simultaneously.

> Same rules as clones apply inside each worktree: one branch checked out per folder, commits land in the shared object store, `git fetch` in either updates both.

## The decision

- **Minutes, same branch** → `git stash -u`
- **Hours, might switch branches** → WIP commit on a branch
- **Parallel contexts, active simultaneously** → `git worktree add`

:::check
Q: Stash or WIP branch for something you'll return to next week?
A: WIP branch. Stashes are local, unpushed, unnamed by default and easy to forget — branches survive pushes, fetches and time.
Q: How do you test main while your feature branch is checked out, without stashing?
A: `git worktree add ../main-check main` — main gets its own folder, your feature stays untouched.
Q: Does `git stash -u` include untracked files?
A: Yes — plain `git stash` ignores them, which surprises many. `-u` (or `--include-untracked`) grabs them too.
Q: Are stashes shared when you push?
A: No. Stashes exist only in your local repo. Anything that must be shared must be a commit on a branch.
:::
