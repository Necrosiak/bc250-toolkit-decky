# BC250 Toolkit

**Tune and monitor the ASRock BC-250 from Steam Gaming Mode.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 **English** · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Español](docs/README.es.md) · [Italiano](docs/README.it.md) · [Português](docs/README.pt.md) · [Nederlands](docs/README.nl.md) · [Polski](docs/README.pl.md) · [Русский](docs/README.ru.md)

A [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) plugin for the BC-250 on Bazzite, SteamOS or CachyOS. Best with [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), which provides the helpers for the VRAM and boot settings.

<p align="center">
  <img src="assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Features

- 🎮 **Per-game fixes** from a community database: launch options, Proton version and GPU settings, in one press or automatically
- 🧠 **8-core CPU unlock** (6C/12T → 8C/16T), restored at every boot if you want
- 🧩 **Compute units (24 to 40) and VRAM**, without opening the BIOS
- 🎛️ **GPU, CPU and fan tuning** through [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **System status**: temperatures, clocks, cores, memory and connected hardware

## Installation

1. Install [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. In Decky's settings, turn on **Developer mode**, then open **Developer** → *Install plugin from URL* and paste:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky warns that the plugin isn't from its store: wait 5 seconds and confirm. After that, the plugin updates itself.

## Documentation

- [All features in detail](docs/FEATURES.md)
- [8-core CPU unlock: how it works and its risks](docs/CPU-UNLOCK.md)
- [Games database and how to add a game](docs/GAMES.md)
- [Manual install and building from source](docs/BUILD.md)
- [Version history](CHANGELOG.md)
- [Credits and thanks](CREDITS.md)

## Bugs and ideas

Open an [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), even for a small thing. The plugin version, your system and the logs (`~/homebrew/logs/BC250-Toolkit/`) help the most.

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [License](LICENSE)

<sub>AI (Claude by Anthropic and Codex by OpenAI) is used for reverse engineering, development and documentation, not for art or creative writing. A human reviews everything released, and the results are my responsibility.</sub>
