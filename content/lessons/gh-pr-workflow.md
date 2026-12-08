---
title: The full PR workflow in the terminal
summary: Branch, push, open, review, check, merge — one feature, zero browser tabs.
---

## The complete loop

```bash
# 1. Branch and work
git switch -c feat/search
# ...edit, commit...

# 2. Push (autoSetupRemote makes this one command)
git push

# 3. Open the PR against main — gh detects the pushed branch
gh pr create --fill
```

`--fill` pre-fills the title/body from your commits. Write something richer with flags:

```bash
gh pr create \
  --title "feat: add search" \
  --body "Closes #12. Filter lessons client-side." \
  --base main --head feat/search \
  --reviewer JasperRosales \
  --draft
```

> `Closes #12` in the body auto-links and auto-closes the issue on merge. `--draft` opens a PR that can't be merged until marked ready — good for CI-early feedback.

## Living with the PR

```bash
gh pr list --state open
gh pr view                       # current branch's PR
gh pr view 42 --comments
gh pr checks 42                  # CI status
gh pr status                     # PRs involving you: authored, requested, mentioned
gh pr ready 42                   # draft → ready
```

**Check out a PR's branch locally — even if it lives on someone else's fork:**

```bash
gh pr checkout 42                # creates a local branch from the PR
```

This is the command that removes the most browser friction: review code and run it locally with one line.

## Review and comment from the terminal

```bash
gh pr review 42 --approve -b "LGTM"
gh pr review 42 --request-changes -b "Please split the last commit"
gh pr comment 42 -b "CI looks flaky, rerunning"
gh pr edit 42 --add-label backend
```

## Merge — and delete the branch after

```bash
gh pr merge 42 --squash --delete-branch
```

Strategies, matching GitHub's UI options:

- `--merge` — merge commit (preserves all branch commits)
- `--squash` — one commit on main (clean history; the PR becomes one unit)
- `--rebase` — replay commits onto main, linear

`--delete-branch` removes the remote branch *and* your local one, switching you back to main. The entire close-out, one command.

## The cycle, compressed

Once fluent, a whole feature iteration is:

```bash
git switch -c fix/session-expiry
# work, commit
git push
gh pr create --fill
gh pr merge --squash --delete-branch
```

:::check
Q: Push a branch and open a PR in minimal keystrokes?
A: `git push` then `gh pr create --fill` — gh infers base/head from the pushed branch.
Q: How do you run someone's PR locally?
A: `gh pr checkout 42` — works across forks, no manual remote adding.
Q: Why squash-merge feature branches into main?
A: The branch's WIP commits collapse into one meaningful commit; main stays linear and every PR is one revertable unit.
Q: What does `gh pr merge --delete-branch` clean up?
A: The remote branch, your local branch, and it checks you out back to the base branch.
:::
