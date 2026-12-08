---
title: git bisect: find the bug in O(log n)
summary: Binary-search your history to pinpoint the exact commit that broke everything — and let a script do the walking.
---

## The problem it solves

"This worked last week. Which commit broke it?" Checking out candidates by hand is slow. `git bisect` binary-searches: ~1000 commits → ~10 steps.

## The manual loop

```bash
git bisect start
git bisect bad                  # current HEAD is broken
git bisect good v1.2.0          # this tag/commit was fine

# git checks out the midpoint; test it, then:
git bisect bad                  # or: git bisect good
# repeat — git narrows the range each time

git bisect reset                # return to where you started, always
```

```bash
$ git bisect good
Bisecting: 3 revisions left to test after this (roughly 2 steps)
[7d2e9b4] refactor: split router
```

> When bisect lands on a merge, plain bisection gets vague. `git bisect start --first-parent` walks only the main line — usually what you want.

## The automated loop: bisect run

If you can *test* the bug mechanically, git plays both sides:

```bash
git bisect start HEAD v1.2.0
git bisect run npm test
# git checks out, runs npm test, marks good/bad by exit code,
# loops until it prints the culprit:
#   <hash> is the first bad commit
git bisect reset
```

Exit codes: `0` = good, non-zero = bad, `125` = "skip this commit" (e.g. the build is broken for unrelated reasons).

The test command is anything runnable — a one-liner works too:

```bash
git bisect run sh -c '! grep -q "renderBug" src/app.js'
```

## Shortcuts worth memorizing

```bash
git bisect start HEAD HEAD~10       # bad = now, good = 10 commits back
git bisect log > bisect.log         # save the session (replayable: bisect replay)
git bisect skip                     # commit won't build? skip it
```

:::check
Q: 500 commits between good and bad. How many test steps does bisect need?
A: About 9 — binary search halves the range each step (log₂500 ≈ 9).
Q: When is `git bisect run` useful?
A: Whenever a command can detect the bug by exit code — a test suite, a build, a grep. Git automates the entire search.
Q: What must you always run at the end of a session?
A: `git bisect reset` — it returns your HEAD to the original branch.
Q: A middle commit doesn't compile. What now?
A: `git bisect skip` (or exit code 125 under `run`) — bisect continues around it.
:::
