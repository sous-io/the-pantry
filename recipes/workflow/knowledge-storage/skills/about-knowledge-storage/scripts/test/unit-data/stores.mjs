// @ts-check
// A small set of stores, worded as in examples 01, 02, 05 and 06.

/** @type {import("../../types").Store[]} */
export const stores = [
  {
    id: "laws",
    name: "Laws",
    description: "This is a short list of the most important rules for a project.",
    usualForm: "It is often a markdown file named `laws.md` and is usually stored within the version control system, near other Markdown documents.",
    kind: "PLACE",
    labels: { include: ["rule", "this-project", "every-session", "law", "lasting"], exclude: ["secret"] },
    notes: { "laws-1": { type: "MUST_USE", text: "", whenAll: ["rule", "law"] } },
  },
  {
    id: "local-memories",
    name: "Local Memories",
    description: "This is a set of short instructions that every agent session in a project is given at the start.",
    usualForm: "It is often a file named `AGENTS.md` or `CLAUDE.md` in the project's root folder.",
    kind: "PLACE",
    examples: [{ id: "claude-md", name: "a `CLAUDE.md` file" }],
    labels: { include: ["rule", "this-project", "every-session", "for-agents", "lasting"], exclude: ["secret", "temporary", "public"] },
    notes: {
      "local-memories-1": {
        type: "CAN_USE",
        text: "Agents need to be told which skill to load, and when to load that skill. One line in this store that names the skill is enough.",
      },
      "local-memories-2": { type: "USAGE_RULE", text: "Write one statement per line, worded for an agent to follow." },
      "local-memories-3": { type: "USAGE_RULE", text: "Edit a source file, never the built file. The next build overwrites the built file." },
      "local-memories-4": { type: "USAGE_RULE", text: "Load the `about-agent-memory` skill before you write to this store." },
    },
  },
  {
    id: "local-skills",
    name: "Local Skills",
    description: "This is a set of instructions that an agent loads only when a task needs them.",
    usualForm: "It is often a folder with one sub-folder per skill, stored within the version control system.",
    kind: "PLACE",
    labels: { include: ["rule", "for-agents", "this-project", "lasting"], exclude: ["secret", "temporary"] },
    notes: {
      "local-skills-1": { type: "USAGE_RULE", text: "Edit the source file of a skill, never the built file. The next build overwrites the built file." },
    },
  },
  {
    id: "skill-metadata",
    name: "Skill Metadata",
    description: "This is the short text at the top of a skill that says what the skill is called and when an agent must load the skill.",
    usualForm: "It is often a block of a few lines at the top of the skill's main file.",
    kind: "PART_OF_PLACE",
    examples: [{ id: "skill-frontmatter", name: "the `name` and `description` lines at the top of a `SKILL.md` file" }],
    labels: { include: ["load-trigger"] },
    notes: {
      "skill-metadata-1": {
        type: "USAGE_RULE",
        text: "Keep this text short. Every agent session is given this text for every skill, whether the session loads the skill or not.",
      },
    },
  },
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
      { id: "dotenv-vault", name: "a fourth example that is never shown" },
    ],
    labels: { include: ["secret", "this-project", "this-machine"], exclude: ["public", "several-projects"] },
    notes: {
      "local-secret-files-1": { type: "MUST_USE", text: "", whenAll: ["secret", "this-machine"] },
      "local-secret-files-2": { type: "USAGE_RULE", text: "Never commit a file of this store." },
    },
  },
  {
    id: "secrets-manager",
    name: "Secrets Manager",
    description: "This is a service that keeps secret values and lets people and programs read them.",
    usualForm: "It is often a hosted password manager or a cloud secret service.",
    kind: "PLACE",
    aliases: [{ id: "vault", name: "vault" }],
    examples: [{ id: "1password", name: "1Password" }],
    labels: { include: ["secret", "this-project", "several-projects"] },
  },
  {
    id: "commit-messages",
    name: "Commit Messages",
    description: "This is the text that is saved with each commit and says what that commit changed and why.",
    usualForm: "It is often a short summary line followed by a longer body.",
    kind: "PLACE",
    labels: { include: ["this-project", "lasting"] },
  },
  {
    id: "version-history",
    name: "Version History",
    description: "This is the complete record of every commit made to a project, in order.",
    usualForm: "It is often a Git history.",
    kind: "PLACE",
    writable: "INDIRECT",
    labels: { include: ["this-project", "lasting", "last-resort"] },
  },
];
