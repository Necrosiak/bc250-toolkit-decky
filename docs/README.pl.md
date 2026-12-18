# BC250 Toolkit

**Ustawienia i monitoring ASRock BC-250 z trybu gry Steam.**

[![Release](https://img.shields.io/github/v/release/Necrosiak/bc250-toolkit-decky?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Necrosiak/bc250-toolkit-decky/total?style=flat-square)](https://github.com/Necrosiak/bc250-toolkit-decky/releases)

🌍 [English](../README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · **Polski** · [Русский](README.ru.md)

Wtyczka [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) dla BC-250 z Bazzite, SteamOS lub CachyOS. Najlepiej z [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks), które dostarcza narzędzia do VRAM i ustawień startowych.

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="BC250 Toolkit"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>

## Funkcje

- 🎮 **Ustawienia dla gier** z bazy społeczności: opcje uruchamiania, wersja Protona i GPU, jednym przyciskiem lub automatycznie
- 🧠 **Odblokowanie 8 rdzeni** (6C/12T → 8C/16T), na życzenie przywracane przy każdym starcie
- 🧩 **Compute units (24–40) i VRAM** bez otwierania BIOS-u
- 🎛️ **Strojenie GPU, CPU i wentylatorów** przez [BC250 Control Center](https://github.com/movacx/bc250-control-center)
- 📊 **Stan systemu**: temperatury, taktowania, rdzenie, pamięć i podłączony sprzęt

## Instalacja

1. Zainstaluj [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader).
2. W ustawieniach Decky włącz **tryb deweloperski**, otwórz **Deweloper** → *Zainstaluj wtyczkę z adresu URL* i wklej:
   ```
   https://github.com/Necrosiak/bc250-toolkit-decky/releases/latest/download/BC250-Toolkit.zip
   ```
3. Decky ostrzega, że wtyczka nie pochodzi z jego sklepu: odczekaj 5 sekund i potwierdź. Potem wtyczka aktualizuje się sama.

## Dokumentacja

- [Wszystkie funkcje szczegółowo](FEATURES.pl.md)
- [Odblokowanie 8 rdzeni: działanie i ryzyko (po angielsku)](CPU-UNLOCK.md)
- [Baza gier i dodawanie gry](GAMES.pl.md)
- [Instalacja ręczna i kompilacja](BUILD.md)
- [Historia wersji](../CHANGELOG.md)
- [Autorzy i podziękowania](../CREDITS.md)

## Błędy i pomysły

Otwórz [issue](https://github.com/Necrosiak/bc250-toolkit-decky/issues), nawet w drobnej sprawie. Najbardziej pomagają: wersja wtyczki, system i logi (`~/homebrew/logs/BC250-Toolkit/`).

---

[Ko-fi](https://ko-fi.com/nekyron) ☕ · [Licencja](../LICENSE)

<sub>AI (Claude od Anthropic i Codex od OpenAI) służy do inżynierii wstecznej, programowania i dokumentacji, nie do grafiki ani twórczego pisania. Wszystko, co publikuję, sprawdza człowiek, a za wynik odpowiadam ja.</sub>
