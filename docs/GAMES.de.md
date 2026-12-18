# BC250 Toolkit: Spieldatenbank

[← Zurück zur README](README.de.md) · Die [englische Fassung](GAMES.md) ist am aktuellsten.

Die DB befindet sich in [`games_db.json`](../games_db.json) und aktualisiert sich automatisch von GitHub.

## Unterstützte Spiele

| Spiel | Proton | Hinweise |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | GPU-Spoof 731F erforderlich |
| Cyberpunk 2077 | GE-Proton | RT deaktiviert empfohlen |
| Elden Ring | GE-Proton | ~60 FPS spielbar |
| Red Dead Redemption 2 | GE-Proton | Vulkan-Modus erforderlich |
| Control | GE-Proton | RT funktioniert (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Hoch |
| Company of Heroes 3 | GE-Proton | VRAM-Split mind. 4 GB erforderlich |
| Detroit: Become Human | Proton Experimental | Stabile 60 FPS |
| The Last of Us Part I | GE-Proton | 60 FPS Medium-Hoch |
| Black Myth: Wukong | GE-Proton | Unveränderte Spieldateien erforderlich |
| Code Vein 2 | GE-Proton | UE5 DX12 — benötigt UMA Frame Buffer = Auto (~8G) + spielbezogenen Unified-Heap-Fix (automatisch, siehe Preset unten) |
| Stardew Valley | Proton Experimental | Perfekt |

## Bekannte inkompatible Spiele
- **Fortnite** / **Valorant** — Kernel-EAC, Linux inkompatibel
- **FF VII Rebirth** — Prüft GPU-ID, Cyan Skillfish nicht erkannt, kein Fix verfügbar

## Beitragen

🐛 **Bugs & Ideen: eröffnet Issues!** Jede Meldung bestimmt direkt die nächste
Release mit. Ein paar Zeilen genügen — idealerweise mit eurem OS (Bazzite,
CachyOS…), der Plugin-Version, dem betroffenen QAM-Tab und wenn möglich den
Logs (`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`).
Feature-Wünsche und „läuft auf X“-Meldungen sind genauso willkommen.

### Einfache Methode — Webformular

Nutze das **[Einreichungsformular](https://necrosiak.github.io/bc250-toolkit-decky/)** — fülle die Angaben aus, klicke auf Einreichen, und ein GitHub-Issue wird automatisch erstellt. Nach Genehmigung wird das Spiel per PR hinzugefügt.

### Entwickler-Methode — Direkter PR

1. Forke dieses Repository
2. Bearbeite `games_db.json` entsprechend dem vorhandenen Format
3. Öffne einen Pull Request

### Eintragsformat

```json
"STEAM_APP_ID": {
  "name": "Spielname",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "BC-250-spezifische Hinweise",
  "tested_on": "BC-250"
}
```

Optionale erweiterte Felder (das Plugin wendet sie beim Klick auf **Übernehmen** automatisch an):

- **`compat_tool`** — Proton/GE-Proton-Build, der über das Steam-Kompatibilitäts-Mapping ausgewählt wird
- **`radv`** — spielbezogene Mesa-RADV-Overrides, die in `~/.drirc` geschrieben werden, Match über den Namen der ausführbaren Datei, z. B. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — Hardware-Voraussetzungen, die dem Benutzer angezeigt werden (`uma_min_mb`, `gttsize`)
- **`configs`** — Array alternativer Varianten, jede mit eigenem `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; der Benutzer wählt eine im Spiele-Tab

> Die Steam-AppID befindet sich in der URL der Spielseite im Steam Store.

### Wiederverwendbares Preset — UE5 DX12 „out of video memory"

Manche Unreal-Engine-5-Spiele in DX12 stürzen bei der Render-Initialisierung ab (`D3D12Util.cpp:926 — Out of video memory`), **obwohl reichlich VRAM frei ist**, weil der Unified Heap von RADV auf APU den dedizierten VRAM vor VKD3D verbirgt (`DedicatedVideoMemory ≈ 0`). `games_db.json` enthält ein wiederverwendbares **`ue5_dx12_oom`**-Profil unter `_meta.presets`: Unified Heap für die ausführbare Datei deaktivieren + BIOS-**UMA Frame Buffer** auf **Auto** setzen (liefert auf einem 16-GB-BC-250 bereits ~8 GB — 4G muss nicht erzwungen werden) + GE-Proton für die Video-Codecs. Um ein neues betroffenes Spiel zu fixen, das Preset in dessen Eintrag kopieren und `radv.match` auf dessen ausführbare Datei setzen. Zuerst auf **Code Vein 2** validiert.
