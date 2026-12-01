import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";

// PostgreSQL 17 nodeToString format, limited to the built-in expression
// nodes needed by this schema. Unknown syntax cannot establish equivalence.
const supported = new Set([
  "ARRAYCOERCEEXPR",
  "ARRAYEXPR",
  "BOOLEXPR",
  "CASETESTEXPR",
  "CONST",
  "FUNCEXPR",
  "NULLTEST",
  "OPEXPR",
  "RELABELTYPE",
  "SCALARARRAYOPEXPR",
  "VAR",
]);
const oidFields = new Set([
  "array_typeid",
  "array_collid",
  "element_typeid",
  "typeId",
  "collation",
  "consttype",
  "constcollid",
  "funcid",
  "funcresulttype",
  "funccollid",
  "inputcollid",
  "opno",
  "opfuncid",
  "opresulttype",
  "opcollid",
  "resulttype",
  "resultcollid",
  "hashfuncid",
  "negfuncid",
  "vartype",
  "varcollid",
]);

function parseTree(text, enumArrays) {
  // Supported built-in nodes encode literal data as byte lists. Reject
  // escaping and other serialized forms, even if PostgreSQL supports them.
  assert.match(text, /^[\w\s:()[\]{}-]+$/);
  const tokens = text.match(/[{}()[\]]|[^\s{}()[\]]+/g);
  let index = 0;
  function read() {
    const token = tokens[index++];
    if (token === "(" || token === "[") {
      const end = token === "(" ? ")" : "]";
      const entries = [];
      while (index < tokens.length && tokens[index] !== end)
        entries.push(read());
      assert.equal(tokens[index++], end);
      return entries;
    }
    if (token === "{") {
      const tag = tokens[index++];
      assert.ok(supported.has(tag));
      const fields = {};
      while (index < tokens.length && tokens[index] !== "}") {
        const field = tokens[index++];
        assert.match(field, /^:[a-zA-Z_][a-zA-Z_0-9]*$/);
        const name = field.slice(1);
        assert.ok(
          !Object.hasOwn(fields, name) &&
            !Object.hasOwn(Object.prototype, name),
        );
        const value = read();
        if (name === "constvalue" && tokens[index] === "[") {
          fields[name] = [value, read()];
        } else {
          fields[name] = value;
        }
        if (oidFields.has(name)) {
          assert.ok(typeof value === "string" && /^\d+$/.test(value));
          if (Number(value) >= 10000) {
            // Restores reassign user OIDs. Only a VAR of an independently
            // catalogued enum array is supported. Never reinterpret a datum,
            // function, operator, cast or collation with a database-local OID.
            assert.ok(
              tag === "VAR" &&
                name === "vartype" &&
                Object.hasOwn(enumArrays, value),
            );
            fields[name] = enumArrays[value];
          }
        }
      }
      assert.equal(tokens[index++], "}");
      if (Object.hasOwn(fields, "location")) {
        assert.match(fields.location, /^-?\d+$/);
        delete fields.location;
      }
      return { tag, fields };
    }
    assert.match(token, /^[\w-]+$/);
    return token;
  }
  const tree = read();
  assert.equal(index, tokens.length);
  assert.ok(tree.tag);
  return tree;
}

function isNode(value, tag, fields) {
  return value?.tag === tag && isDeepStrictEqual(value.fields, fields);
}

