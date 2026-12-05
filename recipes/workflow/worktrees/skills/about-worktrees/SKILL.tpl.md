---
name: about-worktrees
description: >
  YOU MUST load this skill before creating, setting up, using or removing a git worktree, before
  running `git stash`, and when a worktree is missing files the main checkout has (env files,
  installed packages, built agent files).
user-invocable: false
---

# About Git Worktrees

A git worktree is a second working directory of the same repository, on its own branch. Agents use
one so that work can run apart from the main checkout:

- **Concurrent sessions**: two sessions that edit files at the same time each get their own
  worktree, so neither overwrites or commits the other's changes.
- **Isolation**: an experiment, a reproduction or a long-running task that must not disturb the
  main checkout's branch, build or uncommitted work.

A short task in one session needs no worktree.

## Where a Worktree Goes

- **A worktree a tool creates** (for example a coding agent's own isolated sub-agent) stays wherever
  that tool puts it.
- **A worktree the agent creates** goes in `{{ worktreeRoot }}/<owner>/<repo>/<name>`, where
  `<owner>/<repo>` comes from the `origin` remote (`git remote get-url origin`), or is the main
  checkout's folder name when there is no `origin`, and `<name>` is usually the branch name with
  `/` replaced by `-`.

Never create a worktree inside the checkout: Claude Code also loads the main checkout's
`CLAUDE.md` for a directory below it, so the worktree's session gets two sets of instructions.

```bash
git worktree add -b wid-233-rename-export {{ worktreeRoot }}/harbor/widget-api/wid-233-rename-export
```

## How a New Worktree Is Set Up

NEVER set a worktree up by hand (copying files, installing, building). The project does it, through
three parts that `sous init` writes:

1. **The script**, `scripts/init-new-worktree.mjs`: a plain Node script that copies the gitignored
   files it lists (env files and the like) from the main checkout into the new worktree, then
   installs the packages and runs the build, which includes `sous build`. It copies, never links,
   so it works the same on Linux, macOS and Windows. In the main checkout it skips the steps that
   only a new worktree needs.
2. **The git hooks**, in the tracked `.githooks/` folder, which git uses once
   `git config core.hooksPath .githooks` is set. They run after a checkout, a new worktree or a pull,
   and only call the script. After a fresh clone, run the project's install once; it turns the
   hooks on, and from then on they run by themselves.
3. **The Claude Code session-start hook**, in the project's `.claude/settings.json`, which runs the
   same script when a session starts in a directory whose agent files are missing. It catches a
   worktree that git hooks never reached.

When a worktree still lacks something, run `node scripts/init-new-worktree.mjs` in it, and fix the
script's list (the project owns it) rather than copying the file by hand.

## Setting It Up With `sous init`

- `sous init --hooks`: writes the hooks, the script and the Claude Code settings (the session-start
  hook, and `{{ worktreeRoot }}` under `permissions.additionalDirectories`, so the agent can work in
  worktrees there without permission prompts).
- `sous init --worktree-script`: writes only the script.
- `--overwrite`, with either one: overwrites what is already there, asking before each file;
  `--overwrite --yes` overwrites everything without asking.

After that, sous never changes these files again: the project owns the script and the hooks, and
edits them like any other file. The `/configure-worktrees` command walks a project through this.

## Cleaning Up

Any worktree of the current project may be removed once it is no longer needed. Before removing one,
the agent says which worktree it will delete and why it concluded the worktree is no longer needed,
and deletes it unless the user objects. Check first that it holds no uncommitted or unpushed work
(`git -C <path> status`, `git -C <path> log @{u}..`).

```bash
git worktree remove {{ worktreeRoot }}/harbor/widget-api/wid-233-rename-export
git worktree prune    # forgets worktrees whose folder was deleted by other means
```

## Never Use Bare `git stash`

The stash is shared by every worktree of a repository, and other sessions may push or pop it at the
same time, so a bare `git stash pop` can apply another session's changes. Set work aside with a WIP
commit instead. When a stash is unavoidable, tag it and apply it by its SHA:

```bash
git stash push -u -m "wip-wid-233-export"
git stash list --format='%H %gs'    # note the SHA of the entry tagged wip-wid-233-export
git stash apply <sha>               # apply, never pop; then drop the entry, found again by its tag
```

## Source for this Skill

This skill comes from the `workflow/worktrees` recipe, installed by sous from a recipe
repository. It was compiled from a template, so edit the source, never this output file.

- Source Path: {{ sousTemplatePath }}
