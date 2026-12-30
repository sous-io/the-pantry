// Run with: node --test check-project-docs.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkProjectDocs, parsePage } from "../check-project-docs.mjs";

const SCRIPT = fileURLToPath(new URL("../check-project-docs.mjs", import.meta.url));
const BACK = "[README.md](README.md)";

const good = () => ({
  "LICENSE.md": "All rights reserved.",
  "README.md": `# Widget API

Makes widgets.

## Quickstart

See [docs/markdown/installation.md](docs/markdown/installation.md).

## Sous

Uses [Sous](https://sous.io).

## Project Documentation

[Project Documentation (docs/markdown/README.md)](docs/markdown/README.md)
`,
  "docs/markdown/README.md": `# Docs

- [installation.md](installation.md): setup.
- [architecture.md](architecture.md): parts.
- [usage.md](usage.md): tasks.
`,
  "docs/markdown/installation.md": `# Installation

${BACK}

## Prerequisites

1. Sous: \`npm install -g @sous-io/sous\`
2. Node.js 22

## Setup

1. Install:

   \`\`\`bash
   npm install
   sous build
   \`\`\`
`,
  "docs/markdown/architecture.md": `# Architecture\n\n${BACK}\n`,
  "docs/markdown/usage.md": `# Usage\n\n${BACK}\n\n## Make a Widget\n`,
});

// Writes the files to a new folder, runs the check, and returns "rule file:line" for each finding.
function check(t, changes = {}, { options, git = false } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "project-docs-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [name, content] of Object.entries({ ...good(), ...changes })) {
    if (content === null) continue;
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    writeFileSync(path.join(root, name), content);
  }
  if (git) {
    execFileSync("git", ["-C", root, "init", "-q"]);
    execFileSync("git", ["-C", root, "add", "."]);
  }
  const { findings } = checkProjectDocs(root, options);
  return { root, findings, short: findings.map((f) => `${f.rule} ${f.file}${f.line ? `:${f.line}` : ""}`) };
}
const add = (name, text) => ({ [`docs/markdown/${name}`]: good()[`docs/markdown/${name}`] + text });

test("a repo that follows the layout has no findings", (t) => {
  assert.deepEqual(check(t).findings, []);
});

test("every required page is reported when missing", (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "project-docs-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const missing = checkProjectDocs(root).findings.filter((f) => f.rule === "missing-page").map((f) => f.file);
  assert.deepEqual(missing, ["README.md", "docs/markdown/README.md", "docs/markdown/installation.md", "docs/markdown/architecture.md", "docs/markdown/usage.md"]);
});

test("a missing LICENSE.md is only a warning", (t) => {
  const { findings } = check(t, { "LICENSE.md": null });
  assert.deepEqual(findings.map((f) => [f.rule, f.severity]), [["license", "warning"]]);
});

test("the root README.md needs a Quickstart, a Sous link and one labelled link to the table of contents", (t) => {
  assert.deepEqual(check(t, { "README.md": "# Widget API\n" }).short, ["root-readme README.md", "root-readme README.md", "root-readme README.md"]);
  const twice = `${good()["README.md"]}\n[docs/markdown/README.md](docs/markdown/README.md)\n`;
  assert.deepEqual(check(t, { "README.md": twice }).short, ["root-readme README.md:17"]);
  const unlabelled = good()["README.md"].replace("## Project Documentation", "## More").replace("Project Documentation (docs/markdown/README.md)", "docs/markdown/README.md");
  assert.deepEqual(check(t, { "README.md": unlabelled }).short, ["root-readme README.md:15"]);
});

test("only the Quickstart may link to another docs page", (t) => {
  const readme = `${good()["README.md"]}\nSee [usage.md](docs/markdown/usage.md).\n`;
  assert.deepEqual(check(t, { "README.md": readme }).short, ["root-readme README.md:17"]);
});

test("the table of contents lists every page, and is the only one", (t) => {
  assert.deepEqual(check(t, { "docs/markdown/glossary.md": BACK }).short, ["table-of-contents docs/markdown/README.md"]);
  assert.deepEqual(check(t, add("usage.md", "\n## Contents\n")).short, ["table-of-contents docs/markdown/usage.md:7"]);
  const nested = check(t, {
    ...add("README.md", "- [operations/README.md](operations/README.md): services.\n"),
    "docs/markdown/operations/README.md": "[../README.md](../README.md)",
  });
  assert.deepEqual(nested.short, ["table-of-contents docs/markdown/operations/README.md"]);
});

