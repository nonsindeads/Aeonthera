#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const Ajv = require("ajv/dist/2020");
const addFormats = require("ajv-formats");

const rootDir = path.resolve(__dirname, "..");
const jsonldDir = path.join(rootDir, "jsonld");
const schemaDir = path.join(jsonldDir, "schema");
const progressionDir = path.join(rootDir, "progression");
const progressionSchemaDir = path.join(progressionDir, "schema");

// Explicit overrides for non-graph JSON files.
// All *.jsonld files auto-validate against document.graph.schema.json.
const schemaOverrides = new Map([
  ["_meta/version.json", "meta.version.schema.json"],
  ["context.core.jsonld", "context.core.schema.json"]
]);

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);

const validatorCache = new Map();

function getValidator(schemaPath) {
  if (validatorCache.has(schemaPath)) {
    return validatorCache.get(schemaPath);
  }

  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
  const validate = ajv.compile(schema);
  validatorCache.set(schemaPath, validate);
  return validate;
}

function walk(dir, out) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const rel = path.relative(jsonldDir, fullPath).replace(/\\/g, "/");
      if (rel === "schema") {
        continue;
      }
      walk(fullPath, out);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    if (entry.name.endsWith(".json") || entry.name.endsWith(".jsonld")) {
      out.push(fullPath);
    }
  }
}

function formatAjvErrors(errors) {
  if (!errors || errors.length === 0) {
    return "Unknown schema validation error.";
  }
  return errors
    .map((err) => {
      const at = err.instancePath ? `at ${err.instancePath}` : "";
      return `${err.message}${at ? " " + at : ""}`;
    })
    .join("\n");
}

const files = [];
walk(jsonldDir, files);

// Validate progression/*.json files against character-state schema.
const progressionFiles = [];
if (fs.existsSync(progressionDir)) {
  for (const entry of fs.readdirSync(progressionDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".json")) {
      progressionFiles.push({
        fullPath: path.join(progressionDir, entry.name),
        rel: path.join("progression", entry.name),
        schema: path.join(progressionSchemaDir, "character-state.schema.json")
      });
    }
  }
}

const failures = [];

for (const filePath of files) {
  const rel = path.relative(jsonldDir, filePath).replace(/\\/g, "/");

  let schemaFile = schemaOverrides.get(rel);
  if (!schemaFile) {
    if (rel.endsWith(".jsonld")) {
      schemaFile = "document.graph.schema.json";
    } else {
      failures.push({
        file: rel,
        error: "No schema mapping defined for .json file. Add it to schemaOverrides."
      });
      continue;
    }
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    failures.push({
      file: rel,
      error: `Invalid JSON: ${err.message}`
    });
    continue;
  }

  const schemaPath = path.join(schemaDir, schemaFile);
  const validate = getValidator(schemaPath);
  const valid = validate(data);
  if (!valid) {
    failures.push({
      file: rel,
      error: formatAjvErrors(validate.errors)
    });
  }
}

for (const { fullPath, rel, schema } of progressionFiles) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (err) {
    failures.push({ file: rel, error: `Invalid JSON: ${err.message}` });
    continue;
  }
  const validate = getValidator(schema);
  if (!validate(data)) {
    failures.push({ file: rel, error: formatAjvErrors(validate.errors) });
  }
}

if (failures.length > 0) {
  console.error("JSON-LD validation failed:\n");
  for (const failure of failures) {
    console.error(`- ${failure.file}\n  ${failure.error}\n`);
  }
  process.exit(1);
}

console.log("JSON-LD validation succeeded.");
