```text
> node knowledge-stores.mjs where how-to several-projects
```

```text
You ran: `knowledge-stores.mjs where how-to several-projects`

# Warning: a problem in this project's settings

The setting `EXCLUDED_STORAGE_TYPES` names `shared-drvie`. `shared-drvie` is not the key or another name of any store, so no store was excluded for that word. Tell the user.

# Your search

From the 2 labels you passed, this script assumes the following about the information you want to store or find:
- `#how-to`: The information is a how-to: the steps for doing a task.
- `#several-projects`: The information applies to several projects.

If either of those 2 assumptions is wrong, change the labels and search again.

# 1 store matched

## Store: "Company Recipe Store" (key: `company-recipe-store`)

Examples: a private Git repository of Sous recipes that every project of one company subscribes to.

This is a set of instructions that every project of one company is given. It is often a private repository of recipes, and each project receives the instructions the next time that project is built.

What this store is:
- This store holds how-tos: the steps for doing tasks. (from `#how-to`)
- This store holds information that applies to several projects. (from `#several-projects`)
- This store holds rules: things that agents and people must follow. (from `#rule`)
- This store holds information that is written mainly for agents to read. (from `#for-agents`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels you passed: `#how-to`, `#several-projects`.

This store might be ideal when:
- More than one project needs the information, and no single project owns the information. (from `#several-projects`)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is public: anyone in the world may read the information. (from exclusion: `#public`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

If you write to this store, follow these rules:
- Write the information so that a reader in any of the projects understands it. (from `#several-projects`)
- A change to this store reaches every project that receives it. Find out which projects receive this store before you change anything in it. (from this store)

# 1 store type is excluded in this project

This project's settings excluded 1 store type that would otherwise have matched: `wiki`.

- Do not store the information in an excluded store type. The setting says that this project does not use it.
- To read about the excluded store type, run: `node knowledge-stores.mjs describe-store wiki`

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
