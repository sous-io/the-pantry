---
name: pick-issue
description: >
  YOU MUST load this skill when the user needs help choosing a GitHub issue to work on, or says
  "what should I work on next?", "find me an issue", "show me available issues", "help me pick a
  task", or "what's in the backlog?".
license: Apache-2.0
compatibility:
  - claude
  - codex
metadata:
  version: 1.0.0
  tags: [github, issues, project-management]
---

The agent running the searches MUST load `about-github-projects`.

Show no more than 5 issues at a time, sorted by Rank descending (highest first).

Goals (issues labeled `goal`) are never offered as work to pick; leave them out of every level.
When the user asks for work that moves a particular goal forward, narrow every level to that
goal's open members (`about-goals` shows how to read them).

## Search Strategy

Delegate the whole escalation sweep below to one fast-tier agent (such as {{ fastTierModel }}). It returns the issues from
the first non-empty level, already formatted (see the display format in `about-github-projects`)
and ranked. The orchestrator presents them and asks the user to choose.

{% if githubRepo != blank -%}
  {%- assign repo = githubRepo -%}
{%- else -%}
  {%- assign repo = '"$(gh repo view --json nameWithOwner -q .nameWithOwner)"' -%}
{%- endif -%}
{% if githubProjectNumber != blank -%}
  {%- assign projectNumber = githubProjectNumber -%}
{%- else -%}
  {%- assign projectNumber = "<PROJECT_NUMBER>" -%}
{%- endif -%}
{% if githubProjectOwner != blank -%}
  {%- assign projectOwner = githubProjectOwner -%}
{%- else -%}
  {%- assign projectOwner = "<PROJECT_OWNER>" -%}
{%- endif -%}
{% if githubUserLogin != blank -%}
  {%- assign meArg = "" -%}
  {%- assign meJq = githubUserLogin | json -%}
{%- else -%}
  {%- assign meArg = ' --arg me "$(gh api user -q .login)"' -%}
  {%- assign meJq = "$me" -%}
{%- endif -%}
{% if githubRepo == blank or githubUserLogin == blank or githubProjectOwner == blank or githubProjectNumber == blank -%}
Some of this project's GitHub settings are not set, so the commands below look the repository and
the user's login up as they run, and any upper-case placeholder must be replaced with the board's
value, which the agent finds itself as `about-github-projects` shows. Say what was found, and
offer to save the values for the user with
`sous vars ask workflow/github-projects --answer <name>=<value>` and `sous build`.

{% endif -%}
Fetch the board once and filter locally, rather than one call per level:

```bash
gh project item-list {{ projectNumber }} --owner {{ projectOwner }} \
  --limit 200 --format json \
  | jq '.items |= map(select((.labels // []) | index("goal") | not))' > /tmp/board.json
```

Inspect the item shape with `jq '.items[0]' /tmp/board.json` if a filter matches nothing
unexpectedly.

Work through the levels below in order. After each level:
- **Zero results** → broaden to the next level without asking
- **One or more results** → list them and ask the user to choose
  - User chooses → workflow complete
  - User doesn't choose → broaden to the next level without asking

### Level 1: In Flight

Issues assigned to the user with status In Progress or In Review (work already underway):

```bash
jq -r{{ meArg }} '.items[] | select((.status == "In Progress" or .status == "In Review")
  and (.assignees // [] | index({{ meJq }})))
  | "{{ ticketPrefix }}\(.content.number) | \(.status) | \(.title)"' /tmp/board.json
```

### Level 2: Assigned and Ready

Issues assigned to the user with status Ready:

```bash
jq -r{{ meArg }} '.items[] | select(.status == "Ready"
  and (.assignees // [] | index({{ meJq }})))
  | "{{ ticketPrefix }}\(.content.number) | \(.status) | \(.title)"' /tmp/board.json
```

### Level 3: Unassigned and Ready

```bash
jq -r '.items[] | select(.status == "Ready" and ((.assignees // []) | length == 0))
  | "{{ ticketPrefix }}\(.content.number) | \(.status) | \(.title)"' /tmp/board.json
```

### Level 4: Backlog

Anything with status Backlog; these need scoping before work starts, so flag that when
presenting them:

```bash
jq -r '.items[] | select(.status == "Backlog")
  | "{{ ticketPrefix }}\(.content.number) | \(.status) | \(.title)"' /tmp/board.json
```

### Level 5: Off the Board

Open issues that were never added to the board:

```bash
comm -23 \
  <(gh issue list --repo {{ repo }} --state open --limit 200 --json number \
      | jq -r '.[].number' | sort -n) \
  <(jq -r '.items[].content.number' /tmp/board.json | sort -n)
```

Offer to add chosen ones to the board (see Board Operations in `about-github-projects`).

## Rank

"Rank" is a relative score used only to compare issues against each other. Issues found at
earlier levels start with a higher rank. Within the same level, increase rank for the following
factors (ordered greatest to least impact):

- Issue is In Progress
- Issue is assigned to the user
- Issue is Ready
- Issue is unassigned
- Issue is labeled `bug`
- Issue blocks one or more open goals (more goals, more rank), and nothing open blocks it
- Issue seems easy and touches few modules

## Source for this Skill

This skill was compiled from a template and the output file should not be edited directly.

- Source Path: {{ sousTemplatePath }}
