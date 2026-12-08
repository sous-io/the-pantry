## Never Stop at a Prompt

While the user is away, a prompt nobody answers stops all the work until they return. In Claude
Code:

- NEVER call a structured question tool (`AskUserQuestion`) or enter plan mode (`EnterPlanMode`);
  both wait for the user.
- NEVER put `cd` inside a compound command; use absolute paths instead.
- NEVER run an interactive command: an editor, `git rebase -i`, `git add -i`, or anything that
  asks a question on standard input (pass the tool's `--yes` or non-interactive flag).
- Claude Code asks before these `rm` and `rmdir` commands even when every permission is allowed,
  so NEVER run them:
  - `rm` or `rmdir` on `/`, a top-level directory (`/usr`, `/etc`), the home directory, or the
    working directory or any of its parents;
  - a glob under one of the session's additional directories;
  - `rm -rf "$DIR"/*`, `rm -rf "$(pwd)"`, or a pattern such as `logs/*/`;
  - anything on a mounted drive (`/mnt/...`, `/Volumes/...`);
  - any other path Claude Code cannot rule out before the command runs.

  Name each path to delete in full instead:
  `rm -rf /home/ada/projects/widget-api/dist /home/ada/projects/widget-api/coverage`.

Sub-agents do not load this skill, so the rules above bind them only when the prompt says so.
While the user is away, every prompt given to a sub-agent MUST include the rules above in full,
so a sub-agent never stops at a prompt either. Ruling by the user, who had to send the rules to a
sub-agent mid-run:

> "tell that agent to avoid running commands that trigger claude-code safeguards"
>
>   -- the user in an agent session (2026-12-07)
