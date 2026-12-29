// @ts-check
// Every store. See BUILD-SPEC.md, sections 5.3 and 6, for what a store is and how its text is written.
//
// description  what the store is, the same for every project ("This is ...")
// usualForm    what it usually looks like ("It is often ..."); a project's own sentence replaces it
// include      the labels that are true of the store in every common implementation of it
// exclude      the labels that rule the store out when an agent searches for them
// A part of a place, or a format, carries only the labels that set it apart from the place it lives in.
// A part is matched together with its place, so it is given the place's labels. A part's `exclude` list names
// the place's labels that are NOT true of the part; those are taken out of what the place gives it.

/** @typedef {import("../types.ts").Store} Store */

/** Lower case, with every run of other characters turned into one hyphen. */
const key = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Builds one store. Note keys are made from the store's id, so each note is unique across the whole data set.
 * @param {string} id
 * @param {string} name
 * @param {"PLACE" | "PART_OF_PLACE" | "FORMAT"} kind
 * @param {{ description: string, usualForm: string, include: string[], exclude?: string[], aliases?: string[],
 *   examples?: (string | [string, string])[], notes?: [string, string, string[]?][], base?: number, writable?: string }} parts
 * @returns {Store}
 */
function store(id, name, kind, parts) {
  /** @type {any} */
  const result = { id, name, kind, description: parts.description, usualForm: parts.usualForm };
  if (parts.writable) result.writable = parts.writable;
  if (parts.aliases) result.aliases = parts.aliases.map((alias) => ({ id: key(alias), name: alias }));
  // An example is a name, or [id, name] when people know it by a shorter word than its full name.
  if (parts.examples) {
    result.examples = parts.examples.map((example) =>
      Array.isArray(example) ? { id: example[0], name: example[1] } : { id: key(example), name: example });
  }
  if (parts.notes) {
    result.notes = {};
    parts.notes.forEach(([type, text, whenAll], index) => {
      result.notes[`${id}-${index + 1}`] = whenAll ? { type, text, whenAll } : { type, text };
    });
  }
  result.labels = { include: parts.include };
  if (parts.exclude) result.labels.exclude = parts.exclude;
  if (parts.base !== undefined) result.baseDisplayPriority = parts.base;
  return result;
}

const CAN = "CAN_USE";
const MUST = "MUST_USE";
const NOT_IDEAL = "NOT_IDEAL";
const RULE = "USAGE_RULE";

