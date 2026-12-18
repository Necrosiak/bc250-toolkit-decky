# BC250 Toolkit: Funktionen

[← Zurück zur README](README.de.md) · Die [englische Fassung](FEATURES.md) ist am aktuellsten.

## Spiele-Tab
- Erkennt automatisch das ausgewählte Spiel in der Steam-Bibliothek
- Zeigt empfohlene Einstellungen für den BC-250 (Proton-Version, Startoptionen, Hinweise, Hardware-Voraussetzungen)
- **Konfigurationsvarianten** — wenn ein Spiel mehrere optimierte Profile bietet (z. B. *Stable* vs *Performance*), wählt man eines über einen Selektor; die Auswahl wird gespeichert
- **Übernehmen-Schaltfläche** — schreibt in einer Aktion die Startoptionen, wählt den Proton/GE-Proton-Build und wendet etwaige spielbezogene GPU-Overrides an (RADV-Optionen in `~/.drirc`)
- **Auto-Apply** (opt-in) — wendet die vollständige Konfiguration automatisch an, wenn ein bekanntes Spiel gestartet wird; beim Aktivieren werden zudem alle installierten Spiele aus der Datenbank vorkonfiguriert

## CU/UMA-Tab (Compute Units & VRAM)
- Live-Anzeige der aktiven CU-Anzahl über GPU-SPI-Register
- 4 Profile:
  - **24 CU** (BC-250 Standard)
  - **32 CU**
  - **36 CU**
  - **40 CU** (voll — alle WGPs aktiv)
- Live-Anwendung ohne Neustart
- **Beim Start speichern**-Schalter — installiert einen systemd-Dienst, der das Profil bei jedem Start wiederherstellt
- Benötigt `umr` — **automatische Installation per Schaltfläche** (`rpm-ostree` unter Bazzite/SteamOS, `pacman` unter CachyOS/Arch)
- Integrierter Hinweis und Stabilitätsempfehlungen
- **VRAM-Verwaltung (UMA)** — stellt die *UMA Frame Buffer Size* des BIOS (**Auto / 2G / 4G / 8G**) direkt aus dem Panel ein, indem die EFI-NVRAM-Variable (`AmdSetup`) gepatcht wird — kein Umweg mehr über den BIOS-Bildschirm. Wirkt beim **nächsten Neustart**; das Panel zeigt die aktuelle VRAM und den im BIOS vorgemerkten Wert
  - Schutzmechanismen: BIOS-Versions-Whitelist (P3.00), NVRAM-Layout-Prüfung, automatisches Backup vor jedem Schreiben (Buttons bei unbekanntem BIOS deaktiviert)
  - Das Schreiben ins BIOS erfordert ein aktuelles [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) (liefert den Root-Helper `bc250-uma-helper` — keine sudo-Passwortabfrage)
  - **Auto (≈8 GB) ist der empfohlene sichere Wert** — bei Grafikartefakten (z. B. grünen Störungen) nach einer Änderung zurück auf Auto stellen

## Tuning-Tab (mit BC250 Control Center)
Ist [BC250 Control Center](https://github.com/movacx/bc250-control-center) installiert (RPM per `rpm-ostree install` auf Bazzite, danach einmal *Prepare dependencies* in der App), wird dieser Tab seine Oberfläche im Spielmodus:
- **GPU** — Governor-Profile und geprüfte Stufen
- **Compute Units** — Live-Raster 4×5, gespeicherte Starttabelle und Startdienst
- **CPU** — Übertaktung über den Detektor des Control Centers, manuelle Skala und Startdienst
- **Lüfter** — manuelle Drehzahl pro Kanal oder zurück auf automatisch

Der Toolkit speichert hier nichts selbst: Er steuert denselben geschützten Helper wie das Control Center, Änderungen am Desktop erscheinen also im Spielmodus und umgekehrt. Auch der CU-Tab läuft darüber. Ohne Control Center funktioniert der Rest des Plugins wie bisher; unter Bazzite bietet der Tab eine Schaltfläche **BC250 Control Center installieren** (offizielles RPM v1.23.1, SHA-256 geprüft, `rpm-ostree install`, dann Neustart), sonst verlinkt er die Projektseite. Die Schaltfläche verschwindet, sobald das Control Center erkannt wird.

## System-Tab
- CPU/GPU-Temperaturen in Echtzeit, Lüfterdrehzahl und GPU/CPU-Takt
- **Ressourcen** — aktivierter System-RAM (was dem OS nach dem UMA-Carve-out bleibt), belegter RAM mit Prozentanzeige und Anzahl aktiver CUs
- scx_lavd-Status, Tuned-Profil, Gamemode-Daemon-Status
- **Hardware-Integrationen** — schreibgeschützt: WLAN-Adapter mit NetworkManager-Status und Treiber, ob `hid_playstation` geladen ist und wie viele Controller verbunden sind, aktive Bildschirmanschlüsse, die aktuelle PipeWire-Ausgabe und der HDMI-CEC-Bus, sofern vorhanden. Es wird nichts aktiviert oder geändert: Die Anzeige hält nur fest, was wirklich vorhanden ist, damit keine TV- oder Controller-Funktion angeboten wird, die die Hardware nicht kann.
- Manuelle Aktualisierungsschaltfläche für [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Einstellungen-Tab
- Auto-Apply-Schalter
- DB-Aktualisierung von GitHub
- Über — Plugin-Version, Autor und GitHub-Link

## 📸 Screenshots

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
