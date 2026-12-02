import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("Zen build retains the shared background, adds Gecko identity, and excludes key.json", () => {
  const build = spawnSync(process.execPath, ["scripts/make-zen.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const out = path.join(root, "dist/zen");
  const manifest = JSON.parse(fs.readFileSync(path.join(out, "extension/manifest.json"), "utf8"));
  assert.equal(manifest.browser_specific_settings.gecko.id, "agent-for-arc@eburinu");
  assert.equal(manifest.background.service_worker, "src/background/background.js");
  assert.deepEqual(manifest.background.scripts, ["src/background/background.js"]);
  assert.ok(manifest.permissions.includes("nativeMessaging"));
  assert.equal(fs.existsSync(path.join(out, "extension/key.json")), false);
  assert.equal(fs.existsSync(path.join(out, "zen/native-host.mjs")), true);
});
