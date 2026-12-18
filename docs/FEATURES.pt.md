# BC250 Toolkit: Funcionalidades

[← Voltar ao README](README.pt.md) · A [versão em inglês](FEATURES.md) é a mais atualizada.

## Separador Jogos
- Deteta automaticamente o jogo selecionado na biblioteca Steam
- Apresenta as definições recomendadas para o BC-250 (versão Proton, opções de lançamento, notas, requisitos de hardware)
- **Variantes de configuração** — quando um jogo oferece vários perfis otimizados (ex. *Stable* vs *Performance*), escolhe-se um num seletor; a escolha é memorizada
- **Botão Aplicar** — numa única ação escreve as opções de lançamento, seleciona o build Proton/GE-Proton e aplica os overrides de GPU por jogo (opções RADV em `~/.drirc`)
- **Auto-apply** (opt-in) — aplica automaticamente a configuração completa ao iniciar um jogo conhecido; ao ativá-lo também pré-configura todos os jogos instalados presentes na base de dados

## Separador CU/UMA (Compute Units e VRAM)
- Leitura em tempo real do número de CU ativos através dos registos SPI da GPU
- 4 perfis:
  - **24 CU** (BC-250 stock)
  - **32 CU**
  - **36 CU**
  - **40 CU** (completo — todos os WGPs ativos)
- Aplicação em tempo real sem reinício
- Toggle **Guardar no arranque** — instala um serviço systemd que restaura o perfil em cada arranque
- Requer `umr` — **instalação automática com um botão** (`rpm-ostree` no Bazzite/SteamOS, `pacman` no CachyOS/Arch)
- Aviso e recomendações de estabilidade integrados
- **Gestão de VRAM (UMA)** — define o *UMA Frame Buffer Size* do BIOS (**Auto / 2G / 4G / 8G**) diretamente do painel, corrigindo a variável NVRAM EFI (`AmdSetup`) — sem passar pelo ecrã do BIOS. Tem efeito no **próximo reinício**; o painel mostra a VRAM ao vivo e o valor pendente no BIOS
  - Salvaguardas: whitelist de versões de BIOS (P3.00), verificação do layout NVRAM, cópia de segurança automática antes de cada escrita (botões desativados em BIOS desconhecidos)
  - Escrever no BIOS requer um [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) atualizado (fornece o helper root `bc250-uma-helper` — sem palavra-passe sudo)
  - **Auto (≈8 GB) é o valor seguro recomendado** — se aparecerem artefactos gráficos (p. ex. verdes) após uma alteração, volte para Auto

## Separador Tuning (com BC250 Control Center)
Com o [BC250 Control Center](https://github.com/movacx/bc250-control-center) instalado (o RPM via `rpm-ostree install` no Bazzite e depois uma vez *Prepare dependencies* na app), este separador é a sua interface no modo de jogo:
- **GPU** — perfis do governor e patamares validados
- **Compute Units** — grelha 4×5 em direto, tabela guardada para o arranque e serviço de arranque
- **CPU** — overclock pelo detetor do Control Center, escala manual e serviço de arranque
- **Ventoinhas** — velocidade manual por canal, ou regresso ao automático

O Toolkit não guarda aqui definições próprias: usa o mesmo helper protegido do Control Center, por isso o que mudas no desktop aparece no modo de jogo, e vice-versa. O separador CU também passa por ele. Sem Control Center, o resto do plugin funciona como antes; no Bazzite o separador oferece um botão **Instalar BC250 Control Center** (RPM oficial v1.23.1, SHA-256 verificado, `rpm-ostree install` e reinício), noutros sistemas aponta para a página do projeto. O botão desaparece assim que o Control Center é detetado.

## Separador Sistema
- Temperaturas CPU/GPU em tempo real, velocidade da ventoinha e clocks GPU/CPU
- **Recursos** — RAM do sistema ativada (o que resta ao SO após a reserva UMA), RAM usada com percentagem e número de CUs ativos
- Estado do scx_lavd, perfil tuned, estado do daemon gamemode
- **Integrações de hardware** — apenas leitura: adaptador Wi-Fi com o seu estado no NetworkManager e o controlador, se o `hid_playstation` está carregado e quantos comandos estão ligados, conetores de ecrã ativos, a saída PipeWire atual e o barramento HDMI-CEC quando existe. Nada é ativado nem alterado: o painel limita-se a indicar o que a máquina tem realmente, para nunca propor uma função de TV ou de comando que o hardware não consiga cumprir.
- Botão de atualização manual do [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Separador Definições
- Toggle de auto-apply
- Atualização da DB a partir do GitHub
- Sobre — versão do plugin, autor e link do GitHub

## 📸 Capturas de ecrã

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
