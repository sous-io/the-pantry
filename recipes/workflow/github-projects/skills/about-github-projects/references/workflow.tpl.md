# GitHub Projects Workflow Reference

The board's `Status` field is the state machine. Unlike Jira, GitHub Projects does not gate
transitions: any status can be set from any other status with a single `item-edit` call. The
discipline below is convention, enforced by us, not by the platform.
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
{% if githubProjectId != blank -%}
  {%- assign projectId = githubProjectId -%}
{%- else -%}
  {%- assign projectId = "<PROJECT_ID>" -%}
{%- endif -%}
{% if githubStatusFieldId != blank -%}
  {%- assign statusFieldId = githubStatusFieldId -%}
{%- else -%}
  {%- assign statusFieldId = "<STATUS_FIELD_ID>" -%}
{%- endif -%}
{% if githubUserLogin != blank -%}
  {%- assign me = githubUserLogin -%}
{%- else -%}
  {%- assign me = "@me" -%}
{%- endif %}
## Statuses

| Status | Option ID | Meaning |
|--------|-----------|---------|
| Backlog | {% if githubStatusBacklogId != blank %}`{{ githubStatusBacklogId }}`{% else %}not set{% endif %} | Captured but not ready to work; may need triage or scoping. Intent may be unclear. |
| Ready | {% if githubStatusReadyId != blank %}`{{ githubStatusReadyId }}`{% else %}not set{% endif %} | Scoped and ready to pick up. |
| In Progress | {% if githubStatusInProgressId != blank %}`{{ githubStatusInProgressId }}`{% else %}not set{% endif %} | Actively being worked. |
| In Review | {% if githubStatusInReviewId != blank %}`{{ githubStatusInReviewId }}`{% else %}not set{% endif %} | Work complete; PR open or awaiting the user's verification. |
| Done | {% if githubStatusDoneId != blank %}`{{ githubStatusDoneId }}`{% else %}not set{% endif %} | Merged and verified. Also close the issue. |
{% if githubStatusBacklogId == blank or githubStatusReadyId == blank or githubStatusInProgressId == blank or githubStatusInReviewId == blank or githubStatusDoneId == blank %}
An option ID marked "not set" has not been answered: find it with the `field-list` command under
Verifying IDs, say what was found, and offer to save it for the user with
`sous vars ask workflow/github-projects --answer <name>=<value>` (for example
`githubStatusReadyId=<id>`) and `sous build`.
{% endif %}
## Status vs Issue State

The board status and the issue's open/closed state are **independent**:

- Setting status Done does NOT close the issue.
- Closing the issue does NOT change its board status.
- An issue can be open with no board status at all (it was never added to the board).

When completing work, always do both: set status Done AND close the issue. When abandoning an
issue, close it as "not planned" (`gh issue close <n> --reason "not planned"`) and remove it from
the board or set it Done, per the user's preference.

## Setting a Status

Resolve the item ID first (see Board Operations in `about-github-projects`), then:

```bash
gh project item-edit --id <ITEM_ID> \
  --project-id {{ projectId }} \
  --field-id {{ statusFieldId }} \
  --single-select-option-id <OPTION_ID_FROM_TABLE_ABOVE>
```

All three IDs are required; omitting any of them is the most common failure. The command prints
the item JSON on success.

## Common Paths

**Picking up an issue:**
1. Assign to the user: `gh issue edit <n> --repo {{ repo }} --add-assignee {{ me }}`
2. Ensure it is on the board (`item-add` if missing)
3. Set status In Progress{% if githubStatusInProgressId != blank %} (`{{ githubStatusInProgressId }}`){% endif %}

**Submitting work:**
- Set status In Review{% if githubStatusInReviewId != blank %} (`{{ githubStatusInReviewId }}`){% endif %} when the PR opens or the work awaits the
  user's verification. Stop there; the user decides when it is done.

**Completing (user has confirmed):**
1. Set status Done{% if githubStatusDoneId != blank %} (`{{ githubStatusDoneId }}`){% endif %}
2. Close the issue with a comment linking the merged PR or resolving commit

**Triaging a Backlog issue:**
- Once scoped (the intent is clear and the approach is sketched), set status Ready{% if githubStatusReadyId != blank %}
  (`{{ githubStatusReadyId }}`){% endif %}.

## Verifying IDs

The option IDs above are compiled from the project config and are stable for the life of the
Status field. If an `item-edit` fails claiming an unknown option, re-discover live values with:

```bash
gh project field-list {{ projectNumber }} --owner {{ projectOwner }} --format json \
  | jq '.fields[] | select(.name == "Status")'
```

If the live values differ from this document, the project config vars are stale; report that to
the user rather than silently using different IDs.
