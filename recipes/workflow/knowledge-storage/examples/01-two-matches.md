```text
> node knowledge-stores.mjs where rule this-project every-session --exclude secret
```

```text
You ran: `knowledge-stores.mjs where rule this-project every-session --exclude secret`

# Your search

From the 3 labels you passed, this script assumes the following about the information you want to store or find:
- `#rule`: The information is a rule: something that agents and people must follow.
- `#this-project`: The information applies to this project.
- `#every-session`: The information is needed by every agent session in this project from the start, whatever the task.

From the 1 label you excluded, this script also assumes:
- `#secret`: The information is NOT a secret: it is not a password, token, key or recovery code, and it would not reveal one.

If any of those 4 assumptions is wrong, change the labels and search again.

# 2 stores matched

## Store 1: "Laws" (key: `laws`)

This is a short list of the most important rules for a project. It is often a markdown file named `laws.md` and is usually stored within the version control system, near other Markdown documents.

What this store is:
- This store holds rules: things that agents and people must follow. (from `#rule`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is needed by every agent session in this project from the start, whatever the task. (from `#every-session`)
- This store holds laws: rules that are never broken, whatever the trade-off. (from `#law`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has all 3 of the labels you passed: `#rule`, `#this-project`, `#every-session`.
- This store does not have the label you excluded: `#secret`.

You MUST use this store when all of these apply:
- `#rule`: The information is a rule: something that agents and people must follow. (you passed this label)
- `#law`: The information is a law: a rule that is never broken, whatever the trade-off. (you did not pass this label)

This store is not ideal when:
- The information is needed only during some tasks. Every line in this store is loaded into every agent session, whether the session needs the line or not, and that wastes money on excessive tokens. (from `#every-session`)
- The rule has exceptions, or the rule is only a preference. A law has neither. (from `#law`)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

If you write to this store, follow these rules:
- Add a line only when nearly every agent session needs that line. (from `#every-session`)
- Write each law as one short statement, and name the user's ruling that the law comes from. (from `#law`)
- Add or change a law only when the user has ruled on that change. (from `#law`)

## Store 2: "Local Memories" (key: `local-memories`)

This is a set of short instructions that every agent session in a project is given at the start. In this project, Sous manages it: the source files are the Markdown files under `C:\Projects\widget-api\.sous\memories\`, and `sous build` combines them into `C:\Projects\widget-api\.claude\rules\SOUS-MEMORIES.md`, which the agent loads at the start of every session.

What this store is:
- This store holds rules: things that agents and people must follow. (from `#rule`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that is needed by every agent session in this project from the start, whatever the task. (from `#every-session`)
- This store holds information that is written mainly for agents to read. (from `#for-agents`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has all 3 of the labels you passed: `#rule`, `#this-project`, `#every-session`.
- This store does not have the label you excluded: `#secret`.

This store might be ideal when:
- Agents need to be told which skill to load, and when to load that skill. One line in this store that names the skill is enough. (from this store)

This store is not ideal when:
- The information is needed only during some tasks. Every line in this store is loaded into every agent session, whether the session needs the line or not, and that wastes money on excessive tokens. (from `#every-session`)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)
- The information is public: anyone in the world may read the information. (from exclusion: `#public`)

If you write to this store, follow these rules:
- Add a line only when nearly every agent session needs that line. (from `#every-session`)
- Write one statement per line, worded for an agent to follow. (from this store)
- Edit a source file, never the built file. The next build overwrites the built file. (from this store)
- Load the `about-agent-memory` skill before you write to this store. (from this store)

# 1 store almost matched

- Store: "Local Skills" (key: `local-skills`): "Local Skills" was left out because "Local Skills" does not have 1 of the labels you passed: `#every-session`.

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
