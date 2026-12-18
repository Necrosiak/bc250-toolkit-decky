# BC250 Toolkit: Fonctionnalités

[← Retour au README](README.fr.md) · La [version anglaise](FEATURES.md) est la plus à jour.

## Onglet Jeux
- Détecte automatiquement le jeu sélectionné dans la bibliothèque Steam
- Affiche les settings recommandés pour le BC-250 (version Proton, options de lancement, notes, prérequis matériels)
- **Variantes de config** — quand un jeu propose plusieurs profils optimisés (ex. *Stable* vs *Performance*), on en choisit un via un sélecteur ; le choix est mémorisé
- **Bouton Appliquer** — en une action : écrit les launch options, sélectionne le build Proton/GE-Proton, et applique les overrides GPU par jeu (options RADV de `~/.drirc`)
- **Auto-apply** (opt-in) — applique automatiquement la config complète au lancement d'un jeu connu ; l'activer pré-configure aussi tous les jeux installés présents dans la base

## Onglet CU/UMA (Compute Units & VRAM)
- Lecture live du nombre de CU actifs via les registres SPI du GPU
- 4 profils disponibles :
  - **24 CU** (stock BC-250)
  - **32 CU**
  - **36 CU**
  - **40 CU** (full — tous les WGPs actifs)
- Application live sans reboot
- Toggle **Sauvegarder au boot** — installe un service systemd qui restaure le profil à chaque démarrage
- Requiert `umr` — **installation automatique via un bouton** (`rpm-ostree` sous Bazzite/SteamOS, `pacman` sous CachyOS/Arch)
- Avertissement et recommandations de stabilité intégrés
- **Gestion de la VRAM (UMA)** — règle la taille *UMA Frame Buffer* du BIOS (**Auto / 2G / 4G / 8G**) directement depuis le panneau en patchant la variable NVRAM EFI (`AmdSetup`) — plus besoin de passer par l'écran BIOS. Prend effet au **prochain redémarrage** ; le panneau affiche la VRAM live et la valeur en attente dans le BIOS
  - Garde-fous : whitelist de version BIOS (P3.00), vérification du layout NVRAM, sauvegarde automatique avant chaque écriture (boutons désactivés sur BIOS inconnu)
  - L'écriture dans le BIOS nécessite un [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) à jour (fournit le helper root `bc250-uma-helper` — plus de mot de passe sudo)
  - **Auto (≈8 Go) est la valeur sûre recommandée** — en cas d'artefacts graphiques (ex. verts) après un changement, repasser en Auto

## Onglet Tuning (avec BC250 Control Center)
Quand [BC250 Control Center](https://github.com/movacx/bc250-control-center) est installé (son RPM via `rpm-ostree install` sur Bazzite, puis une fois *Prepare dependencies* dans l'appli), cet onglet devient son interface en mode jeu :
- **GPU** — profils du governor et paliers validés
- **Compute Units** — grille 4×5 en direct, table gardée au démarrage et service de démarrage
- **CPU** — overclock par le détecteur du Control Center, échelle manuelle et service de démarrage
- **Ventilateurs** — vitesse manuelle par voie, ou retour en automatique

Le Toolkit ne garde ici aucun réglage à lui : il pilote le même helper protégé que le Control Center, donc ce qui change au bureau apparaît en mode jeu, et inversement. L'onglet CU passe aussi par lui. Sans Control Center, le reste du plugin fonctionne comme avant ; sur Bazzite, l'onglet propose un bouton **Installer BC250 Control Center** (RPM officiel v1.23.1, SHA-256 vérifié, `rpm-ostree install`, puis redémarrage), ailleurs il renvoie vers la page du projet. Le bouton disparaît dès que le Control Center est détecté.

## Onglet Système
- Températures CPU/GPU en temps réel, vitesse du ventilateur et fréquences GPU/CPU
- **Ressources** — RAM système activée (ce qui reste à l'OS après le carve-out UMA), RAM utilisée avec pourcentage, et nombre de CU actifs
- Statut scx_lavd, profil tuned, daemon gamemode
- **Intégrations matérielles** — en lecture seule : adaptateur Wi-Fi avec son état NetworkManager et son pilote, pilote `hid_playstation` chargé ou non et nombre de manettes connectées, connecteurs d'écran actifs, sortie PipeWire du moment, et bus HDMI-CEC s'il existe. Rien n'est activé ni modifié : le panneau se contente de constater ce que la machine a vraiment, pour ne jamais proposer une fonction TV ou manette que le matériel ne peut pas assurer.
- Bouton de mise à jour manuelle de [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks)

## Onglet Réglages
- Toggle auto-apply
- Rafraîchissement de la DB depuis GitHub
- À propos — version du plugin, auteur et lien GitHub

## Captures d'écran

<p align="center">
  <img src="../assets/screenshots/toolkit-games.jpg" width="49%" alt="Games tab"/>
  <img src="../assets/screenshots/toolkit-cu.jpg" width="49%" alt="CU/UMA tab"/>
</p>
<p align="center">
  <img src="../assets/screenshots/toolkit-uma.jpg" width="49%" alt="UMA frame buffer"/>
  <img src="../assets/screenshots/toolkit-system.jpg" width="49%" alt="System tab"/>
</p>
