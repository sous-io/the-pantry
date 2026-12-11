```text
> node knowledge-stores.mjs where secret this-machine
```

```text
You ran: `knowledge-stores.mjs where secret this-machine`

# Your search

From the 2 labels you passed, this script assumes the following about the information you want to store or find:
- `#secret`: The information is a secret: a password, token, key or recovery code, or anything that would reveal one.
- `#this-machine`: The information applies only to this machine.

If either of those 2 assumptions is wrong, change the labels and search again.

# Verdict: You don't have a choice

Only one store is available based on your description of the information and you MUST use it.

## Store: "Local Secret Files" (key: `local-secret-files`)

Examples: a `.env.local` file, a `.env` file, a `secrets.yaml` file that is kept out of version control.

This is a file on one machine that holds the secret values the programs on that machine need. It is often a file named `.env.local` in the project's root folder, and it is never stored within the version control system.

You MUST use this store, because all of these apply to your search:
- `#secret`: The information is a secret: a password, token, key or recovery code, or anything that would reveal one.
- `#this-machine`: The information applies only to this machine.

You MUST NOT use this store when:
- The information is public: anyone in the world may read the information. (from exclusion: `#public`)
- The information applies to several projects. (from exclusion: `#several-projects`)

If you write to this store, follow these rules:
- Never print, log or paste a secret value. (from `#secret`)
- A file of this store exists on this machine only. If the secret must survive the loss of this machine, this store cannot hold the only copy of the secret. (from `#this-machine`)
- Never commit a file of this store. (from this store)

# 1 related store

This store did not match your search. It is shown because a store that matched is related to it.

- Store: "Secrets Manager" (key: `secrets-manager`)
  - A file in "Local Secret Files" often holds a copy of a secret whose home is "Secrets Manager". If the secret is needed anywhere other than this machine, store the secret in "Secrets Manager" first, then fill the file in "Local Secret Files" from "Secrets Manager". (from relationship: copy-of)
  - You MUST NOT use "Secrets Manager" when: The information is public: anyone in the world may read the information. (from exclusion: `#public`)

To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
