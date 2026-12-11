```text
> node knowledge-stores.mjs describe-label secrets
```

```text
You ran: `knowledge-stores.mjs describe-label secrets`

`secrets` was read as the label `#secret`. `secrets` is the plural of `secret`.

# Label: `#secret`

When you pass `#secret` in a search, this script assumes:
- The information is a secret: a password, token, key or recovery code, or anything that would reveal one.

When you exclude `#secret` in a search, this script assumes:
- The information is NOT a secret: it is not a password, token, key or recovery code, and it would not reveal one.

# About any store that has `#secret`

What the store is:
- This store holds secrets: passwords, tokens, keys or recovery codes, or anything that would reveal one.

If you write to the store, follow these rules:
- Never print, log or paste a secret value.

# How `#secret` relates to other labels

- `#secret` excludes `#public`. A store that has `#secret` must not be used for information that is public, and a search cannot pass both labels. The reason: A secret never goes anywhere the public can read.

# Stores

- 4 stores have `#secret`: "CI Secret Variables" (key: `ci-secret-variables`), "Local Secret Files" (key: `local-secret-files`), "Secret Item Notes" (key: `secret-item-notes`), "Secrets Manager" (key: `secrets-manager`).
- 54 stores must not be used for information that has `#secret`. To see whether one store is among them, run: `node knowledge-stores.mjs describe-store <key>`

# Other facts about `#secret`

- Other names for this label: none. The plural, `secrets`, works too.
- This label is in the list of labels that the skill shows to agents.
- This label does not move a store up or down the list of results.
```
