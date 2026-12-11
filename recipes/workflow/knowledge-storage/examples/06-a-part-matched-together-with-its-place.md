```text
> node knowledge-stores.mjs where rule for-agents this-project load-trigger
```

```text
You ran: `knowledge-stores.mjs where rule for-agents this-project load-trigger`

# Your search

From the 4 labels you passed, this script assumes the following about the information you want to store or find:
- `#rule`: The information is a rule: something that agents and people must follow.
- `#for-agents`: The information is written mainly for agents to read.
- `#this-project`: The information applies to this project.
- `#load-trigger`: The information is a load trigger: a statement of when an agent must load a skill.

If any of those 4 assumptions is wrong, change the labels and search again.

# 1 store matched

## Store: "Skill Metadata" (key: `skill-metadata`), in the store "Local Skills" (key: `local-skills`)

Examples: the `name` and `description` lines at the top of a `SKILL.md` file.

This is the short text at the top of a skill that says what the skill is called and when an agent must load the skill. It is often a block of a few lines at the top of the skill's main file.

"Skill Metadata" is a part of another store. It has no address of its own:
- "Skill Metadata" is always written inside a skill, and a skill is kept in "Local Skills". (from relationship: lives-in)
- "Local Skills" (key: `local-skills`): This is a set of instructions that an agent loads only when a task needs them. It is often a folder with one sub-folder per skill, stored within the version control system.

What this store is:
- This store holds load triggers: statements of when an agent must load a skill. (from `#load-trigger`)
- This store holds rules: things that agents and people must follow. (from `#rule`, a label of "Local Skills")
- This store holds information that is written mainly for agents to read. (from `#for-agents`, a label of "Local Skills")
- This store holds information that applies to this project. (from `#this-project`, a label of "Local Skills")
- This store holds information that keeps mattering after the current work ends. (from `#lasting`, a label of "Local Skills")

This store is listed because:
- "Skill Metadata" and "Local Skills" together have all 4 of the labels you passed: `#load-trigger` is a label of "Skill Metadata"; `#rule`, `#for-agents` and `#this-project` are labels of "Local Skills".
- "Local Skills" is not listed as a store of its own, because "Local Skills" does not have 1 of the labels you passed: `#load-trigger`.

This store is not ideal when:
- The information is what an agent does after the skill is loaded. A load trigger says only when to load the skill. (from `#load-trigger`)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`, a label that "Local Skills" excludes)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`, a label that "Local Skills" excludes)

If you write to this store, follow these rules:
- Name the exact situations in which an agent must load the skill, so that an agent can decide without opening the skill. (from `#load-trigger`)
- Keep this text short. Every agent session is given this text for every skill, whether the session loads the skill or not. (from this store)
- Write to this store by editing the place it lives in. This store has no file of its own. (from the kind of this store: a part of a place)
- Edit the source file of a skill, never the built file. The next build overwrites the built file. (from the store "Local Skills")

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
