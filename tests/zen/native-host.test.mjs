import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { configure, readMessage, readOneMessage, writeMessage, ADDON_ID, MAX_MESSAGE } from "../../zen/native-host.mjs";

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "arc-zen-host-"));

test("native messaging frames use a little-endian length and exact JSON body", () => {
  const chunks = [];
  const output = { write: (chunk) => chunks.push(Buffer.from(chunk)) };
  writeMessage({ ok: true }, output);
  const framed = Buffer.concat(chunks);
  assert.equal(framed.readUInt32LE(0), framed.length - 4);
  assert.deepEqual(readMessage(framed), { ok: true });
  const oversized = Buffer.alloc(4);
  oversized.writeUInt32LE(MAX_MESSAGE + 1, 0);
  assert.throws(() => readMessage(oversized), /too large/);
});

test("native host responds after one frame without waiting for stdin EOF", async () => {
  const input = new PassThrough();
  const frameParts = [];
  writeMessage({ type: "configure" }, { write: (chunk) => frameParts.push(Buffer.from(chunk)) });
  const result = readOneMessage(input);
  input.write(Buffer.concat(frameParts));
  assert.deepEqual(await result, { type: "configure" });
});

test("host refuses a different Gecko add-on ID before touching the server", () => {
  let ran = false;
  assert.throws(() => configure({
    extensionId: "wrong@example",
    message: { type: "configure", origin: "moz-extension://profile-id" },
    run: () => { ran = true; return { status: 0 }; },
  }), /untrusted Gecko add-on ID/);
  assert.equal(ran, false);
});

test("host configures only a moz-extension origin and returns the local key", () => {
  const dir = temp();
  const token = "ab".repeat(32);
  fs.writeFileSync(path.join(dir, "token"), `${token}\n`, { mode: 0o600 });
  const calls = [];
  const response = configure({
    extensionId: ADDON_ID,
    message: { type: "configure", origin: "moz-extension://test-profile-id/" },
    env: { CFA_DATA_DIR: dir, CFA_PORT: "5678" },
    root: dir,
    nodePath: "/usr/bin/node",
    run: (...args) => { calls.push(args); return { status: 0 }; },
  });
  assert.deepEqual(response, { ok: true, token, port: 5678 });
  assert.deepEqual(calls[0].slice(0, 2), ["/usr/bin/node", [path.join(dir, "server", "server.js"), "--configure-browser", "zen", "moz-extension://test-profile-id"]]);
  assert.equal(calls[0][2].stdio[1], "ignore");
  assert.deepEqual(configure({
    extensionId: ADDON_ID,
    message: { type: "configure", origin: "moz-extension://test-profile-id" },
    env: { CFA_DATA_DIR: dir }, root: dir, run: () => ({ status: 0 }),
  }), { ok: true, token, port: 5555 });
});

test("host rejects non-extension origins and bad bridge keys", () => {
  const dir = temp();
  fs.writeFileSync(path.join(dir, "token"), "not-a-token\n");
  const run = () => ({ status: 0 });
  assert.throws(() => configure({
    extensionId: ADDON_ID,
    message: { type: "configure", origin: "https://example.com" },
    env: { CFA_DATA_DIR: dir }, root: dir, run,
  }), /invalid moz-extension origin/);
  assert.throws(() => configure({
    extensionId: ADDON_ID,
    message: { type: "configure", origin: "moz-extension://test-id" },
    env: { CFA_DATA_DIR: dir }, root: dir, run,
  }), /invalid local bridge key/);
});
