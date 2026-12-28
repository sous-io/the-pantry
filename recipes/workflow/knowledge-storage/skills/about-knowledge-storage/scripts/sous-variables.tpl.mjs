// The project's own values for the knowledge-stores.mjs script (BUILD-SPEC.md, sections 12 and 17.2).
// Sous renders this template into sous-variables.mjs each time the project is built. Edit the template in the
// workflow/knowledge-storage recipe, never the rendered file.

import os from "node:os";
import path from "node:path";

/** What Sous provides when the project is built. A value Sous does not provide is "". */
const sous = {
  projectRoot: {{ projectRoot | default: "" | json }},
  sousDir: {{ sousDir | default: "" | json }},
  harness: {{ harness.id | default: "" | json }},
  // From other recipes, when the project holds them: workflow/agent-memory and workflow/task-files.
  memoryRoot: {{ memoryRoot | default: "" | json }},
  taskFileRoot: {{ taskFileRoot | default: "" | json }},
  // Written by `sous init` into the project's env file.
  skillsRoot: {{ skillsRoot | default: "" | json }},
};

/** Store key -> the project's own value of that store's variable (STORAGE_TYPE_<KEY>). "" when not set. */
const projectValues = {
  "local-memories": {{ storageTypeLocalMemories | default: "" | json }},
  "local-skills": {{ storageTypeLocalSkills | default: "" | json }},
  "local-recipes": {{ storageTypeLocalRecipes | default: "" | json }},
  "published-recipes": {{ storageTypePublishedRecipes | default: "" | json }},
  "personal-recipe-store": {{ storageTypePersonalRecipeStore | default: "" | json }},
  "company-recipe-store": {{ storageTypeCompanyRecipeStore | default: "" | json }},
  "public-recipe-repository": {{ storageTypePublicRecipeRepository | default: "" | json }},
  "sous-core": {{ storageTypeSousCore | default: "" | json }},
  "skill-metadata": {{ storageTypeSkillMetadata | default: "" | json }},
  "sous-partials": {{ storageTypeSousPartials | default: "" | json }},
  "docs": {{ storageTypeDocs | default: "" | json }},
  "readmes": {{ storageTypeReadmes | default: "" | json }},
  "decision-records": {{ storageTypeDecisionRecords | default: "" | json }},
  "laws": {{ storageTypeLaws | default: "" | json }},
  "principles": {{ storageTypePrinciples | default: "" | json }},
  "goals": {{ storageTypeGoals | default: "" | json }},
  "plans": {{ storageTypePlans | default: "" | json }},
  "project-notes": {{ storageTypeProjectNotes | default: "" | json }},
  "inventories": {{ storageTypeInventories | default: "" | json }},
  "diagrams": {{ storageTypeDiagrams | default: "" | json }},
  "repo-assets": {{ storageTypeRepoAssets | default: "" | json }},
  "code": {{ storageTypeCode | default: "" | json }},
  "doc-blocks": {{ storageTypeDocBlocks | default: "" | json }},
  "file-headers": {{ storageTypeFileHeaders | default: "" | json }},
  "inline-comments": {{ storageTypeInlineComments | default: "" | json }},
  "schemas": {{ storageTypeSchemas | default: "" | json }},
  "tests": {{ storageTypeTests | default: "" | json }},
  "help-text": {{ storageTypeHelpText | default: "" | json }},
  "error-messages": {{ storageTypeErrorMessages | default: "" | json }},
  "package-manifests": {{ storageTypePackageManifests | default: "" | json }},
  "commit-messages": {{ storageTypeCommitMessages | default: "" | json }},
  "version-history": {{ storageTypeVersionHistory | default: "" | json }},
  "pull-requests": {{ storageTypePullRequests | default: "" | json }},
  "pr-review-comments": {{ storageTypePrReviewComments | default: "" | json }},
  "release-notes": {{ storageTypeReleaseNotes | default: "" | json }},
  "branch-and-tag-names": {{ storageTypeBranchAndTagNames | default: "" | json }},
  "issue-tracker": {{ storageTypeIssueTracker | default: "" | json }},
  "issue-comments": {{ storageTypeIssueComments | default: "" | json }},
  "issue-history": {{ storageTypeIssueHistory | default: "" | json }},
  "tracker-labels": {{ storageTypeTrackerLabels | default: "" | json }},
  "task-files": {{ storageTypeTaskFiles | default: "" | json }},
  "task-research": {{ storageTypeTaskResearch | default: "" | json }},
  "agent-transcripts": {{ storageTypeAgentTranscripts | default: "" | json }},
  "chat-email": {{ storageTypeChatEmail | default: "" | json }},
  "meeting-recordings": {{ storageTypeMeetingRecordings | default: "" | json }},
  "calendar": {{ storageTypeCalendar | default: "" | json }},
  "wiki": {{ storageTypeWiki | default: "" | json }},
  "document-drive": {{ storageTypeDocumentDrive | default: "" | json }},
  "archive": {{ storageTypeArchive | default: "" | json }},
  "secrets-manager": {{ storageTypeSecretsManager | default: "" | json }},
  "secret-item-notes": {{ storageTypeSecretItemNotes | default: "" | json }},
  "local-secret-files": {{ storageTypeLocalSecretFiles | default: "" | json }},
  "local-settings-files": {{ storageTypeLocalSettingsFiles | default: "" | json }},
  "ci-secret-variables": {{ storageTypeCiSecretVariables | default: "" | json }},
  "live-system-state": {{ storageTypeLiveSystemState | default: "" | json }},
  "cloud-metadata": {{ storageTypeCloudMetadata | default: "" | json }},
  "shared-parameters": {{ storageTypeSharedParameters | default: "" | json }},
  "logs": {{ storageTypeLogs | default: "" | json }},
  "machine-local-memory": {{ storageTypeMachineLocalMemory | default: "" | json }},
};

