#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist/zen");
const addonId = "agent-for-arc@eburinu";
fs.mkdirSync(path.dirname(out), { recursive: true });
if (fs.existsSync(out)) {
  const stat = fs.lstatSync(out);
  if (!stat.isDirectory() || stat.isSymbolicLink() || !fs.existsSync(path.join(out, ".zen-package"))) {
    throw new Error(`Refusing to replace unmarked package directory: ${out}`);
  }
  for (const name of ["extension", "zen", "install-zen.sh"]) {
    const target = path.join(out, name);
    if (fs.existsSync(target)) {
      const child = fs.lstatSync(target);
      if (child.isSymbolicLink()) throw new Error(`Refusing to replace symlink: ${target}`);
      fs.rmSync(target, { recursive: child.isDirectory(), force: true });
    }
  }
} else fs.mkdirSync(out);
fs.mkdirSync(path.join(out, "extension"), { recursive: true });
fs.cpSync(path.join(root, "extension"), path.join(out, "extension"), { recursive: true });
const manifestPath = path.join(out, "extension/manifest.json");
fs.rmSync(path.join(out, "extension/key.json"), { force: true });
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
manifest.browser_specific_settings = {
  ...(manifest.browser_specific_settings || {}),
  gecko: { id: addonId, strict_min_version: "121.0" },
};
manifest.permissions = [...new Set([...(manifest.permissions || []), "nativeMessaging"] )];
manifest.background = {
  ...manifest.background,
  scripts: ["src/background/background.js"],
  persistent: false,
};
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
fs.mkdirSync(path.join(out, "zen"), { recursive: true });
fs.copyFileSync(path.join(root, "zen/native-host.mjs"), path.join(out, "zen/native-host.mjs"));
fs.copyFileSync(path.join(root, "zen/README.md"), path.join(out, "zen/README.md"));
fs.copyFileSync(path.join(root, "scripts/install-zen.sh"), path.join(out, "install-zen.sh"));
fs.writeFileSync(path.join(out, ".zen-package"), "Agent for Browser Zen build directory\n");
console.log(`Zen add-on package prepared at ${out}`);