test("every page links back to the table of contents, a page in a subfolder included", (t) => {
  assert.deepEqual(check(t, { "docs/markdown/usage.md": "# Usage\n" }).short, ["back-link docs/markdown/usage.md"]);
  const toc = add("README.md", "- [operations/billing.md](operations/billing.md): billing.\n");
  assert.deepEqual(check(t, { ...toc, "docs/markdown/operations/billing.md": "[../README.md](../README.md)" }).short, []);
  assert.deepEqual(check(t, { ...toc, "docs/markdown/operations/billing.md": "# Billing" }).short, ["back-link docs/markdown/operations/billing.md"]);
});

test("dead files, dead headings and links out of the repo are reported", (t) => {
  const { short } = check(t, add("architecture.md", `
[gone.md](gone.md)
[usage.md](usage.md#no-such-task)
[usage.md](usage.md#make-a-widget)
[other](../../../other)
![A picture](missing.png)
`));
  assert.deepEqual(short, [4, 5, 7, 8].map((n) => `dead-link docs/markdown/architecture.md:${n + 1}`));
});

test("a link's text shows the file's name; same-page and external links are exempt", (t) => {
  const { short } = check(t, add("usage.md", `
See [the parts](architecture.md).
See ["Setup" in installation.md](installation.md#setup).
See [above](#make-a-widget).
See [the parts][arch].

[arch]: architecture.md
`));
  assert.deepEqual(short, ["link-text docs/markdown/usage.md:7", "link-text docs/markdown/usage.md:10"]);
});

test("links in code and comments are not links", (t) => {
  const { short } = check(t, add("usage.md", "\n```md\n[x](gone.md)\n```\n\n`[x](gone.md)`\n\n<!-- [x](gone.md) -->\n"));
  assert.deepEqual(short, []);
});

test("external links belong in external-resources.md", (t) => {
  const text = "\n[Docs](https://example.com) and [local](http://localhost:3000)\n";
  assert.deepEqual(check(t, add("usage.md", text)).findings.map((f) => [f.rule, f.severity, f.line]), [["external-link", "warning", 7]]);
  const { short } = check(t, { ...add("README.md", "- [external-resources.md](external-resources.md)\n"), "docs/markdown/external-resources.md": BACK + text });
  assert.deepEqual(short, []);
});

test("paired pages link to each other", (t) => {
  const { short } = check(t, { ...add("README.md", "- [api.md](api.md)\n- [development.md](development.md)\n"), "docs/markdown/api.md": BACK, "docs/markdown/development.md": BACK });
  assert.deepEqual(short.sort(), ["api", "development", "installation", "usage"].map((n) => `missing-pair-link docs/markdown/${n}.md`));
});

test("installation.md starts with Sous and Node.js 22 and ends with sous build", (t) => {
  const page = good()["docs/markdown/installation.md"];
  const rules = (text, more) => check(t, { "docs/markdown/installation.md": text, ...more }).findings.map((f) => f.message);
  assert.match(rules(page.replace("Node.js 22", "Node.js 18"))[0], /does not name Node\.js 22/);
  assert.match(rules(page.replace("npm install -g @sous-io/sous", "installed"))[0], /does not name Sous/);
  assert.match(rules(page.replace("1. Sous", "1. Docker\n2. Git\n3. Sous"))[0], /must start with Sous/);
  assert.match(rules(page.replace("sous build", "sous build\n   npm test"))[0], /"npm test" comes after it/);
  assert.match(rules(page.replace("sous build", "true"))[0], /no "sous build"/);
  assert.deepEqual(rules(page.replace("## Prerequisites", "## Before").replace("## Setup", "## After")).length, 2);
});

test("a tracked .githooks folder needs the hooks command, unless another tool manages it", (t) => {
  const hook = { ".githooks/pre-commit": "#!/bin/sh\n" };
  const git = { git: true };
  assert.deepEqual(check(t, hook, git).short, ["installation docs/markdown/installation.md:10"]);
  const page = good()["docs/markdown/installation.md"].replace("sous build", "sous build\n   git config core.hooksPath .githooks");
  assert.deepEqual(check(t, { ...hook, "docs/markdown/installation.md": page }, git).short, []);
  const managed = { "package.json": '{"scripts":{"prepare":"git config core.hooksPath .githooks"}}' };
  assert.deepEqual(check(t, { ...hook, ...managed }, git).short, []);
});

