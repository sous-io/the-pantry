```text
> node knowledge-stores.mjs where rule this-project every-session temporary
```

```text
You ran: `knowledge-stores.mjs where rule this-project every-session temporary`

# Your search

From the 4 labels you passed, this script assumes the following about the information you want to store or find:
- `#rule`: The information is a rule: something that agents and people must follow.
- `#this-project`: The information applies to this project.
- `#every-session`: The information is needed by every agent session in this project from the start, whatever the task.
- `#temporary`: The information is temporary: the information stops mattering when the current work ends.

If any of those 4 assumptions is wrong, change the labels and search again.

# No store matched

No store fits all 4 of those assumptions together.

# 2 stores almost matched

Each of these 2 stores fits 3 of the 4 labels you passed, and was left out because of 1 label.

- Store: "Laws" (key: `laws`): "Laws" was left out because "Laws" must not be used for information with 1 of the labels you passed: `#temporary`.
- Store: "Local Memories" (key: `local-memories`): "Local Memories" was left out because "Local Memories" must not be used for information with 1 of the labels you passed: `#temporary`.

# What to do next

- Both stores above were left out because of the same label: `#temporary`. Check that assumption first: "The information is temporary: the information stops mattering when the current work ends."
- If that assumption is wrong, run: `node knowledge-stores.mjs where rule this-project every-session`
- If all 4 assumptions are right, no store in this data fits the information. Do not pick one of the 2 stores above anyway. Tell the user which command you ran and what you need to store or find.
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
