import { test } from "node:test";
import assert from "node:assert/strict";
import { runUnit, unitModel, labels, stores, relationships } from "./helpers.mjs";
import { normalize, numberForms, distance, closest } from "../lib/words.mjs";
import { candidate } from "../lib/match.mjs";
import { collectNotes } from "../lib/notes.mjs";
import { validate } from "../lib/validate.mjs";
import { describeStore, describeLabel } from "../lib/describe.mjs";

test("words are normalized and read in the singular or the plural", () => {
  assert.equal(normalize("Every_Session!"), "every-session");
  assert.ok(numberForms("secrets").some((f) => f.form === "secret" && f.relation === "plural"));
  assert.ok(numberForms("memory").some((f) => f.form === "memories" && f.relation === "singular"));
  assert.equal(distance("temporery", "temporary"), 1);
  assert.deepEqual(closest("temporery", ["temporary", "secret"]), ["temporary"]);
  assert.deepEqual(closest("xyz", ["temporary"]), []);
});

test("a store's labels include implied labels, and its exclusions the targets of Excludes", () => {
  const model = unitModel();
  assert.deepEqual(model.includesOf(model.storeById.get("laws")), ["rule", "this-project", "every-session", "law", "lasting"]);
  assert.deepEqual(model.excludesOf(model.storeById.get("laws")), ["secret", "temporary"]);
  assert.deepEqual(model.excludesOf(model.storeById.get("secrets-manager")), ["public"]);
});

test("writable: the store's value wins, else the most restrictive label value, else Direct", () => {
  const withLabel = labels.map((l) => (l.id === "lasting" ? { ...l, writable: "INDIRECT" } : l));
  const model = unitModel({ data: { labels: withLabel } });
  assert.equal(model.writableOf(model.storeById.get("laws")), "INDIRECT");
  assert.equal(model.writableOf(model.storeById.get("local-secret-files")), "DIRECT");
  const forbidden = labels.map((l) => (l.id === "this-project" ? { ...l, writable: "FORBIDDEN" } : l.id === "lasting" ? { ...l, writable: "INDIRECT" } : l));
  assert.equal(unitModel({ data: { labels: forbidden } }).writableOf(model.storeById.get("laws")), "FORBIDDEN");
});

test("notes: searched labels in search order, then other labels, then the store's own; a note key prints once", () => {
  const model = unitModel();
  const cand = candidate(model, model.storeById.get("local-secret-files"), null, null);
  const usage = collectNotes(model, cand, ["this-machine", "secret"]).groups.USAGE_RULE.map((l) => l.source.label ?? l.source.kind);
  assert.deepEqual(usage, ["this-machine", "secret", "self"]);
  const twice = stores.map((s) => (s.id === "local-secret-files" ? { ...s, notes: { ...s.notes, "secret-1": { type: "USAGE_RULE", text: "dup" } } } : s));
  const m2 = unitModel({ data: { stores: twice } });
  const lines = collectNotes(m2, candidate(m2, m2.storeById.get("local-secret-files"), null, null), ["secret"]).groups.USAGE_RULE;
  assert.equal(lines.filter((l) => l.text === "Never print, log or paste a secret value." || l.text === "dup").length, 1);
});

test("notes: a note with whenAll prints only when the search passed all of its labels", () => {
  const extra = stores.map((s) => (s.id === "laws" ? { ...s, notes: { ...s.notes, "laws-2": { type: "CAN_USE", text: "only with law", whenAll: ["law"] } } } : s));
  const model = unitModel({ data: { stores: extra } });
  const cand = candidate(model, model.storeById.get("laws"), null, null);
  assert.equal(collectNotes(model, cand, ["rule"]).groups.CAN_USE.length, 0);
  assert.equal(collectNotes(model, cand, ["law", "rule"]).groups.CAN_USE.length, 1);
});

test("notes: only 'might be ideal' and 'not ideal' notes are cut, and the cut says how many", () => {
  const many = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`n${i}`, { type: "CAN_USE", text: `can ${i}` }]));
  const extra = stores.map((s) => (s.id === "laws" ? { ...s, notes: { ...s.notes, ...many } } : s));
  const model = unitModel({ data: { stores: extra } });
  const notes = collectNotes(model, candidate(model, model.storeById.get("laws"), null, null), ["rule"], { cut: true });
  assert.equal(notes.groups.CAN_USE.length, 5);
  assert.equal(notes.cut.CAN_USE, 2);
});

test("validate passes the unit data", () => {
  const v = validate(unitModel());
  assert.deepEqual(v.errors, []);
  assert.deepEqual(v.warnings, []);
});

