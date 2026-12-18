# BC250 Toolkit: Features

[← Back to the README](../README.md)

## Games Tab
- Automatically detects the selected game in the Steam library
- Displays recommended settings for the BC-250 (Proton version, launch options, notes, hardware requirements)
- **Config variants** — when a game ships several tuned profiles (e.g. *Stable* vs *Performance*), pick one from a selector; your choice is remembered
- **Apply button** — in one action writes the launch options, selects the Proton/GE-Proton build, and applies any per-game GPU overrides (`~/.drirc` RADV options)
- **Auto-apply** (opt-in) — automatically applies the full config when a known game is launched; turning it on also pre-configures every installed game from the database

## CU/UMA Tab (Compute Units & VRAM)
- Live readout of active CU count via GPU SPI registers
- 4 profiles:
  - **24 CU** (stock BC-250)
  - **32 CU**
  - **36 CU**
  - **40 CU** (full — all WGPs active)
- Live application without reboot
- **Save to boot** toggle — installs a systemd service that restores the profile at each startup
- Requires `umr` — **automatic installation via a button** (`rpm-ostree` on Bazzite/SteamOS, `pacman` on CachyOS/Arch)
- Built-in disclaimer and stability recommendations
- **VRAM (UMA) management** — set the BIOS *UMA Frame Buffer Size* (**Auto / 2G / 4G / 8G**) right from the panel by patching the EFI NVRAM variable (`AmdSetup`) — no more digging through the BIOS screen. Takes effect at the **next reboot**; the panel shows both the live VRAM and the value staged in the BIOS
  - Guard rails: BIOS version whitelist (P3.00), NVRAM layout check, automatic backup before every write (buttons are disabled on unknown BIOSes)
  - Writing to the BIOS requires an up-to-date [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) (provides the root helper `bc250-uma-helper` — no sudo password prompt)
  - **Auto (≈8 GB) is the recommended safe value** — if you get graphical artifacts (e.g. green glitches) after a change, switch back to Auto

## 8-core CPU unlock (6C/12T → 8C/16T)

See [8-core CPU unlock](CPU-UNLOCK.md): how it works, the boot option and the risks.

## Tuning Tab (with BC250 Control Center)
When [BC250 Control Center](https://github.com/movacx/bc250-control-center) is
installed (its RPM through `rpm-ostree install` on Bazzite, then *Prepare
dependencies* once in the app), this tab is its Game Mode interface:
- **GPU** — governor profiles and validated safe points
- **Compute Units** — live 4×5 grid, saved boot table and boot service
- **CPU** — overclock through the Control Center's detector, manual scale and boot service
- **Fans** — manual speed per channel, or back to automatic

The Toolkit keeps no settings of its own here: it drives the same protected
helper as the Control Center, so a change made on the desktop shows up in Game
Mode and the other way round. The CU tab goes through it too. Without the
Control Center, the rest of the plugin works as before; on Bazzite the tab
offers an **Install BC250 Control Center** button (official v1.23.1 RPM,
SHA-256 checked, `rpm-ostree install`, then reboot), and elsewhere it links to
the project page. The button disappears once the Control Center is detected.
An older Control Center gets an **Update** button instead. Versions 1.19.0 to 1.23.1
are supported.

## System Tab
- Real-time CPU/GPU temperatures, fan speed and GPU/CPU clocks
- **CPU cores** — cores and threads currently online (`6C / 12T`, green at `8C / 16T`)
- **Resources** — enabled system RAM (what the OS keeps after the UMA carve-out), used RAM with usage percentage, and active CU count
- scx_lavd status, tuned profile, gamemode daemon status
- **Hardware integrations** — read-only: Wi-Fi adapter with its NetworkManager state and driver, whether the `hid_playstation` driver is loaded and how many controllers are connected, active display connectors, the current PipeWire output, and the HDMI-CEC bus when one exists. Nothing is enabled or changed: the panel only reports what the machine actually has, so a TV or controller feature is never offered on hardware that cannot do it.
- Manual update button for [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Settings Tab
- Auto-apply toggle
- DB refresh from GitHub
- About — plugin version, author and GitHub link
- **Clickable notifications** — selecting an automatic game-configuration notice opens that game's Steam library page; an update-failure notice opens its details and release link.

## Screenshots

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
