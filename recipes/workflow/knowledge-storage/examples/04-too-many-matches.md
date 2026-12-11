```text
> node knowledge-stores.mjs where this-project
```

```text
You ran: `knowledge-stores.mjs where this-project`

# Your search

From the 1 label you passed, this script assumes the following about the information you want to store or find:
- `#this-project`: The information applies to this project.

If that assumption is wrong, change the label and search again.

# Too many stores matched

14 stores matched. That is too many to describe in full, so this answer does not describe them. Add one or more labels to narrow the search.

## Labels that would narrow the search

These 3 labels split the 14 matched stores most evenly. For each label, decide which of its two sentences is true of the information, then search again with the command shown under that sentence.

### `#how-it-works`: 3 of the 14 matched stores have this label, and 11 do not

- "The information is an explanation of how something works right now."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project how-it-works`
- "The information is NOT an explanation of how something works right now."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project --exclude how-it-works`

### `#rule`: 3 of the 14 matched stores have this label, and 11 do not

- "The information is a rule: something that agents and people must follow."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project rule`
- "The information is NOT a rule: it is not something that agents and people must follow."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project --exclude rule`

### `#temporary`: 3 of the 14 matched stores have this label, and 11 do not

- "The information is temporary: the information stops mattering when the current work ends."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project temporary`
- "The information is NOT temporary: the information keeps mattering after the current work ends."
  If that sentence is true, run: `node knowledge-stores.mjs where this-project --exclude temporary`

If you cannot tell which sentence of a label is true, leave that label out and use another label. You can add more than one label to the same search.

## The 14 stores that matched

- Store: "Code" (key: `code`)
- Store: "Commit Messages" (key: `commit-messages`)
- Store: "Decision Records" (key: `decision-records`)
- Store: "Docs" (key: `docs`)
- Store: "Issue Tracker" (key: `issue-tracker`)
- Store: "Laws" (key: `laws`)
- Store: "Local Memories" (key: `local-memories`)
- Store: "Local Secret Files" (key: `local-secret-files`)
- Store: "Local Skills" (key: `local-skills`)
- Store: "Plans" (key: `plans`)
- Store: "Project Notes" (key: `project-notes`)
- Store: "Release Notes" (key: `release-notes`)
- Store: "Secrets Manager" (key: `secrets-manager`)
- Store: "Task Files" (key: `task-files`)

To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
