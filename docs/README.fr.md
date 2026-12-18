# BC250 Toolkit

**Régler et surveiller l'ASRock BC-250 depuis le mode Jeu Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · **Français** · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

Un plugin [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) pour la BC-250 sous Bazzite, SteamOS ou CachyOS. À utiliser de préférence avec [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), qui fournit les outils pour la VRAM et les réglages au démarrage.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Fonctionnalités

- 🎮 **Réglages par jeu** depuis une base communautaire : options de lancement, version de Proton et réglages GPU, en un appui ou automatiquement
- 🧠 **Déverrouillage des 8 cœurs** (6C/12T → 8C/16T), rétabli à chaque démarrage si vous le voulez
- 🧩 **Compute units (24 à 40) et VRAM**, sans ouvrir le BIOS
- 🎛️ **Réglage GPU, CPU et ventilateurs** avec [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **État du système** : températures, fréquences, cœurs, mémoire et matériel connecté

## Installation

1. Installer [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. Dans les réglages de Decky, activer le **mode développeur**, puis ouvrir **Développeur** → *Installer un plugin depuis une URL* et coller :
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky prévient que le plugin ne vient pas de son store : attendre 5 secondes et confirmer. Ensuite, le plugin se met à jour tout seul.

## Documentation

- [Toutes les fonctionnalités en détail](FEATURES.fr.md)
- [Déverrouillage des 8 cœurs : fonctionnement et risques (en anglais)](CPU-UNLOCK.md)
- [Base de jeux et comment ajouter un jeu](GAMES.fr.md)
- [Installation manuelle et compilation](BUILD.md)
- [Historique des versions](../CHANGELOG.md)
- [Crédits et remerciements](../CREDITS.md)

## Bugs et idées

Ouvrez une [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), même pour un détail. La version du plugin, votre système et les journaux (`~/homebrew/logs/BC250-Toolkit/`) aident le plus.

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licence](../LICENSE)

<sub>L'IA (Claude d'Anthropic et Codex d'OpenAI) sert à la rétro-ingénierie, au développement et à la documentation, pas à l'art ni à l'écriture créative. Un humain relit tout ce qui est publié, et le résultat reste sous ma responsabilité.</sub>
