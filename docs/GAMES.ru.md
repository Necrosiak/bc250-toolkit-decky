# BC250 Toolkit: База данных игр

[← Назад к README](README.ru.md) · [Английская версия](GAMES.md) — самая актуальная.

База находится в [`games_db.json`](../games_db.json) и автоматически обновляется с GitHub.

## Поддерживаемые игры

| Игра | Proton | Заметки |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Требуется GPU spoof 731F |
| Cyberpunk 2077 | GE-Proton | Рекомендуется отключить RT |
| Elden Ring | GE-Proton | ~60 FPS — играбельно |
| Red Dead Redemption 2 | GE-Proton | Обязателен режим Vulkan |
| Control | GE-Proton | RT работает (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Высокие настройки |
| Company of Heroes 3 | GE-Proton | Требуется разделение VRAM от 4 ГБ |
| Detroit: Become Human | Proton Experimental | Стабильные 60 FPS |
| The Last of Us Part I | GE-Proton | 60 FPS Средние-Высокие |
| Black Myth: Wukong | GE-Proton | Файлы игры без изменений |
| Code Vein 2 | GE-Proton | UE5 DX12 — нужен UMA Frame Buffer = Auto (~8G) + фикс unified-heap для игры (применяется автоматически, см. пресет ниже) |
| Stardew Valley | Proton Experimental | Идеально |

## Известные несовместимые игры
- **Fortnite** / **Valorant** — EAC на уровне ядра, несовместимо с Linux
- **FF VII Rebirth** — проверяет ID GPU, Cyan Skillfish не распознан, исправления нет

## Участие в проекте

🐛 **Баги и идеи: открывайте issues!** Каждый отчёт напрямую формирует
следующий релиз. Достаточно пары строк — в идеале с вашей ОС (Bazzite,
CachyOS…), версией плагина, затронутой вкладкой QAM и, если возможно, логами
(`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`). Запросы
функций и отчёты «работает на X» так же приветствуются.

### Простой способ — Веб-форма

Используйте **[форму отправки](https://necrosiak.github.io/bc250-toolkit-decky/)** — заполните данные, нажмите Отправить, и issue на GitHub создастся автоматически. После одобрения игра добавляется через PR.

### Способ для разработчиков — Прямой PR

1. Сделайте форк этого репозитория
2. Отредактируйте `games_db.json` в соответствии с существующим форматом
3. Откройте Pull Request

### Формат записи

```json
"STEAM_APP_ID": {
  "name": "Название игры",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Заметки, специфичные для BC-250",
  "tested_on": "BC-250"
}
```

Необязательные расширенные поля (плагин применяет их автоматически при нажатии **Применить**):

- **`compat_tool`** — сборка Proton/GE-Proton, выбираемая через сопоставление совместимости Steam
- **`radv`** — переопределения Mesa RADV для игры, записываемые в `~/.drirc`, сопоставление по имени исполняемого файла, например `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — требования к оборудованию, показываемые пользователю (`uma_min_mb`, `gttsize`)
- **`configs`** — массив альтернативных вариантов, каждый со своими `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; пользователь выбирает один на вкладке Игры

> Steam AppID можно найти в URL страницы игры в Steam Store.

### Переиспользуемый пресет — UE5 DX12 «out of video memory»

Некоторые игры на Unreal Engine 5 в DX12 падают при инициализации рендера (`D3D12Util.cpp:926 — Out of video memory`) **даже при большом объёме свободной VRAM**, потому что unified heap RADV на APU скрывает выделенную VRAM от VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` содержит переиспользуемый профиль **`ue5_dx12_oom`** в `_meta.presets`: отключить unified heap для исполняемого файла игры + установить **UMA Frame Buffer** в BIOS на **Auto** (уже даёт ~8 ГБ на BC-250 с 16 ГБ — форсировать 4G не нужно) + использовать GE-Proton для видеокодеков. Чтобы исправить новую затронутую игру, скопируйте пресет в её запись и задайте `radv.match` равным её исполняемому файлу. Сначала проверено на **Code Vein 2**.
