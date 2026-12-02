# Agent for Arc

**[Русский](#русский) · [English](#english)**

---

## Русский

Управляйте **Arc из Codex или Claude на Mac**.

Один локальный MCP-сервер и одно расширение Arc работают с обоими клиентами. Выберите подключение ниже. Для Codex не нужны приложение Claude, аккаунт Claude или ключ Claude API. Ключ связи сервера с расширением создаётся на вашем Mac автоматически.

[![Claude: скачать коннектор](docs/assets/install-claude.svg)](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb) [![Codex: промпт и команда](docs/assets/install-codex.svg)](#установка-в-codex)

### Как пользоваться

После установки добавьте **«через Arc»** к просьбе в чате Codex или Claude. Скопируйте пример.

```text
Через Arc открой example.com и прочитай заголовок.
```

Или укажите браузер в конце просьбы: «Найди на Авито три объявления о продаже велосипеда до 20 000 ₽ **через Arc**».

Для серии однотипных действий попросите: «Выполни это одной серией». Если пользуетесь обоими клиентами, обновите оба подключения до 0.6.0. Сервер координирует доступ чатов к расширению.

По умолчанию агент видит **только вкладки, которые открыл сам**. Ваши вкладки ему не видны. Это можно поменять в окне расширения.

#### Выбор браузера

Коннектор `arc` подключается к одному браузеру за раз. После установки и привязки расширения скажите в чате «через Search», «через Zen» или «через Arc». При переключении начните с новой вкладки или запросите список вкладок заново.

Для Search подготовьте папку командой ниже и добавьте её как распакованное расширение в настройках Search. После обновления папки нажмите **Reload** в Search. Для разработки под Zen в репозитории есть сборка Firefox и установщик локального Native Messaging host.

```bash
/bin/bash "$HOME/Library/Application Support/claude-for-arc/codex/start.sh" --prepare-search-extension
```

### Установка в Codex

Нужны Mac, Arc и приложение Codex. Оба способа устанавливают MCP-сервер `arc` и подготавливают расширение с локальным ключом подключения.

**Вариант 1. Вставьте в локальный чат Codex**

```text
Установи Agent for Arc для Codex на этом Mac из последнего релиза https://github.com/eburinu/agent-for-arc/releases/latest.
Скачай claude-for-arc-codex.zip и файл .sha256, сверь контрольную сумму, распакуй архив и запусти install.sh.
Покажи, что нужно сделать в Arc при первой установке, и напомни перезапустить Codex.
```

**Вариант 2. Вставьте одну строку в Терминал**

```bash
( d=$(mktemp -d) && cd "$d" && u=https://github.com/eburinu/agent-for-arc/releases/latest/download && curl -fsSL -O "$u/claude-for-arc-codex.zip" -O "$u/claude-for-arc-codex.zip.sha256" && shasum -a 256 -c claude-for-arc-codex.zip.sha256 && ditto -x -k claude-for-arc-codex.zip . && bash claude-for-arc-codex/install.sh )
```

При первой установке в Arc включите **Developer mode**, нажмите **Load unpacked** и выберите папку из Finder. Если расширение уже установлено из той же папки, повторно добавлять его не нужно. Установщик обновляет его файлы. Если в Arc осталась старая версия, нажмите ↻ у расширения в `arc://extensions`. Перезапустите Codex и в новом чате попросите: «Через Arc открой example.com и прочитай заголовок».

### Установка в Claude

**Скачайте коннектор и откройте его. Затем один раз разрешите расширение в Arc.**

1. Нажмите **[Скачать Agent for Arc](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb)**.
2. Откройте скачанный `.mcpb` двойным щелчком. В Claude нажмите **«Установить»**.
3. В открывшемся Arc включите **Developer mode** → **Load unpacked** и выберите папку `extension`, которую откроет Finder (`~/claude-for-arc/extension`).

**Готово.** Нажмите значок расширения в Arc: статус должен быть **«Подключено»**. Больше ничего настраивать не нужно. Ключ подключения добавляется автоматически.

Для установки нужны Mac, Arc и приложение [Claude для Mac](https://claude.ai/download).

### Обновление

Для Codex повторите установку одним из способов выше. Для Claude скачайте новый `.mcpb` и откройте его. Оба способа обновляют общее расширение Arc и сохраняют локальный ключ, настройки и прежние пути. Если интерфейс расширения остался старым, нажмите ↻ в `arc://extensions`. Старые имена файлов релиза и папок `claude-for-arc` сохранены для совместимости.

### Если не подключается

| Что видно | Что сделать |
|---|---|
| В окне расширения «Сервер не запущен» | Откройте выбранный клиент. В Codex проверьте `arc` в Settings → MCP servers, затем откройте новый чат. В Claude проверьте Agent for Arc в Settings → Extensions. |
| «Ключи не совпадают» | Повторите установку для выбранного клиента, чтобы подготовить локальный ключ. Перезапустите клиент, затем нажмите ↻ у расширения в `arc://extensions`. Ключ Claude API здесь не используется. |
| Агент пытается открыть Chrome вместо Arc | Откажитесь и напишите прямо: «сделай это через Arc». |
| Ссылка на коннектор открывает 404 | Откройте [последний релиз](https://github.com/eburinu/agent-for-arc/releases/latest) и скачайте коннектор из списка файлов. |
| На каком-то сайте не срабатывает клик | Бывает на сайтах со сложными формами или защитой от ботов. Попросите агента попробовать по-другому или сделайте этот шаг сами. |

### Настройки и безопасность

- Всё работает только на вашем Mac. Сервер и расширение общаются через `127.0.0.1` и перед любой командой проверяют друг друга по секретному ключу. Сайты, другие расширения и чужие программы подключиться не могут.
- Поля паролей, одноразовых кодов и данных карт агент **не читает и не заполняет**.
- Открываются только обычные сайты (`http`/`https`). Страницы настроек, файлы и магазины расширений — нет.
- По умолчанию в чёрном списке менеджеры паролей. Список можно дополнить.

Настройки в окне расширения:

| Настройка | По умолчанию | Что делает |
|---|---|---|
| Только вкладки, открытые агентом | **вкл** | Агент видит и трогает только свои вкладки |
| Только чтение | выкл | Запрещает клики, ввод и закрытие вкладок |
| История и закладки | **выкл** | Доступ к истории и закладкам только после разрешения |
| Запрещённые сайты | менеджеры паролей | Эти сайты агент не открывает и не читает |
| Пауза | выкл | Мгновенно запрещает любые действия |

В окне расширения также доступен журнал действий. Программы, запущенные на вашем Mac от вашего имени, могут прочитать ключ подключения.

### Удаление

1. В Claude удалите Agent for Arc в настройках расширений. В Codex удалите `arc` в **Settings → MCP servers**.
2. В Arc: `arc://extensions` → Agent for Arc → «Удалить».
3. Удалите папки `~/claude-for-arc` и `~/Library/Application Support/claude-for-arc`.

---

## English

Control **Arc from Codex or Claude on your Mac**.

One local MCP server and one Arc extension work with either client. Choose a connection below. Codex does not require the Claude app, a Claude account or a Claude API key. The server and extension connection key is generated automatically on your Mac.

[![Claude: download connector](docs/assets/install-claude.svg)](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb) [![Codex: prompt and terminal command](docs/assets/install-codex.svg)](#install-in-codex)

### How to use

Once installed, add **“via Arc”** to any request in a Codex or Claude chat. Copy this example.

```text
Open example.com and read the heading via Arc.
```

You can also start with “Via Arc, find three used bikes under $200 on Craigslist.”

For repeated actions, ask: "Do this as one sequence." If you use both clients, update both connections to 0.6.0. The server coordinates extension access between chats.

By default the agent sees **only the tabs it opened itself**. Your own tabs stay hidden. You can change this in the extension window.

#### Choose a browser

The `arc` connector uses one browser at a time. Once the extension is installed and paired, name it in your request: “via Search”, “via Zen”, or “via Arc”. After switching, open a new tab or list tabs again.

For Search, prepare the folder with the command below and load it as an unpacked extension in Search settings. Use **Reload** in Search after updating the folder. The repository provides a Firefox build and a local Native Messaging host installer for Zen development.

```bash
/bin/bash "$HOME/Library/Application Support/claude-for-arc/codex/start.sh" --prepare-search-extension
```

### Install in Codex

You need a Mac, Arc, and the Codex app. Both options register the `arc` MCP server and prepare the extension with a local connection key.

**Option 1. Paste into a local Codex chat**

```text
Install Agent for Arc for Codex on this Mac from the latest release at https://github.com/eburinu/agent-for-arc/releases/latest.
Download claude-for-arc-codex.zip and its .sha256 file, verify the checksum, extract the archive, and run install.sh.
Show me the first-time step in Arc and remind me to restart Codex.
```

**Option 2. Paste one line into Terminal**

```bash
( d=$(mktemp -d) && cd "$d" && u=https://github.com/eburinu/agent-for-arc/releases/latest/download && curl -fsSL -O "$u/claude-for-arc-codex.zip" -O "$u/claude-for-arc-codex.zip.sha256" && shasum -a 256 -c claude-for-arc-codex.zip.sha256 && ditto -x -k claude-for-arc-codex.zip . && bash claude-for-arc-codex/install.sh )
```

For a first-time install, turn on **Developer mode** in Arc, click **Load unpacked**, and select the folder Finder opens. If the extension is already loaded from the same folder, do not add it again. The installer updates its files. If Arc still shows the old version, click ↻ for the extension at `arc://extensions`. Restart Codex and ask in a new chat: "Open example.com in Arc and read its heading."

### Install in Claude

**Download and open the connector. Then allow the extension in Arc once.**

1. Click **[Download Agent for Arc](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb)**.
2. Double-click the downloaded `.mcpb`. In Claude, click **Install**.
3. In Arc, which opens automatically, enable **Developer mode** → **Load unpacked** and choose the `extension` folder opened by Finder (`~/claude-for-arc/extension`).

**Done.** Click the extension icon in Arc; its status should say **Connected**. No other setup is needed. The connection key is added automatically.

You need a Mac, Arc, and the [Claude app for Mac](https://claude.ai/download).

### Updating

For Codex, repeat either install option above. For Claude, download and open the new `.mcpb`. Both options update the shared Arc extension and retain the local key, settings and existing paths. If the extension still shows the old interface, click ↻ at `arc://extensions`. Release filenames and `claude-for-arc` directories retain their old names for compatibility.

### If it won't connect

| What you see | What to do |
|---|---|
| The extension says the server is not running | Open your chosen client. In Codex, check `arc` under Settings → MCP servers, then open a new chat. In Claude, check Agent for Arc under Settings → Extensions. |
| Keys don't match | Run the installer for your chosen client again to prepare the local key. Restart the client, then click ↻ for the extension at `arc://extensions`. This key is unrelated to the Claude API. |
| The agent tries to open Chrome instead of Arc | Decline and say it directly: "do this via Arc". |
| The connector link shows 404 | Open the [latest release](https://github.com/eburinu/agent-for-arc/releases/latest) and download the connector from its assets. |
| A click doesn't work on some site | Happens on sites with complex forms or bot protection. Ask the agent to try another way or do that step yourself. |
| A site asks you to select a file | Use the system picker yourself, or use `element_fill` with `file: { name, base64, mime_type }` to attach supplied bytes (up to 1 MiB, with optional `mime_type`). The tool accepts a filename and contents. |

### Settings and security

- Everything stays on your Mac. The server and the extension talk over `127.0.0.1` and prove a shared secret key to each other before any command. Websites, other extensions and other programs cannot connect.
- The agent **never reads or fills** password, one-time code or card fields.
- Only regular websites (`http`/`https`) can be opened — no settings pages, local files or extension stores.
- Password managers are blocked by default. You can add more sites.

Settings in the extension window:

| Setting | Default | What it does |
|---|---|---|
| Only tabs opened by the agent | **on** | The agent sees and touches only its own tabs |
| Read only | off | No clicks, typing or closing tabs |
| History and bookmarks | **off** | History and bookmark access only after you allow it |
| Blocked sites | password managers | The agent never opens or reads these sites |
| Pause | off | Instantly blocks every action |

The extension window also shows an activity log. Programs running on your Mac as you can read the connection key.

### Uninstall

1. In Claude, uninstall Agent for Arc in Settings → Extensions. In Codex, remove `arc` in **Settings → MCP servers**.
2. In Arc: `arc://extensions` → Agent for Arc → Remove.
3. Delete the folders `~/claude-for-arc` and `~/Library/Application Support/claude-for-arc`.

---

## For developers / Для разработки

```bash
cd server && npm ci && cd ..
node --test --test-concurrency=1 server/test/ tests/   # unit + bridge tests
node tests/worker.e2e.mjs                              # extension worker + server with mocked chrome APIs
node tests/live-arc.mjs                                # every tool in a real Arc (see the comment in the file)
node tests/live-speed.mjs                              # 10 messages: one call per action vs run_steps, no double sends
bash scripts/make-mcpb.sh                              # connector: dist/claude-for-arc.mcpb
bash scripts/make-codex.sh  # dist/claude-for-arc-codex.zip
gh release create v<version> dist/claude-for-arc.mcpb dist/claude-for-arc-codex.zip
```

Versions in `extension/manifest.json`, `server/package.json` and `mcpb/manifest.json` must match; bump them for every release so the extension folder gets refreshed.

Layout:
- `mcpb/manifest.json` — the Claude connector manifest;
- `server/server.js` — MCP over stdio and the authenticated WebSocket bridge;
- `server/deploy.js` — places the extension (with `key.json`) in `~/claude-for-arc/extension` and asks an outdated one to reload;
- `extension/src/background/guard.js`, `policy.js` — access rules;
- `extension/src/background/background.js` — connection and tools;
- `extension/src/content/content.js` — page interaction.

Arc's extension ID is fixed by the `key` in `extension/manifest.json`. The bridge accepts the exact origin of the selected browser and authenticates it with the local key. See [the Zen development setup](zen/README.md).

For other stdio MCP clients, run `bash scripts/install.sh` with Node.js 18 or later and register the command it prints. Pass `--claude` for the legacy Claude CLI registration. Run `bash ~/claude-for-arc/scripts/doctor.sh` to check the local bridge. Build the manual archive with `bash scripts/make-release.sh`.

## Credits / Благодарности

Agent for Arc is developed and maintained by [Ivan Belov (@eburinu)](https://github.com/eburinu).
Agent for Arc разрабатывает и поддерживает [Иван Белов (@eburinu)](https://github.com/eburinu).

Based on [OpenDia](https://github.com/aeonfun/opendia) by Aeon Inc (MIT), reworked with a focus on security.
Основано на [OpenDia](https://github.com/aeonfun/opendia) от Aeon Inc (MIT), переработано с упором на безопасность.

## License / Лицензия

MIT — see [LICENSE](LICENSE).
