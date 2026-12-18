# BC250 Toolkit: Baza danych gier

[← Powrót do README](README.pl.md) · [Wersja angielska](GAMES.md) jest najbardziej aktualna.

Baza danych znajduje się w [`games_db.json`](../games_db.json) i aktualizuje się automatycznie z GitHub.

## Obsługiwane gry

| Gra | Proton | Uwagi |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Wymagany GPU spoof 731F |
| Cyberpunk 2077 | GE-Proton | Zalecane wyłączenie RT |
| Elden Ring | GE-Proton | ~60 FPS grywalny |
| Red Dead Redemption 2 | GE-Proton | Wymagany tryb Vulkan |
| Control | GE-Proton | RT działa (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Wysoka |
| Company of Heroes 3 | GE-Proton | Wymagany podział VRAM min. 4 GB |
| Detroit: Become Human | Proton Experimental | Stabilne 60 FPS |
| The Last of Us Part I | GE-Proton | 60 FPS Średnio-Wysoka |
| Black Myth: Wukong | GE-Proton | Wymagane niezmodyfikowane pliki gry |
| Code Vein 2 | GE-Proton | UE5 DX12 — wymaga UMA Frame Buffer = Auto (~8G) + fix unified-heap dla gry (stosowany automatycznie, patrz preset poniżej) |
| Stardew Valley | Proton Experimental | Perfekcyjnie |

## Znane gry niekompatybilne
- **Fortnite** / **Valorant** — EAC na poziomie kernela, niekompatybilne z Linuksem
- **FF VII Rebirth** — sprawdza ID GPU, Cyan Skillfish nierozpoznany, brak rozwiązania

## Współtworzenie

🐛 **Bugi i pomysły: zgłaszajcie issues!** Każde zgłoszenie bezpośrednio
kształtuje następne wydanie. Wystarczy kilka linijek — najlepiej z twoim OS
(Bazzite, CachyOS…), wersją wtyczki, kartą QAM, której to dotyczy, i jeśli to
możliwe logami (`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u
plugin_loader`). Prośby o funkcje i zgłoszenia „działa na X” są równie mile
widziane.

### Prosta metoda — Formularz internetowy

Użyj **[formularza zgłoszeniowego](https://necrosiak.github.io/bc250-toolkit-decky/)** — wypełnij dane, kliknij Wyślij, a issue na GitHub zostanie automatycznie utworzone. Po zatwierdzeniu gra jest dodawana przez PR.

### Metoda deweloperska — Bezpośredni PR

1. Sforkuj to repozytorium
2. Edytuj `games_db.json` zgodnie z istniejącym formatem
3. Otwórz Pull Request

### Format wpisu

```json
"STEAM_APP_ID": {
  "name": "Nazwa gry",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Uwagi specyficzne dla BC-250",
  "tested_on": "BC-250"
}
```

Opcjonalne pola zaawansowane (plugin stosuje je automatycznie po kliknięciu **Zastosuj**):

- **`compat_tool`** — build Proton/GE-Proton wybierany przez mapowanie kompatybilności Steam
- **`radv`** — nadpisania Mesa RADV dla gry zapisywane w `~/.drirc`, dopasowanie po nazwie pliku wykonywalnego, np. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — wymagania sprzętowe pokazywane użytkownikowi (`uma_min_mb`, `gttsize`)
- **`configs`** — tablica alternatywnych wariantów, każdy z własnym `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; użytkownik wybiera jeden w zakładce Gry

> AppID Steam można znaleźć w URL strony gry w Steam Store.

### Preset wielokrotnego użytku — UE5 DX12 „out of video memory"

Niektóre gry Unreal Engine 5 w DX12 zawieszają się przy inicjalizacji renderowania (`D3D12Util.cpp:926 — Out of video memory`) **mimo dużej ilości wolnego VRAM**, ponieważ unified heap RADV na APU ukrywa dedykowany VRAM przed VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` zawiera profil wielokrotnego użytku **`ue5_dx12_oom`** w `_meta.presets`: wyłącz unified heap dla pliku wykonywalnego gry + ustaw **UMA Frame Buffer** w BIOS na **Auto** (daje już ~8 GB na BC-250 16 GB — nie trzeba wymuszać 4G) + użyj GE-Proton dla kodeków wideo. Aby naprawić nową grę, skopiuj preset do jej wpisu i ustaw `radv.match` na jej plik wykonywalny. Zwalidowane najpierw na **Code Vein 2**.
