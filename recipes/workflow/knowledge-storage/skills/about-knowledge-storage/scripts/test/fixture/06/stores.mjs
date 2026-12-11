// @ts-check
// In example 06, "Local Memories" (`#rule`, `#for-agents`, `#this-project`, no `#load-trigger`) would miss
// the search by one label and print as an "almost" result, which example 06 does not show.
import { stores as base } from "../stores.mjs";

/** @type {import('../../../types.ts').Store[]} */
export const stores = structuredClone(base).filter((store) => store.id !== "local-memories");
