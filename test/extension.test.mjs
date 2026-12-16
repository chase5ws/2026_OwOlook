import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const manifest = JSON.parse(read("manifest.json"));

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
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon),
    ...manifest.content_scripts.flatMap((c) => [...c.css, ...c.js])
  ];
  for (const f of files) assert.ok(existsSync(new URL(f, root)), f);
});

test("content scripts only run on https sites", () => {
  for (const c of manifest.content_scripts) {
    for (const m of c.matches) assert.match(m, /^https:\/\/(\*\.)?[^*]+\/\*$/);
  }
});

test("scripts parse", () => {
  const js = [manifest.background.service_worker, "src/popup.js", ...manifest.content_scripts.flatMap((c) => c.js)];
  for (const f of js) execFileSync(process.execPath, ["--check", new URL(f, root).pathname]);
});

test("styles only apply while the skin is on", () => {
  const css = manifest.content_scripts.flatMap((c) => c.css);
  for (const f of css) {
    const body = read(f).replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...body.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(",").map((s) => s.trim()));
    for (const s of selectors) {
      if (/^#ols-/.test(s) || s.startsWith("@") || /^(from|to|\d+%)$/.test(s)) continue;
      assert.match(s, /^html\.ols-on\b/, `${f}: ${s}`);
    }
  }
});

test("braces balance in stylesheets", () => {
  for (const f of manifest.content_scripts.flatMap((c) => c.css)) {
    const s = read(f);
    assert.equal((s.match(/\{/g) || []).length, (s.match(/\}/g) || []).length, f);
  }
});

test("v0.6: boot cover on every site, popup text links, no header placeholder icons", () => {
  for (const c of manifest.content_scripts) assert.equal(c.js.indexOf("src/boot.js"), 0);
  assert.doesNotMatch(read("src/shell.js"), /ols-hicon/);
  const popup = read("src/popup.js");
  assert.doesNotMatch(popup, /outlook\.live\.com\/mail/);
  assert.match(read("src/frame.css"), /html\.ols-on\.ols-boot::before/);
});

test("v0.6: facebook folders and folder refresh", () => {
  const social = read("src/sites/social.js");
  for (const f of ["動態", "社團", "朋友", "影片", "已儲存", "/groups/feed/", "/watch/"]) assert.ok(social.includes(f), f);
  assert.ok(social.includes("inbox?.top()"));
  assert.match(read("src/shell.js"), /ols-folder-refresh/);
});

test("no network calls in scripts", () => {
  for (const f of [manifest.background.service_worker, ...manifest.content_scripts.flatMap((c) => c.js)].filter((f) => f !== "src/comments.js")) {
    assert.doesNotMatch(read(f), /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b/, f);
  }
});

test("v0.7: x, reddit and disguise are wired in", () => {
  const all = manifest.content_scripts.flatMap((c) => c.matches).join(" ");
  for (const h of ["x.com", "www.reddit.com"]) assert.ok(all.includes(h), h);
  for (const c of manifest.content_scripts) assert.ok(c.js.indexOf("src/disguise.js") > 0 && c.js.indexOf("src/disguise.js") < c.js.indexOf("src/shell.js"));
  assert.match(read("src/frame.css"), /#ols-disguise/);
  assert.match(read("src/inbox.css"), /:not\(#ols-disguise\)/);
});

test("comments.js only fetches the same site's own comment json, read only", () => {
  const src = read("src/comments.js");
  assert.equal((src.match(/\bfetch\(/g) || []).length, 1);
  assert.match(src, /fetch\("\/comments\/"/);
  assert.match(src, /credentials: "same-origin"/);
  assert.doesNotMatch(src, /method:|body:\s*(JSON|new)/);
});
