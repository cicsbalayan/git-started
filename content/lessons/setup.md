---
title: Setup: git + gh, no browser required
summary: Install both tools, authenticate with gh, and configure git once — the whole toolchain in ten minutes.
---

## What you are installing

Two tools, two jobs:

- **git** — the version control engine. It runs entirely on your machine; GitHub is optional.
- **gh** (GitHub CLI) — talks to GitHub's API so that repos, pull requests, issues and releases are one command away. This is how you stop using the web UI.

## Install

```bash
# Debian/Ubuntu
sudo apt install git
# then gh from its official repo:
# https://github.com/cli/cli/blob/trunk/docs/install_linux.md
```

```bash
# macOS
brew install git gh
```

```bash
# Windows
winget install Git.Git GitHub.cli
```

Verify both:

```bash
$ git --version
git version 2.47.0
$ gh --version
gh version 2.63.2 (2024-12-05)
```

## Authenticate gh once

This single command replaces "creating an account token" in the browser:

```bash
$ gh auth login
? What account do you want to log into? GitHub.com
? What is your preferred protocol for Git operations on this host? HTTPS
? Authenticate Git with your GitHub credentials? Yes
? How would you like to authenticate GitHub CLI? Login with a web browser
```

> If you are on a headless server, choose **Paste an authentication token** instead, or run `gh auth login` on another machine and copy the printed one-time code.

Confirm and inspect what you got:

```bash
$ gh auth status
github.com
  ✓ Logged in to github.com account yourname
  - Git operations protocol: https
  - Token: gho_************
```

> `gh auth login` also configures git's credential helper, so plain `git push` / `git pull` work over HTTPS without extra setup. No more PAT-in-URL hacks.

## Configure git (once, globally)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global push.autoSetupRemote true
git config --global core.editor "code --wait"
```

What each does:

- `user.name` / `user.email` — stamped into every commit you make.
- `init.defaultBranch main` — new repos start on `main`, not `master`.
- `pull.rebase true` — `git pull` replays your work on top of upstream instead of creating noisy merge commits.
- `push.autoSetupRemote true` — `git push` on a new branch just works; no `--set-upstream` dance.
- `core.editor` — used for commit messages and interactive rebase.

> The GitHub noreply email: on the GitHub UI this is a hidden setting. In the terminal, just check any repo page URL — or run `gh api user -q .id` and use `<id>+<username>@users.noreply.github.com` to keep your real email out of commit history.

## Verify it end to end

```bash
$ gh repo view JasperRosales/git-started
name:        git-started
description: git practice application for beginners
```

If that prints repo details, your terminal has now officially replaced the browser tab.

:::check
Q: Do I need a Personal Access Token (PAT) anymore?
A: Usually no. `gh auth login` stores an OAuth token and wires it into git's credential helper. Only CI systems or headless automations need a classic/fine-grained PAT.
Q: Is `git config --global` per project or per machine?
A: Per user. It lives in `~/.gitconfig`. Repo-local settings (run without `--global`) override it and live in `.git/config` of the repo.
Q: How do I check every setting currently in effect?
A: `git config --list --show-origin` — and it tells you which file each value came from.
:::
