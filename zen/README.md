# Zen bridge package

This package reuses the Agent for Browser extension sources. The build adds Firefox's fixed Gecko ID, Firefox MV3 event-page entry, and `nativeMessaging` permission. Chrome's service-worker manifest remains unchanged.

## Native host contract

The extension connects to `com.eburinu.agent_for_arc` and sends:

```json
{"type":"configure","origin":"moz-extension://<profile-uuid>"}
```

Firefox's native host manifest allows only `agent-for-arc@eburinu`. The host calls `server/server.js --configure-browser zen <exact-origin>`; the server must accept only the empty origin slot or the same existing origin. If accepted, the host reads the existing 64-hex token from `CFA_DATA_DIR/token` (or the default Agent for Browser data folder) and returns `{ "ok": true, "token": "…", "port": 5555 }`. The token goes only over Native Messaging and is never written to stdout logs. The WebSocket still performs the existing HMAC challenge. Configuring the origin does not select Zen; browser selection remains the server's explicit `--select-browser zen` setting.

The installer registers the native host in the standard per-user Mozilla macOS location and places the unpacked add-on under `~/claude-for-arc/zen/extension`. Use `about:debugging` → **This Firefox** → **Load Temporary Add-on** and select `manifest.json` for the first smoke test. Temporary add-ons are removed when Zen restarts. A signed XPI is required before durable distribution is claimed.

To update an already loaded add-on, rerun the installer and click **Reload** next to Agent for Browser in `about:debugging`. The native host sends the current bridge port on each connection, including the default `5555`.

## Build and test

```sh
node scripts/make-zen.mjs
bash dist/zen/install-zen.sh
node --test tests/zen/*.test.mjs
```
