import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const base = "0.9";
const next = process.argv.includes("--next") ? 1 : 0;
const count = Number(execSync("git rev-list --count HEAD", { encoding: "utf8" }).trim()) + next;
const version = `${base}.${count}`;

for (const file of ["manifest.json", "package.json"]) {
  const path = new URL(`../${file}`, import.meta.url);
  const text = readFileSync(path, "utf8");
  const out = text.replace(/("version":\s*")[^"]*(")/, `$1${version}$2`);
  if (out !== text) writeFileSync(path, out);
}
console.log(version);
