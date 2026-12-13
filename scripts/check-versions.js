import { execFileSync } from "node:child_process";
import catalog from "../catalog.json" with { type: "json" };

const base = process.argv[2];
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const previous = JSON.parse(git("show", `${base}:catalog.json`)).plugins;
const changed = new Set(
  git("diff", "--no-renames", "--name-only", "-z", base, "--")
    .split("\0")
    .filter((path) => !path.endsWith(".md") && !path.endsWith(".test.js"))
    .map((path) => path.split("/")[0]),
);

for (const { id, version } of catalog.plugins) {
  if (!changed.has(id)) continue;
  const before = previous.find((plugin) => plugin.id === id);
  if (before && version.localeCompare(before.version, "en", { numeric: true }) <= 0) {
    console.error(`Bump ${id}/manifest.json past ${before.version} and run pnpm build.`);
    process.exitCode = 1;
  }
}
