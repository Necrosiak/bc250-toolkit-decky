# BC250 Toolkit

**Die ASRock BC-250 im Steam-Spielmodus einstellen und überwachen.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

Ein [Decky-Loader](https://github.com/SteamDeckHomebrew/decky-loader)-Plugin für die BC-250 unter Bazzite, SteamOS oder CachyOS. Am besten mit [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), das die Helfer für VRAM- und Boot-Einstellungen liefert.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Funktionen

- 🎮 **Einstellungen pro Spiel** aus einer Community-Datenbank: Startoptionen, Proton-Version und GPU-Einstellungen, per Knopfdruck oder automatisch
- 🧠 **8-Kern-Freischaltung** (6C/12T → 8C/16T), auf Wunsch bei jedem Start
- 🧩 **Compute Units (24 bis 40) und VRAM**, ohne das BIOS zu öffnen
- 🎛️ **GPU-, CPU- und Lüftereinstellung** über [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Systemstatus**: Temperaturen, Takte, Kerne, Speicher und angeschlossene Hardware

## Installation

1. Installieren: [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. In den Decky-Einstellungen den **Entwicklermodus** einschalten, dann **Entwickler** → *Plugin über URL installieren* öffnen und einfügen:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky warnt, dass das Plugin nicht aus seinem Store stammt: 5 Sekunden warten und bestätigen. Danach aktualisiert sich das Plugin selbst.

## Dokumentation

- [Alle Funktionen im Detail](FEATURES.de.md)
- [8-Kern-Freischaltung: Funktionsweise und Risiken (Englisch)](CPU-UNLOCK.md)
- [Spieldatenbank und wie man ein Spiel hinzufügt](GAMES.de.md)
- [Manuelle Installation und Bauen aus dem Quellcode](BUILD.md)
- [Versionsverlauf](../CHANGELOG.md)
- [Danksagungen](../CREDITS.md)

## Fehler und Ideen

Öffnen Sie ein [Issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), auch für Kleinigkeiten. Am meisten helfen die Plugin-Version, Ihr System und die Protokolle (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Lizenz](../LICENSE)

<sub>KI (Claude von Anthropic und Codex von OpenAI) wird für Reverse Engineering, Entwicklung und Dokumentation genutzt, nicht für Kunst oder kreative Texte. Alles Veröffentlichte wird von einem Menschen geprüft, und ich trage die Verantwortung dafür.</sub>
