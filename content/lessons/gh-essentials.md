---
title: gh essentials: your GitHub, in the terminal
summary: Repos, clones, forks, defaults, gists and raw API access — the everyday gh commands that retire the browser.
---

## gh in one breath

`gh <resource> <action>`: `gh repo create`, `gh pr list`, `gh issue view`, `gh release upload`. Every command has `-h` help, and most output a table or prompt you through interactively.

## Repos without the browser

```bash
gh repo create my-app --public --source=. --remote=origin --push
# turns the current folder into a GitHub repo, first push included

gh repo create my-app --private              # just the empty repo
gh repo clone JasperRosales/git-started      # clone (also sets upstream on forks)
gh repo fork cicsbalayan/git-started --clone # fork + clone + add upstream remote
gh repo view --web                           # LAST RESORT: open the browser
```

Forks get their remotes wired automatically — `origin` = your fork, `upstream` = the source. The whole "fork on the website, copy the URL, paste into git clone" ritual, gone.

```bash
gh repo list --limit 20                      # your repos
gh repo view JasperRosales/git-started       # README + metadata in the terminal
gh repo edit --enable-issues=false           # settings, from the CLI
```

## The everything command: gh api

Any GitHub REST endpoint, authenticated, with jq-style querying via `-q`:

```bash
gh api user                                  # your user record
gh api user -q .id                           # just the numeric id
gh api repos/JasperRosales/git-started/commits -q '.[0].commit.message'
gh api notifications                         # your inbox
```

If gh has no dedicated subcommand for something, `gh api` is the answer. This is the escape hatch that makes the web UI fully optional.

## Small everyday wins

```bash
gh browse -n                                 # print the URL instead of opening a browser
gh gist create notes.md --public             # share a file, no repo needed
gh auth status / gh auth switch              # inspect / switch accounts
gh alias set co 'pr checkout'                # then: gh co 42
```

> Aliases live in `~/.config/gh/config.yml`. Build a small set — `gh alias list` shows what you have.

## Help that actually helps

Every command explains itself:

```bash
gh pr create -h        # all flags, with examples
gh repo create -h
```

And when a command supports interactive prompts, running it bare (`gh repo create`) walks you through the choices — handy while learning the flags.

:::check
Q: Create a GitHub repo from an existing local project, fully from the terminal?
A: `gh repo create name --public --source=. --remote=origin --push`
Q: When do you reach for `gh api`?
A: Whenever a GitHub feature has no dedicated gh subcommand — settings, org data, raw REST endpoints — using `-q` to extract exactly the fields you need.
Q: What does `gh repo fork --clone` set up that the web fork button doesn't?
A: It clones immediately AND wires both remotes: origin (your fork) and upstream (the source repo).
Q: How do you get a repo's URL without opening a browser?
A: `gh browse -n` prints it.
:::
