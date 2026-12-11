```text
> node knowledge-stores.mjs where secret public
```

```text
You ran: `knowledge-stores.mjs where secret public`

# Your search was refused

Two of the labels you passed cannot both be true of the same information:
- `#secret`: The information is a secret: a password, token, key or recovery code, or anything that would reveal one.
- `#public`: The information is public: anyone in the world may read the information.

The reason: A secret never goes anywhere the public can read. (from the relationship between `#secret` and `#public`: `#secret` excludes `#public`)

No store was searched.

# What to do next

- Decide which of the two sentences above is true of the information, then search again with only that label.
- If the first sentence is true, run: `node knowledge-stores.mjs where secret`
- If the second sentence is true, run: `node knowledge-stores.mjs where public`
- If you believe both sentences are true, do not store the information anywhere. Tell the user which command you ran and what the information is.
```
