# The examples' data set

`examples.test.mjs` runs `knowledge-stores.mjs` on this data, so that the script prints each reply in `examples/` (or in `test/expected/`) exactly.

- The four modules here are the base, shared by every example.
- A folder named for an example (`04/`, `06/`, `14/`) holds a variant for that example, where examples need data that cannot all be true at once. Each changed module imports the base and changes it; each unchanged module re-exports the base, so the folder loads as a whole data set.
- `variables/<number>.mjs` holds the project values of an example that shows them; every other example uses `variables/default.mjs`.
- A note has a `priority` only where the ordering rule leaves it equal to another note, so the tests also check that rule.
- Change the data only to match an example. Never change an example to match the data.