test("validate reports every check", () => {
  const badLabels = [
    ...labels.map((l) => (l.id === "public" ? { ...l, notes: { "public-is": l.notes["public-is"] } } : l)),
    { id: "doubled", aliases: [{ id: "secret", name: "secret" }], notes: { "doubled-store": { type: "STORE_IS", text: "This store x." }, m: { type: "MUST_USE", text: "", whenAll: ["rule"] } }, suggested: false },
  ];
  const badStores = [
    ...stores.map((s) => (s.id === "secrets-manager" ? { ...s, labels: { include: [...s.labels.include, "public", "temporery"] } } : s)),
    { id: "orphan", name: "Orphan", description: "d", usualForm: "u", kind: "PART_OF_PLACE", labels: { include: ["rule"] } },
    { id: "filled", name: "Filled", description: "d", usualForm: "u", kind: "PLACE", writable: "INDIRECT", labels: { include: ["rule", "law", "this-project", "every-session", "lasting"] } },
    { id: "twin", name: "Twin", description: "d", usualForm: "u", kind: "PLACE", labels: { include: ["this-project", "lasting"] } },
  ];
  const badRelationships = [...relationships, { type: "PAIRED", stores: ["laws", "nowhere"], note: "x" }];
  const model = unitModel({ data: { labels: badLabels, stores: badStores, relationships: badRelationships }, vars: { excludedStorageTypes: "local-secret-files" } });
  const v = validate(model);
  const types = new Set(v.errors.map((e) => e.type));
  for (const type of [
    "store-unknown-label",
    "relationship-unknown-store",
    "store-contradicts",
    "part-without-place",
    "indirect-without-feeder",
    "shared-name-labels",
    "label-missing-note",
    "must-use-on-label",
    "must-use-not-one-store",
  ]) {
    assert.ok(types.has(type), type);
  }
  assert.ok(v.warnings.some((w) => w.type === "same-labels"));
  assert.ok(v.warnings.some((w) => w.type === "excluded-must-use"));
  const unknown = v.errors.find((e) => e.type === "store-unknown-label");
  assert.equal(unknown.suggestion, "temporary");
});

test("validate prints numbered errors and exits 1, or says the data is valid and exits 0", async () => {
  const ok = await runUnit(["validate"]);
  assert.equal(ok.code, 0);
  assert.match(ok.text, /Checked 8 stores, 13 labels and 3 relationships between stores\./);
  assert.match(ok.text, /# Result\n\nThe data is valid\.$/);
});

test("describe-store finds a store by key, another name or example, and suggests close names", () => {
  const model = unitModel();
  assert.equal(describeStore(model, "secrets-manager").reading, null);
  assert.equal(describeStore(model, "vault").reading.via, "alias");
  assert.equal(describeStore(model, "1password").store.id, "secrets-manager");
  const missing = describeStore(model, "1pasword");
  assert.equal(missing.found, false);
  assert.equal(missing.suggestions[0].store.id, "secrets-manager");
});

test("describe-store prints the variable that sets the store's line, and that an excluded store is excluded", async () => {
  const r = await runUnit(["describe-store", "vault"], "variables-06.mjs");
  assert.match(r.text, /^`vault` is another name for the store "Secrets Manager" \(key: `secrets-manager`\)\.$/m);
  assert.match(r.text, /set the variable `STORAGE_TYPE_SECRETS_MANAGER`/);
  assert.match(r.text, /This project has not described its own "Secrets Manager", so the second sentence above is the general one\./);
  const excluded = await runUnit(["describe-store", "local-memories"], "variables-06.mjs");
  assert.match(excluded.text, /This store type is excluded in this project/);
  // In `projectDescribes`: no claim about who wrote the line.
  assert.match(
    excluded.text,
    /^- The second sentence above describes this store in this project\. To change it, set the variable `STORAGE_TYPE_LOCAL_MEMORIES`\.$/m,
  );
});

test("describe-label reads plurals, lists relationships both ways, and counts stores", async () => {
  const d = describeLabel(unitModel(), "secrets");
  assert.equal(d.label.id, "secret");
  assert.deepEqual(d.stores.map((s) => s.id), ["local-secret-files", "secrets-manager"]);
  const r = await runUnit(["describe-label", "public"]);
  assert.match(r.text, /- `#secret` excludes `#public`\. A store that has `#secret` must not be used for information that is public, and a search cannot pass both labels\. The reason: A secret never goes anywhere the public can read\./);
  // Local Memories excludes it by name; Local Secret Files and Secrets Manager through `#secret` excluding it.
  assert.match(r.text, /- 3 stores must not be used for information that has `#public`\./);
});

test("an unreadable command line prints the usage and exits 2", async () => {
  for (const args of [[], ["where"], ["where", "--exclude", "secret"], ["describe-store"], ["validate", "x"], ["find", "x"]]) {
    const r = await runUnit(args);
    assert.equal(r.code, 2);
    assert.match(r.text, /^Usage:/);
  }
});
