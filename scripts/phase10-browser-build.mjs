import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  renameSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function buildIdentity(root, source) {
  const hash = createHash("sha256");
  const build = join(root, ".next");
  const buildId = readFileSync(join(build, "BUILD_ID"), "utf8").trim();
  if (!buildId) throw new Error("Missing Next.js build ID");

  function visit(relative) {
    const file = join(build, relative);
    const info = lstatSync(file);
    if (info.isDirectory()) {
      for (const name of readdirSync(file).sort()) visit(join(relative, name));
    } else if (info.isFile()) {
      hash.update(JSON.stringify([relative, "file"]));
      hash.update(createHash("sha256").update(readFileSync(file)).digest());
    } else if (info.isSymbolicLink()) {
      hash.update(JSON.stringify([relative, "symlink", readlinkSync(file)]));
    } else {
      throw new Error("Unexpected entry in Next.js build");
    }
  }

  for (const name of readdirSync(build).sort()) visit(name);
  return { root, source, buildId, sha256: hash.digest("hex") };
}

export function assertBuildIdentity(expected, actual) {
  for (const field of ["root", "source", "buildId", "sha256"]) {
    if (expected[field] !== actual[field]) {
      throw new Error(`Shared browser build differs in ${field}`);
    }
  }
}

function main() {
  const [source, evidencePath] = process.argv.slice(2);
  const mode = process.env.PHASE10_BROWSER_BUILD_MODE;
  const manifestPath = process.env.PHASE10_BROWSER_BUILD_MANIFEST;
  if (!["record", "reuse"].includes(mode) || !manifestPath || !evidencePath) {
    throw new Error(
      "Shared browser build requires record/reuse and a manifest path",
    );
  }
  const root = realpathSync(process.cwd());
  const git = (...args) =>
    execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("rev-parse", "HEAD") !== source || git("status", "--porcelain")) {
    throw new Error("Shared browser build requires the pinned clean checkout");
  }
  const privateDirectory = dirname(resolve(manifestPath));
  const directory = lstatSync(privateDirectory);
  if (
    !directory.isDirectory() ||
    directory.uid !== process.getuid() ||
    (directory.mode & 0o077) !== 0 ||
    basename(manifestPath) !== "build.json"
  ) {
    throw new Error(
      "Shared browser manifest must be build.json in an owner-only directory",
    );
  }

  if (mode === "record") {
    writeFileSync(manifestPath, "", { flag: "wx", mode: 0o600 });
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });
  }
  const stamp = lstatSync(manifestPath);
  if (
    !stamp.isFile() ||
    stamp.uid !== process.getuid() ||
    (stamp.mode & 0o077) !== 0
  ) {
    throw new Error("Shared browser manifest must be a private regular file");
  }
  // Preserve the generated caches privately and give each fixture an empty
  // runtime cache. Next writes app-page cache files under server/route-cache.
  for (const [relative, label] of [
    ["cache", "next-cache"],
    ["server/route-cache", "next-route-cache"],
  ]) {
    const path = join(root, ".next", relative);
    if (existsSync(path)) renameSync(path, join(dirname(evidencePath), label));
  }
  const identity = buildIdentity(root, source);
  if (mode === "record") {
    writeFileSync(manifestPath, JSON.stringify(identity) + "\n");
  } else {
    assertBuildIdentity(
      JSON.parse(readFileSync(manifestPath, "utf8")),
      identity,
    );
  }
  writeFileSync(evidencePath, JSON.stringify(identity) + "\n", {
    mode: 0o600,
    flag: "wx",
  });
  console.log(
    `PASS shared browser build ${identity.buildId} ${identity.sha256} at ${source}`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main();
