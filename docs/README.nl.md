# BC250 Toolkit

**De ASRock BC-250 afstellen en bewaken vanuit de spelmodus van Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · **Nederlands** · [Polski](README.pl.md) · [Русский](README.ru.md)

Een [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader)-plugin voor de BC-250 met Bazzite, SteamOS of CachyOS. Het best met [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), dat de hulpmiddelen levert voor VRAM en opstartinstellingen.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Functies

- 🎮 **Instellingen per spel** uit een communitydatabase: startopties, Proton-versie en GPU, met één druk of automatisch
- 🧠 **8-core-ontgrendeling** (6C/12T → 8C/16T), desgewenst bij elke start hersteld
- 🧩 **Compute units (24 tot 40) en VRAM**, zonder het BIOS te openen
- 🎛️ **GPU, CPU en ventilatoren afstellen** via [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Systeemstatus**: temperaturen, kloksnelheden, cores, geheugen en aangesloten hardware

## Installatie

1. Installeer [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. Zet in de Decky-instellingen de **ontwikkelaarsmodus** aan, open **Ontwikkelaar** → *Plugin installeren via URL* en plak:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky waarschuwt dat de plugin niet uit zijn winkel komt: wacht 5 seconden en bevestig. Daarna werkt de plugin zichzelf bij.

## Documentatie

- [Alle functies in detail](FEATURES.nl.md)
- [8-core-ontgrendeling: werking en risico’s (Engels)](CPU-UNLOCK.md)
- [Speldatabase en een spel toevoegen](GAMES.nl.md)
- [Handmatig installeren en zelf bouwen](BUILD.md)
- [Versiegeschiedenis](../CHANGELOG.md)
- [Credits en dank](../CREDITS.md)

## Bugs en ideeën

Open een [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), ook voor iets kleins. De pluginversie, uw systeem en de logboeken (`~/homebrew/logs/BC250-Toolkit/`) helpen het meest.

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licentie](../LICENSE)

<sub>AI (Claude van Anthropic en Codex van OpenAI) wordt gebruikt voor reverse engineering, ontwikkeling en documentatie, niet voor kunst of creatief schrijven. Een mens controleert alles wat verschijnt, en ik ben verantwoordelijk voor het resultaat.</sub>
