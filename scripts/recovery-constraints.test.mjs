import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { assertRestoredConstraints } from "./recovery-constraints.mjs";

const capabilities = { version: 17, binaryVarcharText: true };
// Captured from PostgreSQL 17 after applying all 58 migrations and restoring
// a pg_dump custom archive into a new empty database.
const changes = JSON.parse(
  readFileSync(new URL("./fixtures/pg17-restore-checks.json", import.meta.url)),
);
assert.equal(changes.length, 12);
for (const [source, restored] of changes) {
  test(`accepts the PostgreSQL restore rendering of ${source.conname}`, () => {
    assert.notEqual(source.definition, restored.definition);
    const featureArray = [
      "public",
      "_PlatformPlanFeature",
      "PlatformPlanFeature",
      ["ATTENDANCE", "LESSONS", "ASSESSMENTS", "CBT"],
    ];
    assertRestoredConstraints(
      [source],
      [restored],
      capabilities,
      { 19670: featureArray },
      { 17205: featureArray },
    );
  });
}

const [check, restoredCheck] = changes[0];
test("rejects an altered comparison operator in a CHECK", () => {
  const changed = {
    ...restoredCheck,
    definition: restoredCheck.definition.replace(">= 0", "> 0"),
    tree: restoredCheck.tree.replace(
      ":opno 525 :opfuncid 150",
      ":opno 521 :opfuncid 147",
    ),
  };
  assert.notEqual(changed.tree, restoredCheck.tree);
  assert.throws(() =>
    assertRestoredConstraints([check], [changed], capabilities),
  );
});
test("rejects altered constant bytes in a CHECK", () => {
  const [original, restored] = changes.find(
    ([row]) => row.conname === "FeeAccountRelease_action_check",
  );
  const changed = {
    ...restored,
    definition: restored.definition.replace("PUBLISHED", "QUBLISHED"),
    tree: restored.tree.replace(
      "80 85 66 76 73 83 72 69 68",
      "81 85 66 76 73 83 72 69 68",
    ),
  };
  assert.notEqual(changed.tree, restored.tree);
  assert.throws(() =>
    assertRestoredConstraints([original], [changed], capabilities),
  );
  assert.throws(() =>
    assertRestoredConstraints([original], [restored], {
      ...capabilities,
      binaryVarcharText: false,
    }),
  );
});
test("rejects missing, additional, or substituted constraint identities", () => {
  assert.throws(() => assertRestoredConstraints([check], [], capabilities));
  assert.throws(() => assertRestoredConstraints([], [check], capabilities));
  assert.throws(() =>
    assertRestoredConstraints(
      [check],
      [{ ...check, conname: "substitute" }],
      capabilities,
    ),
  );
});

const foreignKey = {
  tablename: "Child",
  conname: "Child_parent_fkey",
  kind: "f",
  convalidated: true,
  condeferrable: true,
  condeferred: false,
  referenced_schema: "public",
  referenced_table: "Parent",
  confdeltype: "c",
  confupdtype: "a",
  confmatchtype: "s",
  definition:
    'FOREIGN KEY (parent_id) REFERENCES public."Parent"(id) ON DELETE CASCADE DEFERRABLE',
  tree: null,
};
for (const [name, changed] of [
  ["reference", { referenced_table: "Other" }],
  ["delete action", { confdeltype: "n" }],
  ["update action", { confupdtype: "c" }],
  ["validation", { convalidated: false }],
  ["deferrability", { condeferrable: false }],
  ["initial deferral", { condeferred: true }],
  [
    "foreign key definition",
    { definition: foreignKey.definition.replace("(id)", "(alternate_id)") },
  ],
]) {
  test(`rejects changed ${name}`, () => {
    assert.throws(() =>
      assertRestoredConstraints(
        [foreignKey],
        [{ ...foreignKey, ...changed }],
        capabilities,
      ),
    );
  });
}

test("fails closed for unfamiliar syntax and PostgreSQL versions", () => {
  const unknown = { ...restoredCheck, tree: "{UNFAMILIAR :value 1}" };
  assert.throws(() =>
    assertRestoredConstraints([check], [unknown], capabilities),
  );
  assert.throws(() =>
    assertRestoredConstraints([check], [restoredCheck], {
      ...capabilities,
      version: 18,
    }),
  );
});

test("rejects a changed or unresolvable enum array identity after restore", () => {
  const [source, target] = changes.find(
    ([row]) => row.tablename === "PlatformPlanRevision",
  );
  const identity = [
    "public",
    "_PlatformPlanFeature",
    "PlatformPlanFeature",
    ["ATTENDANCE", "LESSONS", "ASSESSMENTS", "CBT"],
  ];
  assert.throws(() =>
    assertRestoredConstraints(
      [source],
      [target],
      capabilities,
      { 19670: identity },
      { 17205: [...identity.slice(0, 3), [...identity[3]].reverse()] },
    ),
  );
  assert.throws(() =>
    assertRestoredConstraints([source], [target], capabilities),
  );
});
