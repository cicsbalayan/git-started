// Course outline. Each lesson id maps to content/lessons/<id>.md, whose
// front matter holds its title and summary. Groups build on each other:
// finish each group before moving to the next.

export const sections = [
  {
    id: 'foundations',
    title: 'Foundations',
    blurb: 'Set up git and gh, then understand what git actually stores.',
    lessons: ['setup', 'mental-model'],
  },
  {
    id: 'daily',
    title: 'Everyday flow',
    blurb: 'The working loop: stage, commit, inspect, and read history like a pro.',
    lessons: ['staging-commits', 'inspecting-history'],
  },
  {
    id: 'branches',
    title: 'Branching and integrating',
    blurb: 'Branches, merges, and rebase without fear.',
    lessons: ['branching-merging', 'rebase'],
  },
  {
    id: 'history',
    title: 'Rewriting history',
    blurb: 'Amend, interactive rebase, reset, and recovering anything with reflog.',
    lessons: ['amend-reword', 'reset-reflog'],
  },
  {
    id: 'remotes',
    title: 'Remotes and collaboration',
    blurb: 'Push, pull, force-with-lease, stashes and parallel worktrees.',
    lessons: ['remotes', 'stash-worktrees'],
  },
  {
    id: 'gh',
    title: 'The gh CLI: replace the GitHub UI',
    blurb: 'Repos, pull requests, issues, releases — all from the terminal.',
    lessons: ['gh-essentials', 'gh-pr-workflow', 'gh-issues-releases'],
  },
  {
    id: 'mastery',
    title: 'Mastery',
    blurb: 'Bisecting bugs, hooks, cherry-picks and recovery drills.',
    lessons: ['bisect', 'hooks-automation', 'cherry-pick-recovery'],
  },
];
