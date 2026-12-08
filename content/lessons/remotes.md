---
title: Remotes: fetch, pull, push without surprises
summary: Track branches, read fetch vs pull, prune dead branches, and push safely with force-with-lease.
---

## Remotes are bookmarks, not sync

A remote is just a name for another repo's URL. `git clone` names yours `origin`:

```bash
git remote -v                     # list remotes
git remote add upstream URL      # add another (e.g. the original repo of a fork)
git remote set-url origin NEW    # change a URL
git remote remove upstream       # drop one
```

> Forks on GitHub: your `origin` is *your* copy; `upstream` is the project you forked from. `gh repo fork` even offers to add it for you. Fetch from upstream, push to origin.

## fetch vs pull — know exactly what you're getting

```bash
git fetch --all --prune   # download new commits + tags, update remote-tracking
                          # branches; NEVER touches your local branches. --prune
                          # deletes stale remote-tracking refs.
git pull                  # fetch + integrate into current branch (merge or rebase)
```

After a fetch, compare before integrating:

```bash
git log main..origin/main          # what's new upstream
git log origin/main..main          # what I have that upstream doesn't
git diff origin/main               # file-level preview
```

Then integrate deliberately: `git merge origin/main` or `git rebase origin/main`. With `pull.rebase true`, plain `git pull` already rebases.

## Tracking branches

A local branch that "tracks" a remote branch gets ahead/behind counts and simple `push`/`pull`:

```bash
git branch -vv                    # see tracking status
git switch -c feature origin/feature   # branch off a remote branch
git push -u origin feature        # push + set tracking ("upstream")
```

With `push.autoSetupRemote true` (set in setup lesson), plain `git push` handles the `-u` for you.

## Pushing safely

```bash
git push                          # current branch to its tracking remote
git push origin feature/search    # explicit
git push --delete origin old-branch   # delete remote branch
git push --tags                   # push tags (plain push doesn't)
```

**Never use bare `--force`.** Use the version that refuses to clobber others' work:

```bash
git push --force-with-lease       # fails if the remote moved since your last fetch
```

> `--force` overwrites the remote unconditionally — it can silently destroy a teammate's pushed commits. `--force-with-lease` only succeeds if the remote is exactly where you last saw it. Make it a reflex: even solo, it protects you from your own races.

## Tags name the important commits

```bash
git tag v1.2.0                        # lightweight
git tag -a v1.2.0 -m "Second release" # annotated (has author, date, message)
git push origin v1.2.0                # push one tag
git push --follow-tags                # push commits AND annotated tags together
git tag -d v1.2.0                     # delete locally
git push --delete origin v1.2.0       # delete on remote
```

:::check
Q: What does `git fetch --prune` do that plain fetch doesn't?
A: Also deletes remote-tracking refs whose branches were deleted on the remote — keeps `git branch -r` truthful.
Q: Why is `--force-with-lease` always preferred over `--force`?
A: It only overwrites if the remote is exactly where your last fetch left it, so a teammate's newer push makes it fail instead of being destroyed.
Q: You cloned a fork. How do you pull in the original project's latest work?
A: `git remote add upstream <original-url>`, then `git fetch upstream` and `git rebase upstream/main`.
Q: Do plain pushes include tags?
A: No. Push tags explicitly (`git push origin v1.2.0`) or set `push.followTags true`.
:::
