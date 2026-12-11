// Shared by the unit tests: runs the script against test\unit-data\ and reads replies from the example files.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "../knowledge-stores.mjs";
import { buildModel } from "../lib/model.mjs";
import { labels } from "./unit-data/labels.mjs";
import { stores } from "./unit-data/stores.mjs";
import { relationships } from "./unit-data/relationships.mjs";
import { kinds } from "./unit-data/kinds.mjs";
import * as variables from "./unit-data/variables.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const unitData = path.join(here, "unit-data");
const examples = path.resolve(here, "..", "..", "..", "..", "examples");

/** Runs a command line against the unit data; `variablesFile` names a file in unit-data. */
export function runUnit(args, variablesFile = "variables.mjs") {
  return run(args, {
    KNOWLEDGE_STORES_DATA: unitData,
    KNOWLEDGE_STORES_VARIABLES: path.join(unitData, variablesFile),
  });
}

/** The reply block of an example file: its second fenced `text` block. */
export function exampleReply(prefix) {
  const file = fs.readdirSync(examples).find((f) => f.startsWith(prefix));
  const text = fs.readFileSync(path.join(examples, file), "utf8").replace(/\r\n/g, "\n");
  const blocks = [...text.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
  return blocks[1];
}

/** The model of the unit data, with changes to the data or the variables. */
export function unitModel({ data = {}, vars = {} } = {}) {
  return buildModel({ labels, stores, relationships, kinds, ...data }, { ...variables, ...vars });
}

export { labels, stores, relationships, kinds };