/** @type {Store[]} */
export const stores = [
  // ---------------------------------------------------------------------------------------------
  // Instructions for agents
  // ---------------------------------------------------------------------------------------------
  store("local-memories", "Local Memories", "PLACE", {
    description: "This is a set of short instructions that every agent session in a project is given at the start.",
    usualForm: "It is often a folder of Markdown files, stored within the version control system, that a build step combines into the file an agent loads at the start of every session.",
    include: ["rule", "this-project", "every-session", "for-agents", "lasting", "kept-short"],
    exclude: ["secret", "temporary"],
    aliases: ["memory", "agent memory", "always-loaded instructions"],
    examples: ["CLAUDE.md", "AGENTS.md", "a .cursor/rules folder"],
    notes: [
      [CAN, "Agents need to be told which skill to load, and when to load that skill. One line in this store that names the skill is enough."],
      [RULE, "Edit a source file, never the built file. The next build overwrites the built file."],
      [RULE, "Load the `about-agent-memory` skill before you write to this store, when that skill is installed."],
    ],
  }),
  store("local-skills", "Local Skills", "PLACE", {
    description: "This is a set of instructions that an agent loads only when a task needs them.",
    usualForm: "It is often a folder with one sub-folder for each skill, stored within the version control system.",
    include: ["how-to", "rule", "how-it-works", "this-project", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary"],
    aliases: ["skill", "agent skill"],
    examples: ["a .claude/skills folder", "a SKILL.md file with its reference files"],
    notes: [
      [CAN, "The instructions are long, or they come with reference files or scripts that an agent needs only for one kind of task."],
      [RULE, "Edit the source file of a skill, never the built file. The next build overwrites the built file."],
    ],
  }),
  store("local-recipes", "Local Recipes", "PLACE", {
    description: "This is a set of instruction bundles that a project keeps for itself, each one holding instructions, scripts and settings that belong together.",
    usualForm: "It is often a folder of recipes inside the project, stored within the version control system and built into this project only.",
    include: ["how-to", "rule", "this-project", "every-session", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary"],
    aliases: ["project recipe"],
    examples: ["a .sous/recipes folder"],
    notes: [
      [CAN, "Several instructions, scripts and settings belong to one subject and must be kept and changed together."],
      [NOT_IDEAL, "The information is one loose instruction. One loose instruction does not need a bundle."],
    ],
  }),
  store("published-recipes", "Published Project Recipes", "PLACE", {
    description: "This is a set of instruction bundles that a project releases, so that other projects can be given them.",
    usualForm: "It is often a folder of recipes inside the project that the project's release process publishes.",
    include: ["how-to", "rule", "several-projects", "every-session", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary", "personal"],
    aliases: ["shared recipe"],
    examples: ["a recipe that tells other projects what this project is and when to ask it"],
    notes: [
      [CAN, "Agents in other projects need to know something about this project, or must follow something because this project owns it."],
      [RULE, "A change to this store reaches every project that receives it. Find out which projects receive this store before you change anything in it."],
    ],
  }),
  store("personal-recipe-store", "Personal Recipe Store", "PLACE", {
    description: "This is a set of instructions that one person gives to agents in all of that person's projects.",
    usualForm: "It is often a private repository of recipes that only its owner's projects receive.",
    include: ["rule", "how-to", "several-projects", "personal", "every-session", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary"],
    aliases: ["personal recipes", "user recipes"],
    examples: ["a private Git repository of one person's Sous recipes"],
    notes: [[CAN, "One person wants agents to behave the same way in every project of that person, and nobody else is affected."]],
  }),
  store("company-recipe-store", "Company Recipe Store", "PLACE", {
    description: "This is a set of instructions that every project of one company is given.",
    usualForm: "It is often a private repository of recipes, and each project receives the instructions the next time that project is built.",
    include: ["rule", "how-to", "how-it-works", "several-projects", "every-session", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary", "personal", "public"],
    aliases: ["company recipes", "team recipes", "organization recipes"],
    examples: ["a private Git repository of Sous recipes that every project of one company subscribes to"],
    notes: [
      [CAN, "The information explains something that several of the company's projects share and that no single project owns, such as how its services fit together."],
      [RULE, "Write an explanation as a reference file of a skill, so that an agent loads the explanation only when a task needs it."],
      [RULE, "A change to this store reaches every project that receives it. Find out which projects receive this store before you change anything in it."],
    ],
  }),
  store("public-recipe-repository", "Public Recipe Repository", "PLACE", {
    description: "This is a set of instructions, published for anyone, that a project chooses to receive.",
    usualForm: "It is often a public repository of recipes, and a project subscribes to the recipes it wants.",
    include: ["rule", "how-to", "several-projects", "public", "every-session", "some-tasks", "for-agents", "lasting"],
    exclude: ["secret", "temporary", "personal", "this-project"],
    aliases: ["public recipes"],
    examples: ["the-pantry, the public recipe repository of Sous"],
    notes: [
      [CAN, "Any user of the tool, in any organization, could adopt the information and gain from it."],
      [NOT_IDEAL, "The information only makes sense inside one organization."],
    ],
  }),
  store("sous-core", "Sous Core", "PLACE", {
    description: "This is the set of instructions that Sous itself ships to every project, and that explains how Sous works.",
    usualForm: "It is often the core recipes inside the Sous repository, which every project receives without subscribing.",
    include: ["how-to", "how-it-works", "several-projects", "public", "every-session", "some-tasks", "for-agents", "lasting", "practically-forbidden"],
    exclude: ["secret", "temporary", "personal", "this-project"],
    examples: ["the about-sous skill"],
    base: 900,
    notes: [[NOT_IDEAL, "The information is an opinion about how people should organize their work. This store explains only how Sous works."]],
  }),
  store("skill-metadata", "Skill Metadata", "PART_OF_PLACE", {
    description: "This is the short text at the top of a skill that says what the skill is called and when an agent must load the skill.",
    usualForm: "It is often a block of a few lines at the top of the skill's main file.",
    include: ["load-trigger"],
    exclude: ["how-to", "how-it-works"],
    aliases: ["skill description", "frontmatter"],
    examples: ["the name and description lines at the top of a SKILL.md file"],
    notes: [[RULE, "Keep this text short. Every agent session is given this text for every skill, whether the session loads the skill or not."]],
  }),
  store("sous-partials", "Sous Partials", "PART_OF_PLACE", {
    description: "This is a piece of instruction text that is written once and included in several instructions.",
    usualForm: "It is often a file in a recipe's folder of partials, which other files of that recipe include by name.",
    include: ["repeated-text"],
    aliases: ["partial", "include"],
    examples: ["a paragraph on how to report back, included by three commands"],
  }),

  // ---------------------------------------------------------------------------------------------
  // Documents kept with a project
  // ---------------------------------------------------------------------------------------------
  store("docs", "Docs", "PLACE", {
    description: "This is the documentation kept with a project, which says how the project works right now.",
    usualForm: "It is often a folder named `docs` of Markdown files, stored within the version control system.",
    include: ["how-it-works", "how-to", "about-a-secret", "this-project", "for-people", "for-agents", "lasting", "still-edited"],
    exclude: ["secret", "temporary"],
    aliases: ["documentation"],
    examples: ["a docs folder of Markdown files", "a Docusaurus site", "an MkDocs site"],
    notes: [
      [CAN, "The information explains how this project works, and agents or people in other projects need the explanation too. That is not a reason to write the explanation anywhere else."],
      [RULE, "Describe only how things are now. What used to be true, and why it changed, does not belong in this store."],
    ],
  }),
  store("readmes", "README Files", "PART_OF_PLACE", {
    description: "This is the file that introduces a folder or a whole repository to someone who opens it for the first time.",
    usualForm: "It is often a file named `README.md` at the top of the folder that the file introduces.",
    include: ["about-a-folder"],
    exclude: ["setting", "what-exists", "about-a-secret"],
    aliases: ["readme"],
    examples: ["README.md", "README.rst"],
  }),
  store("decision-records", "Decision Records", "PLACE", {
    description: "This is a set of short records, one for each decision, that each say what was decided and why.",
    usualForm: "It is often a folder of numbered Markdown files, stored within the version control system, near other Markdown documents.",
    include: ["decision", "this-project", "lasting", "dated", "for-people", "for-agents"],
    exclude: ["secret", "temporary"],
    aliases: ["adr", "architecture decision records"],
    examples: ["architecture decision records (ADRs)", "MADR files", "a Decisions page in a wiki"],
    notes: [
      [CAN, "The user or the team has made a decision, and the reasons for that decision would otherwise be lost."],
      [RULE, "Write one record for each decision."],
    ],
  }),
  store("laws", "Laws", "PLACE", {
    description: "This is a short list of the most important rules for a project.",
    usualForm: "It is often a markdown file named `laws.md` and is usually stored within the version control system, near other Markdown documents.",
    include: ["law", "rule", "this-project", "every-session", "for-agents", "for-people", "lasting", "kept-short"],
    exclude: ["secret", "temporary"],
    examples: ["laws.md", "a Non-negotiables section in a contributing guide"],
  }),
  store("principles", "Principles", "PLACE", {
    description: "This is a short list of the values that a project uses to weigh a trade-off.",
    usualForm: "It is often a markdown file named `principles.md`, stored within the version control system, near other Markdown documents.",
    include: ["principle", "this-project", "every-session", "for-agents", "for-people", "lasting", "kept-short"],
    exclude: ["secret", "temporary"],
    aliases: ["tenets", "design tenets"],
    examples: ["principles.md", "a Design Tenets page"],
  }),
  store("goals", "Goals", "PLACE", {
    description: "This is a short list of what a project is trying to achieve, in order of importance.",
    usualForm: "It is often a markdown file named `goals.md`, stored within the version control system, near other Markdown documents.",
    include: ["goal", "this-project", "for-agents", "for-people", "lasting", "kept-short"],
    exclude: ["secret", "temporary"],
    aliases: ["objectives", "roadmap goals"],
    examples: ["goals.md", "an OKR list"],
  }),
  store("plans", "Plans", "PLACE", {
    description: "This is a set of documents about things a project might build, from first ideas to worked-out designs, that are not settled yet.",
    usualForm: "It is often a folder of Markdown files that are deleted or archived once the plan is settled.",
    include: ["plan", "this-project", "temporary", "still-edited", "for-people", "for-agents", "unofficial", "read-only-when-pointed-to"],
    exclude: ["secret", "lasting"],
    aliases: ["specifications", "brainstorms", "design drafts", "rfc"],
    examples: ["a design draft", "a request for comments (RFC)", "a page of brainstormed options"],
  }),
  store("project-notes", "Project Notes", "PLACE", {
    description: "This is a set of dated notes kept with a project, each one recording what an investigation found.",
    usualForm: "It is often a folder of Markdown files with a date in each file's name, stored within the version control system.",
    include: ["finding", "this-project", "lasting", "dated", "for-people", "for-agents"],
    exclude: ["secret"],
    aliases: ["notes", "research notes", "investigation notes"],
    examples: ["docs/notes/2026-11-02-queue-benchmark.md", "a lab notebook"],
  }),
  store("inventories", "Inventories", "PART_OF_PLACE", {
    description: "This is a list of things that exist, such as accounts, domains or machines, with the facts that matter about each one.",
    usualForm: "It is often a table, or a data file from which a table is generated, inside a larger document.",
    include: ["what-exists", "changes-often"],
    exclude: ["rule", "how-to", "how-it-works", "setting", "about-a-secret"],
    aliases: ["catalogs", "asset lists"],
    examples: ["a table of domains with their expiry dates", "a data file of machines and their roles"],
    notes: [[RULE, "Generate the list from the system itself wherever that is possible, and never edit a generated copy by hand."]],
  }),
  store("diagrams", "Diagrams", "FORMAT", {
    description: "This is a picture of how parts fit together, such as an architecture, a flow of data or a sequence of steps.",
    usualForm: "It is often a block of diagram text, such as Mermaid, inside a Markdown document, or a drawing file beside it.",
    include: ["diagram"],
    exclude: ["how-to", "about-a-secret", "file"],
    examples: ["Mermaid", "PlantUML", "draw.io", "Excalidraw"],
  }),
  store("repo-assets", "Repository Assets", "PART_OF_PLACE", {
    description: "This is the set of files other than code that a project keeps in its repository, such as images, fonts, PDFs and sample data.",
    usualForm: "It is often a folder named `assets` or `fixtures` inside the repository.",
    include: ["file"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["assets", "static files"],
    examples: ["assets/logo.svg", "test/fixtures/sample-invoice.pdf", "Git LFS"],
    notes: [[NOT_IDEAL, "The file is large, or several people edit the file in place. A repository handles neither well."]],
  }),

  // ---------------------------------------------------------------------------------------------
  // Code, and the text inside it
  // ---------------------------------------------------------------------------------------------
  store("code", "Code and Infrastructure as Code", "PLACE", {
    description: "This is a project's source code, configuration and infrastructure definitions, which define what exists and how it behaves.",
    usualForm: "It is often a repository of source files in the version control system.",
    include: ["how-it-works", "what-exists", "setting", "this-project", "lasting", "still-edited", "for-people", "for-agents"],
    exclude: ["secret", "temporary"],
    aliases: ["source code", "repository", "iac", "infrastructure as code"],
    examples: ["a Git repository", "Terraform modules", "AWS CDK stacks", "Kubernetes manifests"],
    notes: [[CAN, "The names, the structure and the types of the code can say the information by themselves, with no separate explanation."]],
  }),
  store("doc-blocks", "Doc Blocks", "PART_OF_PLACE", {
    description: "This is the comment directly above a function or a type that says what it is for, what it takes and what it gives back.",
    usualForm: "It is often a structured comment that documentation tools and editors read.",
    include: ["about-a-function", "part-of-the-code"],
    exclude: ["what-exists", "setting"],
    aliases: ["docstrings", "doc comments"],
    examples: ["JSDoc", "Python docstrings", "Javadoc", "rustdoc"],
  }),
  store("file-headers", "File Headers", "PART_OF_PLACE", {
    description: "This is the comment at the top of a file that says what the file is for.",
    usualForm: "It is often the first comment block in a source file.",
    include: ["about-a-file", "part-of-the-code"],
    exclude: ["what-exists", "setting"],
    aliases: ["header comments"],
    examples: ["a comment block at the top of a module"],
  }),
  store("inline-comments", "Inline Comments", "PART_OF_PLACE", {
    description: "This is a comment beside one line or a few lines of code or configuration that explains why those lines are the way they are.",
    usualForm: "It is often a single-line comment directly above the lines that the comment explains.",
    include: ["about-a-line", "part-of-the-code"],
    exclude: ["what-exists", "setting"],
    aliases: ["code comments", "why-comments"],
    examples: ["a comment that says why a loop starts at 1", "a comment above one line of a configuration file"],
  }),
  store("schemas", "Types and Schemas", "PART_OF_PLACE", {
    description: "This is the definition of the exact shape of data that a program accepts, stores or returns.",
    usualForm: "It is often a set of type definitions, a schema file or a database migration.",
    include: ["shape-of-data", "most-accurate", "part-of-the-code"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["types", "schema", "migrations"],
    examples: ["TypeScript types", "JSON Schema", "OpenAPI", "SQL migrations", "Protocol Buffers"],
  }),
  store("tests", "Tests", "PART_OF_PLACE", {
    description: "This is the set of automated checks that state what a program must do and fail when the program does something else.",
    usualForm: "It is often a set of test files beside the code they check, run by a test runner.",
    include: ["expected-behavior", "most-accurate", "part-of-the-code"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["test cases", "specs"],
    examples: ["Jest", "pytest", "Go test", "JUnit"],
  }),
  store("help-text", "Help Text", "PART_OF_PLACE", {
    description: "This is the text that a command prints to say how the command is used.",
    usualForm: "It is often the output of the command when it is run with `--help`.",
    include: ["about-a-command", "part-of-the-code"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["usage text"],
    examples: ["the output of mytool --help", "a man page"],
  }),
  store("error-messages", "Error Messages", "PART_OF_PLACE", {
    description: "This is the text that a program shows when something fails.",
    usualForm: "It is often a string in the code, shown on the screen or written to a log when the failure happens.",
    include: ["about-a-failure", "part-of-the-code"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["errors"],
    examples: ["a message that says which file is missing and how to create it"],
  }),
  store("package-manifests", "Package Manifests", "PART_OF_PLACE", {
    description: "This is the file that describes one package: what the package is for, the commands it offers and what it depends on.",
    usualForm: "It is often a file with a fixed name at the top of the package's folder.",
    include: ["about-a-package", "part-of-the-code"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["manifest"],
    examples: ["package.json", "pyproject.toml", "Cargo.toml", "go.mod"],
  }),

  // ---------------------------------------------------------------------------------------------
  // Version control and the issue tracker
  // ---------------------------------------------------------------------------------------------
  store("commit-messages", "Commit Messages", "PLACE", {
    description: "This is the text that is saved with each commit and says what that commit changed and why.",
    usualForm: "It is often a short summary line followed by a longer body, written at the moment the commit is made in the version control system.",
    include: ["change", "this-project", "lasting", "dated", "for-maintainers"],
    exclude: ["secret"],
    aliases: ["commits"],
    examples: ["Git commit messages", "Mercurial commit messages", "Subversion log messages"],
    notes: [
      [CAN, "The information explains one commit: what that commit changed and why."],
      [RULE, "Write a short summary line first, then a blank line, then the detail."],
      [RULE, "Check a commit message before you share the commit. A commit message cannot be corrected quietly after other people have the commit."],
    ],
  }),
  store("version-history", "Version History", "PLACE", {
    description: "This is the complete record of every commit made to a project, in order.",
    usualForm: "It is often a Git history, kept in the project's repository and in every copy of that repository.",
    include: ["change", "history", "this-project", "lasting", "dated", "filled-automatically"],
    exclude: ["secret", "temporary"],
    aliases: ["commit history", "blame"],
    examples: ["Git history (git log, git blame)", "Mercurial history", "Subversion history"],
    notes: [[CAN, "You are looking for when a change was made, or for who made a change."]],
  }),
  store("pull-requests", "Pull Requests", "PLACE", {
    description: "This is a request to merge a set of commits into a project, with its title, its description and its discussion.",
    usualForm: "It is often a page in the service that hosts the project's repository, with a title and a Markdown description.",
    include: ["change", "this-project", "lasting", "for-reviewers", "others-must-see", "seen-by-others"],
    exclude: ["secret"],
    aliases: ["pull request descriptions", "merge requests", "pr", "mr"],
    examples: ["GitHub pull requests", "GitLab merge requests", "Bitbucket pull requests"],
    notes: [
      [CAN, "The information covers several commits together: what the whole set changes, how the set was tested, and what deserves a close look."],
      [NOT_IDEAL, "The information must be readable from the project's files alone. A pull request is kept in the service that hosts the repository, not in the repository."],
      [RULE, "Describe the whole proposed change, not each commit in turn."],
    ],
  }),
  store("pr-review-comments", "Pull Request Review Comments", "PART_OF_PLACE", {
    description: "This is the set of questions and requests that reviewers leave on a pull request, with the replies to them.",
    usualForm: "It is often a thread of comments attached to lines of the proposed change.",
    include: ["review", "conversation"],
    exclude: ["change"],
    aliases: ["review comments", "code review"],
    examples: ["GitHub review comments", "GitLab merge request discussions"],
  }),
  store("release-notes", "Release Notes and Changelogs", "PLACE", {
    description: "This is a running list of the notable changes to a project, grouped by release.",
    usualForm: "It is often a markdown file named `CHANGELOG.md` in the project's root folder, and is usually stored within the version control system.",
    include: ["change", "this-project", "lasting", "dated", "for-users", "others-must-see"],
    exclude: ["secret", "temporary"],
    aliases: ["changelog", "release notes"],
    examples: ["a CHANGELOG.md file", "GitHub Releases", "GitLab Releases"],
    notes: [
      [CAN, "The change adds, removes or alters something that the people who use the product can see."],
      [RULE, "Add each entry under the release that the change will ship in."],
    ],
  }),
  store("branch-and-tag-names", "Branch and Tag Names", "PART_OF_PLACE", {
    description: "This is the name given to a branch or a tag in the version control system.",
    usualForm: "It is often a short name that carries a ticket number or a version number.",
    include: ["short-marker"],
    exclude: ["how-it-works", "what-exists", "setting"],
    aliases: ["branches", "tags"],
    examples: ["feature/PROJ-412-csv-export", "v2.3.0"],
  }),
  store("issue-tracker", "Issue Tracker", "PLACE", {
    description: "This is the list of a project's pieces of work, to do and done, each with what its result must satisfy.",
    usualForm: "It is often a set of issues in the service that hosts the project's repository, or in a separate tracking service. A project that has neither often keeps the list in a file in its repository.",
    include: ["work", "this-project", "lasting", "still-edited", "for-people", "for-agents", "others-must-see", "seen-by-others"],
    exclude: ["secret"],
    aliases: ["issues", "tickets", "backlog"],
    examples: [["github-issues", "GitHub Issues"], "Jira", "a TODO.md file in the repository", "Linear", ["gitlab-issues", "GitLab Issues"]],
    notes: [[RULE, "Keep what the work must satisfy in the description of the issue, not only in the comments under it."]],
  }),
  store("issue-comments", "Issue Comments", "PART_OF_PLACE", {
    description: "This is the discussion under an issue.",
    usualForm: "It is often a thread of comments below the description of the issue.",
    include: ["conversation", "progress"],
    exclude: ["work"],
    aliases: ["ticket comments"],
    examples: ["a comment on a GitHub issue", "a comment on a Jira ticket"],
  }),
  store("issue-history", "Issue Tracker History", "PART_OF_PLACE", {
    description: "This is the record of every change made to an issue, such as edits to its description and changes of its state.",
    usualForm: "It is often the activity log shown on the page of the issue.",
    include: ["history", "filled-automatically"],
    exclude: ["work", "still-edited"],
    aliases: ["ticket history", "activity log"],
    examples: ["the timeline of a GitHub issue", "the History tab of a Jira ticket"],
  }),
  store("tracker-labels", "Issue and Pull Request Labels", "PART_OF_PLACE", {
    description: "This is the set of short fields on an issue or a pull request, such as labels, a milestone and a state.",
    usualForm: "It is often a row of labels and drop-down fields beside the description.",
    include: ["short-marker", "progress"],
    exclude: ["work", "change"],
    aliases: ["labels", "milestones"],
    examples: ["priority: high", "status: blocked", "milestone 2.4"],
  }),

  // ---------------------------------------------------------------------------------------------
  // Work in flight, and what gets said along the way
  // ---------------------------------------------------------------------------------------------
  store("task-files", "Task Files", "PLACE", {
    description: "This is a file kept for one piece of work in flight, which records what is done, what is left and what is still open.",
    usualForm: "It is often a Markdown file named after the branch of the work, kept on the machine of the person doing the work.",
    include: ["progress", "this-project", "temporary", "for-agents", "kept-on-one-machine"],
    exclude: ["secret", "lasting"],
    aliases: ["task file", "handoff notes", "work log"],
    examples: ["a Markdown file named after the branch of the work"],
  }),
  store("task-research", "Task Research", "PART_OF_PLACE", {
    description: "This is a folder of raw material gathered for one piece of work, such as notes, downloads and drafts.",
    usualForm: "It is often a folder beside the task file of the work.",
    include: ["research", "finding", "unofficial", "read-only-when-pointed-to"],
    exclude: ["progress"],
    aliases: ["scratch notes", "working notes"],
    examples: ["a folder of notes and downloaded pages beside a task file"],
  }),
  store("agent-transcripts", "Agent Session Transcripts", "PLACE", {
    description: "This is the saved record of what an agent and a user said and did during a session.",
    usualForm: "It is often a set of files that the agent's tool writes on the machine where the session ran.",
    include: ["conversation", "this-project", "dated", "unofficial", "last-resort", "recorded-automatically", "kept-on-one-machine"],
    aliases: ["transcripts", "session history"],
    examples: ["the saved conversations of an agent tool"],
  }),
  store("chat-email", "Chat and Email", "PLACE", {
    description: "This is the set of messages that people send each other.",
    usualForm: "It is often a chat service with channels and direct messages, and an email account.",
    include: ["conversation", "this-project", "several-projects", "others-must-see", "dated", "unofficial", "last-resort", "seen-by-others"],
    exclude: ["secret"],
    aliases: ["chat", "email", "messages"],
    examples: ["Slack", "Microsoft Teams", "Gmail", "Discord"],
  }),
  store("meeting-recordings", "Meeting Recordings and Transcripts", "PLACE", {
    description: "This is the set of recordings of meetings and screen sessions, with the transcripts made from them.",
    usualForm: "It is often a folder of video files and generated transcripts in a shared drive or in the meeting service.",
    include: ["conversation", "this-project", "several-projects", "dated", "unofficial", "last-resort", "recorded-automatically"],
    aliases: ["recordings", "meeting transcripts"],
    examples: ["Zoom recordings", "Google Meet recordings", "Microsoft Teams recordings"],
  }),
  store("calendar", "Calendar Events", "PLACE", {
    description: "This is the set of entries that say when something happens and who takes part.",
    usualForm: "It is often a shared calendar in which each event has a time, a list of people and a description.",
    include: ["event", "this-project", "several-projects", "others-must-see", "seen-by-others"],
    exclude: ["secret"],
    aliases: ["calendar", "meetings"],
    examples: ["Google Calendar", "Outlook Calendar"],
  }),

  // ---------------------------------------------------------------------------------------------
  // Stores outside any one repository
  // ---------------------------------------------------------------------------------------------
  store("wiki", "Wiki", "PLACE", {
    description: "This is a set of pages that a company, a team or a person keeps outside any repository, for people to read.",
    usualForm: "It is often a hosted wiki or a vault of notes, with pages that link to each other.",
    include: ["how-it-works", "how-to", "decision", "about-a-secret", "this-project", "several-projects", "for-people", "lasting", "still-edited"],
    exclude: ["secret"],
    aliases: ["team wiki", "notes vault", "knowledge base"],
    examples: ["Confluence", "Notion", "Obsidian", ["github-wiki", "a GitHub wiki"]],
    notes: [[CAN, "No single repository owns the information, and people need to read it without opening a repository."]],
  }),
  store("document-drive", "Document Drive", "PLACE", {
    description: "This is a shared drive of office documents, spreadsheets and other files that several people open and edit in place.",
    usualForm: "It is often a tree of folders in a hosted drive service.",
    include: ["file", "this-project", "several-projects", "for-people", "lasting", "still-edited"],
    exclude: ["secret"],
    aliases: ["shared drive", "drive"],
    examples: ["Google Drive", "OneDrive", "Dropbox", "SharePoint"],
    notes: [[CAN, "Several people need to open the file and edit the file in place."]],
  }),
  store("archive", "Archive and Object Storage", "PLACE", {
    description: "This is long-term storage for files that nobody edits any more.",
    usualForm: "It is often a bucket in a cloud storage service.",
    include: ["file", "this-project", "several-projects", "lasting", "finished"],
    exclude: ["temporary"],
    aliases: ["object storage", "cold storage", "backups"],
    examples: [["s3", "Amazon S3"], ["gcs", "Google Cloud Storage"], "Azure Blob Storage", ["glacier", "Amazon S3 Glacier"]],
    notes: [[RULE, "Name each file so that its date and its subject can be read from the name."]],
  }),

  // ---------------------------------------------------------------------------------------------
  // Secrets
  // ---------------------------------------------------------------------------------------------
  store("secrets-manager", "Secrets Manager", "PLACE", {
    description: "This is a service that keeps secret values and gives them only to the people and programs that are allowed to have them.",
    usualForm: "It is often a hosted vault in which each secret is one named item.",
    include: ["secret", "this-project", "several-projects", "lasting"],
    exclude: ["temporary"],
    aliases: ["password manager", "vault"],
    examples: ["1Password", "Bitwarden", "AWS Secrets Manager", "HashiCorp Vault", "Azure Key Vault"],
    notes: [[RULE, "Name each item so that a reader from any project understands what the secret is for."]],
  }),
  store("secret-item-notes", "Secret Item Notes", "PART_OF_PLACE", {
    description: "This is the notes field of one item in a secrets manager.",
    usualForm: "It is often a free-text field shown beside the secret value of the item.",
    include: ["about-a-secret"],
    exclude: ["secret"],
    aliases: ["item notes"],
    examples: ["the notes field of a 1Password item", "the description of a secret in AWS Secrets Manager"],
  }),
  store("local-secret-files", "Local Secret Files", "PLACE", {
    description: "This is a file on one machine that holds the secret values the programs on that machine need.",
    usualForm: "It is often a file named `.env.local` in the project's root folder, and the file is never stored within the version control system.",
    include: ["secret", "this-project", "this-machine", "lasting", "kept-on-one-machine"],
    exclude: ["several-projects"],
    aliases: ["env file", "dotenv"],
    examples: ["a .env.local file", "a .env file", "a secrets.yaml file that is kept out of version control"],
    notes: [
      [MUST, "A secret that applies only to this machine.", ["secret", "this-machine"]],
      [RULE, "Never commit a file of this store."],
    ],
  }),
  store("local-settings-files", "Local Settings Files", "PLACE", {
    description: "This is a file on one machine that holds settings and instructions, none of them secret, for the programs and agents on that machine.",
    usualForm: "It is often a file in the project's folder that is kept out of the version control system, such as a `.local` copy of a settings file.",
    include: ["setting", "rule", "this-project", "this-machine", "lasting", "kept-on-one-machine"],
    exclude: ["secret", "several-projects"],
    aliases: ["local settings", "local overrides"],
    examples: ["settings.local.json", "CLAUDE.local.md", "a .env file of values that are not secret"],
  }),
  store("ci-secret-variables", "CI Secret Variables", "PLACE", {
    description: "This is a set of named secret values kept by a service that builds, tests or deploys a project.",
    usualForm: "It is often a list of secrets in the settings of the project's repository, on the service that hosts the repository.",
    include: ["secret", "this-project", "lasting"],
    aliases: ["ci secrets", "pipeline secrets", "deployment secrets"],
    examples: ["GitHub Actions secrets", "GitLab CI/CD variables", "CircleCI contexts"],
    notes: [
      [CAN, "A workflow that builds, tests or deploys the project needs the secret while it runs."],
      [RULE, "Write down, somewhere you can read later, which secret each value in this store was copied from. A value in this store often cannot be read back."],
    ],
  }),

  // ---------------------------------------------------------------------------------------------
  // Running systems
  // ---------------------------------------------------------------------------------------------
  store("live-system-state", "Live System State", "PLACE", {
    description: "This is the set of systems that a project runs on, read directly, as the record of what exists right now.",
    usualForm: "It is often the answer of a cloud provider's console or command-line tool, or the settings page of a hosted service.",
    include: ["what-exists", "setting", "this-project", "several-projects", "changes-often", "most-accurate", "filled-automatically"],
    aliases: ["running system", "cloud console", "production state"],
    examples: ["the AWS console", "kubectl get", "a DNS lookup", "the settings page of a hosted service"],
    notes: [[CAN, "You are looking for what exists right now, and it matters that the answer is right."]],
  }),
  store("cloud-metadata", "Cloud Resource Metadata", "PART_OF_PLACE", {
    description: "This is the set of tags and descriptions attached to one resource in a running system.",
    usualForm: "It is often a list of name and value pairs on the resource.",
    include: ["about-a-resource"],
    exclude: ["setting", "what-exists", "changes-often"],
    aliases: ["resource tags"],
    examples: ["AWS resource tags", "Kubernetes labels and annotations", "a DNS TXT record"],
  }),
  store("shared-parameters", "Shared Parameter Store", "PLACE", {
    description: "This is a service that holds values which one project publishes for other projects to read while they run.",
    usualForm: "It is often a store of named parameters in a cloud account.",
    include: ["setting", "several-projects", "lasting", "most-accurate"],
    exclude: ["secret", "temporary"],
    aliases: ["parameter store", "config service"],
    examples: ["AWS Systems Manager Parameter Store", "Consul", "etcd", "a Kubernetes ConfigMap"],
  }),
  store("logs", "Logs", "PLACE", {
    description: "This is the record that programs keep of what they did while they ran.",
    usualForm: "It is often the output of a build or a deploy, or a stream of lines in a logging service.",
    include: ["run-record", "this-project", "dated", "filled-automatically"],
    exclude: ["secret"],
    aliases: ["log files", "ci output", "build output"],
    examples: ["the output of a CI run", "Amazon CloudWatch Logs", "Datadog Logs", "a server's log files"],
    notes: [[CAN, "You are looking for what a program did, or for why a run failed."]],
  }),
  store("machine-local-memory", "Machine-Local Agent Memory", "PLACE", {
    description: "This is the memory folder that an agent's tool keeps on one machine and loads into its sessions on that machine.",
    usualForm: "It is often a folder of files in the user's home folder, which no other machine and no other person sees.",
    include: ["rule", "this-machine", "every-session", "for-agents", "practically-forbidden", "kept-on-one-machine"],
    exclude: ["secret"],
    aliases: ["auto memory", "local agent memory"],
    examples: ["the automatic memory folder of Claude Code"],
  }),
];
