# BC250 Toolkit: Funzioni

[← Torna al README](README.it.md) · La [versione inglese](FEATURES.md) è la più aggiornata.

## Scheda Giochi
- Rileva automaticamente il gioco selezionato nella libreria Steam
- Mostra le impostazioni consigliate per il BC-250 (versione Proton, opzioni di avvio, note, requisiti hardware)
- **Varianti di configurazione** — quando un gioco offre più profili ottimizzati (es. *Stable* vs *Performance*), se ne sceglie uno da un selettore; la scelta viene memorizzata
- **Pulsante Applica** — in un'unica azione scrive le opzioni di avvio, seleziona il build Proton/GE-Proton e applica eventuali override GPU per gioco (opzioni RADV in `~/.drirc`)
- **Auto-apply** (opt-in) — applica automaticamente la configurazione completa all'avvio di un gioco noto; attivandolo preconfigura anche tutti i giochi installati presenti nel database

## Scheda CU/UMA (Compute Units e VRAM)
- Lettura live del numero di CU attivi tramite i registri SPI della GPU
- 4 profili:
  - **24 CU** (BC-250 stock)
  - **32 CU**
  - **36 CU**
  - **40 CU** (completo — tutti i WGP attivi)
- Applicazione live senza riavvio
- Toggle **Salva all'avvio** — installa un servizio systemd che ripristina il profilo ad ogni avvio
- Richiede `umr` — **installazione automatica tramite pulsante** (`rpm-ostree` su Bazzite/SteamOS, `pacman` su CachyOS/Arch)
- Avviso e raccomandazioni di stabilità integrati
- **Gestione VRAM (UMA)** — imposta la *UMA Frame Buffer Size* del BIOS (**Auto / 2G / 4G / 8G**) direttamente dal pannello patchando la variabile NVRAM EFI (`AmdSetup`) — senza più passare dalla schermata BIOS. Ha effetto al **prossimo riavvio**; il pannello mostra la VRAM live e il valore in attesa nel BIOS
  - Protezioni: whitelist delle versioni BIOS (P3.00), verifica del layout NVRAM, backup automatico prima di ogni scrittura (pulsanti disattivati su BIOS sconosciuti)
  - La scrittura nel BIOS richiede un [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) aggiornato (fornisce l'helper root `bc250-uma-helper` — niente password sudo)
  - **Auto (≈8 GB) è il valore sicuro consigliato** — se compaiono artefatti grafici (es. verdi) dopo una modifica, torna su Auto

## Scheda Tuning (con BC250 Control Center)
Con [BC250 Control Center](https://github.com/movacx/bc250-control-center) installato (il suo RPM con `rpm-ostree install` su Bazzite, poi una volta *Prepare dependencies* nell'app), questa scheda diventa la sua interfaccia in modalità gioco:
- **GPU** — profili del governor e livelli validati
- **Compute Units** — griglia 4×5 dal vivo, tabella salvata per l'avvio e servizio all'avvio
- **CPU** — overclock tramite il rilevatore di Control Center, scala manuale e servizio all'avvio
- **Ventole** — velocità manuale per canale o ritorno ad automatico

Il Toolkit non conserva qui impostazioni proprie: usa lo stesso helper protetto di Control Center, quindi ciò che cambi sul desktop compare in modalità gioco, e viceversa. Anche la scheda CU passa da lì. Senza Control Center il resto del plugin funziona come prima; su Bazzite la scheda offre un pulsante **Installa BC250 Control Center** (RPM ufficiale v1.23.1, SHA-256 verificato, `rpm-ostree install`, poi riavvio), altrove rimanda alla pagina del progetto. Il pulsante scompare non appena Control Center viene rilevato.

## Scheda Sistema
- Temperature CPU/GPU in tempo reale, velocità della ventola e clock GPU/CPU
- **Risorse** — RAM di sistema attiva (ciò che resta all'OS dopo il ritaglio UMA), RAM usata con percentuale e numero di CU attivi
- Stato scx_lavd, profilo tuned, stato daemon gamemode
- **Integrazioni hardware** — in sola lettura: adattatore Wi-Fi con il suo stato NetworkManager e il driver, se `hid_playstation` è caricato e quanti controller sono collegati, connettori dello schermo attivi, l'uscita PipeWire corrente e il bus HDMI-CEC quando esiste. Niente viene attivato o modificato: il pannello si limita a constatare ciò che la macchina ha davvero, per non proporre mai una funzione TV o controller che l'hardware non può garantire.
- Pulsante di aggiornamento manuale di [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Scheda Impostazioni
- Toggle auto-apply
- Aggiornamento DB da GitHub
- Informazioni — versione del plugin, autore e link a GitHub

## 📸 Screenshot

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
