# BC250 Toolkit: Base de datos de juegos

[← Volver al README](README.es.md) · La [versión en inglés](GAMES.md) es la más actualizada.

La DB está en [`games_db.json`](../games_db.json) y se actualiza automáticamente desde GitHub.

## Juegos compatibles

| Juego | Proton | Notas |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Spoof GPU 731F necesario |
| Cyberpunk 2077 | GE-Proton | RT desactivado recomendado |
| Elden Ring | GE-Proton | ~60 FPS jugable |
| Red Dead Redemption 2 | GE-Proton | Modo Vulkan obligatorio |
| Control | GE-Proton | RT funciona (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Alto |
| Company of Heroes 3 | GE-Proton | VRAM mínimo 4 GB requerido |
| Detroit: Become Human | Proton Experimental | 60 FPS estable |
| The Last of Us Part I | GE-Proton | 60 FPS Medio-Alto |
| Black Myth: Wukong | GE-Proton | Archivos del juego sin modificar |
| Code Vein 2 | GE-Proton | UE5 DX12 — requiere UMA Frame Buffer = Auto (~8G) + fix unified-heap por juego (auto-aplicado, ver preset abajo) |
| Stardew Valley | Proton Experimental | Perfecto |

## Juegos incompatibles conocidos
- **Fortnite** / **Valorant** — EAC a nivel de kernel, incompatible con Linux
- **FF VII Rebirth** — Verifica el ID de GPU, Cyan Skillfish no reconocido, sin solución disponible

## Contribuir

🐛 **Bugs e ideas: ¡abre issues!** Cada informe orienta directamente la próxima
release. Bastan unas líneas — idealmente con tu OS (Bazzite, CachyOS…), la
versión del plugin, la pestaña del QAM afectada y, si puedes, los logs
(`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`). Las
peticiones de funciones y los «funciona en X» son igual de bienvenidos.

### Método fácil — Formulario web

Usa el **[formulario de envío](https://necrosiak.github.io/bc250-toolkit-decky/)** — rellena los datos, haz clic en Enviar y se creará un issue en GitHub automáticamente. Tras su aprobación, el juego se añade mediante PR.

### Método desarrollador — PR directa

1. Haz un fork de este repositorio
2. Edita `games_db.json` siguiendo el formato existente
3. Abre un Pull Request

### Formato de entrada

```json
"STEAM_APP_ID": {
  "name": "Nombre del juego",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Notas específicas del BC-250",
  "tested_on": "BC-250"
}
```

Campos avanzados opcionales (el plugin los aplica automáticamente al pulsar **Aplicar**):

- **`compat_tool`** — build de Proton/GE-Proton a seleccionar mediante el mapeo de compatibilidad de Steam
- **`radv`** — overrides de Mesa RADV por juego escritos en `~/.drirc`, con match por el nombre del ejecutable, p. ej. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — requisitos de hardware mostrados al usuario (`uma_min_mb`, `gttsize`)
- **`configs`** — array de variantes alternativas, cada una con su `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; el usuario elige una en la pestaña Juegos

> El AppID de Steam se encuentra en la URL de la página del juego en Steam Store.

### Preset reutilizable — UE5 DX12 «out of video memory»

Algunos juegos Unreal Engine 5 en DX12 fallan al inicializar el render (`D3D12Util.cpp:926 — Out of video memory`) **aun con mucha VRAM libre**, porque el unified heap de RADV en APU oculta la VRAM dedicada a VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` incluye un perfil reutilizable **`ue5_dx12_oom`** en `_meta.presets`: desactivar el unified heap para el ejecutable del juego + poner el **UMA Frame Buffer** del BIOS en **Auto** (ya da ~8 GB en un BC-250 de 16 GB — no hace falta forzar 4G) + usar GE-Proton para los códecs de vídeo. Para arreglar un juego nuevo afectado, copia el preset en su entrada y ajusta `radv.match` a su ejecutable. Validado primero en **Code Vein 2**.
