# BC250 Toolkit

**Regolare e monitorare l'ASRock BC-250 dalla modalità Gioco di Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Italiano** · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

Un plugin [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) per la BC-250 con Bazzite, SteamOS o CachyOS. Meglio con [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), che fornisce gli strumenti per la VRAM e le impostazioni di avvio.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Funzioni

- 🎮 **Impostazioni per gioco** da un database della comunità: opzioni di avvio, versione di Proton e GPU, con un tasto o in automatico
- 🧠 **Sblocco degli 8 core** (6C/12T → 8C/16T), ripristinato a ogni avvio se lo si desidera
- 🧩 **Compute unit (da 24 a 40) e VRAM**, senza aprire il BIOS
- 🎛️ **Regolazione di GPU, CPU e ventole** con [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Stato del sistema**: temperature, frequenze, core, memoria e hardware collegato

## Installazione

1. Installare [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. Nelle impostazioni di Decky, attivare la **modalità sviluppatore**, aprire **Sviluppatore** → *Installa plugin da URL* e incollare:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky avvisa che il plugin non viene dal suo store: attendere 5 secondi e confermare. Poi il plugin si aggiorna da solo.

## Documentazione

- [Tutte le funzioni in dettaglio](FEATURES.it.md)
- [Sblocco degli 8 core: funzionamento e rischi (in inglese)](CPU-UNLOCK.md)
- [Database dei giochi e come aggiungerne uno](GAMES.it.md)
- [Installazione manuale e compilazione](BUILD.md)
- [Cronologia delle versioni](../CHANGELOG.md)
- [Crediti e ringraziamenti](../CREDITS.md)

## Bug e idee

Aprite una [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), anche per un dettaglio. Aiutano soprattutto la versione del plugin, il vostro sistema e i log (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licenza](../LICENSE)

<sub>L'IA (Claude di Anthropic e Codex di OpenAI) è usata per reverse engineering, sviluppo e documentazione, non per arte o scrittura creativa. Una persona controlla tutto ciò che viene pubblicato e il risultato è sotto la mia responsabilità.</sub>
