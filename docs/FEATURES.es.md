# BC250 Toolkit: Funciones

[← Volver al README](README.es.md) · La [versión en inglés](FEATURES.md) es la más actualizada.

## Pestaña Juegos
- Detecta automáticamente el juego seleccionado en la biblioteca de Steam
- Muestra la configuración recomendada para el BC-250 (versión Proton, opciones de lanzamiento, notas, requisitos de hardware)
- **Variantes de configuración** — cuando un juego ofrece varios perfiles optimizados (p. ej. *Stable* vs *Performance*), se elige uno con un selector; la elección se recuerda
- **Botón Aplicar** — en una sola acción escribe las opciones de lanzamiento, selecciona el build de Proton/GE-Proton y aplica los overrides de GPU por juego (opciones RADV de `~/.drirc`)
- **Auto-apply** (opt-in) — aplica la configuración completa automáticamente al iniciar un juego conocido; al activarlo también preconfigura todos los juegos instalados que estén en la base de datos

## Pestaña CU/UMA (Compute Units y VRAM)
- Lectura en vivo del número de CU activos a través de los registros SPI de la GPU
- 4 perfiles:
  - **24 CU** (BC-250 estándar)
  - **32 CU**
  - **36 CU**
  - **40 CU** (completo — todos los WGP activos)
- Aplicación en vivo sin reinicio
- Toggle **Guardar al arranque** — instala un servicio systemd que restaura el perfil en cada inicio
- Requiere `umr` — **instalación automática con un botón** (`rpm-ostree` en Bazzite/SteamOS, `pacman` en CachyOS/Arch)
- Aviso y recomendaciones de estabilidad integrados
- **Gestión de VRAM (UMA)** — ajusta el *UMA Frame Buffer Size* del BIOS (**Auto / 2G / 4G / 8G**) directamente desde el panel parcheando la variable NVRAM EFI (`AmdSetup`) — sin pasar por la pantalla del BIOS. Surte efecto en el **próximo reinicio**; el panel muestra la VRAM en vivo y el valor pendiente en el BIOS
  - Salvaguardas: lista blanca de versiones de BIOS (P3.00), verificación del layout NVRAM, copia de seguridad automática antes de cada escritura (botones desactivados en BIOS desconocidos)
  - Escribir en el BIOS requiere un [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) actualizado (proporciona el helper root `bc250-uma-helper` — sin contraseña sudo)
  - **Auto (≈8 GB) es el valor seguro recomendado** — si aparecen artefactos gráficos (p. ej. verdes) tras un cambio, vuelve a Auto

## Pestaña Tuning (con BC250 Control Center)
Con [BC250 Control Center](https://github.com/movacx/bc250-control-center) instalado (su RPM con `rpm-ostree install` en Bazzite y luego una vez *Prepare dependencies* en la app), esta pestaña es su interfaz en modo juego:
- **GPU** — perfiles del governor y escalones validados
- **Compute Units** — cuadrícula 4×5 en vivo, tabla guardada para el arranque y servicio de arranque
- **CPU** — overclock con el detector de Control Center, escala manual y servicio de arranque
- **Ventiladores** — velocidad manual por canal o vuelta a automático

El Toolkit no guarda aquí ajustes propios: usa el mismo helper protegido que Control Center, así que lo que cambias en el escritorio aparece en modo juego, y al revés. La pestaña CU también pasa por él. Sin Control Center, el resto del plugin funciona como antes; en Bazzite la pestaña ofrece un botón **Instalar BC250 Control Center** (RPM oficial v1.23.1, SHA-256 verificado, `rpm-ostree install` y reinicio), y en otros sistemas enlaza a la página del proyecto. El botón desaparece en cuanto se detecta Control Center.

## Pestaña Sistema
- Temperaturas de CPU/GPU en tiempo real, velocidad del ventilador y frecuencias GPU/CPU
- **Recursos** — RAM del sistema activada (lo que queda para el SO tras la reserva UMA), RAM usada con porcentaje y número de CUs activos
- Estado de scx_lavd, perfil tuned, estado del daemon gamemode
- **Integraciones de hardware** — solo lectura: adaptador Wi-Fi con su estado de NetworkManager y su controlador, si `hid_playstation` está cargado y cuántos mandos hay conectados, conectores de pantalla activos, la salida de PipeWire actual y el bus HDMI-CEC cuando existe. No se activa ni se cambia nada: el panel solo informa de lo que la máquina tiene realmente, para no ofrecer nunca una función de TV o de mando que el hardware no pueda cumplir.
- Botón de actualización manual de [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Pestaña Ajustes
- Toggle de auto-apply
- Actualización de la DB desde GitHub
- Acerca de — versión del plugin, autor y enlace a GitHub

## 📸 Capturas de pantalla

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
