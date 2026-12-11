```text
> node knowledge-stores.mjs describe-store adr
```

```text
You ran: `knowledge-stores.mjs describe-store adr`

`adr` is another name for the store "Decision Records" (key: `decision-records`).

# Store: "Decision Records" (key: `decision-records`)

Examples: architecture decision records (ADRs), MADR files, a "Decisions" page in a wiki.

This is a set of short records, one for each decision, that each say what was decided and why. It is often a folder of numbered Markdown files, stored within the version control system, near other Markdown documents.

Other names for this store: `adr`, `architecture-decision-records`. The plural or the singular of each name works too.

# This store in this project

- This store type is switched on in this project.
- This project has not described its own "Decision Records", so the second sentence above is the general one. To describe it, set the variable `STORAGE_TYPE_DECISION_RECORDS`.

# What this store is

- This store is a place: it has an address of its own and holds whole items. (from the kind of this store: a place)
- You write to this store directly.
- This store holds decisions: things that were decided, and why. (from `#decision`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)
- This store holds information that is true about the moment it was written, and that nobody updates afterwards. (from `#dated`)

# Labels

- This store has these labels: `#decision`, `#this-project`, `#lasting`, `#dated`.
- This store must not be used for information that has any of these labels: `#secret`, `#temporary`.

# Notes

This store might be ideal when:
- The user or the team has made a decision, and the reasons for that decision would otherwise be lost. (from this store)

This store is not ideal when:
- The information has to be kept up to date. Nobody updates what is written in this store. (from `#dated`)

You MUST NOT use this store when:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (from exclusion: `#secret`)
- The information is temporary: the information stops mattering when the current work ends. (from exclusion: `#temporary`)

If you write to this store, follow these rules:
- Put the date on what you write. To correct something later, write a new entry that replaces the old entry. Do not rewrite the old entry. (from `#dated`)
- Write one record for each decision, and include the options that were turned down. (from this store)

# How this store relates to other stores

- "Docs" (key: `docs`) names where a decision's reasons are in "Decision Records", and never repeats those reasons. (from relationship: points-to)
- Some of what is written in "Issue Tracker" (key: `issue-tracker`) moves to "Decision Records" later: when an issue closes, the decisions made while working on that issue are written as decision records. (from relationship: moves-to)
```
