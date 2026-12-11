// @ts-check
// The stores of the examples' data set. See README.md beside this file.
// Note keys start with the store's id, so that no two notes anywhere share a key.
// A `priority` is set only where the ordering rule leaves two notes of one group equal: several
// usage rules of one store, and in a part printed with its place, the part's own note (3), the
// kind's note (2, kinds.mjs) and the place's own note (1).

/** @type {import('../../types.ts').Store[]} */
export const stores = [
  // Rules for agents
  {
    id: "laws",
    name: "Laws",
    description: "This is a short list of the most important rules for a project.",
    usualForm: "It is often a markdown file named `laws.md` and is usually stored within the version control system, near other Markdown documents.",
    kind: "PLACE",
    notes: {
      "laws.must-use": { type: "MUST_USE", text: "Write a law of this project in this store.", whenAll: ["rule", "law"] },
    },
    labels: { include: ["rule", "this-project", "every-session", "law", "lasting"], exclude: ["secret", "temporary"] },
  },
  {
    id: "local-memories",
    name: "Local Memories",
    description: "This is a set of short instructions that every agent session in a project is given at the start.",
    usualForm: "It is often a Markdown file in the project's root folder that the agent reads at the start of every session.",
    kind: "PLACE",
    notes: {
      "local-memories.can-use": { type: "CAN_USE", text: "Agents need to be told which skill to load, and when to load that skill. One line in this store that names the skill is enough." },
      "local-memories.rule-one-statement": { type: "USAGE_RULE", text: "Write one statement per line, worded for an agent to follow.", priority: 3 },
      "local-memories.rule-source": { type: "USAGE_RULE", text: "Edit a source file, never the built file. The next build overwrites the built file.", priority: 2 },
      "local-memories.rule-load-skill": { type: "USAGE_RULE", text: "Load the `about-agent-memory` skill before you write to this store.", priority: 1 },
    },
    labels: { include: ["rule", "this-project", "every-session", "for-agents", "lasting"], exclude: ["secret", "temporary", "public"] },
  },
  {
    id: "local-skills",
    name: "Local Skills",
    description: "This is a set of instructions that an agent loads only when a task needs them.",
    usualForm: "It is often a folder with one sub-folder per skill, stored within the version control system.",
    kind: "PLACE",
    notes: {
      "local-skills.rule-source": { type: "USAGE_RULE", text: "Edit the source file of a skill, never the built file. The next build overwrites the built file.", priority: 1 },
    },
    labels: { include: ["rule", "for-agents", "this-project", "lasting"], exclude: ["secret", "temporary"] },
  },
  {
    id: "skill-metadata",
    name: "Skill Metadata",
    description: "This is the short text at the top of a skill that says what the skill is called and when an agent must load the skill.",
    usualForm: "It is often a block of a few lines at the top of the skill's main file.",
    kind: "PART_OF_PLACE",
    examples: [{ id: "skill-md-front-matter", name: "the `name` and `description` lines at the top of a `SKILL.md` file" }],
    notes: {
      "skill-metadata.rule-short": { type: "USAGE_RULE", text: "Keep this text short. Every agent session is given this text for every skill, whether the session loads the skill or not.", priority: 3 },
    },
    labels: { include: ["load-trigger"] },
  },
  {
    id: "company-recipe-store",
    name: "Company Recipe Store",
    description: "This is a set of instructions that every project of one company is given.",
    usualForm: "It is often a private repository of recipes, and each project receives the instructions the next time that project is built.",
    kind: "PLACE",
    examples: [{ id: "company-sous-recipe-repository", name: "a private Git repository of Sous recipes that every project of one company subscribes to" }],
    notes: {
      "company-recipe-store.rule-reach": { type: "USAGE_RULE", text: "A change to this store reaches every project that receives it. Find out which projects receive this store before you change anything in it." },
    },
    labels: { include: ["how-to", "several-projects", "rule", "for-agents", "lasting"], exclude: ["secret", "public", "temporary"] },
  },

  // Changes
  {
    id: "changelog",
    name: "Changelog",
    description: "This is a running list of the notable changes to a project, grouped by release.",
    usualForm: "It is often a markdown file named `CHANGELOG.md` in the project's root folder, and is usually stored within the version control system.",
    kind: "PLACE",
    examples: [
      { id: "changelog-md", name: "a `CHANGELOG.md` file" },
      { id: "github-releases", name: "GitHub Releases" },
      { id: "gitlab-releases", name: "GitLab Releases" },
    ],
    notes: {
      "changelog.can-use": { type: "CAN_USE", text: "The change adds, removes or alters something that the people who use the product can see." },
      "changelog.not-ideal": { type: "NOT_IDEAL", text: "The change alters only how the project's files are organized, and the people who use the product would notice nothing." },
      "changelog.rule-release": { type: "USAGE_RULE", text: "Add each entry under the release that the change will ship in.", priority: 2 },
      "changelog.rule-replacement": { type: "USAGE_RULE", text: "When a change removes something, say in the entry what replaces the removed thing.", priority: 1 },
    },
    labels: { include: ["change", "this-project", "for-users", "lasting"], exclude: ["secret", "temporary"] },
  },
  {
    id: "commit-messages",
    name: "Commit Messages",
    description: "This is the text that is saved with each commit and says what that commit changed and why.",
    usualForm: "It is often a short summary line followed by a longer body, written at the moment the commit is made in the version control system.",
    kind: "PLACE",
    examples: [
      { id: "git-commit-messages", name: "Git commit messages" },
      { id: "mercurial-commit-messages", name: "Mercurial commit messages" },
      { id: "subversion-log-messages", name: "Subversion log messages" },
    ],
    notes: {
      "commit-messages.can-use": { type: "CAN_USE", text: "The information explains one commit: what that commit changed and why." },
      "commit-messages.not-ideal": { type: "NOT_IDEAL", text: "The information says how the product works now. A commit message describes one change, and a commit message is not updated when a later change undoes that change." },
      "commit-messages.rule-summary": { type: "USAGE_RULE", text: "Write a short summary line first, then a blank line, then the detail.", priority: 2 },
      "commit-messages.rule-check": { type: "USAGE_RULE", text: "Check a commit message before you share the commit. A commit message cannot be corrected quietly after other people have the commit.", priority: 1 },
    },
    labels: { include: ["change", "this-project", "for-maintainers", "lasting"], exclude: ["secret"] },
  },
  {
    id: "pr-descriptions",
    name: "Pull Request Descriptions",
    description: "This is the title and text of a request to merge a set of commits into a project.",
    usualForm: "It is often a title and a Markdown body on the page of the request, in the service that hosts the project's repository.",
    kind: "PLACE",
    examples: [
      { id: "github-pull-requests", name: "GitHub pull requests" },
      { id: "gitlab-merge-requests", name: "GitLab merge requests" },
      { id: "bitbucket-pull-requests", name: "Bitbucket pull requests" },
    ],
    notes: {
      "pr-descriptions.can-use": { type: "CAN_USE", text: "The information covers several commits together: what the whole set changes, how the set was tested, and what deserves a close look." },
      "pr-descriptions.not-ideal": { type: "NOT_IDEAL", text: "The information must be readable from the project's files alone. A pull request description is kept in the service that hosts the repository, not in the repository." },
      "pr-descriptions.rule-whole": { type: "USAGE_RULE", text: "Describe the whole proposed change, not each commit in turn.", priority: 2 },
      "pr-descriptions.rule-breaks": { type: "USAGE_RULE", text: "State near the top of the description anything that the change removes or breaks.", priority: 1 },
    },
    labels: { include: ["change", "this-project", "for-reviewers", "lasting"], exclude: ["secret"] },
  },
  {
    id: "version-history",
    name: "Version History",
    description: "This is the complete record of every commit made to a project, in order.",
    usualForm: "It is often a Git history, kept in the project's repository and in every copy of that repository.",
    kind: "PLACE",
    examples: [
      { id: "git", name: "Git" },
      { id: "mercurial", name: "Mercurial" },
      { id: "subversion", name: "Subversion" },
    ],
    notes: {
      "version-history.can-use": { type: "CAN_USE", text: "You are looking for when a change was made, or for who made a change." },
    },
    labels: { include: ["change", "this-project", "filled-automatically", "lasting"], exclude: ["secret", "temporary"] },
  },

  // Secrets
  {
    id: "local-secret-files",
    name: "Local Secret Files",
    description: "This is a file on one machine that holds the secret values the programs on that machine need.",
    usualForm: "It is often a file named `.env.local` in the project's root folder, and it is never stored within the version control system.",
    kind: "PLACE",
    examples: [
      { id: "env-local", name: "a `.env.local` file" },
      { id: "env", name: "a `.env` file" },
      { id: "secrets-yaml", name: "a `secrets.yaml` file that is kept out of version control" },
    ],
    notes: {
      "local-secret-files.must-use": { type: "MUST_USE", text: "Store a secret that applies only to this machine in this store.", whenAll: ["secret", "this-machine"] },
      "local-secret-files.rule-never-commit": { type: "USAGE_RULE", text: "Never commit a file of this store." },
    },
    labels: { include: ["secret", "this-project", "this-machine"], exclude: ["public", "several-projects"] },
  },
  {
    id: "ci-secret-variables",
    name: "CI Secret Variables",
    description: "This is a set of named secret values kept by a service that builds, tests or deploys a project.",
    usualForm: "It is often a list of secrets in the settings of the project's repository, on the service that hosts the repository.",
    kind: "PLACE",
    examples: [
      { id: "github-actions-secrets", name: "GitHub Actions secrets" },
      { id: "gitlab-ci-cd-variables", name: "GitLab CI/CD variables" },
      { id: "circleci-contexts", name: "CircleCI contexts" },
    ],
    notes: {
      "ci-secret-variables.can-use": { type: "CAN_USE", text: "A workflow that builds, tests or deploys the project needs the secret while it runs." },
      "ci-secret-variables.rule-source": { type: "USAGE_RULE", text: "Write down, somewhere you can read later, which secret each value in this store was copied from. A value in this store often cannot be read back." },
    },
    labels: { include: ["secret", "this-project", "lasting"], exclude: ["public"] },
  },
  {
    id: "secrets-manager",
    name: "Secrets Manager",
    description: "This is a service that keeps secret values encrypted and gives each value only to the people and programs allowed to read that value.",
    usualForm: "It is often a password manager or a cloud secret service that a whole team uses.",
    kind: "PLACE",
    labels: { include: ["secret", "this-project", "several-projects", "lasting"], exclude: ["public"] },
  },
  {
    id: "secret-item-notes",
    name: "Secret Item Notes",
    description: "This is the free text kept with one item in a secrets manager, beside the secret value of that item.",
    usualForm: "It is often a notes field at the bottom of the item.",
    kind: "PART_OF_PLACE",
    labels: { include: ["secret"] },
  },

  // Files
  {
    id: "archive",
    name: "Archive and Object Storage",
    description: "This is long-term storage for files that nobody edits any more.",
    usualForm: "It is often a bucket in a cloud storage service.",
    kind: "PLACE",
    examples: [
      { id: "s3", name: "Amazon S3" },
      { id: "google-cloud-storage", name: "Google Cloud Storage" },
      { id: "azure-blob-storage", name: "Azure Blob Storage" },
    ],
    notes: {
      "archive.rule-file-name": { type: "USAGE_RULE", text: "Name each file so that its date and its subject can be read from the name." },
    },
    labels: { include: ["file", "several-projects", "this-project", "finished", "lasting"], exclude: ["temporary"] },
  },
  {
    id: "document-drive",
    name: "Document Drive",
    description: "This is a shared drive of office documents, spreadsheets and other files that several people open and edit in place.",
    usualForm: "It is often a tree of folders in a hosted drive service.",
    kind: "PLACE",
    examples: [
      { id: "google-drive", name: "Google Drive" },
      { id: "onedrive", name: "OneDrive" },
      { id: "dropbox", name: "Dropbox" },
    ],
    notes: {
      "document-drive.can-use": { type: "CAN_USE", text: "Several people need to open the file and edit the file in place." },
    },
    labels: { include: ["file", "several-projects", "this-project", "lasting"], exclude: ["secret"] },
  },

  // Explanations and decisions
  {
    id: "wiki",
    name: "Wiki",
    description: "This is a set of linked pages that several people write and edit in a browser.",
    usualForm: "It is often a space in a hosted wiki service.",
    kind: "PLACE",
    examples: [
      { id: "confluence", name: "Confluence" },
      { id: "notion", name: "Notion" },
      { id: "mediawiki", name: "MediaWiki" },
    ],
    labels: { include: ["how-to", "how-it-works", "several-projects", "lasting"], exclude: ["secret"] },
  },
  {
    id: "decision-records",
    name: "Decision Records",
    description: "This is a set of short records, one for each decision, that each say what was decided and why.",
    usualForm: "It is often a folder of numbered Markdown files, stored within the version control system, near other Markdown documents.",
    kind: "PLACE",
    aliases: [
      { id: "adr", name: "ADR" },
      { id: "architecture-decision-records", name: "architecture decision records" },
    ],
    examples: [
      { id: "adr-files", name: "architecture decision records (ADRs)" },
      { id: "madr", name: "MADR files" },
      { id: "wiki-decisions-page", name: "a \"Decisions\" page in a wiki" },
    ],
    notes: {
      "decision-records.can-use": { type: "CAN_USE", text: "The user or the team has made a decision, and the reasons for that decision would otherwise be lost." },
      "decision-records.rule-one-record": { type: "USAGE_RULE", text: "Write one record for each decision, and include the options that were turned down." },
    },
    labels: { include: ["decision", "this-project", "lasting", "dated"], exclude: ["secret", "temporary"] },
  },
  {
    id: "docs",
    name: "Docs",
    description: "This is a set of documents that explain how a project works now and how to use it.",
    usualForm: "It is often a folder of Markdown files named `docs`, stored within the version control system.",
    kind: "PLACE",
    labels: { include: ["how-it-works", "how-to", "this-project", "lasting"], exclude: ["secret"] },
  },

  // Code
  {
    id: "code",
    name: "Code",
    description: "This is the source code of a project: the files that programs are built and run from.",
    usualForm: "It is often a folder of source files, stored within the version control system.",
    kind: "PLACE",
    labels: { include: ["this-project", "how-it-works", "lasting"], exclude: ["secret"] },
  },
  {
    id: "doc-blocks",
    name: "Doc Blocks",
    description: "This is a comment written directly above a function, a class or a module that says what that code does and how to call that code.",
    usualForm: "It is often a block comment in a fixed format, such as JSDoc or a Python docstring.",
    kind: "PART_OF_PLACE",
    labels: { include: ["how-to"] },
  },
  {
    id: "inline-comments",
    name: "Inline Comments",
    description: "This is a short comment written beside a line of code that says why that line is the way it is.",
    usualForm: "It is often one line that starts with the comment marker of the language.",
    kind: "PART_OF_PLACE",
    labels: { include: ["for-maintainers"] },
  },

  // Work
  {
    id: "issue-tracker",
    name: "Issue Tracker",
    description: "This is a list of the pieces of work on a project, each with its own page of description and discussion.",
    usualForm: "It is often the issues of the service that hosts the project's repository.",
    kind: "PLACE",
    labels: { include: ["this-project", "lasting"], exclude: ["secret"] },
  },
  {
    id: "plans",
    name: "Plans",
    description: "This is a document that sets out the steps of a piece of work before that work starts.",
    usualForm: "It is often a Markdown file in a notes folder that is kept out of the version control system.",
    kind: "PLACE",
    labels: { include: ["plan", "this-project", "temporary"], exclude: ["secret"] },
  },
  {
    id: "project-notes",
    name: "Project Notes",
    description: "This is a set of working notes about a project, written while the work is going on.",
    usualForm: "It is often a folder of Markdown files that is kept out of the version control system.",
    kind: "PLACE",
    labels: { include: ["this-project", "temporary", "how-it-works"], exclude: ["secret"] },
  },
  {
    id: "release-notes",
    name: "Release Notes",
    description: "This is the announcement that comes with one release of a product and tells the people who use the product what is new.",
    usualForm: "It is often a page on the product's website or a section of the release on the service that hosts the repository.",
    kind: "PLACE",
    labels: { include: ["for-users", "this-project", "lasting"], exclude: ["secret", "temporary"] },
  },
  {
    id: "task-files",
    name: "Task Files",
    description: "This is a file that records the state of one task, so that a later agent session can carry on with the task.",
    usualForm: "It is often a Markdown file named after the task, in a folder that is kept out of the version control system.",
    kind: "PLACE",
    labels: { include: ["this-project", "temporary"], exclude: ["secret"] },
  },
];
