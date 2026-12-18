# BC250 Toolkit: Functies

[← Terug naar de README](README.nl.md) · De [Engelse versie](FEATURES.md) is het meest actueel.

## Tabblad Spellen
- Detecteert automatisch het geselecteerde spel in de Steam-bibliotheek
- Toont aanbevolen instellingen voor de BC-250 (Proton-versie, startopties, opmerkingen, hardwarevereisten)
- **Configuratievarianten** — wanneer een spel meerdere geoptimaliseerde profielen biedt (bijv. *Stable* vs *Performance*), kies je er één via een selector; je keuze wordt onthouden
- **Toepassen-knop** — schrijft in één actie de startopties, selecteert de Proton/GE-Proton-build en past eventuele GPU-overrides per spel toe (RADV-opties in `~/.drirc`)
- **Auto-apply** (opt-in) — past de volledige configuratie automatisch toe bij het starten van een bekend spel; bij inschakelen worden ook alle geïnstalleerde spellen uit de database voorgeconfigureerd

## Tabblad CU/UMA (Compute Units & VRAM)
- Live uitlezing van het aantal actieve CU's via GPU SPI-registers
- 4 profielen:
  - **24 CU** (BC-250 standaard)
  - **32 CU**
  - **36 CU**
  - **40 CU** (vol — alle WGP's actief)
- Live toepassing zonder herstart
- Toggle **Opslaan bij opstarten** — installeert een systemd-service die het profiel bij elke start herstelt
- Vereist `umr` — **automatische installatie via een knop** (`rpm-ostree` op Bazzite/SteamOS, `pacman` op CachyOS/Arch)
- Ingebouwde waarschuwing en stabiliteitaanbevelingen
- **VRAM-beheer (UMA)** — stel de *UMA Frame Buffer Size* van het BIOS (**Auto / 2G / 4G / 8G**) rechtstreeks vanuit het paneel in door de EFI-NVRAM-variabele (`AmdSetup`) te patchen — nooit meer via het BIOS-scherm. Wordt actief bij de **volgende herstart**; het paneel toont de live VRAM en de waarde die in het BIOS klaarstaat
  - Beveiligingen: BIOS-versie-whitelist (P3.00), NVRAM-layoutcontrole, automatische back-up vóór elke schrijfactie (knoppen uitgeschakeld bij onbekend BIOS)
  - Schrijven naar het BIOS vereist een up-to-date [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) (levert de root-helper `bc250-uma-helper` — geen sudo-wachtwoord meer)
  - **Auto (≈8 GB) is de aanbevolen veilige waarde** — zie je grafische artefacten (bv. groene storingen) na een wijziging, zet dan terug op Auto

## Tabblad Tuning (met BC250 Control Center)
Is [BC250 Control Center](https://github.com/movacx/bc250-control-center) geïnstalleerd (de RPM via `rpm-ostree install` op Bazzite, daarna één keer *Prepare dependencies* in de app), dan is dit tabblad de interface in de spelmodus:
- **GPU** — governor-profielen en gevalideerde stappen
- **Compute Units** — live 4×5-raster, bewaarde opstarttabel en opstartdienst
- **CPU** — overklokken via de detector van Control Center, handmatige schaal en opstartdienst
- **Ventilatoren** — handmatige snelheid per kanaal, of terug naar automatisch

De Toolkit bewaart hier zelf niets: hij stuurt dezelfde beschermde helper als Control Center aan, dus wijzigingen op de desktop verschijnen in de spelmodus en omgekeerd. Ook het CU-tabblad loopt erlangs. Zonder Control Center werkt de rest van de plugin zoals voorheen; op Bazzite biedt het tabblad een knop **BC250 Control Center installeren** (officiële RPM v1.23.1, SHA-256 gecontroleerd, `rpm-ostree install`, daarna herstarten), elders verwijst het naar de projectpagina. De knop verdwijnt zodra Control Center wordt gedetecteerd.

## Tabblad Systeem
- CPU/GPU-temperaturen in realtime, ventilatortoerental en GPU/CPU-kloksnelheden
- **Systeembronnen** — geactiveerd systeem-RAM (wat het OS overhoudt na de UMA-reservering), gebruikt RAM met percentage en aantal actieve CU's
- scx_lavd-status, tuned-profiel, gamemode-daemon-status
- **Hardware-integraties** — alleen-lezen: wifi-adapter met zijn NetworkManager-status en stuurprogramma, of `hid_playstation` geladen is en hoeveel controllers verbonden zijn, actieve schermaansluitingen, de huidige PipeWire-uitvoer en de HDMI-CEC-bus als die bestaat. Er wordt niets ingeschakeld of gewijzigd: het paneel meldt alleen wat de machine echt heeft, zodat nooit een tv- of controllerfunctie wordt aangeboden die de hardware niet aankan.
- Handmatige updateknop voor [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Tabblad Instellingen
- Toggle auto-apply
- DB-verversing vanuit GitHub
- Over — pluginversie, auteur en GitHub-link

## 📸 Screenshots

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
