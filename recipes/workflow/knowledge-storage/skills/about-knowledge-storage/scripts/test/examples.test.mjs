// Checks that knowledge-stores.mjs prints each approved example's reply, character for character.
// The command and the reply are read from the example files themselves. See fixture/README.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "..", "knowledge-stores.mjs");
const examplesDir = path.join(here, "..", "..", "..", "..", "examples");
const fixtureDir = path.join(here, "fixture");
const expectedDir = path.join(here, "expected");

/** Line endings to \n, and at most one trailing newline removed. */
const normalize = (text) => text.replace(/\r\n?/g, "\n").replace(/\n$/, "");

/** The two fenced `text` blocks of an example file: the command, then the reply. */
function readExample(file) {
  const text = readFileSync(path.join(examplesDir, file), "utf8").replace(/\r\n?/g, "\n");
  const blocks = [...text.matchAll(/^```text\n([\s\S]*?)^```$/gm)].map((match) => match[1]);
  assert.equal(blocks.length, 2, `${file} must hold exactly two fenced text blocks, the command and the reply.`);
  const command = blocks[0].trim().replace(/^>\s*/, "");
  const words = command.split(/\s+/);
  const at = words.findIndex((word) => word.endsWith("knowledge-stores.mjs"));
  assert.ok(at >= 0, `${file}: the command does not run knowledge-stores.mjs: ${command}`);
  return { args: words.slice(at + 1), reply: blocks[1] };
}

/** The data folder for an example: its own variant when one exists, otherwise the base. */
const dataFor = (number) =>
  existsSync(path.join(fixtureDir, number, "index.mjs")) ? path.join(fixtureDir, number) : fixtureDir;

/** The project values for an example: its own file when one exists, otherwise the shared one. */
const variablesFor = (number) => {
  const own = path.join(fixtureDir, "variables", `${number}.mjs`);
  return existsSync(own) ? own : path.join(fixtureDir, "variables", "default.mjs");
};

/** A message naming the first line where the two texts differ. */
function firstDifference(expected, actual) {
  const e = expected.split("\n");
  const a = actual.split("\n");
  const length = Math.max(e.length, a.length);
  for (let i = 0; i < length; i++) {
    if (e[i] !== a[i]) {
      const show = (line) => (line === undefined ? "(no line: the output ended)" : JSON.stringify(line));
      return `The output differs from line ${i + 1} on.\n  expected: ${show(e[i])}\n  actual:   ${show(a[i])}`;
    }
  }
  return "The output is the same.";
}

const files = readdirSync(examplesDir).filter((file) => /^\d\d-.*\.md$/.test(file)).sort();

test("the 14 example files are present", () => {
  assert.equal(files.length, 14, `Expected 14 example files in ${examplesDir}, found ${files.length}.`);
});

for (const file of files) {
  const number = file.slice(0, 2);
  test(`example ${file}`, () => {
    const { args, reply } = readExample(file);
    const expectedFile = path.join(expectedDir, `${number}.txt`);
    const expected = normalize(existsSync(expectedFile) ? readFileSync(expectedFile, "utf8") : reply);

    assert.ok(existsSync(script), `The script does not exist yet: ${script}`);
    const result = spawnSync(process.execPath, [script, ...args], {
      cwd: path.dirname(script),
      encoding: "utf8",
      env: {
        ...process.env,
        KNOWLEDGE_STORES_DATA: dataFor(number),
        KNOWLEDGE_STORES_VARIABLES: variablesFor(number),
      },
    });
    assert.ifError(result.error);
    const actual = normalize(result.stdout);
    if (actual !== expected) {
      const stderr = result.stderr.trim() ? `\nStandard error:\n${result.stderr.trim()}` : "";
      assert.fail(`${firstDifference(expected, actual)}\n(exit code ${result.status})${stderr}`);
    }
  });
}
