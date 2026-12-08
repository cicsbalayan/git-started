---
title: Reading history like an expert
summary: log pickaxe, shortstat, blame -w, ref-aware ranges and graph views — find any change in seconds.
---

## The log flags that matter

```bash
# The one-liner graph you'll use daily:
git log --oneline --graph --all --decorate
```

```bash
* f3a2b1c (HEAD -> main) feat: add search
* 9c8d7e6 refactor: split router
| * 5e4f3a2 (feature/api) feat: api layer
|/
* 1a2b3c4 init
```

High-value filters:

```bash
git log -p file.js          # the actual diffs, per commit
git log --stat              # which files changed, how much
git log --author="Jasper"   # by author
git log --since="2 weeks"   # by date
git log -S "renderItem"     # PICKAXE: commits that add/remove this string
git log -L 10,30:app.js     # evolution of specific lines
```

> The **pickaxe** (`-S`) is the single most under-used tool in git. "When did this function get deleted?" → `git log -S "renderItem" --oneline`. Done. No web UI search required.

## Diff like a reviewer

```bash
git diff                          # unstaged
git diff --staged                 # staged
git diff main..feature/api       # between branches
git diff main...feature/api      # since the branches diverged (what a PR shows)
git diff --stat main..feature    # summary only
git diff --word-diff             # inline word-level changes
```

> Two-dot vs three-dot range: `A..B` = commits in B but not A. `A...B` = changes on B since the common ancestor. PRs use three-dot. Knowing this explains why your local diff sometimes "looks bigger" than the PR.

## Blame, but smarter

```bash
$ git blame -w -L 40,50 -- index.html
a41ece9 (Jasper 2025-12-07 14:00)   <div id="app">
9c8d7e6 (Jasper 2025-12-07 15:30)     <h1>git started</h1>
```

- `-w` — ignore whitespace-only churn (always use it)
- `-L 40,50` — restrict to line range
- `--` — separator before paths

Follow a line across renames and refactors:

```bash
git log --follow -p -- src/app.js
```

## Who wrote what, aggregated

```bash
git shortlog -sn -- main        # commit counts per author
git shortlog -sne -- main       # + emails, grouped
```

:::check
Q: When did this string exist in the codebase, and which commit removed it?
A: `git log -S "theString" --oneline` — the pickaxe finds commits where the count of the string changed.
Q: Your blame shows a teammate as author of every line. Why?
A: A formatting or import-reorder commit rewrote the lines. Use `git blame -w` and skip-to-next-hunk navigation, or `git log --follow` to see real ownership.
Q: Difference between `git diff main..feature` and `main...feature`?
A: Two-dot compares the tip of each branch. Three-dot compares feature against the common ancestor — the same view a GitHub PR shows.
Q: How do you see the history of one function as it moved between files?
A: `git log -L :functionName:file.js` (or line ranges), combined with `--follow` for renames.
:::
