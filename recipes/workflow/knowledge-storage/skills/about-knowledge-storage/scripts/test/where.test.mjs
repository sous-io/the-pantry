import { test } from "node:test";
import assert from "node:assert/strict";
import { runUnit, exampleReply, unitModel, stores } from "./helpers.mjs";
import { where } from "../lib/where.mjs";
import { formatWhere } from "../format/where.mjs";

const reproduced = [
  ["01", ["where", "rule", "this-project", "every-session", "--exclude", "secret"]],
  ["02", ["where", "secret", "this-machine"], "variables.mjs", 0],
  ["05", ["where", "rule", "this-project", "every-session", "temporary"]],
  ["06", ["where", "rule", "for-agents", "this-project", "load-trigger"], "variables-06.mjs"],
  ["09", ["where", "secret", "public"], "variables.mjs", 1],
];

for (const [prefix, args, variablesFile = "variables.mjs", code = 0] of reproduced) {
  test(`example ${prefix} is reproduced exactly`, async () => {
    const result = await runUnit(args, variablesFile);
    assert.equal(result.text, exampleReply(prefix));
    assert.equal(result.code, code);
  });
}

test("a store matches only with every search inclusion, no search exclusion and no excluded inclusion", () => {
  const model = unitModel();
  const keys = (args) => where(model, args).matches?.map((m) => m.cand.key) ?? [];
  assert.deepEqual(keys(["secret", "this-project"]), ["local-secret-files", "secrets-manager"]);
  assert.deepEqual(keys(["secret", "this-project", "--exclude", "several-projects"]), ["local-secret-files"]);
  // Local Memories excludes `temporary`, Laws gets it from `lasting` excluding `temporary`.
  assert.equal(where(model, ["rule", "every-session", "temporary"]).shape, "no-matches");
});

test("Implies gives a search the target label", () => {
  const model = unitModel();
  const r = where(model, ["law", "this-project"]);
  assert.deepEqual(r.inclusions, ["law", "this-project", "rule"]);
  assert.equal(r.shape, "must-use");
});

