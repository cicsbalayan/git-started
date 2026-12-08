---
title: Rebase: linear history on purpose
summary: Replay commits onto a new base, keep feature branches current, and never lose the old branch.
---

## What rebase actually does

`git rebase main` on a feature branch:

1. Finds the commits unique to your branch.
2. Temporarily removes them.
3. Replays them, one by one, on top of main.
4. Moves the branch label to the last replayed commit.

History becomes linear — as if you'd started the feature *after* main's latest work. The old commits aren't deleted; they're simply orphaned (reflog can still reach them).

## The daily pattern

```bash
git switch feature/search
git fetch origin
git rebase origin/main
# resolve conflicts per commit, then:
git rebase --continue     # or --skip / --abort
```

This replaces the merge-commit churn of `git pull` on feature branches. Combined with `pull.rebase true` from setup, your whole workflow stays linear.

> Golden rule: **never rebase commits you've pushed and others may have built on.** Rebase rewrites hashes; collaborators' clones diverge and everyone's confused. Rebase private/local work freely.

## Interactive rebase is the power tool

```bash
git rebase -i HEAD~4          # edit the last 4 commits
```

Your editor opens with a todo list — *oldest first*:

```
pick 1a2b3c4 feat: add search
pick 9c8d7e6 fix typo
pick 5e4f3a2 wip
pick f3a2b1c wip 2
```

Commands per line:

- `pick` — keep as-is
- `reword` — change the message
- `edit` — pause to amend files
- `squash` / `fixup` — fold into the previous commit (fixup discards the message)
- `drop` — delete the commit
- Reorder lines — reorder commits

Classic use: turn a week of WIP into 3 clean commits before opening a PR.

## Autosquash: instant fixups

```bash
git commit --fixup 1a2b3c4          # "fixup! feat: add search"
git rebase -i --autosquash main     # git positions it automatically
```

Even shorter — never touch the todo list at all:

```bash
git rebase --autosquash --autostash main
```

## Cherry-pick: one commit, please

```bash
git cherry-pick 5e4f3a2        # copy one commit onto the current branch
git cherry-pick A..B           # a range (excludes A)
git cherry-pick -x 5e4f3a2     # appends "(cherry picked from...)" for traceability
```

:::check
Q: Feature branch has 12 messy commits. Prepare it for PR review how?
A: `git rebase -i main`, squash the WIP commits with `fixup`, `reword` the survivors, then `git push --force-with-lease`.
Q: Rebase or merge when updating a feature branch with main?
A: Rebase keeps history linear and the PR diff clean. Merge is fine on long-lived shared branches where rewriting is unsafe.
Q: What does `git rebase --abort` guarantee?
A: The exact pre-rebase state — branch label and working tree restored. It is always safe to bail out.
Q: Why does `--fixup` beat editing the todo list manually?
A: Git matches the commit by its subject line and slots it in the right place — no counting, no typos in the todo file.
:::
