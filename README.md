# Agent for Browser

**[Русский](#русский) · [English](#english)**

**Arc, Chrome, Search · Codex, Claude Desktop · macOS**

---

## Русский

Управляйте **Arc, Chrome или Search из Codex и Claude Desktop на Mac**. Для Zen доступна экспериментальная сборка.

В выпусках до 0.7.2 проект назывался **Agent for Arc**. Текущие установки обновляются через прежний коннектор `arc`. Имена файлов загрузки `claude-for-arc` сохранены.

Установите коннектор для своего клиента, затем один раз загрузите расширение в нужный браузер. **Ключ создаётся автоматически на вашем Mac.** Для Codex достаточно самого приложения Codex.

[![Claude: скачать коннектор](docs/assets/install-claude.svg)](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb) [![Codex: промпт и команда](docs/assets/install-codex.svg)](#установка-в-codex)

### Как пользоваться

После установки укажите браузер в запросе Codex или Claude.

```text
Через Arc открой example.com и прочитай заголовок.
Через Chrome открой тестовую форму и заполни поля «Имя» и «Фамилия».
```

Или укажите браузер в конце просьбы: «Найди на Авито три объявления о продаже велосипеда до 20 000 ₽ **через Arc**».

Для серии однотипных действий попросите: «Выполни это одной серией». Если пользуетесь обоими клиентами, обновите оба подключения до одной версии. Сервер координирует доступ чатов к расширению.

По умолчанию агент видит **только вкладки, которые открыл сам**. Ваши вкладки ему не видны. Это можно поменять в окне расширения.

Коннектор `arc` работает с одним браузером за раз. Чтобы переключиться, укажите в следующем запросе «через Chrome», «через Search» или «через Arc». Начните с новой вкладки или попросите заново показать доступные вкладки.

### Установка в Codex

Нужны Mac, приложение Codex и один из поддерживаемых браузеров. Оба варианта добавляют коннектор `arc` в Codex.

**Вариант 1. Вставьте в локальный чат Codex**

```text
Установи Agent for Browser для Codex на этом Mac из последнего релиза https://github.com/eburinu/agent-for-arc/releases/latest.
Скачай claude-for-arc-codex.zip и файл .sha256, сверь контрольную сумму, распакуй архив и запусти install.sh.
Помоги загрузить расширение для моего браузера по README, затем напомни перезапустить Codex.
```

**Вариант 2. Вставьте одну строку в Терминал**

```bash
( d=$(mktemp -d) && cd "$d" && u=https://github.com/eburinu/agent-for-arc/releases/latest/download && curl -fsSL -O "$u/claude-for-arc-codex.zip" -O "$u/claude-for-arc-codex.zip.sha256" && shasum -a 256 -c claude-for-arc-codex.zip.sha256 && ditto -x -k claude-for-arc-codex.zip . && bash claude-for-arc-codex/install.sh )
```

Перезапустите Codex, затем выполните [настройку браузера](#установка-расширения-в-браузер).

### Установка в Claude Desktop

1. Скачайте [Agent for Browser для Claude](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb).
2. Откройте скачанный `.mcpb` двойным щелчком и нажмите **Install**. Если файл не открывается в Claude Desktop, импортируйте его через **Settings → Desktop app → Extensions → Manage → Advanced settings → Install Extension**. В прежней версии настроек начните с **Settings → Extensions**. [Справка Claude](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)
3. Выполните [настройку браузера](#установка-расширения-в-браузер).

### Установка расширения в браузер

| Браузер | Как загрузить расширение |
|---|---|
| Arc | `arc://extensions` → **Developer mode** → **Load unpacked** → `~/claude-for-arc/extension` или папка, которую открыл установщик |
| Chrome | `chrome://extensions` → **Developer mode** → **Load unpacked** → `~/Library/Application Support/claude-for-arc/chrome-extension` |
| Search | **Settings → Extensions → Choose** → `~/Library/Application Support/claude-for-arc/search-extension` → **Load Extension → Add Extension** |
| Zen | [Экспериментальная установка](zen/README.md). Временное расширение нужно загрузить снова после перезапуска Zen. |

Нужной папки пока нет? Откройте или перезапустите Codex либо Claude Desktop после установки браузера. В диалоге выбора папки нажмите **⌘⇧G**, вставьте путь и подтвердите. В новом чате попробуйте «Через Chrome открой example.com и прочитай заголовок» или укажите свой браузер. В окне расширения выбранного браузера появится статус **«Подключено»**.

### Обновление

Для Codex повторите установку одним из способов выше. Для Claude скачайте новый `.mcpb` и откройте его. Локальный ключ, настройки и пути сохраняются. Если браузер показывает старую версию расширения, нажмите **Reload** на его странице расширений. Старые имена файлов релиза и папок `claude-for-arc` сохранены для совместимости.

### Если не подключается

| Что видно | Что сделать |
|---|---|
| В окне расширения «Сервер не запущен» | Откройте выбранный клиент. В Codex проверьте `arc` в Settings → MCP servers, затем откройте новый чат. В Claude проверьте Agent for Browser в Settings → Extensions. |
| «Ключи не совпадают» | Повторите установку для выбранного клиента, чтобы подготовить локальный ключ. Перезапустите клиент, затем нажмите **Reload** у расширения в выбранном браузере. |
| Агент выбрал другой браузер | Укажите нужное подключение в запросе, например «сделай это через Search». |
| Ссылка на коннектор открывает 404 | Откройте [последний релиз](https://github.com/eburinu/agent-for-arc/releases/latest) и скачайте коннектор из списка файлов. |
| На каком-то сайте не срабатывает клик | Бывает на сайтах со сложными формами или защитой от ботов. Попросите агента попробовать по-другому или сделайте этот шаг сами. |

### Настройки и безопасность

- Сервер и расширение общаются на вашем Mac через `127.0.0.1` и проверяют друг друга по локальному ключу. Результаты команд получает выбранный MCP-клиент.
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

1. В Claude удалите Agent for Browser в настройках расширений. В Codex удалите `arc` в **Settings → MCP servers**.
2. Удалите Agent for Browser на странице расширений каждого браузера, где его установили.
3. Удалите папки `~/claude-for-arc` и `~/Library/Application Support/claude-for-arc`.

---

## English

Control **Arc, Chrome, or Search from Codex and Claude Desktop on macOS**. An experimental Zen build is also available.

Releases before 0.7.2 used the name **Agent for Arc**. Existing installations upgrade through the same `arc` connector. Downloads retain their `claude-for-arc` filenames.

Install the connector for your client, then load the extension once in the browser you want to use. **The connection key is generated automatically on your Mac.**

[![Claude: download connector](docs/assets/install-claude.svg)](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb) [![Codex: prompt and terminal command](docs/assets/install-codex.svg)](#install-in-codex)

### How to use

Once installed, name the browser in your Codex or Claude request.

```text
Open example.com and read the heading via Arc.
Via Chrome, open the test form and fill the First name and Last name fields.
```

You can also start with “Via Arc, find three used bikes under $200 on Craigslist.”

For repeated actions, ask: "Do this as one sequence." If you use both clients, update both connectors to the same version. The server coordinates extension access between chats.

By default the agent sees **only the tabs it opened itself**. Your own tabs stay hidden. You can change this in the extension window.

The `arc` connector uses one browser at a time. To switch, say “via Chrome”, “via Search”, or “via Arc” in your next request. Open a new tab or list available tabs again after switching.

### Install in Codex

You need a Mac, the Codex app, and one supported browser. Either option adds the `arc` connector to Codex.

**Option 1. Paste into a local Codex chat**

```text
Install Agent for Browser for Codex on this Mac from the latest release at https://github.com/eburinu/agent-for-arc/releases/latest.
Download claude-for-arc-codex.zip and its .sha256 file, verify the checksum, extract the archive, and run install.sh.
Help me load the extension for my browser using the README, then remind me to restart Codex.
```

**Option 2. Paste one line into Terminal**

```bash
( d=$(mktemp -d) && cd "$d" && u=https://github.com/eburinu/agent-for-arc/releases/latest/download && curl -fsSL -O "$u/claude-for-arc-codex.zip" -O "$u/claude-for-arc-codex.zip.sha256" && shasum -a 256 -c claude-for-arc-codex.zip.sha256 && ditto -x -k claude-for-arc-codex.zip . && bash claude-for-arc-codex/install.sh )
```

Restart Codex, then [load the browser extension](#load-the-browser-extension).

### Install in Claude Desktop

1. Download [Agent for Browser for Claude](https://github.com/eburinu/agent-for-arc/releases/latest/download/claude-for-arc.mcpb).
2. Double-click the downloaded `.mcpb` and click **Install**. If the file does not open in Claude Desktop, import it from **Settings → Desktop app → Extensions → Manage → Advanced settings → Install Extension**. In the older layout, start at **Settings → Extensions**. [Claude Help](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)
3. [Load the browser extension](#load-the-browser-extension).

### Load the browser extension

| Browser | Where to load the extension |
|---|---|
| Arc | `arc://extensions` → **Developer mode** → **Load unpacked** → `~/claude-for-arc/extension` or the folder shown by the installer |
| Chrome | `chrome://extensions` → **Developer mode** → **Load unpacked** → `~/Library/Application Support/claude-for-arc/chrome-extension` |
| Search | **Settings → Extensions → Choose** → `~/Library/Application Support/claude-for-arc/search-extension` → **Load Extension → Add Extension** |
| Zen | [Experimental setup](zen/README.md). Load the temporary add-on again after restarting Zen. |

If the folder is missing, open or restart Codex or Claude Desktop after installing the browser. In the folder picker, press **⌘⇧G** to paste the path. In a new chat, try “Open example.com and read the heading via Chrome” or name your browser. The extension popup in the selected browser should say **Connected**.

### Updating

For Codex, repeat either install option above. For Claude, download and open the new `.mcpb`. Both options retain the local key, settings and paths. If the browser still shows the old extension version, click **Reload** on its extensions page. Release filenames and `claude-for-arc` directories retain their old names for compatibility.

### If it won't connect

| What you see | What to do |
|---|---|
| The extension says the server is not running | Open your chosen client. In Codex, check `arc` under Settings → MCP servers, then open a new chat. In Claude, check Agent for Browser under Settings → Extensions. |
| Keys don't match | Run the installer for your chosen client again to prepare the local key. Restart the client, then click **Reload** for the extension in the selected browser. |
| The agent picked a different browser | Name the connection in your request, for example “do this via Search”. |
| The connector link shows 404 | Open the [latest release](https://github.com/eburinu/agent-for-arc/releases/latest) and download the connector from its assets. |
| A click doesn't work on some site | Happens on sites with complex forms or bot protection. Ask the agent to try another way or do that step yourself. |
| A site asks you to select a file | Use the system picker yourself, or use `element_fill` with `file: { name, base64, mime_type }` to attach supplied bytes (up to 1 MiB, with optional `mime_type`). The tool accepts a filename and contents. |

### Settings and security

- The server and extension talk over `127.0.0.1` on your Mac and authenticate using a local key. Your selected MCP client receives tool results.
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

1. In Claude, uninstall Agent for Browser in Settings → Extensions. In Codex, remove `arc` in **Settings → MCP servers**.
2. Remove Agent for Browser from the extensions page of each browser where you loaded it.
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
git tag v<version>
git push origin v<version>
gh release create v<version> --verify-tag \
  dist/claude-for-arc.mcpb dist/claude-for-arc.mcpb.sha256 \
  dist/claude-for-arc-codex.zip dist/claude-for-arc-codex.zip.sha256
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

Agent for Browser is developed and maintained by [Ivan Belov (@eburinu)](https://github.com/eburinu).
Agent for Browser разрабатывает и поддерживает [Иван Белов (@eburinu)](https://github.com/eburinu).

Based on [OpenDia](https://github.com/aeonfun/opendia) by Aeon Inc (MIT), reworked with a focus on security.
Основано на [OpenDia](https://github.com/aeonfun/opendia) от Aeon Inc (MIT), переработано с упором на безопасность.

## License / Лицензия

MIT — see [LICENSE](LICENSE).