test("a setup script may run sous build and turn on the hooks, and the check reads it", (t) => {
  const setup = (command, files) => {
    const page = good()["docs/markdown/installation.md"].replace("npm install\n   sous build", command);
    return check(t, { ".githooks/pre-commit": "#!/bin/sh\n", "docs/markdown/installation.md": page, ...files }, { git: true }).findings.map((f) => f.message);
  };
  const works = 'run(["sous", "build"]);\nrun(["git", "config", "core.hooksPath", ".githooks"]);\n';
  // Through a file, and a file that one starts.
  const chain = { "setup.sh": '#!/bin/sh\nexec node setup.mjs "$@"\n', "setup.mjs": 'import "./scripts/clone.mjs";\n', "scripts/clone.mjs": works };
  assert.deepEqual(setup("./setup.sh", chain), []);
  assert.deepEqual(setup("node setup.mjs", chain), []);
  // Through a package.json script and a make target.
  assert.deepEqual(setup("npm run setup", { "package.json": '{"scripts":{"setup":"node tools/up.mjs"}}', "tools/up.mjs": works }), []);
  assert.deepEqual(setup("make setup", { Makefile: "test:\n\tnpm test\n\nsetup: deps\n\tsous build\n\tgit config core.hooksPath .githooks\n" }), []);
  // A script that does neither, says so only in a comment, or does not exist.
  assert.equal(setup("./setup.sh", { "setup.sh": "#!/bin/sh\n# sous build, core.hooksPath\nnpm install\n" }).length, 2);
  assert.equal(setup("./setup.sh", {}).length, 2);
  assert.equal(setup("make test", { Makefile: "test:\n\tnpm test\n\nsetup:\n\tsous build\n" }).length, 2);
  // One that builds and leaves the hooks out, and a command after the script.
  assert.match(setup("./setup.sh", { "setup.sh": "sous build\n" }).join(), /^The repo tracks a \.githooks folder/);
  assert.match(setup("./setup.sh\n   npm test", chain).join(), /"npm test" comes after it/);
});

test("the root README.md may label its link to the table of contents only Project Documentation", (t) => {
  const readme = good()["README.md"].replace("Project Documentation (docs/markdown/README.md)", "Project Documentation");
  assert.deepEqual(check(t, { "README.md": readme }).short, []);
  assert.deepEqual(check(t, add("usage.md", "\nSee [Project Documentation](README.md).\n")).short, ["link-text docs/markdown/usage.md:7"]);
});

test("a part of a template that was never filled in is reported", (t) => {
  assert.deepEqual(check(t, add("usage.md", "\n<<What the reader\nshould see.>>\n")).short, ["unfilled-template docs/markdown/usage.md:7"]);
});

test("--docs and --ignore change what is read", (t) => {
  const moved = Object.fromEntries(Object.entries(good()).map(([name, text]) => [name.replace("docs/markdown", "guide"), text.replaceAll("docs/markdown", "guide")]));
  const none = Object.fromEntries(Object.keys(good()).map((name) => [name, null]));
  assert.deepEqual(check(t, { ...none, ...moved }, { options: { docs: "guide" } }).short, []);
  const generated = { "docs/markdown/generated/a.md": "# A" };
  assert.equal(check(t, generated).short.length, 2);
  assert.deepEqual(check(t, generated, { options: { ignore: ["docs/markdown/generated/"] } }).short, []);
});

test("repeated headings and punctuation get the anchors GitHub gives them", () => {
  const { anchors } = parsePage("# What's `new`?\n\n## Setup\n\n## Setup\n");
  assert.deepEqual([...anchors], ["whats-new", "setup", "setup-1"]);
});

test("the command line exits with 0, 1 or 2", (t) => {
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  const { root } = check(t);
  assert.equal(run(root).status, 0);
  rmSync(path.join(root, "docs/markdown/usage.md"));
  const failed = run(root, "--json");
  assert.equal(failed.status, 1);
  assert.equal(JSON.parse(failed.stdout).findings[0].rule, "missing-page");
  assert.equal(run(root, "--nope").status, 2);
  assert.equal(run(path.join(root, "nowhere")).status, 2);
  assert.equal(run(root, "--docs", "../elsewhere").status, 2);
});
