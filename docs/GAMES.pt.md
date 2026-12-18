# BC250 Toolkit: Base de dados de jogos

[← Voltar ao README](README.pt.md) · A [versão em inglês](GAMES.md) é a mais atualizada.

A DB encontra-se em [`games_db.json`](../games_db.json) e atualiza-se automaticamente a partir do GitHub.

## Jogos suportados

| Jogo | Proton | Notas |
|---|---|---|
| Crimson Desert | Proton Experimental (bleeding-edge) | Spoof GPU 731F necessário |
| Cyberpunk 2077 | GE-Proton | RT desativado recomendado |
| Elden Ring | GE-Proton | ~60 FPS jogável |
| Red Dead Redemption 2 | GE-Proton | Modo Vulkan obrigatório |
| Control | GE-Proton | RT funciona (RDNA 1.5) |
| Counter-Strike 2 | Proton Experimental | 100+ FPS |
| Rocket League | Proton Experimental | 120+ FPS |
| Devil May Cry 5 | GE-Proton | ~100 FPS Alto |
| Company of Heroes 3 | GE-Proton | VRAM split mín. 4 GB necessário |
| Detroit: Become Human | Proton Experimental | 60 FPS estável |
| The Last of Us Part I | GE-Proton | 60 FPS Médio-Alto |
| Black Myth: Wukong | GE-Proton | Ficheiros do jogo sem modificações |
| Code Vein 2 | GE-Proton | UE5 DX12 — requer UMA Frame Buffer = Auto (~8G) + fix unified-heap por jogo (auto-aplicado, ver preset abaixo) |
| Stardew Valley | Proton Experimental | Perfeito |

## Jogos incompatíveis conhecidos
- **Fortnite** / **Valorant** — EAC a nível de kernel, incompatível com Linux
- **FF VII Rebirth** — Verifica o ID da GPU, Cyan Skillfish não reconhecido, sem solução disponível

## Contribuir

🐛 **Bugs e ideias: abram issues!** Cada relato orienta diretamente a próxima
release. Bastam algumas linhas — idealmente com o seu OS (Bazzite, CachyOS…),
a versão do plugin, a aba do QAM envolvida e, se possível, os logs
(`~/homebrew/logs/BC250-Toolkit/`, `journalctl -u plugin_loader`). Pedidos de
funcionalidades e «funciona no X» são igualmente bem-vindos.

### Método fácil — Formulário web

Usa o **[formulário de submissão](https://necrosiak.github.io/bc250-toolkit-decky/)** — preenche os dados, clica em Enviar e um issue do GitHub é criado automaticamente. Após aprovação, o jogo é adicionado via PR.

### Método desenvolvedor — PR direta

1. Faz fork deste repositório
2. Edita `games_db.json` seguindo o formato existente
3. Abre um Pull Request

### Formato de uma entrada

```json
"STEAM_APP_ID": {
  "name": "Nome do jogo",
  "proton": "GE-Proton10-34",
  "launch_options": "MANGOHUD=1 MANGOHUD_CONFIG=no_display gamemoderun %command%",
  "notes": "Notas específicas do BC-250",
  "tested_on": "BC-250"
}
```

Campos avançados opcionais (o plugin aplica-os automaticamente ao clicar em **Aplicar**):

- **`compat_tool`** — build Proton/GE-Proton a selecionar via o compat mapping do Steam
- **`radv`** — overrides Mesa RADV por jogo escritos em `~/.drirc`, match pelo nome do executável, ex. `{"match": "Game-Win64-Shipping.exe", "options": {"radv_enable_unified_heap_on_apu": false}}`
- **`requires`** — requisitos de hardware mostrados ao utilizador (`uma_min_mb`, `gttsize`)
- **`configs`** — array de variantes alternativas, cada uma com o seu `label`, `stability`, `compat_tool`, `launch_options`, `radv`, `requires`; o utilizador escolhe uma no separador Jogos

> O AppID do Steam encontra-se no URL da página do jogo na Steam Store.

### Preset reutilizável — UE5 DX12 «out of video memory»

Alguns jogos Unreal Engine 5 em DX12 fazem crash na inicialização do render (`D3D12Util.cpp:926 — Out of video memory`) **mesmo com bastante VRAM livre**, porque o unified heap do RADV em APU esconde a VRAM dedicada do VKD3D (`DedicatedVideoMemory ≈ 0`). `games_db.json` inclui um perfil reutilizável **`ue5_dx12_oom`** em `_meta.presets`: desativar o unified heap para o executável do jogo + colocar o **UMA Frame Buffer** do BIOS em **Auto** (já dá ~8 GB num BC-250 de 16 GB — não é preciso forçar 4G) + usar GE-Proton para os codecs de vídeo. Para corrigir um novo jogo afetado, copia o preset para a sua entrada e define `radv.match` para o seu executável. Validado primeiro no **Code Vein 2**.
