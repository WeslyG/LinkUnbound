# LinkUnbound (WeslyG) privacy policy

[Русская версия](#русская-версия) · [Source code](https://github.com/WeslyG/LinkUnbound) · [Policy history](https://github.com/WeslyG/LinkUnbound/commits/main/PRIVACY.md)

This policy covers the [WeslyG fork](https://github.com/WeslyG/LinkUnbound/releases), including **WeslyG.LinkUnbound 2.1.1** on Windows and the macOS app. It does not cover other editions of LinkUnbound.

**LinkUnbound chooses a browser on your device.** It has no user accounts, analytics, telemetry or cloud sync. It does not send the links you open, your rules, browser list or error log to the maintainer. The app contacts GitHub for updates and can fetch domain lists from their publishers.

## What happens when you open a link

LinkUnbound receives addresses and supported local file paths that the system or another app hands to it. It does not monitor the tabs or history of your browsers. A click handled entirely inside a browser usually bypasses LinkUnbound.

The app compares the address with your rules and cached lists locally. It passes the destination to the browser or profile selected by a rule, your fallback setting or your choice in the picker. That browser handles the visit under its own privacy settings. Choosing **Copy** in the picker puts the address on the system clipboard, which may have history or sync enabled.

For rules tied to an app, LinkUnbound estimates the source from the foreground application. It uses the executable name on Windows or the app name and bundle identifier on macOS. This estimate can be wrong. On macOS it tracks the last active app in memory. A saved app-specific rule includes its source identifier.

**An exact-address rule saves the full URL, including query parameters.** A password reset link or sign-in URL can contain a secret. Use a site or host rule for those links. The app keeps no chronological browsing history.

## When the app makes network requests

### Domain lists

- Pasting domains as text keeps the list local. Matching a link, including a “not in this list” rule, does not send a lookup to a list provider.
- Built-in lists for Russia and Ukraine come from [itdoginfo/allow-domains](https://github.com/itdoginfo/allow-domains) on `raw.githubusercontent.com`. Custom lists use the HTTPS address you specify.
- Saving a URL-based list downloads it immediately. Saving a rule can fetch a missing list. Manual refresh also makes a request. These actions work with automatic refresh off.
- **Automatic list refresh is off by default.** When enabled in **Settings → Application → Domain lists**, it checks for outdated remote lists used by rules while list matching is enabled. The default age is 24 hours. Turning off matching or refresh leaves existing files in place.
- The app requests the list itself over HTTPS without following redirects. The provider sees the requested path and query string. **Do not put secrets in a list URL.** The app also saves that URL in plain text. A publisher can change which destinations match your rules, so use sources you trust.

### Application updates

Background update checks are on by default. The resident app checks whether an update request is due shortly after startup and every six hours. After a successful check it normally reuses the result for 24 hours. Turning off background checks under **Settings → Application** stops the resident check. Opening or leaving Settings open can still trigger a due check. A manual check can run sooner.

The app requests [release metadata](https://raw.githubusercontent.com/WeslyG/LinkUnbound/manifest/release-manifest.json) from GitHub. Its `User-Agent` includes the app version. When you choose to update, it fetches channel metadata from the fork and the installer from GitHub Releases and its delivery servers. The requested file can identify your platform and architecture. The app checks the version and verifies the update signature before installation.

As with other web requests, GitHub and list providers can see your connection’s IP address, request time and HTTP headers. Their own policies govern server logs. Links you choose to open from the interface, including the welcome test link to the fork, open in a browser.

## Local storage and removal

The usual data folders are `%LOCALAPPDATA%\LinkUnboundWeslyG` on Windows and `~/Library/Application Support/LinkUnbound` on macOS. The app relies on OS file permissions. It does not encrypt its configuration files.

| Files | Purpose |
| --- | --- |
| `rules.json` | Matching conditions, source apps, browser and profile choices, private-window and fallback rules |
| `browsers.json` and `icons/` | Browser names, executable paths, launch arguments, profile names and IDs, shortcuts and icons. Detection reads local browser registrations or app bundles and supported Chromium browsers’ `Local State` for profiles. |
| `domain-list-sources.json` and `domain-lists/` | Custom list names, IDs and source URLs, local copies of the domain entries and file timestamps used for refresh |
| `preferences.json` and `shortcut` | Preferences, shortcut state and local markers for welcome, news and star prompts |
| `picked` | Time of the last successful opening, used by the welcome test, without the URL |
| `fork-update.json` and `fork-updating.json` | Update checks, channel selection, available version and installation progress |
| `errors.log` | Up to 200 recent diagnostic entries. The app masks common user paths and strips paths and queries from recognized web URLs. Hostnames and error details can remain. |

Windows upgrades from an earlier fork may copy settings and lists from `%LOCALAPPDATA%\LinkUnbound` and leave the originals there. The operating system also manages browser registration and login items. On macOS, system preferences can store the previous default handler.

Delete individual rules and custom lists in Settings. Removing a list in use asks you to confirm removal of the linked rules. **Reset clears rules and saved browser entries.** Preferences, list sources, caches and diagnostics can remain.

To remove the remaining app data, choose another default browser, disable launch at login, quit LinkUnbound, uninstall it and remove the relevant data folder. Check for older copies and backups separately. **The macOS folder and the old Windows folder may also be used by another installation.** Check their contents before deleting anything. Browser history, clipboard history and provider logs have separate controls.

For corrections to this policy, [propose a change in the fork](https://github.com/WeslyG/LinkUnbound/edit/main/PRIVACY.md). Contributions are public. Keep private links, credentials, configuration files and logs out of them.

## Русская версия

[English](#linkunbound-weslyg-privacy-policy) · [Исходный код](https://github.com/WeslyG/LinkUnbound) · [История изменений](https://github.com/WeslyG/LinkUnbound/commits/main/PRIVACY.md)

Политика относится к [форку WeslyG](https://github.com/WeslyG/LinkUnbound/releases), включая **WeslyG.LinkUnbound 2.1.1** для Windows и приложение для macOS. Для других сборок LinkUnbound она не действует.

**LinkUnbound выбирает браузер на вашем компьютере.** В приложении нет учётных записей, аналитики, телеметрии и облачной синхронизации. Оно не отправляет разработчику открываемые ссылки, правила, список браузеров или журнал ошибок. За обновлениями приложение обращается к GitHub, а за списками доменов — к их источникам.

### Что происходит при открытии ссылки

LinkUnbound получает адреса и пути к поддерживаемым локальным файлам, которые ему передаёт система или другая программа. Приложение не следит за вкладками и историей браузера. Если браузер сам обрабатывает переход по ссылке, LinkUnbound обычно его не видит.

Приложение сверяет адрес с правилами и кешем списков на компьютере. Адрес получает браузер или профиль, который вы указали в правиле, выбрали вручную или назначили резервным. Дальше действуют настройки конфиденциальности самого браузера. Кнопка «Копировать» помещает адрес в системный буфер обмена. В системе могут быть включены история и синхронизация буфера.

Чтобы применить правило для конкретной программы, LinkUnbound определяет источник по активному приложению. В Windows используется имя исполняемого файла, в macOS — имя и идентификатор приложения. Такое определение иногда ошибается. В macOS LinkUnbound держит в памяти последнее активное приложение. При сохранении правила для программы её идентификатор попадает в правило.

**Правило для точного адреса сохраняет URL целиком, включая параметры запроса.** В ссылке для входа или сброса пароля может быть секретный токен. Для таких адресов выбирайте правило для сайта или хоста. Историю переходов LinkUnbound не ведёт.

### Когда приложение выходит в сеть

#### Списки доменов

- Если вставить домены текстом, список останется на компьютере. При проверке ссылки по списку, в том числе по условию «домен не входит в список», запрос к источнику не отправляется.
- Готовые списки для России и Украины приложение получает из [itdoginfo/allow-domains](https://github.com/itdoginfo/allow-domains) через `raw.githubusercontent.com`. Для своего списка вы сами задаёте HTTPS-адрес.
- При сохранении списка по URL приложение сразу скачивает его. Если при сохранении правила нет локальной копии списка, приложение запросит её. Обновление вручную тоже обращается к источнику. Эти действия доступны и при выключенном автообновлении.
- **Автообновление списков по умолчанию выключено.** Его можно разрешить в разделе «Настройки → Приложение → Списки доменов». Пока включено применение правил по спискам, приложение обновляет устаревшие копии тех сетевых списков, которые используются в правилах. По умолчанию копия устаревает через 24 часа. Отключение этих настроек сохраняет файлы на диске.
- Приложение запрашивает список по HTTPS и не следует перенаправлениям. Сервер видит путь и параметры запроса. **Не включайте секреты в URL списка.** Адрес также сохраняется на компьютере открытым текстом. Выбирайте источники, которым доверяете. От изменений списка зависит, какие ссылки попадут под правило.

#### Обновления приложения

Фоновая проверка включена по умолчанию. Вскоре после запуска и затем каждые шесть часов приложение проверяет, пора ли обращаться за обновлениями. После успешного запроса результат обычно используется 24 часа. Фоновую проверку можно отключить в разделе «Настройки → Приложение». При открытии настроек и пока окно открыто приложение по-прежнему может запросить обновления, если пришло время. Вручную проверить можно и раньше.

Приложение запрашивает на GitHub [сведения о релизе](https://raw.githubusercontent.com/WeslyG/LinkUnbound/manifest/release-manifest.json) и указывает свою версию в заголовке `User-Agent`. Когда вы запускаете обновление, оно получает данные выбранного канала и установщик с серверов GitHub. По имени файла можно определить платформу и архитектуру процессора. Перед установкой приложение проверяет версию и подпись обновления.

GitHub и поставщики списков видят IP-адрес подключения, время запроса и HTTP-заголовки. Они хранят серверные журналы по своим правилам. Внешние ссылки из интерфейса, включая пробную ссылку на форк при первом запуске, открываются в браузере по вашему действию.

### Хранение и удаление данных

Обычная папка данных в Windows — `%LOCALAPPDATA%\LinkUnboundWeslyG`, в macOS — `~/Library/Application Support/LinkUnbound`. Доступ к файлам регулирует операционная система. Приложение не шифрует файлы настроек.

| Файлы | Что в них хранится |
| --- | --- |
| `rules.json` | Условия правил, приложения-источники, браузеры и профили, приватный режим и выбор резервного браузера |
| `browsers.json` и `icons/` | Имена браузеров, пути к программам, параметры запуска, названия и идентификаторы профилей, клавиши и значки. Для поиска браузеров приложение проверяет реестр Windows или установленные приложения macOS. Данные профилей поддерживаемых браузеров на Chromium читает из файла `Local State`. |
| `domain-list-sources.json` и `domain-lists/` | Названия, идентификаторы и URL своих списков, локальные копии доменов и время изменения файлов для проверки актуальности |
| `preferences.json` и `shortcut` | Настройки, состояние горячей клавиши, отметки о приветствии, новостях и предложении поставить звезду |
| `picked` | Время последнего успешного открытия без самого адреса. Оно нужно для проверки пробной ссылки. |
| `fork-update.json` и `fork-updating.json` | Сведения о проверке обновлений, канале, доступной версии и ходе установки |
| `errors.log` | До 200 последних записей об ошибках. Приложение маскирует типовые пути к папкам пользователей, убирает путь и параметры распознанных веб-адресов. Имена хостов и детали ошибок могут остаться. |

При обновлении ранней версии форка в Windows настройки и списки могут скопироваться из `%LOCALAPPDATA%\LinkUnbound`. Исходные файлы остаются на месте. Регистрацией браузера и автозапуском управляет операционная система. В macOS системные настройки могут хранить сведения о предыдущем обработчике ссылок и файлов.

Отдельные правила и свои списки можно удалить в настройках. Если список используется, приложение попросит подтвердить удаление связанных правил. **Сброс очищает правила и сохранённые записи браузеров.** Настройки, источники списков, кеш и журнал ошибок могут остаться.

Чтобы удалить оставшиеся данные, выберите другой браузер по умолчанию, отключите автозапуск, завершите работу LinkUnbound, удалите приложение и его папку данных. Отдельно проверьте старые и резервные копии. **Папку в macOS и старую папку в Windows может использовать другая установка LinkUnbound.** Проверьте их содержимое перед удалением. Историей браузера, буфером обмена и журналами внешних сервисов нужно управлять отдельно.

[Предложить исправление политики можно в форке](https://github.com/WeslyG/LinkUnbound/edit/main/PRIVACY.md). Предложения публичны. Не прикладывайте личные ссылки, пароли, файлы настроек или журналы.