test("a part whose own label was not searched prints as a line under its matching place, not as a result", () => {
  const model = unitModel();
  const r = where(model, ["rule", "for-agents", "this-project"]);
  const keys = r.matches.map((m) => m.cand.key);
  assert.deepEqual([...keys].sort(), ["local-memories", "local-skills"]);
  const skills = r.matches.find((m) => m.cand.key === "local-skills");
  assert.deepEqual(skills.moreSpecific.map((p) => [p.store.id, p.label]), [["skill-metadata", "load-trigger"]]);
  const text = formatWhere(model, r, ["where", "rule", "for-agents", "this-project"]);
  assert.match(
    text,
    /This store is listed because:\n.*\n\nMore specific places inside this store:\n- Store: "Skill Metadata" \(key: `skill-metadata`\): The information is a load trigger: a statement of when an agent must load a skill\. To search for this store, add: `load-trigger`\n/,
  );
  assert.match(text, /# 2 stores matched/);
});

test("a part is a result of its own when one of its labels was searched, even if its place matches too", () => {
  const changed = stores.map((s) => (s.id === "local-skills" ? { ...s, labels: { ...s.labels, include: [...s.labels.include, "load-trigger"] } } : s));
  const model = unitModel({ data: { stores: changed } });
  const keys = where(model, ["rule", "for-agents", "this-project", "load-trigger"]).matches.map((m) => m.cand.key);
  assert.deepEqual(keys, ["local-skills", "skill-metadata local-skills"]);
});

test("a part with no label of its own that the place lacks is left out of the block", () => {
  const changed = stores.map((s) => (s.id === "skill-metadata" ? { ...s, labels: { include: ["rule"] } } : s));
  const r = where(unitModel({ data: { stores: changed } }), ["for-agents", "this-project", "lasting"]);
  const skills = r.matches.find((m) => m.cand.key === "local-skills");
  assert.deepEqual(skills.moreSpecific, []);
  assert.ok(!r.matches.some((m) => m.cand.place));
});

test("a search with two labels joined by Excludes is refused", () => {
  const r = where(unitModel(), ["secrets", "public"]);
  assert.equal(r.shape, "refused");
  assert.equal(r.conflict.first, "secret");
  assert.deepEqual(r.conflict.keepFirst, { include: ["secrets"], exclude: [] });
});

test("a pair whose labels hold both ends of an Excludes is no result", async () => {
  const model = unitModel({
    data: {
      stores: [
        ...stores,
        { id: "public-site", name: "Public Site", description: "d", usualForm: "u", kind: "PLACE", labels: { include: ["public"] } },
        { id: "key-block", name: "Key Block", description: "d", usualForm: "u", kind: "PART_OF_PLACE", labels: { include: ["secret"] } },
      ],
      relationships: [{ type: "LIVES_IN", stores: ["key-block", "public-site"], note: "{a} in {b}." }],
    },
  });
  assert.equal(where(model, ["secret", "this-machine", "for-agents"]).matches?.length ?? 0, 0);
  const { candidates } = await import("../lib/match.mjs");
  const pair = candidates(model).find((c) => c.key === "key-block public-site");
  const { judge } = await import("../lib/match.mjs");
  assert.equal(judge(pair, ["secret"], []).isMatch, false);
});

test("a part's own exclusions take labels out of what its place gives the pair; a pair's writable is the part's", () => {
  const changed = stores.map((s) =>
    s.id === "skill-metadata" ? { ...s, labels: { include: ["load-trigger"], exclude: ["lasting"] } } : s.id === "local-skills" ? { ...s, writable: "FORBIDDEN" } : s,
  );
  const model = unitModel({ data: { stores: changed } });
  const r = where(model, ["rule", "for-agents", "this-project", "load-trigger"]);
  const pair = r.matches.find((m) => m.cand.key === "skill-metadata local-skills");
  assert.ok(!pair.cand.labelIds.has("lasting"));
  assert.equal(pair.writable, "DIRECT");
  assert.equal(where(model, ["load-trigger", "lasting", "rule"]).matches.length, 0);
});

test("a must-use note applies only when its store is a match", () => {
  const r = where(unitModel(), ["secret", "this-machine", "several-projects"]);
  assert.notEqual(r.shape, "must-use");
});

test("related stores: CopyOf brings the home in, and never a store the project excludes", () => {
  const r = where(unitModel(), ["secret", "this-project", "--exclude", "several-projects"]);
  assert.deepEqual(r.related.map((x) => x.store.id), ["secrets-manager"]);
  assert.deepEqual(r.related[0].excludedLabels, ["several-projects"]);
  const excluded = where(unitModel({ vars: { excludedStorageTypes: "vault" } }), ["secret", "this-machine"]);
  assert.deepEqual(excluded.related, []);
});

test("an excluded store that would have matched gets a footnote, and a misspelled setting a warning", () => {
  const model = unitModel({ vars: { excludedStorageTypes: "laws, shared-drvie" } });
  const r = where(model, ["rule", "this-project", "every-session", "--exclude", "secret"]);
  assert.deepEqual(r.excludedMatches, ["laws"]);
  const text = formatWhere(model, r, ["where"]);
  assert.match(text, /# Warning: a problem in this project's settings\n\nThe setting `EXCLUDED_STORAGE_TYPES` names `shared-drvie`/);
  assert.match(text, /This project's settings excluded 1 store type that would otherwise have matched: `laws`\./);
});

test("a must-use note whose store the project excludes is said outright", () => {
  const model = unitModel({ vars: { excludedStorageTypes: "local-secret-files" } });
  const r = where(model, ["secret", "this-machine"]);
  assert.equal(r.shape, "must-use-excluded");
  assert.match(formatWhere(model, r, ["where"]), /This project's settings exclude "Local Secret Files"\. Do not store/);
});

test("almost results need three labels, and a word naming a store always gives one", () => {
  const model = unitModel();
  assert.deepEqual(where(model, ["rule", "every-session"]).almost, []);
  const r = where(model, ["rule", "every-session", "vault"]);
  assert.deepEqual(r.almost.map((a) => a.store.id), ["secrets-manager"]);
  assert.match(formatWhere(model, r, ["where"]), /You mentioned `vault`, which is another name for "Secrets Manager"\./);
});

test("a word naming a store moves that store up the list", () => {
  const model = unitModel();
  const plain = where(model, ["secret", "this-project"]).matches.map((m) => m.cand.store.id);
  const pointed = where(model, ["secret", "this-project", "1password"]).matches.map((m) => m.cand.store.id);
  assert.deepEqual(plain, ["local-secret-files", "secrets-manager"]);
  assert.deepEqual(pointed, ["secrets-manager", "local-secret-files"]);
});

test("too many matches: splits by the most even labels, ties in key order, matches in key order", () => {
  const model = unitModel();
  const r = where(model, ["this-project"]);
  assert.equal(r.shape, "too-many");
  assert.deepEqual(
    r.matches.map((c) => c.key),
    [...r.matches.map((c) => c.key)].sort(),
  );
  assert.equal(r.splits.length, 3);
  const distance = (s) => Math.abs(2 * s.have - s.total);
  for (let i = 1; i < r.splits.length; i++) {
    const [a, b] = [r.splits[i - 1], r.splits[i]];
    assert.ok(distance(a) < distance(b) || (distance(a) === distance(b) && a.label < b.label));
  }
  // "Skill Metadata, in Local Skills" is not counted: the search passed none of its own labels.
  assert.match(formatWhere(model, r, ["where", "this-project"]), /## The 7 stores that matched/);
});

test("the words of a search: plural, another name, a store, a misspelling", () => {
  const model = unitModel();
  const r = where(model, ["secrets", "shared", "vault", "temporery"]);
  assert.deepEqual(
    r.words.map((w) => [w.as, w.label ?? w.store?.id ?? w.suggestion]),
    [
      ["label", "secret"],
      ["label", "several-projects"],
      ["store", "secrets-manager"],
      ["unknown", "temporary"],
    ],
  );
  const text = formatWhere(model, r, ["where", "secrets", "shared", "vault", "temporery"]);
  assert.match(text, /- `secrets`: read as the label `#secret`\. `secrets` is the plural of `secret`\./);
  assert.match(text, /- `shared`: read as the label `#several-projects`\. `shared` is another name for `#several-projects`\./);
  assert.match(text, /Did you mean the label `#temporary`\? If you did, run: `node knowledge-stores.mjs where secrets shared vault temporary`/);
});

test("a store written to only through another names it and prints no usage rules", () => {
  const model = unitModel();
  const r = where(model, ["this-project", "lasting", "last-resort"]);
  const text = formatWhere(model, r, ["where"]);
  assert.match(text, /You cannot write to this store directly\. You write to this store only through: "Commit Messages"\./);
});
