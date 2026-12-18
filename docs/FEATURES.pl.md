# BC250 Toolkit: Funkcje

[← Powrót do README](README.pl.md) · [Wersja angielska](FEATURES.md) jest najbardziej aktualna.

## Zakładka Gry
- Automatycznie wykrywa wybraną grę w bibliotece Steam
- Wyświetla zalecane ustawienia dla BC-250 (wersja Proton, opcje uruchamiania, uwagi, wymagania sprzętowe)
- **Warianty konfiguracji** — gdy gra ma kilka zoptymalizowanych profili (np. *Stable* vs *Performance*), wybierasz jeden z selektora; wybór jest zapamiętywany
- **Przycisk Zastosuj** — w jednej akcji zapisuje opcje uruchamiania, wybiera build Proton/GE-Proton i stosuje nadpisania GPU dla danej gry (opcje RADV w `~/.drirc`)
- **Auto-apply** (opt-in) — automatycznie stosuje pełną konfigurację przy uruchamianiu znanej gry; włączenie go wstępnie konfiguruje też wszystkie zainstalowane gry z bazy danych

## Zakładka CU/UMA (Compute Units i VRAM)
- Odczyt na żywo liczby aktywnych CU przez rejestry SPI GPU
- 4 profile:
  - **24 CU** (BC-250 stock)
  - **32 CU**
  - **36 CU**
  - **40 CU** (pełny — wszystkie WGP aktywne)
- Aplikacja na żywo bez ponownego uruchomienia
- Przełącznik **Zapisz przy starcie** — instaluje usługę systemd przywracającą profil przy każdym uruchomieniu
- Wymaga `umr` — **automatyczna instalacja przyciskiem** (`rpm-ostree` na Bazzite/SteamOS, `pacman` na CachyOS/Arch)
- Wbudowane ostrzeżenie i zalecenia dotyczące stabilności
- **Zarządzanie VRAM (UMA)** — ustaw *UMA Frame Buffer Size* BIOS-u (**Auto / 2G / 4G / 8G**) bezpośrednio z panelu, patchując zmienną NVRAM EFI (`AmdSetup`) — bez wchodzenia do ekranu BIOS-u. Działa przy **następnym restarcie**; panel pokazuje bieżącą VRAM i wartość oczekującą w BIOS-ie
  - Zabezpieczenia: biała lista wersji BIOS (P3.00), kontrola układu NVRAM, automatyczna kopia zapasowa przed każdym zapisem (przyciski wyłączone przy nieznanym BIOS-ie)
  - Zapis do BIOS-u wymaga aktualnego [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) (dostarcza root-helper `bc250-uma-helper` — bez hasła sudo)
  - **Auto (≈8 GB) to zalecana bezpieczna wartość** — jeśli po zmianie pojawią się artefakty graficzne (np. zielone), wróć do Auto

## Zakładka Tuning (z BC250 Control Center)
Gdy [BC250 Control Center](https://github.com/movacx/bc250-control-center) jest zainstalowany (jego RPM przez `rpm-ostree install` na Bazzite, potem raz *Prepare dependencies* w aplikacji), ta zakładka staje się jego interfejsem w trybie gry:
- **GPU** — profile governora i zweryfikowane progi
- **Compute Units** — siatka 4×5 na żywo, zapisana tabela startowa i usługa startowa
- **CPU** — podkręcanie przez detektor Control Center, skala ręczna i usługa startowa
- **Wentylatory** — ręczna prędkość dla kanału lub powrót do automatu

Toolkit nie przechowuje tu własnych ustawień: steruje tym samym chronionym helperem co Control Center, więc zmiany z pulpitu widać w trybie gry i odwrotnie. Zakładka CU też przez niego przechodzi. Bez Control Center reszta wtyczki działa jak dotąd; na Bazzite zakładka oferuje przycisk **Zainstaluj BC250 Control Center** (oficjalny RPM v1.23.1, sprawdzone SHA-256, `rpm-ostree install`, potem restart), gdzie indziej odsyła do strony projektu. Przycisk znika, gdy Control Center zostanie wykryty.

## Zakładka System
- Temperatury CPU/GPU w czasie rzeczywistym, prędkość wentylatora i zegary GPU/CPU
- **Zasoby** — aktywna pamięć RAM systemu (to, co zostaje dla OS po wydzieleniu UMA), użyta RAM z procentem oraz liczba aktywnych CU
- Stan scx_lavd, profil tuned, stan daemona gamemode
- **Integracje sprzętowe** — tylko do odczytu: karta Wi-Fi ze stanem NetworkManagera i sterownikiem, czy `hid_playstation` jest załadowany i ile padów jest podłączonych, aktywne złącza ekranu, bieżące wyjście PipeWire oraz magistrala HDMI-CEC, jeśli istnieje. Nic nie jest włączane ani zmieniane: panel tylko pokazuje, co maszyna naprawdę ma, żeby nigdy nie proponować funkcji TV czy pada, której sprzęt nie udźwignie.
- Przycisk ręcznej aktualizacji [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Zakładka Ustawienia
- Przełącznik auto-apply
- Odświeżanie bazy danych z GitHub
- O wtyczce — wersja wtyczki, autor i link do GitHub

## 📸 Zrzuty ekranu

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
