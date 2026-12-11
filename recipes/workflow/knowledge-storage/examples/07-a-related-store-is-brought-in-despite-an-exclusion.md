```text
> node knowledge-stores.mjs where secret this-project --exclude several-projects
```

```text
You ran: `knowledge-stores.mjs where secret this-project --exclude several-projects`

# Your search

From the 2 labels you passed, this script assumes the following about the information you want to store or find:
- `#secret`: The information is a secret: a password, token, key or recovery code, or anything that would reveal one.
- `#this-project`: The information applies to this project.

From the 1 label you excluded, this script also assumes:
- `#several-projects`: The information does NOT apply to several projects.

If any of those 3 assumptions is wrong, change the labels and search again.

# 2 stores matched

## Store 1: "CI Secret Variables" (key: `ci-secret-variables`)

Examples: GitHub Actions secrets, GitLab CI/CD variables, CircleCI contexts.

This is a set of named secret values kept by a service that builds, tests or deploys a project. It is often a list of secrets in the settings of the project's repository, on the service that hosts the repository.

What this store is:
- This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one. (from `#secret`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that keeps mattering after the current work ends. (from `#lasting`)

This store is listed because:
- This store has both of the labels you passed: `#secret`, `#this-project`.
- This store does not have the label you excluded: `#several-projects`.

This store might be ideal when:
- A workflow that builds, tests or deploys the project needs the secret while it runs. (from this store)

You MUST NOT use this store when:
- The information is public: anyone in the world may read the information. (from exclusion: `#public`)

If you write to this store, follow these rules:
- Never print, log or paste a secret value. (from `#secret`)
- Write down, somewhere you can read later, which secret each value in this store was copied from. A value in this store often cannot be read back. (from this store)

## Store 2: "Local Secret Files" (key: `local-secret-files`)

Examples: a `.env.local` file, a `.env` file, a `secrets.yaml` file that is kept out of version control.

This is a file on one machine that holds the secret values the programs on that machine need. It is often a file named `.env.local` in the project's root folder, and it is never stored within the version control system.

What this store is:
- This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one. (from `#secret`)
- This store holds information that applies to this project. (from `#this-project`)
- This store holds information that applies only to this machine. (from `#this-machine`)

This store is listed because:
- This store has both of the labels you passed: `#secret`, `#this-project`.
- This store does not have the label you excluded: `#several-projects`.

You MUST use this store when all of these apply:
- `#secret`: The information is a secret: a password, token, key or recovery code, or anything that would reveal one. (you passed this label)
- `#this-machine`: The information applies only to this machine. (you did not pass this label)

You MUST NOT use this store when:
- The information is public: anyone in the world may read the information. (from exclusion: `#public`)
- The information applies to several projects. (from exclusion: `#several-projects`)

If you write to this store, follow these rules:
- Never print, log or paste a secret value. (from `#secret`)
- A file of this store exists on this machine only. If the secret must survive the loss of this machine, this store cannot hold the only copy of the secret. (from `#this-machine`)
- Never commit a file of this store. (from this store)

# 1 related store

This store did not match your search. It is shown because a store that matched is related to it. A related store is shown whatever labels you excluded: "Secrets Manager" has the label `#several-projects`.

- Store: "Secrets Manager" (key: `secrets-manager`)
  - A value in "CI Secret Variables" is usually a copy of a secret whose home is "Secrets Manager". If the secret is needed anywhere other than "CI Secret Variables", store the secret in "Secrets Manager" first, then copy the secret into "CI Secret Variables". (from relationship: copy-of)
  - A file in "Local Secret Files" often holds a copy of a secret whose home is "Secrets Manager". If the secret is needed anywhere other than this machine, store the secret in "Secrets Manager" first, then fill the file in "Local Secret Files" from "Secrets Manager". (from relationship: copy-of)
  - You MUST NOT use "Secrets Manager" when: The information is public: anyone in the world may read the information. (from exclusion: `#public`)

# Before you choose

- You make the final choice. The notes under each store are there to help you choose.
- Choose one store whenever one store is enough. Information kept in two stores drifts apart: one copy gets updated and the other copy does not.
- Some information does belong in two stores. When it does, this answer usually names the second store and gives the reason, but this answer might not list every such case.
- Store information in two places only when you have a specific reason to. Never store information in two places "just in case".
- To read everything about one store, run: `node knowledge-stores.mjs describe-store <key>`
```
