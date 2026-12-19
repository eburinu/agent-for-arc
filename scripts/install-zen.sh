#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE="${CFA_ZEN_PACKAGE:-$ROOT}"
[[ -d "$PACKAGE/extension" ]] || PACKAGE="$(dirname "$ROOT")/dist/zen"
DEST="${CFA_HOME:-$HOME/claude-for-arc}"
DATA="${CFA_DATA_DIR:-$HOME/Library/Application Support/claude-for-arc}"
HOST_NAME="com.eburinu.agent_for_arc"
GECKO_ID="agent-for-arc@eburinu"
HOST_MANIFEST_DIR="$HOME/Library/Application Support/Mozilla/NativeMessagingHosts"
HOST_MANIFEST="$HOST_MANIFEST_DIR/$HOST_NAME.json"
CODEX_INSTALL="$DATA/codex/current"
DEFAULT_SERVER="$DEST/server/server.js"
DEFAULT_NODE="$(command -v node || true)"
if [[ -f "$CODEX_INSTALL/server/browser-target.js" && -x "$CODEX_INSTALL/node" ]]; then
  DEFAULT_SERVER="$CODEX_INSTALL/server/server.js"
  DEFAULT_NODE="$CODEX_INSTALL/node"
fi
SERVER="${CFA_ZEN_SERVER:-$DEFAULT_SERVER}"
NODE="${CFA_NODE:-$DEFAULT_NODE}"
LAUNCHER="$DEST/zen/native-host-launcher"

die() { printf 'Ошибка: %s\n' "$*" >&2; exit 1; }
[[ "$(uname -s)" == Darwin ]] || die "этот установщик предназначен для macOS"
[[ -d "$PACKAGE/extension" && -f "$PACKAGE/zen/native-host.mjs" ]] || die "сначала соберите пакет: node scripts/make-zen.mjs"
[[ -f "$SERVER" ]] || die "не найден локальный сервер Agent for Browser: $SERVER"
[[ -x "$NODE" ]] || die "не найден Node.js. Установите Node.js 18+ и повторите"
CFA_DATA_DIR="$DATA" "$NODE" "$SERVER" --browser-status | "$NODE" -e 'const fs=require("fs"); if(!JSON.parse(fs.readFileSync(0)).origins?.arc) process.exit(1)' \
  || die "нужен сервер Agent for Browser 0.7.0 или новее"

mkdir -p "$DEST/zen" "$HOST_MANIFEST_DIR"
rsync -a --delete "$PACKAGE/extension/" "$DEST/zen/extension/"
install -m 644 "$PACKAGE/zen/native-host.mjs" "$DEST/zen/native-host.mjs"
node -e 'const fs=require("fs"); const q=s=>"\x27"+s.replaceAll("\x27","\x27\\\x27\x27")+"\x27"; fs.writeFileSync(process.argv[1],`#!/bin/sh\nexec ${q(process.argv[2])} ${q(process.argv[3])} "$@"\n`,{mode:0o755})' "$LAUNCHER" "$NODE" "$DEST/zen/native-host.mjs"

if [[ -e "$HOST_MANIFEST" ]]; then
  node -e 'const fs=require("fs"); const x=JSON.parse(fs.readFileSync(process.argv[1])); if(x.name!=="com.eburinu.agent_for_arc"||x.path!==process.argv[2]||x.args!==undefined||JSON.stringify(x.allowed_extensions)!==JSON.stringify(["agent-for-arc@eburinu"])) process.exit(1)' "$HOST_MANIFEST" "$LAUNCHER" \
    || die "уже зарегистрирован другой native host $HOST_NAME; сохраните текущий и разберите конфликт вручную"
fi

node -e 'const fs=require("fs"); const p={dataDir:process.argv[2],server:process.argv[3]}; if(process.argv[4])p.port=Number(process.argv[4]); fs.writeFileSync(process.argv[1],JSON.stringify(p,null,2)+"\n",{mode:0o600})' "$DEST/zen/native-config.json" "$DATA" "$SERVER" "${CFA_PORT:-}"

TMP="$HOST_MANIFEST.tmp.$$"
node -e 'const fs=require("fs"); const p=process.argv[1], launcher=process.argv[2]; fs.writeFileSync(p, JSON.stringify({name:"com.eburinu.agent_for_arc",description:"Agent for Browser Zen bridge",path:launcher,type:"stdio",allowed_extensions:["agent-for-arc@eburinu"]},null,2)+"\n",{mode:0o600});' "$TMP" "$LAUNCHER"
chmod 600 "$TMP"
mv "$TMP" "$HOST_MANIFEST"

printf 'Пакет Zen подготовлен: %s\n' "$DEST/zen/extension"
printf 'Native Messaging зарегистрирован для Gecko ID %s\n' "$GECKO_ID"
printf 'Для временного теста откройте Zen → about:debugging → This Firefox → Load Temporary Add-on → выберите manifest.json в папке выше.\n'
printf 'Временное расширение удалится при перезапуске Zen.\n'
