# BC250 Toolkit: Database giochi

[← Torna al README](README.it.md) · La [versione inglese](GAMES.md) è la più aggiornata.

Il DB si trova in [`games_db.json`](../games_db.json) e si aggiorna automaticamente da GitHub.

## Giochi supportati

| Gioco | Proton | Note |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Spoof GPU 731F necessario |
| Cyberpunk 2077 | GE-Proton | RT disabilitato consigliato |
| Elden Ring | GE-Proton | ~60 FPS giocabile |
| Red Dead Redemption 2 | GE-Proton | Modalità Vulkan obbligatoria |
| Control | GE-Proton | RT funziona (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Alto |
| Company of Heroes 3 | GE-Proton | VRAM split min. 4 GB richiesto |
| Detroit: Become Human | Proton Experimental | 60 FPS stabili |
| The Last of Us Part I | GE-Proton | 60 FPS Medio-Alto |
| Black Myth: Wukong | GE-Proton | File di gioco non modificati richiesti |
| Code Vein 2 | GE-Proton | UE5 DX12 — richiede UMA Frame Buffer = Auto (~8G) + fix unified-heap per gioco (auto-applicato, vedi preset sotto) |
| Stardew Valley | Proton Experimental | Perfetto |

## Giochi incompatibili noti
- **Fortnite** / **Valorant** — EAC a livello kernel, incompatibile con Linux
- **FF VII Rebirth** — Controlla l'ID GPU, Cyan Skillfish non riconosciuto, nessuna soluzione disponibile

## Contribuire

🐛 **Bug e idee: aprite issue!** Ogni segnalazione orienta direttamente la
prossima release. Bastano poche righe — idealmente con il vostro OS (Bazzite,
CachyOS…), la versione del plugin, la scheda del QAM coinvolta e, se
possibile, i log (`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u
plugin_loader`). Le richieste di funzionalità e i «funziona su X» sono
altrettanto benvenuti.

### Metodo semplice — Modulo web

Usa il **[modulo di invio](https://necrosiak.github.io/bc250-toolkit-decky/)** — compila i campi, clicca su Invia e verrà creata automaticamente una issue su GitHub. Dopo l'approvazione, il gioco viene aggiunto tramite PR.

### Metodo sviluppatore — PR diretta

1. Fai un fork di questo repository
2. Modifica `games_db.json` seguendo il formato esistente
3. Apri una Pull Request

### Formato di una voce

```json
"STEAM_APP_ID": {
  "name": "Nome del gioco",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Note specifiche per BC-250",
  "tested_on": "BC-250"
}
```

Campi avanzati opzionali (il plugin li applica automaticamente al clic su **Applica**):

- **`compat_tool`** — build Proton/GE-Proton da selezionare tramite il compat mapping di Steam
- **`radv`** — override Mesa RADV per gioco scritti in `~/.drirc`, match sul nome dell'eseguibile, es. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — requisiti hardware mostrati all'utente (`uma_min_mb`, `gttsize`)
- **`configs`** — array di varianti alternative, ognuna con il proprio `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; l'utente ne sceglie una nella scheda Giochi

> L'AppID di Steam si trova nell'URL della pagina del gioco sullo Steam Store.

### Preset riutilizzabile — UE5 DX12 «out of video memory»

Alcuni giochi Unreal Engine 5 in DX12 vanno in crash all'inizializzazione del render (`D3D12Util.cpp:926 — Out of video memory`) **pur con molta VRAM libera**, perché l'unified heap di RADV su APU nasconde la VRAM dedicata a VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` include un profilo riutilizzabile **`ue5_dx12_oom`** in `_meta.presets`: disattivare l'unified heap per l'eseguibile del gioco + impostare l'**UMA Frame Buffer** del BIOS su **Auto** (dà già ~8 GB su un BC-250 da 16 GB — non serve forzare 4G) + usare GE-Proton per i codec video. Per correggere un nuovo gioco interessato, copia il preset nella sua voce e imposta `radv.match` sul suo eseguibile. Validato inizialmente su **Code Vein 2**.