function binaryTextArray(node) {
  const { tag, fields } = node;
  if (tag === "ARRAYCOERCEEXPR") {
    const { arg, elemexpr, coerceformat } = fields;
    const elements = arg?.fields?.elements;
    const cast = elemexpr?.fields;
    if (
      !["1", "2"].includes(coerceformat) ||
      !isNode(node, tag, {
        arg,
        elemexpr,
        resulttype: "1009",
        resulttypmod: "-1",
        resultcollid: "100",
        coerceformat,
      }) ||
      !isNode(elemexpr, "RELABELTYPE", {
        arg: cast?.arg,
        resulttype: "25",
        resulttypmod: "-1",
        resultcollid: "100",
        relabelformat: "0",
      }) ||
      !isNode(cast.arg, "CASETESTEXPR", {
        typeId: "1043",
        typeMod: "-1",
        collation: "0",
      }) ||
      !isNode(arg, "ARRAYEXPR", {
        array_typeid: "1015",
        array_collid: "100",
        element_typeid: "1043",
        elements,
        multidims: "false",
      })
    )
      return null;
    return Array.isArray(elements) && elements.every(varcharLiteral)
      ? elements
      : null;
  }
  if (tag === "ARRAYEXPR") {
    const { elements } = fields;
    if (
      !isNode(node, tag, {
        array_typeid: "1009",
        array_collid: "100",
        element_typeid: "25",
        elements,
        multidims: "false",
      }) ||
      !Array.isArray(elements)
    )
      return null;
    if (
      elements.every(
        (entry) =>
          isNode(entry, "RELABELTYPE", {
            arg: entry.fields?.arg,
            resulttype: "25",
            resulttypmod: "-1",
            resultcollid: "100",
            relabelformat: "0",
          }) && varcharLiteral(entry.fields.arg),
      )
    )
      return elements.map((entry) => entry.fields.arg);
  }
  return null;
}

function varcharLiteral(node) {
  const value = node?.fields?.constvalue;
  return (
    Array.isArray(value) &&
    isNode(node, "CONST", {
      consttype: "1043",
      consttypmod: "-1",
      constcollid: "100",
      constlen: "-1",
      constbyval: "false",
      constisnull: "false",
      constvalue: value,
    })
  );
}

function canonicalTree(node, binaryCast) {
  if (Array.isArray(node))
    return node.map((child) => canonicalTree(child, binaryCast));
  if (!node?.tag) return node;
  const { tag, fields } = node;
  if (tag === "RELABELTYPE" && ["1", "2"].includes(fields.relabelformat)) {
    // Explicit and implicit display forms of the same binary relabel.
    fields.relabelformat = "0";
  }
  if (tag === "FUNCEXPR" && ["1", "2"].includes(fields.funcformat)) {
    fields.funcformat = "0";
  }
  for (const [field, value] of Object.entries(fields))
    fields[field] = canonicalTree(value, binaryCast);
  if (
    isNode(node, "BOOLEXPR", { boolop: "and", args: fields.args }) &&
    Array.isArray(fields.args)
  ) {
    // Preserve argument order and multiplicity, including volatile operands.
    fields.args = fields.args.flatMap((child) =>
      isNode(child, "BOOLEXPR", { boolop: "and", args: child.fields?.args }) &&
      Array.isArray(child.fields.args)
        ? child.fields.args
        : [child],
    );
  }
  if (binaryCast) {
    const values = binaryTextArray(node);
    if (values) return { tag: "TEXT_ARRAY_OF_VARCHAR_LITERALS", values };
  }
  return node;
}

export function assertRestoredConstraints(
  source,
  target,
  capabilities,
  sourceEnumArrays = {},
  targetEnumArrays = {},
) {
  assert.equal(
    source.length,
    target.length,
    "Constraint inventory count changed",
  );
  for (const [index, expected] of source.entries()) {
    const { definition, tree, ...metadata } = target[index];
    const {
      definition: expectedDefinition,
      tree: expectedTree,
      ...expectedMetadata
    } = expected;
    assert.deepEqual(
      metadata,
      expectedMetadata,
      "Constraint catalog metadata changed",
    );
    if (definition === expectedDefinition) continue;
    const label = `${expected.tablename}.${expected.conname}`;
    assert.equal(expected.kind, "c", `Constraint definition changed: ${label}`);
    assert.equal(
      capabilities.version,
      17,
      "Unsupported PostgreSQL constraint tree version",
    );
    try {
      assert.deepEqual(
        canonicalTree(
          parseTree(tree, targetEnumArrays),
          capabilities.binaryVarcharText,
        ),
        canonicalTree(
          parseTree(expectedTree, sourceEnumArrays),
          capabilities.binaryVarcharText,
        ),
      );
    } catch {
      throw new Error(`Constraint equivalence could not be proven: ${label}`);
    }
  }
}
