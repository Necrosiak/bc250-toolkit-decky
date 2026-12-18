# BC250 Toolkit

**Ajustar y vigilar la ASRock BC-250 desde el modo Juego de Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español** · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

Un plugin de [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) para la BC-250 con Bazzite, SteamOS o CachyOS. Mejor con [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), que aporta las herramientas para la VRAM y los ajustes de arranque.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Funciones

- 🎮 **Ajustes por juego** desde una base comunitaria: opciones de lanzamiento, versión de Proton y GPU, con un botón o automáticamente
- 🧠 **Desbloqueo de 8 núcleos** (6C/12T → 8C/16T), restaurado en cada arranque si se quiere
- 🧩 **Compute units (24 a 40) y VRAM**, sin abrir la BIOS
- 🎛️ **Ajuste de GPU, CPU y ventiladores** con [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Estado del sistema**: temperaturas, frecuencias, núcleos, memoria y hardware conectado

## Instalación

1. Instalar [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. En los ajustes de Decky, activar el **modo desarrollador**, abrir **Desarrollador** → *Instalar plugin desde URL* y pegar:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky avisa de que el plugin no viene de su tienda: esperar 5 segundos y confirmar. Después, el plugin se actualiza solo.

## Documentación

- [Todas las funciones en detalle](FEATURES.es.md)
- [Desbloqueo de 8 núcleos: funcionamiento y riesgos (en inglés)](CPU-UNLOCK.md)
- [Base de juegos y cómo añadir uno](GAMES.es.md)
- [Instalación manual y compilación](BUILD.md)
- [Historial de versiones](../CHANGELOG.md)
- [Créditos y agradecimientos](../CREDITS.md)

## Errores e ideas

Abra una [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), incluso por un detalle. Lo que más ayuda: la versión del plugin, su sistema y los registros (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licencia](../LICENSE)

<sub>La IA (Claude de Anthropic y Codex de OpenAI) se usa para ingeniería inversa, desarrollo y documentación, no para arte ni escritura creativa. Una persona revisa todo lo que se publica y el resultado es responsabilidad mía.</sub>
