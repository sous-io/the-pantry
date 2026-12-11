```text
> node knowledge-stores.mjs validate
```

```text
You ran: `knowledge-stores.mjs validate`

Checked 58 stores, 34 labels and 41 relationships between stores. Every check was run against all 58 stores. The store types that this project's settings exclude were not left out.

# 3 errors

1. The store "Task Research" (key: `task-research`) has a label that does not exist: `#temporery`. Did you mean `#temporary`?
2. The store "Inventories" (key: `inventories`) is a part of a place, and no "lives in" relationship says which place it lives in.
3. The "must use" note on the store "Laws" (key: `laws`) does not leave one store. Its labels, `#rule` and `#law`, return 2 stores when they are used as a search: "Laws" (key: `laws`) and "Company Recipe Store" (key: `company-recipe-store`). A "must use" note is valid only when its labels return its own store and no other store.

# 2 warnings

1. The stores "Error Messages" (key: `error-messages`) and "Help Text" (key: `help-text`) have exactly the same labels, so no search can tell the two stores apart.
2. This project's settings exclude the store "Local Secret Files" (key: `local-secret-files`), and that store has a "must use" note. A search that meets that note will have nowhere to put the information.

# Result

The data is NOT valid: 3 errors. Fix the errors, then run: `node knowledge-stores.mjs validate`
```
