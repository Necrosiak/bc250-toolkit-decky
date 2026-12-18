# BC250 Toolkit: Spellendatabase

[← Terug naar de README](README.nl.md) · De [Engelse versie](GAMES.md) is het meest actueel.

De DB staat in [`games_db.json`](../games_db.json) en werkt automatisch bij vanuit GitHub.

## Ondersteunde spellen

| Spel | Proton | Opmerkingen |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | GPU-spoof 731F vereist |
| Cyberpunk 2077 | GE-Proton | RT uitschakelen aanbevolen |
| Elden Ring | GE-Proton | ~60 FPS speelbaar |
| Red Dead Redemption 2 | GE-Proton | Vulkan-modus verplicht |
| Control | GE-Proton | RT werkt (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Hoog |
| Company of Heroes 3 | GE-Proton | VRAM-split min. 4 GB vereist |
| Detroit: Become Human | Proton Experimental | Stabiele 60 FPS |
| The Last of Us Part I | GE-Proton | 60 FPS Medium-Hoog |
| Black Myth: Wukong | GE-Proton | Ongewijzigde spelbestanden vereist |
| Code Vein 2 | GE-Proton | UE5 DX12 — vereist UMA Frame Buffer = Auto (~8G) + unified-heap-fix per spel (automatisch toegepast, zie preset hieronder) |
| Stardew Valley | Proton Experimental | Perfect |

## Bekende incompatibele spellen
- **Fortnite** / **Valorant** — kernel-EAC, Linux incompatibel
- **FF VII Rebirth** — controleert GPU-ID, Cyan Skillfish niet herkend, geen oplossing beschikbaar

## Bijdragen

🐛 **Bugs & ideeën: open issues!** Elke melding bepaalt direct mee wat er in de
volgende release komt. Een paar regels zijn genoeg — het liefst met je OS
(Bazzite, CachyOS…), de pluginversie, de betrokken QAM-tab en indien mogelijk
de logs (`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`).
Featureverzoeken en "werkt op X"-meldingen zijn net zo welkom.

### Eenvoudige methode — Webformulier

Gebruik het **[indieningsformulier](https://necrosiak.github.io/bc250-toolkit-decky/)** — vul de gegevens in, klik op Indienen en een GitHub-issue wordt automatisch aangemaakt. Na goedkeuring wordt het spel via PR toegevoegd.

### Ontwikkelaarsmethode — Directe PR

1. Fork dit repository
2. Bewerk `games_db.json` volgens het bestaande formaat
3. Open een Pull Request

### Invoerformaat

```json
"STEAM_APP_ID": {
  "name": "Spelnaam",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "BC-250-specifieke opmerkingen",
  "tested_on": "BC-250"
}
```

Optionele geavanceerde velden (de plugin past ze automatisch toe bij **Toepassen**):

- **`compat_tool`** — Proton/GE-Proton-build die via Steams compatibiliteitsmapping wordt geselecteerd
- **`radv`** — RADV-overrides per spel die naar `~/.drirc` worden geschreven, gematcht op de naam van het uitvoerbare bestand, bijv. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — hardwarevereisten die aan de gebruiker worden getoond (`uma_min_mb`, `gttsize`)
- **`configs`** — array met alternatieve varianten, elk met eigen `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; de gebruiker kiest er één op het tabblad Spellen

> De Steam-AppID staat in de URL van de spelspagina in de Steam Store.

### Herbruikbare preset — UE5 DX12 "out of video memory"

Sommige Unreal Engine 5-spellen in DX12 crashen bij het initialiseren van de render (`D3D12Util.cpp:926 — Out of video memory`) **terwijl er nog volop VRAM vrij is**, omdat de unified heap van RADV op APU het toegewijde VRAM verbergt voor VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` bevat een herbruikbaar **`ue5_dx12_oom`**-profiel onder `_meta.presets`: schakel de unified heap uit voor het uitvoerbare bestand van het spel + zet de **UMA Frame Buffer** in het BIOS op **Auto** (levert al ~8 GB op een 16 GB BC-250 — 4G forceren is niet nodig) + gebruik GE-Proton voor de videocodecs. Om een nieuw getroffen spel te fixen, kopieer het preset naar de bijbehorende entry en stel `radv.match` in op het uitvoerbare bestand. Eerst gevalideerd op **Code Vein 2**.
