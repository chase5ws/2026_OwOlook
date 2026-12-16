import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const base = "0.9";
const next = process.argv.includes("--next") ? 1 : 0;
const count = Number(execSync("git rev-list --count HEAD", { encoding: "utf8" }).trim()) + next;
const version = `${base}.${count}`;
const hash = execSync("git rev-parse --short=7 HEAD", { encoding: "utf8" }).trim();

for (const file of ["manifest.json", "package.json"]) {
  const path = new URL(`../${file}`, import.meta.url);
  const text = readFileSync(path, "utf8");
  let out = text.replace(/("version":\s*")[^"]*(")/, `$1${version}$2`);
  if (file === "manifest.json") {
    out = out.replace(/\n\s*"version_name":\s*"[^"]*",?/, "");
    out = out.replace(/("version":\s*"[^"]*",)/, `$1\n  "version_name": "${hash}",`);
  }
  if (out !== text) writeFileSync(path, out);
}
console.log(version, hash);
