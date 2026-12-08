---
title: The mental model: objects, refs, and the DAG
summary: Git is a content-addressed filesystem of snapshots, not diffs. Understand the four object types and refs become trivial.
---

## Git stores snapshots, not diffs

Every commit is a complete snapshot of your tree. Git models this with just **four object types**, all addressed by the SHA-1 hash of their content:

- **blob** — a file's contents. Name and permissions are *not* part of the blob.
- **tree** — a directory listing: name → blob/tree mappings plus permissions.
- **commit** — points to one tree, plus parent commit(s), author, message.
- **tag** — a pointer to a commit (or anything), with a message and signature.

The same file content always produces the same blob hash, which is why git can store anything efficiently and detect duplicates for free.

## Inspect the objects yourself

Nothing here is magic — you can dissect any commit:

```bash
$ git cat-file -p HEAD        # -p = pretty-print
tree 5a3f8c1...
parent 7d2e9b4...
author Jasper <you@example.com> 1733600000 +0800
message lines...
```

```bash
$ git cat-file -p 5a3f8c1     # look inside the tree
100644 blob a1b2c3d...  README.md
100644 blob e4f5a6b...  index.html
040000 tree 9b8c7d6...  src
```

```bash
$ git cat-file -t a1b2c3d     # what type is this object?
blob
```

> These low-level commands are called **plumbing** (`cat-file`, `hash-object`, `ls-tree`, `rev-parse`). The everyday commands (`commit`, `log`, `checkout`) are **porcelain** built on top. Knowing a few plumbing commands is what separates advanced users from beginners.

## Refs are just files pointing at hashes

A **branch** is a 41-byte file containing one commit hash. That's the entire secret:

```bash
$ git rev-parse main
a41ece9a1b2c3d4e5f6...
$ cat .git/refs/heads/main
a41ece9a1b2c3d4e5f6...
```

Everything follows from this:

- **Creating a branch is free** — write one file. No copying, no locking.
- **History is a DAG** (directed acyclic graph) of commits, not a line. Branches are just labels on nodes.
- **HEAD** is a special ref that usually points at a branch, which points at a commit:

```bash
$ cat .git/HEAD
ref: refs/heads/main
```

## Three areas your files live in

The mental model for the everyday loop:

- **working tree** — the files you see and edit.
- **staging area (index)** — the *next snapshot*, a file literally stored at `.git/index`.
- **repository** — the object database in `.git/objects`.

`git add` copies worktree → index. `git commit` freezes the index into a tree + commit object. That's all.

:::check
Q: If two projects contain a file with identical content, do they share storage?
A: Yes — identical content means an identical blob hash, stored once. That's why git repos deduplicate automatically.
Q: What is the difference between HEAD and main?
A: `main` is a branch ref pointing at a commit. `HEAD` points at whichever branch (or, when detached, whichever commit directly) is currently checked out.
Q: Why is branching cheap in git but expensive in older VCS systems?
A: A branch is a single 41-byte ref file — no file copying at all. Older systems had to duplicate directory trees.
Q: What command shows the raw contents of any object?
A: `git cat-file -p <hash-or-ref>` for contents, `git cat-file -t <hash>` for its type.
:::
