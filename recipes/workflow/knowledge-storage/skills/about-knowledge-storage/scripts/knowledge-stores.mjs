#!/usr/bin/env node
// Where should a piece of information be stored, or looked for? See BUILD-SPEC.md, section 11.
// Prints the answer on standard output. Exit code: 0 for an answer, 1 when `validate` finds errors or a search
// is refused, 2 for a command line this script cannot read.

import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "./lib/load.mjs";
import { buildModel } from "./lib/model.mjs";
import { where, parseWhere } from "./lib/where.mjs";
import { describeStore, describeLabel } from "./lib/describe.mjs";
import { validate } from "./lib/validate.mjs";
import { formatWhere } from "./format/where.mjs";
import { formatDescribeStore, formatDescribeLabel } from "./format/describe.mjs";
import { formatValidate } from "./format/validate.mjs";

const USAGE = `Usage:
  node knowledge-stores.mjs where <label> [<label>...] [--exclude <label> [<label>...]]
  node knowledge-stores.mjs describe-store <word>
  node knowledge-stores.mjs describe-label <word>
  node knowledge-stores.mjs validate`;

/** Runs one command line and returns `{ text, code }`. */
export async function run(args, env = process.env) {
  const [command, ...rest] = args;
  const readable =
    (command === "where" && parseWhere(rest).include.length > 0) ||
    ((command === "describe-store" || command === "describe-label") && rest.length === 1) ||
    (command === "validate" && rest.length === 0);
  if (!readable) return { text: USAGE, code: 2 };

  const { data, variables } = await load(env);
  const model = buildModel(data, variables);
  switch (command) {
    case "where": {
      const result = where(model, rest);
      return { text: formatWhere(model, result, args), code: result.shape === "refused" ? 1 : 0 };
    }
    case "describe-store":
      return { text: formatDescribeStore(model, describeStore(model, rest[0]), args), code: 0 };
    case "describe-label":
      return { text: formatDescribeLabel(model, describeLabel(model, rest[0]), args), code: 0 };
    default: {
      const result = validate(model);
      return { text: formatValidate(model, result, args), code: result.errors.length ? 1 : 0 };
    }
  }
}

// Tests import `run`; only a command line prints.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { text, code } = await run(process.argv.slice(2));
  process.stdout.write(text + "\n");
  process.exitCode = code;
}
