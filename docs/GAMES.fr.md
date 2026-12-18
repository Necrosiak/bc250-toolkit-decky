# BC250 Toolkit: Base de données des jeux

[← Retour au README](README.fr.md) · La [version anglaise](GAMES.md) est la plus à jour.

La DB est dans [`games_db.json`](../games_db.json) et se met à jour automatiquement depuis GitHub.

## Jeux référencés

| Jeu | Proton | Notes |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Spoof GPU 731F requis |
| Cyberpunk 2077 | GE-Proton | RT désactivé recommandé |
| Elden Ring | GE-Proton | ~60 FPS jouable |
| Red Dead Redemption 2 | GE-Proton | Mode Vulkan obligatoire |
| Control | GE-Proton | RT fonctionne (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS High |
| Company of Heroes 3 | GE-Proton | VRAM split 4 Go min requis |
| Detroit: Become Human | Proton Experimental | 60 FPS stable |
| The Last of Us Part I | GE-Proton | 60 FPS Medium-High |
| Black Myth: Wukong | GE-Proton | Fichiers non modifiés requis |
| Code Vein 2 | GE-Proton | UE5 DX12 — requiert UMA Frame Buffer = Auto (~8G) + fix unified-heap par jeu (auto-appliqué, voir preset ci-dessous) |
| Stardew Valley | Proton Experimental | Parfait |

## Jeux incompatibles (connus)
- **Fortnite** / **Valorant** — EAC kernel-level, incompatible Linux
- **FF VII Rebirth** — vérifie l'ID GPU, Cyan Skillfish non reconnu, pas de fix actuellement

## Contribuer

🐛 **Bugs et idées : ouvrez des issues !** Chaque retour oriente directement la
prochaine release. Quelques lignes suffisent — idéalement avec votre OS
(Bazzite, CachyOS…), la version du plugin, l'onglet du QAM concerné, et si
possible les logs (`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u
plugin_loader`). Les demandes de fonctionnalités et les retours « ça marche
sur X » sont tout aussi bienvenus.

La force de ce plugin, c'est la communauté BC-250.

### Méthode simple — Formulaire web

Utilise le **[formulaire de soumission](https://necrosiak.github.io/bc250-toolkit-decky/)** — remplis les informations, clique sur Soumettre, et une issue GitHub est créée automatiquement. Une fois approuvée, le jeu est ajouté via PR.

### Méthode développeur — PR directe

1. Fork ce repo
2. Édite `games_db.json` en suivant le format existant
3. Ouvre une Pull Request

### Format d'une entrée

Entrée minimale :

```json
"APP_ID_STEAM": {
  "name": "Nom du jeu",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Notes spécifiques BC-250",
  "tested_on": "BC-250"
}
```

Champs avancés optionnels (le plugin les applique automatiquement au clic sur **Appliquer**) :

- **`compat_tool`** — build Proton/GE-Proton à sélectionner via le compat mapping de Steam
- **`radv`** — overrides Mesa RADV par jeu écrits dans `~/.drirc`, match sur le nom de l'exe, ex. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — prérequis matériels affichés à l'utilisateur (`uma_min_mb`, `gttsize`)
- **`configs`** — tableau de variantes alternatives, chacune avec son `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires` ; l'utilisateur en choisit une dans l'onglet Jeux

> L'AppID Steam se trouve dans l'URL de la page du jeu sur le Steam Store.

### Preset réutilisable — UE5 DX12 « out of video memory »

Certains jeux Unreal Engine 5 en DX12 crashent à l'init du rendu (`D3D12Util.cpp:926 — Out of video memory`) **alors qu'il reste plein de VRAM libre**, parce que le unified heap de RADV sur APU masque la VRAM dédiée à VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` embarque un profil réutilisable **`ue5_dx12_oom`** dans `_meta.presets` : désactiver le unified heap pour l'exe du jeu + régler l'**UMA Frame Buffer** du BIOS sur **Auto** (donne déjà ~8 Go sur un BC-250 16 Go — pas besoin de forcer 4G) + GE-Proton pour les codecs vidéo. Pour corriger un nouveau jeu touché, copier le preset dans son entrée et régler `radv.match` sur son exe. Validé d'abord sur **Code Vein 2**.
