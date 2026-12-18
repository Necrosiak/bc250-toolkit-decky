# BC250 Toolkit: Games database

[← Back to the README](../README.md)

The DB is in [`games_db.json`](../games_db.json) and updates automatically from GitHub.

## Supported games

| Game | Proton | Notes |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | GPU spoof 731F required |
| Cyberpunk 2077 | GE-Proton | RT disabled recommended |
| Elden Ring | GE-Proton | ~60 FPS playable |
| Red Dead Redemption 2 | GE-Proton | Vulkan mode required |
| Control | GE-Proton | RT works (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS High |
| Company of Heroes 3 | GE-Proton | VRAM split 4 GB min required |
| Detroit: Become Human | Proton Experimental | Stable 60 FPS |
| The Last of Us Part I | GE-Proton | 60 FPS Medium-High |
| Black Myth: Wukong | GE-Proton | Unmodified game files required |
| Code Vein 2 | GE-Proton | UE5 DX12 — needs UMA Frame Buffer = Auto (~8G) + per-game unified-heap fix (auto-applied, see preset below) |
| Stardew Valley | Proton Experimental | Perfect |

## Known incompatible games
- **Fortnite** / **Valorant** — kernel-level EAC, Linux incompatible
- **FF VII Rebirth** — checks GPU ID, Cyan Skillfish not recognized, no fix available

## Contributing

🐛 **Bugs & ideas: please open issues!** Every report directly shapes the next
release. A few lines are enough — ideally with your OS (Bazzite, CachyOS…),
the plugin version, the QAM tab involved, and if possible the logs
(`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`). Feature
requests and "it works on X" reports are just as welcome.

The strength of this plugin is the BC-250 community.

### Easy way — Web form

Use the **[game submission form](https://necrosiak.github.io/bc250-toolkit-decky/)** — fill in the details, click Submit, and a GitHub issue is created automatically. Once approved, the game is added to the database via PR.

### Developer way — Direct PR

1. Fork this repo
2. Edit `games_db.json` following the existing format
3. Open a Pull Request

### Entry format

Minimal entry:

```json
"STEAM_APP_ID": {
  "name": "Game Name",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "BC-250 specific notes",
  "tested_on": "BC-250"
}
```

Optional advanced fields (the plugin applies them automatically on **Apply**):

- **`compat_tool`** — Proton/GE-Proton build to select via Steam's compatibility mapping
- **`radv`** — per-game Mesa RADV overrides written to `~/.drirc`, matched on the executable name, e.g. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — hardware prerequisites surfaced to the user (`uma_min_mb`, `gttsize`)
- **`configs`** — array of alternative variants, each with its own `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; the user picks one in the Games tab

> The Steam AppID is found in the URL of the game's Steam Store page.

### Reusable preset — UE5 DX12 "out of video memory"

Some Unreal Engine 5 games in DX12 crash at render init (`D3D12Util.cpp:926 — Out of video memory`) **even with plenty of VRAM free**, because RADV's unified heap on APU hides the dedicated VRAM from VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` ships a reusable **`ue5_dx12_oom`** profile under `_meta.presets`: disable the unified heap for that game's executable + set the BIOS **UMA Frame Buffer** to **Auto** (already yields ~8 GB on a 16 GB BC-250 — no need to force 4G) + use GE-Proton for the video codecs. To fix a new affected game, copy the preset into its entry and set `radv.match` to its executable. First validated on **Code Vein 2**.
