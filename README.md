# git started

`git started` is a static, terminal-driven course for **git** and the
**GitHub CLI**. No frameworks, no build step — just HTML, CSS and vanilla
JavaScript modules, in the spirit of a terminal.

## What is included

- 16 lessons across 7 groups: foundations, daily flow, branching, history
  rewriting, remotes, the `gh` CLI, and mastery drills
- Terminal-styled code blocks with copy buttons
- Client-side search (`Ctrl K`), progress tracking, light/dark theme
- Lessons are plain Markdown files under `content/lessons/`, front matter
  holds the title and summary

## Run locally

Any static server works:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000.

## Adding a lesson

1. Add a Markdown file to `content/lessons/<id>.md` with front matter:

   ```md
   ---
   title: Your title
   summary: One-line summary.
   ---
   ```

2. Register the id in `content/course.js` under the right section.

## Deploy

Push `main` and enable GitHub Pages (deploy from branch, root). No build
pipeline required.
