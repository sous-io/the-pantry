// Runs realistic searches against the real data and checks that the stores an experienced engineer
// would expect are among the matches. The searches are in scenarios.mjs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { scenarios } from "./scenarios.mjs";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "knowledge-stores.mjs");

/** The keys on one line of an answer: "key" for a store, "part>place" for a part in its place. */
function keysOnLine(line) {
  const keys = [...line.matchAll(/\(key: `([a-z0-9-]+)`\)/g)].map((match) => match[1]);
  return keys.length === 2 ? `${keys[0]}>${keys[1]}` : keys[0];
}

/** The matches of a `where` answer, whether the answer describes them or only lists them. */
function matchesOf(output) {
  const lines = output.split(/\r?\n/);
  const listStart = lines.findIndex((line) => /^## The \d+ stores that matched/.test(line));
  if (listStart >= 0) {
    return lines.slice(listStart + 1).filter((line) => line.startsWith("- Store:")).map(keysOnLine);
  }
  return lines.filter((line) => /^## Store( \d+)?:/.test(line)).map(keysOnLine);
}

for (const scenario of scenarios) {
  test(`${scenario.what}: where ${scenario.search}`, () => {
    const run = spawnSync(process.execPath, [script, "where", ...scenario.search.split(" ")], { encoding: "utf8" });
    const matches = matchesOf(run.stdout);
    for (const key of scenario.expect) {
      assert.ok(matches.includes(key), `expected ${key} among the matches, got: ${matches.join(", ") || "(none)"}`);
    }
    for (const key of scenario.absent ?? []) {
      assert.ok(!matches.includes(key), `expected ${key} NOT among the matches, got: ${matches.join(", ")}`);
    }
  });
}
