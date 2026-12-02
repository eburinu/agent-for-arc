"use strict";

// The Codex archive and the MCP bundle carry the browser extension too.
// On start the server lays it out in
// a stable folder the user loads into Arc once, with the connection key inside
// (key.json), so nothing has to be copied by hand. Later versions overwrite the
// folder and the extension reloads itself (see "reload" in server.js).
//
// Only runs when CFA_DEPLOY_EXTENSION=1.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { createHash } = require("node:crypto");

const MARKER = ".claude-for-arc";

function readVersion(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")).version || null;
  } catch {
    return null;
  }
}

// ~/claude-for-arc/extension unless that folder belongs to something else.
function chooseTarget(dataDir) {
  if (process.env.CFA_EXTENSION_DIR) return process.env.CFA_EXTENSION_DIR;
  const home = path.join(os.homedir(), "claude-for-arc");
  let ours = true;
  try {
    const entries = fs.readdirSync(home);
    ours = entries.length === 0 || entries.includes(MARKER);
  } catch (error) {
    if (error.code !== "ENOENT") ours = false;
  }
  if (ours) {
    fs.mkdirSync(home, { recursive: true });
    fs.writeFileSync(path.join(home, MARKER), "");
    return path.join(home, "extension");
  }
  return path.join(dataDir, "extension");
}

function isNewer(candidate, installed) {
  if (!/^\d+(?:\.\d+){0,3}$/.test(candidate) || !/^\d+(?:\.\d+){0,3}$/.test(installed)) return false;
  const versions = [candidate, installed].map((value) => value.split(".").map(Number));
  for (let i = 0; i < Math.max(...versions.map((parts) => parts.length)); i++) {
    const diff = (versions[0][i] || 0) - (versions[1][i] || 0);
    if (diff) return diff > 0;
  }
  return false;
}

function writeKey(target, token) {
  const file = path.join(target, "key.json");
  const body = JSON.stringify({ token }) + "\n";
  let current = null;
  try { current = fs.readFileSync(file, "utf8"); } catch {}
  if (current === body) return false;
  fs.writeFileSync(file, body, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
  return true;
}

/**
 * @returns {{target: string, version: string, fresh: boolean, updated: boolean} | null}
 */
function deployExtension({ token, dataDir, log, browser = "arc" }) {
  if (process.env.CFA_DEPLOY_EXTENSION !== "1") return null;
  const source = path.join(__dirname, "..", "extension");
  const version = readVersion(source);
  if (!version) {
    log(`No extension in ${source}; skipping deploy`);
    return null;
  }
  const target = browser === "arc" ? chooseTarget(dataDir) : path.join(dataDir, `${browser}-extension`);
  if (browser !== "arc") fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const installed = readVersion(target);
  const fresh = installed === null;
  const updated = fresh ||
    (process.env.CFA_KEEP_INSTALLED_EXTENSION !== "1" && isNewer(version, installed));
  if (updated) {
    // Copy next to the target, then swap, so Arc never sees a half-written folder.
    const staging = `${target}.new-${process.pid}`;
    fs.rmSync(staging, { recursive: true, force: true });
    fs.cpSync(source, staging, { recursive: true, filter: (p) => path.basename(p) !== "key.json" });
    if (browser === "chrome") {
      // Chrome uses the path for an unpacked extension without a manifest key.
      // Keep Arc's existing key and ID intact in the Arc copy.
      const file = path.join(staging, "manifest.json");
      const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
      delete manifest.key;
      fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
    }
    writeKey(staging, token);
    fs.rmSync(target, { recursive: true, force: true });
    fs.renameSync(staging, target);
    log(`Extension ${version} placed in ${target}`);
  } else if (writeKey(target, token)) {
    log(`Connection key updated in ${target}`);
  }
  if (browser === "arc" && fresh && process.env.CFA_NO_OPEN !== "1") {
    // First install: show the user where to load it. Arc opens its extensions
    // page; Finder shows the folder to drag into "Load unpacked".
    execFile("open", ["-a", "Arc", "arc://extensions"], () => {});
    execFile("open", ["-R", target], () => {});
  }
  const result = { target, version: updated ? version : installed, fresh, updated };
  if (browser !== "arc") {
    // Both browsers derive this unpacked extension's ID from its source folder.
    const bytes = createHash("sha256").update(fs.realpathSync(target)).digest("hex").slice(0, 32);
    const id = bytes.replace(/./g, digit => "abcdefghijklmnop"[parseInt(digit, 16)]);
    result.origin = `chrome-extension://${id}`;
  }
  return result;
}

module.exports = { deployExtension, isNewer };
