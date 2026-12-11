// @ts-check
// Example 04 lists 16 stores for `where this-project`. These stores also have `#this-project`
// (directly, or through the place they live in) in other examples, so example 04 leaves them out.
import { stores as base } from "../stores.mjs";

export const removed = [
  "changelog", // example 03
  "pr-descriptions", // example 03
  "version-history", // example 03
  "ci-secret-variables", // example 07
  "archive", // example 08
  "document-drive", // example 08
  "skill-metadata", // example 06: lives in "Local Skills"
  "secret-item-notes", // example 13: lives in "Secrets Manager"
];

/** @type {import('../../../types.ts').Store[]} */
export const stores = structuredClone(base).filter((store) => !removed.includes(store.id));
