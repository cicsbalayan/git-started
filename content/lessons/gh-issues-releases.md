---
title: Issues, labels and releases from the CLI
summary: Triage issues, manage labels and milestones, cut releases with notes and assets — all without the web UI.
---

## Issues: create, list, view, close

```bash
gh issue create --title "Terminal scrolls on mobile" \
  --body "Steps: open on phone, type 30 chars. Expected: wrap. Got: overflow."

gh issue list --state open --limit 10
gh issue list --label bug --assignee @me
gh issue view 12 --comments
gh issue close 12 --comment "Fixed by #34"
gh issue reopen 12
gh issue edit 12 --add-label bug,priority:high --milestone "v1.0"
gh issue develop 12          # create + link a branch for the issue
```

> `gh issue develop` is the modern replacement for the "Create a branch" button on an issue page: it makes a branch named after the issue and links them, so merging the PR closes the issue and shows the reference everywhere.

## The issue → branch → PR chain

This is the terminal-native loop the web UI makes tedious:

```bash
gh issue develop 12 --checkout    # branch + link + switch to it
# ...work, commit...
git push
gh pr create --fill               # gh links the issue automatically
gh pr merge --squash --delete-branch
# issue #12 closes itself because the PR body says "Closes #12"
```

## Labels and milestones

```bash
gh label list
gh label create "priority:critical" --color d73a4a --description "Drop everything"
gh label edit bug --name "defect" --color b60205
gh label delete "wontfix"

gh api repos/OWNER/REPO/milestones -f title="v1.0"   # milestones via the API
```

## Releases: tags with a changelog

```bash
gh release create v1.2.0 --generate-notes
```

- `--generate-notes` — builds release notes from merged PRs since the last release (conventional-commit titles shine here)
- `--notes "..."` — write your own
- `--notes-start-tag v1.1.0` — control the range

Attach build artifacts in the same command:

```bash
gh release create v1.2.0 dist/app.zip dist/app.sha256 --generate-notes
gh release list
gh release view v1.2.0
gh release download v1.2.0            # pull the assets back down
gh release delete v1.2.0 --yes
```

> A release needs its tag to exist — `gh release create v1.2.0` creates the tag for you at the current HEAD, or pass a specific commit: `gh release create v1.2.0 --target a41ece9`.

## Notifications without the email deluge

```bash
gh api notifications                          # your unread items
gh api notifications -q '.[].subject.title'   # just the titles
```

:::check
Q: Automagically close an issue when the fix merges?
A: Put `Closes #12` (or Fixes/Resolves) in the PR body, or use `gh issue develop 12` so the link is created for you.
Q: Generate release notes from merged PRs?
A: `gh release create v1.2.0 --generate-notes` — gh assembles them from PR titles since the previous tag.
Q: Create a branch pre-linked to an issue?
A: `gh issue develop 12 --checkout`.
Q: Attach a built binary to a release?
A: Pass the file paths to `gh release create`, or add later with `gh release upload v1.2.0 dist/app.zip`.
:::
