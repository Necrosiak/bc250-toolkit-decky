# BC250 Toolkit

**Ajustar e vigiar a ASRock BC-250 a partir do modo Jogo do Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · **Português** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

Um plugin [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) para a BC-250 com Bazzite, SteamOS ou CachyOS. Melhor com o [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), que fornece as ferramentas para a VRAM e as definições de arranque.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Funcionalidades

- 🎮 **Ajustes por jogo** a partir de uma base comunitária: opções de arranque, versão do Proton e GPU, com um botão ou automaticamente
- 🧠 **Desbloqueio de 8 núcleos** (6C/12T → 8C/16T), reposto em cada arranque se quiser
- 🧩 **Compute units (24 a 40) e VRAM**, sem abrir a BIOS
- 🎛️ **Ajuste de GPU, CPU e ventoinhas** com o [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Estado do sistema**: temperaturas, frequências, núcleos, memória e hardware ligado

## Instalação

1. Instalar [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. Nas definições do Decky, ativar o **modo de programador**, abrir **Programador** → *Instalar plugin a partir de URL* e colar:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. O Decky avisa que o plugin não vem da sua loja: esperar 5 segundos e confirmar. Depois, o plugin atualiza-se sozinho.

## Documentação

- [Todas as funcionalidades em detalhe](FEATURES.pt.md)
- [Desbloqueio de 8 núcleos: funcionamento e riscos (em inglês)](CPU-UNLOCK.md)
- [Base de jogos e como adicionar um](GAMES.pt.md)
- [Instalação manual e compilação](BUILD.md)
- [Histórico de versões](../CHANGELOG.md)
- [Créditos e agradecimentos](../CREDITS.md)

## Erros e ideias

Abra uma [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), mesmo por um detalhe. O que mais ajuda: a versão do plugin, o seu sistema e os registos (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licença](../LICENSE)

<sub>A IA (Claude da Anthropic e Codex da OpenAI) é usada para engenharia reversa, desenvolvimento e documentação, não para arte nem escrita criativa. Uma pessoa revê tudo o que é publicado e o resultado é da minha responsabilidade.</sub>
