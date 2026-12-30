# Credits

- [@zeex64](https://github.com/zeex64) — CachyOS/Arch support for the umr installation + GPU instance fallback (merged from the [zeex64 fork](https://github.com/zeex64/bc250-toolkit-decky))
- [@rw-r-r-0644](https://github.com/rw-r-r-0644) — found the 8-core unlock: the core presence mask at SMN `0x0115A870` and the ungated SMU queue-3 message that can write it, plus the decision to act only on a `0x77` mask. Their script is vendored untouched in `core_unlock/upstream/` (MIT) and does all the writing
- [@Forbidden-Darkness](https://github.com/Forbidden-Darkness) — the modified P3.00 firmware that exposes the 8-core unlock as a BIOS option with an on/off toggle, and the flashing menu that backs your current firmware up first ([AMD-BC-250-UEFI-v2.2-Firmware-Menu-Script](https://github.com/Forbidden-Darkness/AMD-BC-250-UEFI-v2.2-Firmware-Menu-Script), MIT)
- [@movacx](https://github.com/movacx) — [BC250 Control Center](https://github.com/movacx/bc250-control-center) (MIT): the protected helper the Tuning tab drives for GPU, CU, CPU and fan control; the Toolkit reuses its helper protocol and its GPU profile bounds
- [@numeraltrace](https://github.com/numeraltrace) — the security review behind 0.8.3 ([#2](https://github.com/Necrosiak/bc250-toolkit-decky/issues/2))
- [Old Lamer](https://www.youtube.com/@OldLamer) — the videos that documented both unlock routes end to end and brought them to a wider audience, and the one that showed BC250 Control Center

## See also

- [bc250-tweaks](https://github.com/Necrosiak/bc250-tweaks) — full system tweaks + auto-update
- [AMD BC-250 Docs](https://elektricm.github.io/amd-bc250-docs) — community wiki
- [bc250.info](https://bc250.info)
