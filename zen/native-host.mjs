#!/usr/bin/env node
// Firefox Native Messaging host: authorize the fixed Gecko add-on ID, persist
// its exact per-profile moz-extension origin through the server CLI, then
// return the existing local HMAC key to that authorized extension only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const ADDON_ID = "agent-for-arc@eburinu";
export const HOST_NAME = "com.eburinu.agent_for_arc";
export const MAX_MESSAGE = 1024 * 1024;

export function readMessage(input) {
  if (input.length < 4) throw new Error("truncated native message header");
  const size = input.readUInt32LE(0);
  if (size > MAX_MESSAGE) throw new Error("native message too large");
  if (input.length !== size + 4) throw new Error("truncated or trailing native message data");
  return JSON.parse(input.subarray(4).toString("utf8"));
}

export function writeMessage(value, output = process.stdout) {
  const body = Buffer.from(JSON.stringify(value), "utf8");
  const header = Buffer.alloc(4);
  header.writeUInt32LE(body.length, 0);
  output.write(header);
  output.write(body);
}

export function readOneMessage(input = process.stdin) {
  return new Promise((resolve, reject) => {
    let data = Buffer.alloc(0);
    const cleanup = () => {
      input.pause();
      input.removeListener("data", onData);
      input.removeListener("error", onError);
      input.removeListener("end", onEnd);
    };
    const onError = (error) => { cleanup(); reject(error); };
    const onEnd = () => { cleanup(); reject(new Error("truncated native message")); };
    const onData = (chunk) => {
      data = Buffer.concat([data, chunk]);
      if (data.length >= 4) {
        const size = data.readUInt32LE(0);
        if (size > MAX_MESSAGE) { cleanup(); reject(new Error("native message too large")); return; }
        const total = size + 4;
        if (data.length >= total) {
          if (data.length !== total) { cleanup(); reject(new Error("unexpected trailing native data")); return; }
          cleanup();
          try { resolve(readMessage(data)); } catch (error) { reject(error); }
        }
      }
    };
    input.on("data", onData);
    input.on("error", onError);
    input.on("end", onEnd);
    input.resume();
  });
}

export function configure({ extensionId, message, env = process.env, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), run = spawnSync, nodePath = process.execPath }) {
  if (extensionId !== ADDON_ID) throw new Error("untrusted Gecko add-on ID");
  if (message?.type !== "configure") throw new Error("unexpected native message");
  let origin;
  let parsedOrigin;
  try { parsedOrigin = new URL(message.origin); origin = `${parsedOrigin.protocol}//${parsedOrigin.host}`; } catch { throw new Error("invalid extension origin"); }
  if (parsedOrigin.protocol !== "moz-extension:" || !parsedOrigin.hostname || parsedOrigin.username || parsedOrigin.password || parsedOrigin.port || parsedOrigin.search || parsedOrigin.hash || !["", "/"].includes(parsedOrigin.pathname)) {
    throw new Error("invalid moz-extension origin");
  }

  let localConfig = {};
  try { localConfig = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "native-config.json"), "utf8")); } catch {}
  const dataDir = env.CFA_DATA_DIR || localConfig.dataDir || path.join(os.homedir(), "Library", "Application Support", "claude-for-arc");
  const server = env.CFA_ZEN_SERVER || localConfig.server || path.join(root, "server", "server.js");
  const cliEnv = { ...env, CFA_DATA_DIR: dataDir };
  const result = run(nodePath, [server, "--configure-browser", "zen", origin], {
    env: cliEnv,
    encoding: "utf8",
    stdio: ["ignore", "ignore", "ignore"],
    timeout: 10000,
  });
  if (result.error || result.status !== 0) throw new Error("server rejected Zen origin configuration");

  const tokenPath = path.join(dataDir, "token");
  const token = fs.readFileSync(tokenPath, "utf8").trim();
  if (!/^[0-9a-f]{64}$/.test(token)) throw new Error("invalid local bridge key");
  const resultValue = { ok: true, token };
  const configuredPort = env.CFA_PORT ?? localConfig.port;
  if (configuredPort !== undefined) {
    const port = Number(configuredPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("invalid bridge port");
    resultValue.port = port;
  }
  return resultValue;
}

async function main() {
  try {
    const result = configure({ extensionId: process.argv[3], message: await readOneMessage() });
    writeMessage(result);
  } catch (error) {
    // Keep diagnostics off stdout: it is the framed native messaging channel.
    process.stderr.write(`Agent for Arc native host: ${error.message}\n`);
    writeMessage({ ok: false, error: error.message });
    process.exitCode = 1;
  }
  process.stdin.destroy();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
