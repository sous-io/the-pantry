// @ts-check
// Example 14 reports mistakes that the base data set does not have. This variant adds them:
// a misspelled label, a part with no place, a second store with `#rule` and `#law`, and two
// stores with the same labels.
import { stores as base } from "../stores.mjs";

/** @type {import('../../../types.ts').Store[]} */
export const stores = structuredClone(base);

const companyRecipeStore = stores.find((store) => store.id === "company-recipe-store");
if (!companyRecipeStore) throw new Error("The base data has no store `company-recipe-store`.");
companyRecipeStore.labels.include.push("law");

stores.push(
  {
    id: "task-research",
    name: "Task Research",
    description: "This is a set of findings gathered for one task, kept while the task is going on.",
    usualForm: "It is often a Markdown file beside the task file, in a folder that is kept out of the version control system.",
    kind: "PLACE",
    labels: { include: ["this-project", "temporery"], exclude: ["secret"] },
  },
  {
    id: "inventories",
    name: "Inventories",
    description: "This is a list of the things of one kind that a project has, such as its servers or its accounts.",
    usualForm: "It is often a table inside a longer document.",
    kind: "PART_OF_PLACE",
    labels: { include: ["how-it-works"] },
  },
  {
    id: "error-messages",
    name: "Error Messages",
    description: "This is the text that a program prints when something goes wrong.",
    usualForm: "It is often a string in the code, next to the check that fails.",
    kind: "PART_OF_PLACE",
    labels: { include: ["for-users", "this-project"] },
  },
  {
    id: "help-text",
    name: "Help Text",
    description: "This is the text that a program prints to explain how to use the program.",
    usualForm: "It is often a string in the code, printed when the program is run with `--help`.",
    kind: "PART_OF_PLACE",
    labels: { include: ["for-users", "this-project"] },
  },
);