/** Store keys this project does not use, separated by commas. */
export const excludedStorageTypes = {{ excludedStorageTypes | default: "" | json }};

/** An absolute folder or file path, from a path that may be relative to the project root; null when there is none. */
function absolute(value) {
  if (!value) return null;
  const expanded = value === "~" || /^~[\\/]/.test(value) ? path.join(os.homedir(), value.slice(1)) : value;
  if (path.isAbsolute(expanded)) return path.normalize(expanded);
  return sous.projectRoot ? path.resolve(sous.projectRoot, expanded) : null;
}

/** A folder path written with a separator at its end, so it reads as a folder. */
const folder = (value) => (value.endsWith(path.sep) ? value : value + path.sep);

/** The file each coding tool loads at the start of every session, at the place Sous writes it by default. */
function defaultMemoriesFile() {
  if (!sous.projectRoot) return null;
  if (sous.harness === "claude-code") return path.join(sous.projectRoot, ".claude", "rules", "SOUS-MEMORIES.md");
  if (sous.harness === "codex") return path.join(sous.projectRoot, "AGENTS.override.md");
  return null;
}

/** The folder each coding tool reads the built skills from, by default. */
function defaultSkillsOutput() {
  if (!sous.projectRoot) return null;
  if (sous.harness === "claude-code") return path.join(sous.projectRoot, ".claude", "skills");
  if (sous.harness === "codex") return path.join(sous.projectRoot, ".codex", "skills");
  return null;
}

/**
 * The line for each store that Sous itself defines, when the project set nothing (section 12.2, source 2).
 * A line says only what the store looks like and where it is. It never gives an instruction.
 */
function sousLines() {
  const lines = {};

  const memories = absolute(sous.memoryRoot) ?? (sous.sousDir ? path.join(sous.sousDir, "memories") : null);
  const memoriesFile = defaultMemoriesFile();
  lines["local-memories"] =
    "In this project, Sous manages it: the source files are the Markdown files " +
    (memories ? `under \`${folder(memories)}\`` : "of this project's memories folder") +
    ", and `sous build` combines them into the file the agent loads at the start of every session" +
    (memoriesFile ? `, by default \`${memoriesFile}\`.` : ".");

  const skills = absolute(sous.skillsRoot);
  const skillsOutput = defaultSkillsOutput();
  lines["local-skills"] =
    "In this project, Sous manages it: each skill is a folder " +
    (skills ? `under \`${folder(skills)}\`` : "in this project's skills folder") +
    " with a `SKILL.tpl.md` or `SKILL.md` file, and `sous build` compiles each skill into a folder of the same name in the folder the agent reads skills from" +
    (skillsOutput ? `, by default \`${folder(skillsOutput)}\`.` : ".");

  lines["local-recipes"] =
    "In this project, Sous manages it: each recipe is a folder that holds a `sous.recipe.yaml` file" +
    (sous.sousDir ? `, by default under \`${folder(path.join(sous.sousDir, "recipes"))}\`` : "") +
    ", and every `sous build` uses these recipes straight from the working tree, with no subscription and no release.";

  lines["skill-metadata"] =
    "In this project, Sous manages it: it is the block of lines between two `---` lines at the top of a skill's `SKILL.tpl.md` file, which holds the skill's `name` and `description`, and `sous build` keeps that block at the top of the built `SKILL.md` file.";

  lines["sous-partials"] =
    "In this project, Sous manages it: a partial is a file in the `_partials` folder of a recipe, beside the recipe's `skills` folder, and `sous build` puts the partial's text in place of every line, in that recipe's files, that holds only `@~<namespace>/<recipe>/_partials/<file>`.";

  const tasks = absolute(sous.taskFileRoot);
  if (tasks) {
    lines["task-files"] = `In this project, the \`workflow/task-files\` recipe sets it up: the task files are kept under \`${folder(tasks)}\`.`;
  }

  return lines;
}

/**
 * A project's answer as a sentence. People answer the recipe's questions with a few words ("Notion, in the
 * Engineering space"), so the sentence is built around them. An answer that already opens with "In this
 * project" is a sentence of its own and is kept as it is.
 */
function answerLine(value) {
  const answer = value.trim();
  if (!answer || /^in this project\b/i.test(answer)) return answer;
  return `In this project: ${answer}${/[.!?]$/.test(answer) ? "" : "."}`;
}

/** Store key -> the second sentence of that store's description in this project. */
export const storeLines = {};

/** Store keys whose line describes this project's own implementation (which hides the Examples line). */
export const projectDescribes = [];

const defaults = sousLines();
for (const [key, value] of Object.entries(projectValues)) {
  const line = answerLine(value) || defaults[key];
  if (!line) continue;
  storeLines[key] = line;
  projectDescribes.push(key);
}
