import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const manifest = JSON.parse(read("manifest.json"));
const scripts = () => [manifest.background.service_worker, "src/popup.js", ...manifest.content_scripts.flatMap((c) => c.js)];

test("manifest is MV3 with only the storage permission", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.equal(manifest.host_permissions, undefined);
});

test("every file the manifest names exists", () => {
  const files = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    "src/popup.js",
    "icons/author.png",
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon),
    ...manifest.content_scripts.flatMap((c) => [...c.css, ...c.js])
  ];
  for (const f of files) assert.ok(existsSync(new URL(f, root)), f);
});

test("content scripts only run on https sites and load boot first", () => {
  for (const c of manifest.content_scripts) {
    for (const m of c.matches) assert.match(m, /^https:\/\/(\*\.)?[^*]+\/\*$/);
    assert.equal(c.js[0], "src/boot.js");
    assert.equal(c.run_at, "document_start");
  }
});

test("scripts parse", () => {
  for (const f of scripts()) execFileSync(process.execPath, ["--check", new URL(f, root).pathname]);
});

test("styles only apply while the skin is on and braces balance", () => {
  for (const f of new Set(manifest.content_scripts.flatMap((c) => c.css))) {
    const raw = read(f);
    assert.equal((raw.match(/\{/g) || []).length, (raw.match(/\}/g) || []).length, f);
    const body = raw.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...body.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(",").map((s) => s.trim()));
    for (const s of selectors) {
      if (/^#ols-/.test(s) || s.startsWith("@") || /^(from|to|\d+%)$/.test(s)) continue;
      assert.match(s, /^html\.ols-on\b/, `${f}: ${s}`);
    }
  }
});

test("it is only a filter: no network calls, no page scraping or clicking", () => {
  for (const f of scripts()) {
    const src = read(f);
    assert.doesNotMatch(src, /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b/, f);
    assert.doesNotMatch(src, /\.click\(\)|dispatchEvent|innerHTML\s*=/, f);
  }
});

test("each supported site has its own stylesheet with a hue", () => {
  for (const c of manifest.content_scripts) {
    const site = c.css.find((f) => f.startsWith("src/sites/"));
    assert.ok(site, "site css");
    assert.match(read(site), /--ols-hue:\s*-?\d+deg/);
  }
  assert.ok(readdirSync(new URL("src/sites/", root)).length >= manifest.content_scripts.length);
});

test("author links point at the public project", () => {
  assert.match(read("src/popup.html"), /github\.com\/chase5ws\/2026_OwOlook/);
  assert.match(read("_locales/en/messages.json"), /github\.com\/chase5ws\/2026_OwOlook/);
});
