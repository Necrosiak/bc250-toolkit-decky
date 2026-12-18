# BC250 Toolkit

**Настройка и контроль ASRock BC-250 из игрового режима Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · **Русский**

Плагин [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) для BC-250 с Bazzite, SteamOS или CachyOS. Лучше вместе с [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks): он даёт инструменты для VRAM и настроек загрузки.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Возможности

- 🎮 **Настройки для игр** из базы сообщества: параметры запуска, версия Proton и GPU, одной кнопкой или автоматически
- 🧠 **Разблокировка 8 ядер** (6C/12T → 8C/16T), по желанию при каждой загрузке
- 🧩 **Вычислительные блоки (24–40) и VRAM** без входа в BIOS
- 🎛️ **Настройка GPU, CPU и вентиляторов** через [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Состояние системы**: температуры, частоты, ядра, память и подключённые устройства

## Установка

1. Установите [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. В настройках Decky включите **режим разработчика**, откройте **Разработчик** → *Установить плагин по URL* и вставьте:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky предупредит, что плагин не из его магазина: подождите 5 секунд и подтвердите. Дальше плагин обновляется сам.

## Документация

- [Все возможности подробно](FEATURES.ru.md)
- [Разблокировка 8 ядер: как работает и чем рискуете (на английском)](CPU-UNLOCK.md)
- [База игр и как добавить игру](GAMES.ru.md)
- [Ручная установка и сборка](BUILD.md)
- [История версий](../CHANGELOG.md)
- [Авторы и благодарности](../CREDITS.md)

## Ошибки и идеи

Откройте [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), даже по мелочи. Больше всего помогают версия плагина, ваша система и журналы (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Лицензия](../LICENSE)

<sub>ИИ (Claude от Anthropic и Codex от OpenAI) используется для обратной разработки, программирования и документации, но не для графики и художественных текстов. Всё публикуемое проверяет человек, ответственность за результат несу я.</sub>
