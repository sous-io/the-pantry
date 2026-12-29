// @ts-check
// How stores relate to each other. See BUILD-SPEC.md, section 5.4, for what each type makes the script do.
// In every note, {a} is the first store and {b} is the second. A note says why, not only what.

/** @typedef {import("../types.ts").StoreRelationship} StoreRelationship */

/** @returns {StoreRelationship} */
const rel = (type, a, b, note) => /** @type {any} */ ({ type, stores: [a, b], note });

const inside = (part, places, note) => places.map((place) => rel("LIVES_IN", part, place, note));

/** @type {StoreRelationship[]} */
export const relationships = [
  // --- Information stored in one of these should also be stored in the other -------------------
  rel("PAIRED", "commit-messages", "pull-requests",
    "{a} describes each commit for whoever reads the project's history later, and {b} describes a whole proposed change for whoever reviews that change. A change that goes through a pull request is written down in both."),

  // --- A part or a format, and the places it is written inside ---------------------------------
  ...inside("skill-metadata",
    ["local-skills", "local-recipes", "published-recipes", "personal-recipe-store", "company-recipe-store", "public-recipe-repository", "sous-core"],
    "What {a} holds is always written inside a skill, and a skill is kept in {b}."),
  ...inside("sous-partials",
    ["local-recipes", "published-recipes", "personal-recipe-store", "company-recipe-store", "public-recipe-repository", "sous-core"],
    "What {a} holds is always written inside a recipe, and a recipe is kept in {b}."),
  ...inside("readmes", ["code", "docs"],
    "What {a} holds is written at the top of a folder, and that folder is kept in {b}."),
  ...inside("inventories",
    ["docs", "code", "local-skills", "published-recipes", "company-recipe-store", "wiki"],
    "What {a} holds is written inside a document or a data file that is kept in {b}."),
  ...inside("diagrams", ["docs", "wiki", "document-drive"],
    "{a} is a way of writing information. A diagram is written inside a document, and that document is kept in {b}."),
  ...inside("repo-assets", ["code"], "What {a} holds is always kept inside a project's repository, which is {b}."),
  ...inside("doc-blocks", ["code"], "What {a} holds is always written inside a source file, which is kept in {b}."),
  ...inside("file-headers", ["code"], "What {a} holds is always written inside a source file, which is kept in {b}."),
  ...inside("inline-comments", ["code"], "What {a} holds is always written inside a source file or a configuration file, which is kept in {b}."),
  ...inside("schemas", ["code"], "What {a} holds is always written inside a project's source files, which are kept in {b}."),
  ...inside("tests", ["code"], "What {a} holds is always written inside a project's source files, which are kept in {b}."),
  ...inside("help-text", ["code"], "What {a} holds is always written inside the source of a command, which is kept in {b}."),
  ...inside("error-messages", ["code"], "What {a} holds is always written inside the source of a program, which is kept in {b}."),
  ...inside("package-manifests", ["code"], "What {a} holds is always a file at the top of a package's folder, which is kept in {b}."),
  ...inside("pr-review-comments", ["pull-requests"], "What {a} holds is always attached to a pull request, which is kept in {b}."),
  ...inside("branch-and-tag-names", ["code"], "What {a} holds is always a name inside the project's repository, which is {b}."),
  ...inside("issue-comments", ["issue-tracker"], "What {a} holds is always written under an issue, which is kept in {b}."),
  ...inside("issue-history", ["issue-tracker"], "What {a} holds is always attached to an issue, which is kept in {b}."),
  ...inside("tracker-labels", ["issue-tracker", "pull-requests"], "What {a} holds is always a field on an issue or a pull request, which is kept in {b}."),
  ...inside("task-research", ["task-files"], "What {a} holds is always kept beside the task file of the same piece of work, which is kept in {b}."),
  ...inside("secret-item-notes", ["secrets-manager"], "What {a} holds is always a field of one item, and the item is kept in {b}."),
  ...inside("cloud-metadata", ["live-system-state"], "What {a} holds is always attached to one resource in a running system, which is {b}."),

  // --- A copy of something whose home is elsewhere ---------------------------------------------
  rel("COPY_OF", "local-secret-files", "secrets-manager",
    "A file in {a} often holds a copy of a secret whose home is {b}. If the secret is needed anywhere other than this machine, store the secret in {b} first, then fill the file in {a} from {b}."),
  rel("COPY_OF", "ci-secret-variables", "secrets-manager",
    "A value in {a} is usually a copy of a secret whose home is {b}. If the secret is needed anywhere other than {a}, store the secret in {b} first, then copy the secret into {a}."),

  rel("COPY_OF", "published-recipes", "docs",
    "A recipe in {a} can carry a generated copy of the pages in {b}, so that agents in other projects have the explanations at hand. In Sous 1.8.0 and later, the `copies` list in the recipe's `sous.recipe.yaml` pulls the pages in, and nobody keeps the copy by hand. Write and change an explanation only in {b}, never in the copy."),

  rel("COPY_OF", "inventories", "live-system-state",
    "{a} is a readable list of what {b} holds. Wherever possible, {a} is generated from {b}, and {b} is right when the two disagree."),

  // --- A store that names where something is, and never copies it ------------------------------
  rel("POINTS_TO", "published-recipes", "shared-parameters",
    "{a} names where a value is in {b}, so that agents in other projects can find the value, and never repeats the value itself."),
  rel("POINTS_TO", "docs", "decision-records",
    "{a} names where a decision's reasons are in {b}, and never repeats those reasons."),
  rel("POINTS_TO", "local-memories", "laws",
    "{a} names where the laws are in {b}, or shows them by including them, so that every agent session is given the laws. {a} never holds a second copy that could drift."),
  rel("POINTS_TO", "local-memories", "local-skills",
    "{a} names which skill in {b} to load, and when, so that an agent loads the skill at the right moment. {a} never repeats what the skill says."),

  // --- Some of what is written here moves there later, when the stated condition holds ---------
  rel("MOVES_TO", "plans", "issue-tracker",
    "When a plan in {a} is settled, the work it describes and what that work must satisfy move to {b}. The plan is then deleted or archived."),
  rel("MOVES_TO", "plans", "decision-records",
    "When a plan in {a} is settled, the choice that was made and the reasons for it move to {b}."),
  rel("MOVES_TO", "project-notes", "docs",
    "When a finding in {a} becomes part of how the project is known to work, the finding moves to {b}."),
  rel("MOVES_TO", "task-files", "decision-records",
    "When a decision is made during a piece of work, the decision moves from {a} to {b} before the work ends."),
  rel("MOVES_TO", "task-files", "issue-tracker",
    "When a piece of work turns up something that must still be done, that work moves from {a} to {b} before the work ends."),
  rel("MOVES_TO", "task-files", "docs",
    "When a piece of work changes how the project works, the explanation moves from {a} to {b} before the work ends."),
  rel("MOVES_TO", "task-research", "project-notes",
    "When research in {a} turns up a finding that later work will need, the finding moves to {b} before the work ends."),
  rel("MOVES_TO", "issue-tracker", "decision-records",
    "When an issue in {a} is closed, the decisions that were made while working on that issue move to {b}."),
  rel("MOVES_TO", "document-drive", "archive",
    "When nobody edits a file in {a} any more and the file must still be kept, the file moves to {b}."),

  // --- What is written here shows up there ------------------------------------------------------
  rel("APPEARS_IN", "commit-messages", "version-history",
    "Every message written in {a} becomes part of {b} automatically. Nobody writes to {b} directly."),
  rel("APPEARS_IN", "issue-tracker", "issue-history",
    "Every change made to an issue in {a} is recorded in {b} automatically. Nobody writes to {b} directly."),
  rel("APPEARS_IN", "code", "live-system-state",
    "What is defined in {a} becomes part of {b} when the project is deployed. Nobody writes knowledge into {b} directly."),
  rel("APPEARS_IN", "error-messages", "logs",
    "What a program prints from {a} is written to {b} when the program runs. Nobody writes to {b} directly."),
];
