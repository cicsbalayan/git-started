---
title: Hooks and automation
summary: Run checks before commits land, and write hooks that keep history clean — locally, with plain shell.
---

## What hooks are

Hooks are plain scripts in `.git/hooks/` that git runs at fixed moments. Name them right, make them executable, done — no plugins needed:

- `pre-commit` — runs before the commit is created; non-zero exit aborts it
- `commit-msg` — validates or rewrites the message
- `pre-push` — last gate before leaving the machine
- `post-merge`, `post-checkout` — e.g. reinstall deps after switching branches

> Hooks are **not versioned** with the repo. Teams share them by committing them to a tracked path and symlinking, or via a bootstrap step. Locally, start with the folder that's already there — the `.sample` files are readable examples.

## A pre-commit that earns its keep

`.git/hooks/pre-commit`:

```bash
#!/bin/sh
# Block commits containing debug leftovers.
if git diff --cached | grep -qE 'console\.log|debugger|TODO: REMOVE'; then
  echo "✗ console.log / debugger found in staged changes" >&2
  exit 1
fi
```

```bash
chmod +x .git/hooks/pre-commit
```

Read it carefully: `git diff --cached` is exactly the staged content — the same trick from the staging lesson, now guarding the door.

## A commit-msg enforcer

`.git/hooks/commit-msg` — reject subjects that are too long or not imperative-friendly:

```bash
#!/bin/sh
first_line=$(head -1 "$1")
if [ ${#first_line} -gt 72 ]; then
  echo "✗ Subject line exceeds 72 chars: '$first_line'" >&2
  exit 1
fi
```

## A pre-push sanity gate

```bash
#!/bin/sh
# Run the test suite before anything leaves the machine.
npm test --silent || {
  echo "✗ tests failed; push aborted" >&2
  exit 1
}
```

> `pre-push` reads stdin for the refs being pushed — useful for checking only the pushed range. Keep it fast: a 5-minute suite on every push gets bypassed (`--no-verify`) and then it protects nothing.

## The escape hatch

Every pre-hook can be bypassed:

```bash
git commit --no-verify        # skip pre-commit and commit-msg
git push --no-verify          # skip pre-push
```

That's by design — hooks assist a disciplined human, they don't police one. Rules that must be *enforced* (CI checks, branch protection) belong server-side, and you manage those with `gh api`.

:::check
Q: Where do hooks live, and are they shared by clone?
A: `.git/hooks/` — and no, they're local only. Share them via a tracked file plus a symlink/bootstrap.
Q: How does a hook abort a commit?
A: Exit with a non-zero status; git stops the operation and prints your script's output.
Q: Why check `git diff --cached` in pre-commit, not `git diff`?
A: The commit is created from the *staged* snapshot. Unstaged worktree changes aren't part of it.
Q: How do you bypass a hook in an emergency?
A: `--no-verify` on the commit/push. If you need it often, the hook is too slow or too strict.
:::
