import { useEffect, useState, useCallback, useRef, ReactNode } from "react";
import { FaMicrochip } from "react-icons/fa";
import {
  IcActivity, IcBoard, IcChevron, IcController, IcCpu, IcDownload, IcFan, IcGear, IcGithub, IcGpu, IcInfo, IcLightning, IcMemory,
  IcRefresh, IcSliders, IcThermometer, IcUsb, IcWarn,
} from "./components/Icons";
import { CARD, Field, Kit, MUTED, PanelSection, PanelSectionRow, Plain, SliderField, ToggleField } from "./components/Kit";
import { StatusCard } from "./components/StatusCard";
import { ACCENT, ActionCard, CardBtn, fill, focusHalo } from "./components/Styled";
import {
  staticClasses,
  SteamSpinner,
  Focusable, NavEntryPositionPreferences,
  DialogButton,
  ConfirmModal,
  Navigation,
  showModal,
} from "@decky/ui";
import { definePlugin, call } from "@decky/api";
import { t } from "./i18n";
import { clearClickableNotifications, notifyClickable } from "./clickableNotify";

// Notif native Steam (DisplayClientNotification, type 1 = popup + son). Le toaster
// Decky crée des entrées SANS notification_type qui ne s'affichent pas ET font
// PLANTER le panneau de notifs Steam sur ce build. Même forme que toaster.toast
// (title/body) → remplacement transparent partout.
// Mode streamer — contrat PARTAGÉ avec Steamcord, BoneCast et SkullKey (même
// contexte JS Steam) : window.__necroStreamer.sources = { source: bool },
// localStorage « necro_streamer_mode » (auto | always | off, réglé dans
// Steamcord). Pendant un live, un toast Steam s'imprime dans la vidéo : on le
// retient jusqu'à la fin.
function streamerActive(): boolean {
  let mode = "auto";
  try { mode = localStorage.getItem("necro_streamer_mode") || "auto"; } catch {}
  if (mode === "off") return false;
  if (mode === "always") return true;
  return Object.values((window as any).__necroStreamer?.sources || {}).some(Boolean);
}
const STREAMER_RETRY_MS = 15000;

function notify(data: { title?: string; body: string; duration?: number; clickKey?: string; onClick?: () => void }) {
  if (streamerActive()) { setTimeout(() => notify(data), STREAMER_RETRY_MS); return; }
  try {
    if (data.clickKey && data.onClick && notifyClickable("bc250-toolkit", data.clickKey,
      data.title || "BC250 Toolkit", data.body, data.onClick)) return;
    const App = (window as any).App;
    const steamid = App?.GetCurrentUser?.()?.strSteamID || App?.m_CurrentUser?.strSteamID || "";
    // steamid OBLIGATOIRE : sans lui DisplayClientNotification crée une entrée
    // malformée qui fait planter le panneau de notifs Steam → on s'abstient.
    if (!steamid) return;
    (window as any).SteamClient?.ClientNotifications?.DisplayClientNotification?.(
      1,
      JSON.stringify({ title: data.title || "BC250 Toolkit", body: data.body, state: "active", steamid }),
      () => {},
    );
  } catch (e) { console.error("[BC250] notify failed", e); }
}

// Ouvre une URL dans le navigateur intégré du gamemode Steam.
const openUrl = (url: string) => {
  try { (window as any).SteamClient?.URL?.ExecuteSteamURL?.("steam://openurl/" + url); } catch {}
};

// ── Types ─────────────────────────────────────────────────────────────────────

interface RadvConfig {
  match: string;
  options: Record<string, boolean | string | number>;
}

interface GameRequires {
  uma_min_mb?: number;
  gttsize?: number;
  note?: string;
}

interface GameVariant {
  label: string;
  stability?: string;
  compat_tool?: string;
  launch_options?: string;
  radv?: RadvConfig;
  requires?: GameRequires;
}

interface GameEntry {
  name: string;
  proton: string;
  compat_tool?: string;
  proton_branch?: string;
  proton_note?: string;
  launch_options: string;
  notes?: string;
  tested_on?: string;
  radv?: RadvConfig;
  requires?: GameRequires;
  stability?: string;
  configs?: GameVariant[];
}

interface ApplyResult {
  ok: boolean;
  applied?: Record<string, unknown>;
  requires?: GameRequires | null;
  need_steam_restart?: boolean;
  compat_error?: string;
  launch_error?: string;
  radv_error?: string;
  error?: string;
  /** Automatic apply only: a launch option nobody has read yet, left out. */
  launch_new?: string;
}

interface GamesDB {
  [key: string]: GameEntry | Record<string, string>;
}

interface SystemStatus {
  cpu_temp?: number;
  gpu_temp?: number;
  fan_rpm?: number;
  gpu_clock_mhz?: number;
  gpu_load_pct?: number;
  soc_temp_c?: number;
  gpu_activity_from_firmware?: boolean;
  cpu_clock_mhz?: number;
  cpu_cores?: number;
  cpu_threads?: number;
  mem_total_mb?: number;
  mem_used_mb?: number;
  scx_state?: string;
  scx_sched?: string;
  tuned_profile?: string;
  gamemode_active?: boolean;
  tweaks_installed?: boolean;
  tweaks_last_update?: string;
  wifi?: { interface?: string | null; state?: string | null; driver?: string | null };
  dualsense?: { driver_ready?: boolean; connected?: number };
  display_connectors?: string[];
  cec_devices?: string[];
  audio_sink?: string;
}

interface CpuUnlockStatus {
  ok: boolean;
  error?: string | null;
  board_is_bc250?: boolean;
  cores?: number | null;
  threads?: number | null;
  mask?: string | null;
  eligible?: boolean;
  already_unlocked?: boolean;
  governor?: { unit: string | null; active: boolean };
  boot_enabled?: boolean;
}

interface CuStatus {
  umr_available: boolean;
  current_profile: string | null;
  cu_count: number | null;
  boot_profile: string | null;
  boot_cu: number | null;
  profiles: Record<string, { label: string; cu: number }>;
  source?: string;
}

interface UmaStatus {
  bios_version: string | null;
  profile_ready: boolean;
  layout_ok: boolean;
  layout_detail: string;
  vram_total_mb: number | null;
  current: {
    uma_mode?: { value: number; label: string };
    uma_frame_buffer?: { value: number; label: string };
  };
  uma_frame_buffer_options: string[];
}

type TabId = "games" | "cu" | "tuning" | "system" | "settings";

// ── Steam helpers (via backend Python — SteamClient.Apps.Set* cassé dans QAM) ─

// Orchestrateur backend : applique compat_tool + launch_options + radv/drirc
// d'un coup. variantIndex = null → config stable (clés top-level) ; sinon configs[i].
async function applyGameConfig(appId: number, variantIndex: number | null, auto = false): Promise<ApplyResult> {
  try {
    return await call<[number, number | null, boolean], ApplyResult>("apply_game_config", appId, variantIndex, auto);
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

// ── Onglet Jeux ───────────────────────────────────────────────────────────────

interface InstalledEntry {
  appid: number;
  name: string;
  game: GameEntry;
}

function getInstalledDbGames(gamesDb: GamesDB): InstalledEntry[] {
  try {
    const allApps: any[] = (window as any).appStore?.allApps ?? [];
    return allApps
      .filter((app: any) => {
        if (!app?.installed) return false;
        const entry = gamesDb[String(app.appid)];
        return entry && "proton" in entry;
      })
      .map((app: any) => ({
        appid: app.appid as number,
        name: (app.display_name ?? app.strDisplayName ?? `App ${app.appid}`) as string,
        game: gamesDb[String(app.appid)] as GameEntry,
      }));
  } catch (_) {
    return [];
  }
}

function GamesTab({ gamesDb, savedVariants }: { gamesDb: GamesDB; savedVariants: Record<string, number> }) {
  const [installed, setInstalled] = useState<InstalledEntry[]>([]);
  const [selected, setSelected] = useState<InstalledEntry | null>(null);
  const [variantIdx, setVariantIdx] = useState<number | null>(null);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [rowFocus, setRowFocus] = useState<number | null>(null);
  const [variantFocus, setVariantFocus] = useState<number | null>(null);

  const gameCount = Object.keys(gamesDb).filter((k) => !k.startsWith("_")).length;

  const refresh = useCallback(() => {
    const list = getInstalledDbGames(gamesDb);
    setInstalled(list);
    setSelected((prev) => (prev && list.find((e) => e.appid === prev.appid) ? prev : null));
    setApplied(false);
  }, [gamesDb]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [refresh]);

  // Variantes du jeu sélectionné — init depuis le choix sauvegardé, sinon variante 0.
  const variants = selected?.game.configs ?? [];
  const hasConfigs = variants.length > 0;

  useEffect(() => {
    if (!selected) { setVariantIdx(null); return; }
    if (hasConfigs) {
      const saved = savedVariants[String(selected.appid)];
      setVariantIdx(typeof saved === "number" && saved >= 0 && saved < variants.length ? saved : 0);
    } else {
      setVariantIdx(null);
    }
    setApplied(false);
  }, [selected, savedVariants]); // eslint-disable-line react-hooks/exhaustive-deps

  // Config affichée = variante active si présente, sinon clés top-level.
  const activeCfg: GameVariant | null = hasConfigs && variantIdx != null ? variants[variantIdx] : null;
  const dispProton   = activeCfg?.compat_tool ?? selected?.game.compat_tool ?? selected?.game.proton;
  const dispLaunch   = activeCfg?.launch_options ?? selected?.game.launch_options;
  const dispRadv     = activeCfg?.radv ?? selected?.game.radv;
  const dispRequires = activeCfg?.requires ?? selected?.game.requires;

  const handleApply = async () => {
    if (!selected) return;
    setApplying(true);
    try {
      const idx = hasConfigs ? variantIdx : null;
      const r = await applyGameConfig(selected.appid, idx);
      // Mémoriser le choix de variante (réutilisé par l'auto-apply).
      call<[number, number | null], unknown>("set_game_variant", selected.appid, idx).catch(() => {});
      if (r.ok) {
        setApplied(true);
        notify({
          title: "BC250 Toolkit",
          body: r.need_steam_restart ? t("toast_persistent") : t("toast_applied", { name: selected.game.name }),
          duration: 4000,
        });
      } else {
        const detail = r.error ?? r.compat_error ?? r.launch_error ?? r.radv_error ?? "?";
        notify({ title: "BC250 Toolkit", body: t("toast_error", { detail }), duration: 5000 });
        setApplied(false);
      }
    } finally {
      setApplying(false);
    }
  };

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <Field label="DB" description={t("db_optimized")}>
            <span style={{ color: "#67a3ff", fontWeight: "bold" }}>{t("db_count", { count: gameCount })}</span>
          </Field>
        </PanelSectionRow>
      </PanelSection>

      {installed.length > 0 ? (
        <PanelSection title={t("installed_compat")} icon={<IcController />}>
          <PanelSectionRow>
            <Focusable style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 320, overflowY: "auto" }}>
              {installed.map((entry) => {
                const isSelected = selected?.appid === entry.appid;
                return (
                  <div key={entry.appid}>
                    <GameRow
                      name={entry.name}
                      appid={entry.appid}
                      selected={isSelected}
                      focused={rowFocus === entry.appid}
                      onClick={() => { setSelected(isSelected ? null : entry); setApplied(false); }}
                      onFocus={() => setRowFocus(entry.appid)}
                      onBlur={() => setRowFocus((f: any) => (f === entry.appid ? null : f))}
                    />
                    {/* Options du jeu — dépliées INLINE juste sous le jeu (façon lobby
                        sous un serveur Steamcord), compactes, pas besoin de scroller. */}
                    {isSelected && (
                      <div style={{
                        marginLeft: 10, marginTop: 4, marginBottom: 6, paddingLeft: 8,
                        borderLeft: `2px solid ${ACCENT}73`,
                        display: "flex", flexDirection: "column", gap: 5,
                      }}>
                        {hasConfigs && (
                          <Focusable flow-children="row" navEntryPreferPosition={NavEntryPositionPreferences.MAINTAIN_X} style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                            {variants.map((v, i) => {
                              const isActive = variantIdx === i;
                              const isFocused = variantFocus === i;
                              const color = v.stability === "experimental" ? "#ff9800" : "#4caf50";
                              return (
                                <Btn key={i} onClick={() => { setVariantIdx(i); setApplied(false); }}
                                  onFocus={() => setVariantFocus(i)}
                                  onBlur={() => setVariantFocus((f) => (f === i ? null : f))}
                                  style={{
                                    padding: "6px 10px", fontSize: 11.5, minHeight: 0, height: "auto", lineHeight: 1.2, minWidth: 0, margin: 0, borderRadius: 8,
                                    color: "#fff", fontWeight: isActive ? 700 : 400,
                                    background: isActive ? color : "rgba(255,255,255,0.08)",
                                    // Halo blanc + lueur + léger zoom = curseur manette (kit partagé).
                                    ...focusHalo(color, isFocused, 1.06),
                                  }}>
                                  {v.label}
                                </Btn>
                              );
                            })}
                          </Focusable>
                        )}
                        <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.45 }}>
                          <div><span style={{ color: "#67a3ff" }}>{t("label_proton")}:</span> {dispProton}{selected?.game.proton_branch ? ` — ${selected.game.proton_branch}` : ""}</div>
                          {selected?.game.proton_note && <div style={{ color: "#ff9800" }}>{selected.game.proton_note}</div>}
                          {dispLaunch && <div style={{ wordBreak: "break-all" }}><span style={{ color: "#67a3ff" }}>{t("label_launch")}:</span> {dispLaunch}<div style={{ wordBreak: "normal", fontStyle: "italic" }}>{t("launch_warning")}</div></div>}
                          {dispRadv && <div><span style={{ color: "#67a3ff" }}>{t("label_radv")}:</span> {Object.entries(dispRadv.options).map(([k, v]) => `${k}=${v}`).join(", ")}</div>}
                          {dispRequires?.uma_min_mb && (
                            <div style={{ color: "#ff9800", borderLeft: "3px solid #ff9800", paddingLeft: 6, marginTop: 2 }}>
                              {t("req_uma", { mb: dispRequires.uma_min_mb })}{dispRequires.note ? ` — ${dispRequires.note}` : ""}
                            </div>
                          )}
                          {selected?.game.notes && <div style={{ color: MUTED, marginTop: 2 }}>{selected.game.notes}</div>}
                        </div>
                        <ActionCard color="#4caf50" active={applied} disabled={applying || applied} onClick={handleApply}>
                          {applying ? t("btn_applying") : applied ? t("btn_applied") : t("btn_apply")}
                        </ActionCard>
                      </div>
                    )}
                  </div>
                );
              })}
            </Focusable>
          </PanelSectionRow>
        </PanelSection>
      ) : (
        <PanelSection>
          <PanelSectionRow>
            <Field>
              <div style={{ color: MUTED, fontSize: "12px", textAlign: "center", padding: "8px 0" }}>
                {t("no_games")}
              </div>
            </Field>
          </PanelSectionRow>
        </PanelSection>
      )}

      <PanelSection>
        <PanelSectionRow>
          <ActionCard onClick={refresh}><IcRefresh /> {t("btn_refresh")}</ActionCard>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

// ── Onglet CU ─────────────────────────────────────────────────────────────────

const CU_PROFILE_LIST = [
  { key: "stock", label: "24 CU (stock)",  color: "#4caf50" },
  { key: "32cu",  label: "32 CU",          color: "#67a3ff" },
  { key: "36cu",  label: "36 CU",          color: "#ff9800" },
  { key: "40cu",  label: "40 CU (full)",   color: "#f44336" },
] as const;

// Tailles UMA proposées (plafonnées à 8G — au-delà il ne reste plus assez de RAM
// système sur les 16 Go partagés). Auto = le firmware décide (≈8 Go, valeur sûre).
const UMA_SIZE_LIST = [
  { key: "Auto", suffix: " (≈8G)", color: "#4caf50" },
  { key: "2G",   suffix: "",       color: "#67a3ff" },
  { key: "4G",   suffix: "",       color: "#ff9800" },
  { key: "8G",   suffix: "",       color: "#f44336" },
] as const;

function CuTab() {
  const [status, setStatus] = useState<CuStatus | null>(null);
  const [applying, setApplying] = useState<string | null>(null);
  const [saveBoot, setSaveBoot] = useState(false);
  const [lastMsg, setLastMsg] = useState<string | null>(null);
  const [installingUmr, setInstallingUmr] = useState(false);
  const [profFocus, setProfFocus] = useState<string | null>(null);
  const [uma, setUma] = useState<UmaStatus | null>(null);
  const [umaWriting, setUmaWriting] = useState<string | null>(null);
  const [umaMsg, setUmaMsg] = useState<string | null>(null);
  const [umaFocus, setUmaFocus] = useState<string | null>(null);

  const refresh = useCallback(() => {
    call<[], CuStatus>("get_cu_status").then(setStatus);
    call<[], UmaStatus>("get_uma_status").then(setUma).catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  const handleInstallUmr = async () => {
    setInstallingUmr(true);
    setLastMsg(null);
    notify({ title: "BC250 Toolkit", body: t("toast_umr_start"), duration: 5000 });
    try {
      const r = await call<[], { ok: boolean; already?: boolean; error?: string }>("install_umr");
      if (r.ok) {
        const msg = r.already ? t("toast_umr_already") : t("toast_umr_ok");
        setLastMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: 4000 });
        refresh();
      } else {
        const msg = t("toast_umr_fail", { error: r.error ?? "" });
        setLastMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: 6000 });
      }
    } finally {
      setInstallingUmr(false);
    }
  };

  const applyProfile = async (profileKey: string) => {
    setApplying(profileKey);
    setLastMsg(null);
    try {
      const r = await call<[string, boolean], { ok: boolean; error?: string; cu_count?: number; boot_saved?: boolean; boot_error?: string }>(
        "apply_cu_profile", profileKey, saveBoot
      );
      if (r.ok) {
        let msg = saveBoot
          ? t("cu_done_boot", { count: r.cu_count ?? 0 })
          : t("cu_done_live", { count: r.cu_count ?? 0 });
        if (saveBoot && r.boot_saved === false) {
          msg = `${t("cu_done_live", { count: r.cu_count ?? 0 })} — boot: ✗ ${r.boot_error ?? "sudoers?"}`;
        }
        setLastMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: saveBoot && r.boot_saved === false ? 6000 : 3000 });
        refresh();
      } else {
        const msg = `✗ ${r.error}`;
        setLastMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: 4000 });
      }
    } finally {
      setApplying(null);
    }
  };

  const applyUma = async (label: string) => {
    setUmaWriting(label);
    setUmaMsg(null);
    try {
      const r = await call<[string], { ok: boolean; error?: string }>("set_uma_frame_buffer", label);
      if (r.ok) {
        const msg = t("uma_done", { label });
        setUmaMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: 6000 });
        call<[], UmaStatus>("get_uma_status").then(setUma).catch(() => {});
      } else {
        const msg = `✗ ${r.error}`;
        setUmaMsg(msg);
        notify({ title: "BC250 Toolkit", body: msg, duration: 6000 });
      }
    } finally {
      setUmaWriting(null);
    }
  };

  if (!status) return <SteamSpinner background="transparent" />;

  // Réglage UMA effectif côté BIOS : mode Auto OU taille Auto = le firmware décide.
  const umaFb = uma?.current?.uma_frame_buffer?.label ?? null;
  const umaTarget = uma?.current?.uma_mode?.label === "Auto" || umaFb === "Auto" ? "Auto" : umaFb;
  const umaSupported = !!uma && uma.profile_ready && uma.layout_ok;

  return (
    <>
      {/* Statut CU */}
      <PanelSection title={t("cu_title")} icon={<IcGpu />}>
        <PanelSectionRow>
          <Field label={t("cu_live")}>
            <span style={{ fontWeight: "bold", color: "#67a3ff", fontSize: "14px" }}>
              {status.cu_count != null && status.cu_count > 0
                ? `${status.cu_count} / 40 CU`
                : status.umr_available
                  ? t("cu_reading")
                  : t("cu_na")}
            </span>
          </Field>
        </PanelSectionRow>
        {status.boot_cu != null && (
          <PanelSectionRow>
            <Field label={t("cu_boot")}>
              <span style={{ fontSize: "12px", color: MUTED }}>
                {status.boot_cu} CU{status.boot_profile ? ` (${status.boot_profile})` : ""}
              </span>
            </Field>
          </PanelSectionRow>
        )}
        {status.source === "control_center" && (
          <PanelSectionRow>
            <Note color="#4caf50">{t("cc_synced")}</Note>
          </PanelSectionRow>
        )}
        {!status.umr_available && (
          <>
            <PanelSectionRow>
              <Note>{t("cu_no_umr")}</Note>
            </PanelSectionRow>
            <PanelSectionRow>
              <ActionCard disabled={installingUmr} onClick={handleInstallUmr}>
                <IcDownload /> {installingUmr ? t("cu_installing_umr") : t("cu_install_umr")}
              </ActionCard>
            </PanelSectionRow>
          </>
        )}
      </PanelSection>

      {/* Avertissement + conseils fusionnés */}
      <PanelSection title={t("cu_warn_title").replace(/^\W+/, "")} icon={<IcWarn />}>
        <PanelSectionRow>
          <Note>{t("cu_disclaimer")}</Note>
        </PanelSectionRow>
      </PanelSection>

      {/* Profils */}
      <PanelSection title={t("cu_profiles")} icon={<IcSliders />}>
        <PanelSectionRow>
          <Focusable style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {CU_PROFILE_LIST.map(({ key, label, color }) => {
              const isActive   = status.current_profile === key;
              const isBoot     = status.boot_profile === key;
              const isApplying = applying === key;
              const suffix     = isBoot && !isActive ? " [boot]" : isActive && isBoot ? " [live+boot]" : "";
              return (
                <CardBtn
                  key={key}
                  active={isActive}
                  focused={profFocus === key}
                  color={color}
                  disabled={!!applying || !status.umr_available}
                  onClick={() => applyProfile(key)}
                  onFocus={() => setProfFocus(key)}
                  onBlur={() => setProfFocus((f) => (f === key ? null : f))}
                >
                  <span style={{ flex: 1, textAlign: "left" }}>
                    {isApplying ? t("cu_applying") : `${label}${suffix}`}
                  </span>
                  {isActive && <span style={{ fontSize: 10 }}>●</span>}
                </CardBtn>
              );
            })}
          </Focusable>
        </PanelSectionRow>
      </PanelSection>

      {/* Options */}
      <PanelSection title={t("cu_options")} icon={<IcGear />}>
        <PanelSectionRow>
          <ToggleField
            label={t("cu_save_boot")}
            description={t("cu_save_boot_desc")}
            checked={saveBoot}
            onChange={setSaveBoot}
          />
        </PanelSectionRow>
        {lastMsg && (
          <PanelSectionRow>
            <Field>
              <div style={{
                fontSize: "11px",
                color: lastMsg.startsWith("✓") ? "#4caf50" : "#f44336",
                lineHeight: "1.4",
              }}>
                {lastMsg}
              </div>
            </Field>
          </PanelSectionRow>
        )}
      </PanelSection>

      {/* VRAM (UMA Frame Buffer) — patch NVRAM BIOS, effectif au prochain reboot */}
      {uma && (
        <PanelSection title={t("uma_title")} icon={<IcMemory />}>
          <PanelSectionRow>
            <Field label={t("uma_live")}>
              <span style={{ fontWeight: "bold", color: "#67a3ff", fontSize: "14px" }}>
                {uma.vram_total_mb != null ? `${uma.vram_total_mb} MB` : t("cu_na")}
              </span>
            </Field>
          </PanelSectionRow>
          {umaTarget && (
            <PanelSectionRow>
              <Field label={t("uma_bios")}>
                <span style={{ fontSize: "12px", color: MUTED }}>{umaTarget}</span>
              </Field>
            </PanelSectionRow>
          )}
          {!umaSupported && (
            <PanelSectionRow>
              <Note>{t("uma_not_supported", { detail: uma.layout_detail || uma.bios_version || "?" })}</Note>
            </PanelSectionRow>
          )}
        </PanelSection>
      )}

      {uma && umaSupported && (
        <PanelSection title={t("uma_sizes")} icon={<IcMemory />}>
          <PanelSectionRow>
            <Note>{t("uma_disclaimer")}</Note>
          </PanelSectionRow>
          <PanelSectionRow>
            <Focusable style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {UMA_SIZE_LIST.map(({ key, suffix, color }) => {
                const isActive  = umaTarget === key;
                const isWriting = umaWriting === key;
                return (
                  <CardBtn
                    key={key}
                    active={isActive}
                    focused={umaFocus === key}
                    color={color}
                    disabled={!!umaWriting}
                    onClick={() => applyUma(key)}
                    onFocus={() => setUmaFocus(key)}
                    onBlur={() => setUmaFocus((f) => (f === key ? null : f))}
                  >
                    <span style={{ flex: 1, textAlign: "left" }}>
                      {isWriting ? t("uma_writing") : `${key}${suffix}`}
                    </span>
                    {isActive && <span style={{ fontSize: 10 }}>●</span>}
                  </CardBtn>
                );
              })}
            </Focusable>
          </PanelSectionRow>
          {umaMsg && (
            <PanelSectionRow>
              <Field>
                <div style={{
                  fontSize: "11px",
                  color: umaMsg.startsWith("✓") ? "#4caf50" : "#f44336",
                  lineHeight: "1.4",
                }}>
                  {umaMsg}
                </div>
              </Field>
            </PanelSectionRow>
          )}
        </PanelSection>
      )}

      <CpuUnlockSection />

      <PanelSection>
        <PanelSectionRow>
          <Field>
            <div style={{
              fontSize: "11px", color: MUTED, lineHeight: "1.5",
              whiteSpace: "pre-line", textAlign: "center",
            }}>
              {t("cu_legend")}
            </div>
          </Field>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

// ── Déverrouillage des 2 cœurs CPU désactivés ────────────────────────────────
// Volontairement présenté comme un TEST DE COMPATIBILITÉ temporaire, pas comme
// un réglage permanent : le masque ne survit pas à une coupure secteur, et la
// vraie persistance passe par le BIOS modifié. C'est aussi la démarche que
// recommande l'upstream — éprouver la stabilité AVANT de flasher quoi que ce soit.
function CpuUnlockSection() {
  const [st, setSt] = useState<CpuUnlockStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = () =>
    call<[], CpuUnlockStatus>("get_cpu_unlock_status")
      .then(setSt)
      .catch((e) => setSt({ ok: false, error: String(e) }));

  useEffect(() => { refresh(); }, []);

  const unlock = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await call<[], { ok: boolean; error?: string; need_reboot?: boolean }>(
        "apply_cpu_unlock");
      // En cas de succès, le bloc « redémarre » affiché après refresh dit déjà la suite.
      if (!r.ok) setMsg(`✗ ${r.error ?? t("cpu_unlock_failed")}`);
      if (r.ok) notify({ title: "BC250 Toolkit", body: t("cpu_unlock_done") });
      await refresh();
    } catch (e) {
      setMsg(`✗ ${String(e)}`);
    }
    setBusy(false);
  };

  const setBoot = async (on: boolean) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await call<[boolean], { ok: boolean; error?: string }>(
        "set_cpu_unlock_boot", on);
      if (!r.ok) setMsg(`✗ ${r.error ?? t("cpu_unlock_failed")}`);
      await refresh();
    } catch (e) {
      setMsg(`✗ ${String(e)}`);
    }
    setBusy(false);
  };

  // Carte non BC-250 : la section n'a aucun sens, on ne l'affiche pas du tout.
  if (st && st.ok && st.board_is_bc250 === false) return null;

  const unlocked = (st?.cores ?? 0) >= 8;
  const line = st == null
    ? t("cu_reading")
    : unlocked
      ? `8C / 16T — ${t("cpu_unlock_active")}`
      : `${st.cores ?? "?"}C / ${st.threads ?? "?"}T${st.mask ? `  ·  ${t("cpu_unlock_mask")} ${st.mask}` : ""}`;

  return (
    <PanelSection title={t("cpu_unlock_title")} icon={<IcCpu />}>
      <PanelSectionRow>
        <Field label={t("sys_cpu")}>
          <span style={{ fontWeight: "bold", fontSize: "14px", color: unlocked ? "#4caf50" : "#67a3ff" }}>
            {line}
          </span>
        </Field>
      </PanelSectionRow>

      {/* Sur `st.error` et PAS sur `!st.ok` : la sonde peut très bien s'exécuter
          correctement (ok=true) tout en rapportant qu'elle n'a pas pu lire le
          masque (pas de root) ou que la carte n'est pas concernée. Se fier à
          `ok` laissait ces cas-là muets à l'écran. */}
      {/* Uniquement quand le masque n'a PAS pu être lu : si on l'a, le cas
          « non éligible » est expliqué juste en dessous dans la langue de
          l'utilisateur, et afficher les deux ferait doublon. */}
      {st?.error && !unlocked && !st.mask && (
        <PanelSectionRow>
          <Note>{st.error}</Note>
        </PanelSectionRow>
      )}

      {st?.ok && !unlocked && st.eligible && (
        <>
          <PanelSectionRow>
            <Note>{t("cpu_unlock_warn")}</Note>
          </PanelSectionRow>
          <PanelSectionRow>
            <ActionCard color="#ff9800" disabled={busy} onClick={unlock}>
              <FaMicrochip /> {busy ? t("cpu_unlock_working") : t("cpu_unlock_btn")}
            </ActionCard>
          </PanelSectionRow>
        </>
      )}

      {/* Masque déjà écrit mais cœurs pas encore là : il ne manque qu'un
          redémarrage. Sans ce bloc la section ne montrait plus que
          l'interrupteur, et rien ne disait quoi faire. */}
      {st?.ok && !unlocked && st.already_unlocked && (
        <>
          <PanelSectionRow>
            <Note color="#67a3ff">{t("cpu_unlock_done")}</Note>
          </PanelSectionRow>
          <PanelSectionRow>
            <ActionCard color="#23a55a" active onClick={() => (window as any).SteamClient?.System?.RestartPC?.()}>
              <IcRefresh /> {t("cc_reboot")}
            </ActionCard>
          </PanelSectionRow>
        </>
      )}

      {st?.ok && (st.eligible || st.already_unlocked) && (
        <PanelSectionRow>
          <ToggleField
            label={t("cpu_unlock_boot")}
            description={t("cpu_unlock_boot_desc")}
            checked={!!st.boot_enabled}
            disabled={busy}
            onChange={setBoot}
          />
        </PanelSectionRow>
      )}

      {st?.ok && !unlocked && !st.eligible && st.mask && (
        <PanelSectionRow>
          <Field>
            <div style={{ fontSize: "11px", color: MUTED, lineHeight: "1.5" }}>
              {t("cpu_unlock_not_eligible")}
            </div>
          </Field>
        </PanelSectionRow>
      )}

      {msg && (
        <PanelSectionRow>
          <Field>
            <div style={{
              fontSize: "12px", lineHeight: "1.4",
              color: msg.startsWith("✓") ? "#4caf50" : "#f44336",
            }}>{msg}</div>
          </Field>
        </PanelSectionRow>
      )}

      <PanelSectionRow>
        <Field>
          <div style={{ fontSize: "11px", color: MUTED, lineHeight: "1.5", whiteSpace: "pre-line" }}>
            {t("cpu_unlock_legend")}
          </div>
        </Field>
      </PanelSectionRow>
    </PanelSection>
  );
}

// ── Onglet Système ────────────────────────────────────────────────────────────

// Une ligne d'information de l'onglet Système : lecture seule, mais arrêt
// D-pad à part entière, sinon le routeur de focus de Decky saute la section
// entière et la QAM ne fait plus défiler jusqu'aux lignes du bas.
//
// ⚠️ DÉFINI AU NIVEAU DU MODULE, et surtout PAS dans SystemTab : un composant
// créé à l'intérieur d'un autre change d'identité à chaque rendu, donc React
// démonte et remonte la ligne — le nœud qui avait le focus disparaît. Comme
// SystemTab se rafraîchit toutes les 5 s, le focus aurait sauté tout seul
// pendant qu'on navigue. Pour la même raison, l'état « focalisée » vit ICI :
// le remonter au parent le ferait rendre à chaque déplacement du D-pad.
function InfoRow({ label, children }: any) {
  const [focused, setFocused] = useState(false);
  return <PanelSectionRow>
    <Focusable
      onActivate={() => {}}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        borderRadius: 8,
        ...focusHalo(ACCENT, focused, 1),
      }}
    >
      <Field label={label} bottomSeparator="none">{children}</Field>
    </Focusable>
  </PanelSectionRow>;
}


function SystemTab() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [cu, setCu] = useState<CuStatus | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateLog, setUpdateLog] = useState<string | null>(null);

  useEffect(() => {
    // get_cu_status déclenche la lecture umr en fond si le cache est vide →
    // le compte CU s'affiche ici même si l'onglet CU/UMA n'a jamais été ouvert.
    const poll = () => {
      call<[], SystemStatus>("get_system_status").then(setStatus);
      call<[], CuStatus>("get_cu_status").then(setCu).catch(() => {});
    };
    poll();
    const timer = setInterval(poll, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdate = async () => {
    setUpdating(true);
    setUpdateLog(null);
    try {
      const r = await call<[], { success: boolean; stdout?: string; error?: string }>("run_tweaks_update");
      setUpdateLog(r.success ? (r.stdout ?? "OK") : (r.error ?? "Erreur inconnue"));
      notify({
        title: "BC250 Toolkit",
        body: r.success ? t("sys_toast_ok") : t("sys_toast_fail"),
        duration: 4000,
      });
    } finally {
      setUpdating(false);
    }
  };

  if (!status) return <SteamSpinner background="transparent" />;

  const tempColor = (v?: number) =>
    !v ? MUTED : v > 85 ? "#f44336" : v > 70 ? "#ff9800" : "#4caf50";

  const loadColor = (v?: number) =>
    v == null ? MUTED : v > 90 ? "#f44336" : v > 70 ? "#ff9800" : "#4caf50";

  const gb = (mb: number) => `${(mb / 1024).toFixed(1)} GB`;
  const ramPct = status.mem_total_mb && status.mem_used_mb != null
    ? Math.round((status.mem_used_mb / status.mem_total_mb) * 100)
    : null;
  const ramColor = ramPct == null ? MUTED : ramPct > 85 ? "#f44336" : ramPct > 70 ? "#ff9800" : "#4caf50";

  // Chaque ligne d'info est enveloppée dans un Focusable → devient un arrêt de
  // navigation manette : le D-pad descend de ligne en ligne et le QAM défile
  // pour suivre le focus (sinon, avec des champs d'affichage non focusables, la
  // manette reste bloquée en haut et on ne voit pas le bas de l'onglet).
  return (
    <>
      <PanelSection title={t("sys_temps")} icon={<IcThermometer />}>
        <InfoRow label="CPU">
          <span style={{ fontWeight: "bold" }}>
            <span style={{ color: tempColor(status.cpu_temp) }}>
              {status.cpu_temp != null ? `${status.cpu_temp}°C` : t("cu_na")}
            </span>
            {status.cpu_clock_mhz != null &&
              <span style={{ color: "#c9a6ff" }}>{`  ·  ${status.cpu_clock_mhz} MHz`}</span>}
          </span>
        </InfoRow>
        <InfoRow label="GPU">
          <span style={{ fontWeight: "bold" }}>
            <span style={{ color: tempColor(status.gpu_temp) }}>
              {status.gpu_temp != null ? `${status.gpu_temp}°C` : t("cu_na")}
            </span>
            {status.gpu_clock_mhz != null &&
              <span style={{ color: "#c9a6ff" }}>{`  ·  ${status.gpu_clock_mhz} MHz`}</span>}
          </span>
        </InfoRow>
        {/* Charge GPU calculée depuis les compteurs par moteur de fdinfo. Le
            firmware du BC-250 ne la mesure PAS (average_gfx_activity = 0xFFFF),
            c'est cette sentinelle que MangoHud divise par 100 et affiche en
            « 655 % ». On ne montre donc jamais la valeur du firmware. */}
        <InfoRow label={t("sys_gpu_load")}>
          <span style={{ color: loadColor(status.gpu_load_pct) }}>
            {status.gpu_load_pct != null ? `${status.gpu_load_pct}%` : t("cu_na")}
          </span>
          {status.gpu_activity_from_firmware === false &&
            <span style={{ color: MUTED, fontSize: 11 }}>{`  ·  ${t("sys_gpu_load_note")}`}</span>}
        </InfoRow>
        <InfoRow label={t("sys_fan")}>
          <span style={{ color: status.fan_rpm ? "#67a3ff" : MUTED, fontWeight: "bold" }}>
            {status.fan_rpm != null ? `${status.fan_rpm} RPM` : t("cu_na")}
          </span>
        </InfoRow>
      </PanelSection>

      <PanelSection title={t("sys_res")} icon={<IcActivity />}>
        <InfoRow label={t("sys_ram")}>
          <span style={{ color: "#67a3ff", fontWeight: "bold" }}>
            {status.mem_total_mb != null ? gb(status.mem_total_mb) : t("cu_na")}
          </span>
        </InfoRow>
        <InfoRow label={t("sys_ram_used")}>
          <span style={{ color: ramColor, fontWeight: "bold" }}>
            {status.mem_used_mb != null
              ? `${gb(status.mem_used_mb)}${ramPct != null ? ` (${ramPct}%)` : ""}`
              : t("cu_na")}
          </span>
        </InfoRow>
        <InfoRow label={t("sys_cpu")}>
          {/* 6C/12T d'origine, 8C/16T une fois les 2 cœurs désactivés réveillés
              — on passe au vert dans ce cas pour que l'état saute aux yeux. */}
          <span style={{ color: (status.cpu_cores ?? 0) >= 8 ? "#4caf50" : "#67a3ff", fontWeight: "bold" }}>
            {status.cpu_cores != null && status.cpu_threads != null
              ? `${status.cpu_cores}C / ${status.cpu_threads}T`
              : t("cu_na")}
          </span>
        </InfoRow>
        <InfoRow label={t("sys_cu")}>
          <span style={{ color: "#67a3ff", fontWeight: "bold" }}>
            {cu?.cu_count != null && cu.cu_count > 0 ? `${cu.cu_count} / 40` : t("cu_na")}
          </span>
        </InfoRow>
      </PanelSection>

      <PanelSection title={t("sys_status")} icon={<IcInfo />}>
        <InfoRow label={t("sys_scheduler")}>
          <span style={{ color: status.scx_state === "enabled" ? "#4caf50" : "#f44336", fontSize: "12px" }}>
            {status.scx_state === "enabled"
              ? `✓ ${status.scx_sched ?? "scx"}`
              : `✗ ${status.scx_state ?? t("sys_unknown")}`}
          </span>
        </InfoRow>
        <InfoRow label={t("sys_tuned")}>
          <span style={{ fontSize: "11px", color: MUTED }}>{status.tuned_profile ?? t("sys_unknown")}</span>
        </InfoRow>
        <InfoRow label={t("sys_gamemode")}>
          <span style={{ color: status.gamemode_active ? "#4caf50" : "#f44336" }}>
            {status.gamemode_active ? t("sys_active") : t("sys_inactive")}
          </span>
        </InfoRow>
      </PanelSection>

      <PanelSection title={t("hw_title")} icon={<IcUsb />}>
        <InfoRow label={t("hw_wifi")}>
          {status.wifi?.interface ? <span style={{ color: status.wifi.state === "connected" ? "#4caf50" : "#ff9800" }}>
            {status.wifi.interface} · {status.wifi.state ?? "unknown"}{status.wifi.driver ? ` · ${status.wifi.driver}` : ""}
          </span> : <span style={{ color: MUTED }}>{t("hw_no_adapter")}</span>}
        </InfoRow>
        <InfoRow label={t("hw_dualsense")}>
          <span style={{ color: status.dualsense?.driver_ready ? "#4caf50" : MUTED }}>
            {status.dualsense?.driver_ready ? t("hw_driver_ready") : t("hw_driver_missing")}
            {status.dualsense?.driver_ready ? ` · ${t("hw_connected", { count: status.dualsense.connected ?? 0 })}` : ""}
          </span>
        </InfoRow>
        <InfoRow label={t("hw_display")}>
          <span style={{ color: (status.display_connectors?.length ?? 0) > 0 ? "#4caf50" : MUTED }}>
            {status.display_connectors?.length ? status.display_connectors.join(", ") : t("hw_no_display")}
          </span>
        </InfoRow>
        <InfoRow label={t("hw_audio")}>
          <span style={{ color: status.audio_sink ? "#4caf50" : MUTED }}>
            {status.audio_sink ?? t("hw_no_audio")}
          </span>
        </InfoRow>
        <InfoRow label={t("hw_cec")}>
          <span style={{ color: (status.cec_devices?.length ?? 0) > 0 ? "#4caf50" : MUTED }}>
            {status.cec_devices?.length ? `${status.cec_devices.join(", ")} · ${t("hw_cec_available")}` : t("hw_no_cec")}
          </span>
        </InfoRow>
      </PanelSection>

      {status.tweaks_installed && (
        <PanelSection title="bc250-tweaks" icon={<IcBoard />}>
          {status.tweaks_last_update && (
            <InfoRow label={t("sys_last_update")}>
              <span style={{ fontSize: "11px", color: MUTED }}>{status.tweaks_last_update}</span>
            </InfoRow>
          )}
          <PanelSectionRow>
            <ActionCard disabled={updating} onClick={handleUpdate}>
              <IcRefresh /> {updating ? t("sys_btn_updating") : t("sys_btn_update")}
            </ActionCard>
          </PanelSectionRow>
          {updateLog && (
            <PanelSectionRow>
              <Field label={t("sys_log")}>
                <div style={{
                  fontSize: "11px", fontFamily: "monospace", color: MUTED,
                  maxHeight: "100px", overflow: "auto", whiteSpace: "pre-wrap",
                }}>
                  {updateLog.slice(-1500)}
                </div>
              </Field>
            </PanelSectionRow>
          )}
        </PanelSection>
      )}
    </>
  );
}

// ── Onglet Réglages ───────────────────────────────────────────────────────────

function SettingsTab({
  autoApply,
  setAutoApply,
  gamesDb,
  onRefreshDb,
}: {
  autoApply: boolean;
  setAutoApply: (v: boolean) => void;
  gamesDb: GamesDB;
  onRefreshDb: () => Promise<void>;
}) {
  const [refreshing, setRefreshing] = useState(false);
  const [version, setVersion] = useState<string>("");
  const meta = gamesDb["_meta"] as Record<string, string> | undefined;

  useEffect(() => {
    call<[], string>("get_version").then((v) => setVersion(v || "")).catch(() => {});
  }, []);

  const doRefresh = async () => {
    setRefreshing(true);
    try { await onRefreshDb(); } finally { setRefreshing(false); }
  };

  // ── Mises à jour (release-based) ──
  const [autoUpd, setAutoUpd] = useState(true);
  const [updStatus, setUpdStatus] = useState<
    "idle" | "checking" | "available" | "uptodate" | "updated" | "installing" | "failed" | "needsrestart"
  >("idle");
  const [updErr, setUpdErr] = useState("");
  const [updLatest, setUpdLatest] = useState("");
  const [updCurrent, setUpdCurrent] = useState("");
  const [updUrl, setUpdUrl] = useState("");

  useEffect(() => {
    call<[], boolean>("get_autoupdate").then((v) => setAutoUpd(!!v)).catch(() => {});
  }, []);

  const onToggleAutoUpd = (v: boolean) => {
    setAutoUpd(v);
    call<[boolean], boolean>("set_autoupdate", v).catch(() => {});
  };

  const checkUpd = async () => {
    setUpdStatus("checking");
    try {
      const info: any = await call<[], any>("check_update");
      setUpdCurrent(info?.current || "");
      if (info?.update_available) {
        setUpdLatest(info.latest); setUpdUrl(info.url); setUpdStatus("available");
      } else {
        setUpdStatus("uptodate");
      }
    } catch { setUpdStatus("idle"); }
  };

  const installUpd = async () => {
    setUpdStatus("installing");
    // Backend unpacks the release and restarts plugin_loader on success. On
    // failure it returns {ok:false, error} — show it instead of hanging on
    // "installing…" forever.
    try {
      const r: any = await call<[string], any>("apply_update", updUrl);
      if (!(r === true || r?.ok)) { setUpdErr(r?.error || ""); setUpdStatus("failed"); return; }
      // Being root does not help here: measured 2026-09-22, `systemctl` cannot
      // even start from a plugin backend (it inherits the loader's PyInstaller
      // libraries), so the update used to stay on disk, unloaded and
      // unannounced (Steamcord #52). The loader is root whatever the plugin is,
      // and its internal loader/reload_plugin route re-imports us from the new
      // files — unlike utilities/install_plugin, the Store route, which dies on
      // a deckbrew 404 (2026-09-13).
      const backend: any = (window as any).DeckyBackend;
      if (backend?.call) {
        try {
          await backend.call("loader/reload_plugin", "BC250 Toolkit");
          // The open panel is NOT remounted by the reload — Steam keeps the
          // React tree it already mounted, so it used to sit on "Installing…"
          // forever even though the plugin had just been re-imported (seen on
          // screen 2026-09-22). Finish the journey ourselves; the new code is
          // what the next menu opening renders.
          // Ending on "Up to date (x)" looked exactly like a click that did
          // nothing (Steamcord #52, 2026-09-24): a state of its own says it
          // worked, and what to do next.
          setUpdCurrent(updLatest);
          setUpdStatus("updated");
          return;
        } catch { /* Decky too old for that route */ }
      }
      setUpdStatus("needsrestart");
    } catch { setUpdStatus("failed"); }
  };

  const updLabel =
    updStatus === "checking" ? t("update_checking")
    : updStatus === "installing" ? t("update_installing")
    : updStatus === "available" ? t("update_install", { v: updLatest })
    : updStatus === "uptodate" ? t("update_up_to_date", { v: updCurrent })
    : updStatus === "updated" ? t("update_done", { v: updCurrent })
    : updStatus === "failed" ? t("update_failed")
    : updStatus === "needsrestart" ? t("update_needs_restart")
    : t("update_check");

  return (
    <>
    <PanelSection title={t("set_games_section")} icon={<IcController />}>
      <PanelSectionRow>
        <ToggleField
          label={t("set_auto")}
          description={t("set_auto_desc")}
          checked={autoApply}
          onChange={setAutoApply}
        />
      </PanelSectionRow>
      <PanelSectionRow>
        <ActionCard disabled={refreshing} onClick={doRefresh}>
          <IcRefresh /> {refreshing ? t("set_refreshing") : t("set_refresh_db")}
        </ActionCard>
      </PanelSectionRow>
      {meta?.updated && (
        <PanelSectionRow>
          <Field label={t("set_db_date")}>
            <span style={{ fontSize: "11px", color: MUTED }}>{meta.updated}</span>
          </Field>
        </PanelSectionRow>
      )}
    </PanelSection>
    <PanelSection title={t("update_section")} icon={<IcDownload />}>
      <PanelSectionRow>
        <ToggleField
          label={t("update_auto")}
          checked={autoUpd}
          onChange={onToggleAutoUpd}
        />
      </PanelSectionRow>
      <PanelSectionRow>
        <ActionCard
          color={updStatus === "available" ? "#23a55a" : undefined}
          active={updStatus === "available"}
          disabled={updStatus === "checking" || updStatus === "installing"}
          onClick={updStatus === "available" ? installUpd : checkUpd}
        >
          {updStatus === "available" ? <IcDownload /> : updStatus === "failed" ? <IcWarn /> : <IcRefresh />} {updLabel}
        </ActionCard>
      </PanelSectionRow>
      {updStatus === "updated" ? (
        <PanelSectionRow>
          <div style={{ fontSize: 11, color: "#23a55a", lineHeight: 1.35 }}>{t("update_done_note", { v: updCurrent })}</div>
        </PanelSectionRow>
      ) : null}
      {updStatus === "failed" && updErr ? (
        <PanelSectionRow>
          <div style={{ fontSize: 11, opacity: 0.8, wordBreak: "break-word" }}>{updErr}</div>
        </PanelSectionRow>
      ) : null}
    </PanelSection>

    {/* À propos rapide */}
    <PanelSection title={t("about")} icon={<IcInfo />}>
      <PanelSectionRow>
        <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.6 }}>
          <div><b style={{ color: "#fff" }}>BC250 Toolkit</b>{version ? ` v${version}` : ""}</div>
          <div>{t("about_by")} <span style={{ color: "#67a3ff" }}>Necrosiak</span></div>
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <ActionCard onClick={() => openUrl("https://github.com/Necrosiak/bc250-toolkit-decky")}>
<IcGithub /> GitHub
        </ActionCard>
      </PanelSectionRow>
    </PanelSection>
    </>
  );
}

// ── Barre d'onglets ───────────────────────────────────────────────────────────

// ── Onglet Tuning (pont BC250 Control Center) ─────────────────────────────────
// Toute la logique matérielle vit dans le helper root du BC250 Control Center
// (movacx) ; cet onglet n'en est que l'interface manette. On ne garde AUCUNE
// valeur ici : le statut est relu après chaque action et toutes les 5 s, donc
// le bureau et le gamemode affichent toujours la même chose.

type CcResult = { ok?: boolean; error?: string; message?: string; available?: boolean; protocol_mismatch?: boolean; [k: string]: any };

const CC_URL = "https://github.com/movacx/bc250-control-center";
const CU_ROWS = [0, 1, 2, 3];
const CU_WGPS = [0, 1, 2, 3, 4];
const wgpCount = (m: number[]) => m.reduce((n, v) => n + CU_WGPS.filter((b) => v & (1 << b)).length, 0);
const validMasks = (m: any): m is number[] =>
  Array.isArray(m) && m.length === 4 && m.every((v) => Number.isInteger(v) && v >= 0 && v <= 31);
const VAL = { fontSize: "12px", color: MUTED };

function ccError(r: CcResult): string {
  if (r.error === "busy") return t("cc_busy_other");
  if (r.protocol_mismatch) return t("cc_protocol", { error: r.error ?? "" });
  return r.error ?? "?";
}

function Note({ color = "#ff9800", children }: any) {
  return (
    <div style={{ display: "flex", gap: 8, width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8,
      fontSize: 12, lineHeight: 1.45, background: color + "1f", border: `1px solid ${color}59` }}>
      <span aria-hidden="true" style={{ flexShrink: 0, color }}>{color === "#ff9800" ? <IcWarn /> : <IcInfo />}</span>
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{children}</span>
    </div>
  );
}

// Case de la grille CU : focus manette local, orange tant que la sélection
// diffère de ce qui est réellement routé.
function CuCell({ sub, on, pending, disabled, onClick }: any) {
  const [focused, setFocused] = useState(false);
  const c = fill("#67a3ff");
  return (
    <Btn
      disabled={disabled}
      onClick={onClick}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        margin: 0, minWidth: 0, minHeight: 0, height: 38, padding: 0, boxSizing: "border-box",
        borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", lineHeight: 1, fontSize: 10, fontWeight: 700, color: "#fff",
        background: pending ? "rgba(255,152,0,0.35)" : on ? c : "rgba(255,255,255,0.05)",
        border: `1px solid ${pending ? "#ff9800" : on ? c : "transparent"}`,
        opacity: disabled ? 0.5 : 1,
        ...focusHalo(c, focused, 1.06),
      }}
    >
      <span style={{ fontSize: 9.5, opacity: 0.9 }}>{sub}</span>
      <span style={{ marginTop: 2 }}>{on ? "ON" : "—"}</span>
    </Btn>
  );
}

// Pose ou mise à jour du RPM figé du Control Center : même suivi dans les deux cas.
function CcInstall({ inst, installed, refresh }: { inst: any; installed?: string; refresh: () => void }) {
  const small = { fontSize: "12px", color: MUTED, lineHeight: "1.4", margin: "4px 0 8px" };
  const v = inst.version ?? "";
  if (inst.phase === "staged") {
    return (
      <>
        <PanelSectionRow><Note color="#23a55a">✓ {t(installed ? "cc_update_staged" : "cc_install_staged")}</Note></PanelSectionRow>
        <PanelSectionRow>
          <ActionCard color="#23a55a" active onClick={() => (window as any).SteamClient?.System?.RestartPC?.()}>
            <IcRefresh /> {t("cc_reboot")}
          </ActionCard>
        </PanelSectionRow>
      </>
    );
  }
  if (!inst.supported) return <PanelSectionRow><div style={small}>{t("cc_missing_desc")}</div></PanelSectionRow>;
  return (
    <>
      <PanelSectionRow>
        <div style={small}>{installed ? t("cc_update_desc", { old: installed, v }) : t("cc_install_desc", { v })}</div>
      </PanelSectionRow>
      {inst.phase === "failed" && (
        <PanelSectionRow><Note color="#f44336">✗ {t("cc_install_failed", { error: inst.error ?? "?" })}</Note></PanelSectionRow>
      )}
      <PanelSectionRow>
        <ActionCard
          active={inst.phase !== "running"}
          onClick={() => {
            if (inst.phase === "running") return;
            call<[], CcResult>("cc_install").then(refresh).catch(() => refresh());
          }}>
          {inst.phase === "running"
            ? <><SteamSpinner background="transparent" /> {t("cc_installing")}</>
            : <><IcDownload /> {t(installed ? "cc_update_btn" : "cc_install_btn")}</>}
        </ActionCard>
      </PanelSectionRow>
    </>
  );
}

function TuningTab() {
  const [st, setSt] = useState<CcResult | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [cuDraft, setCuDraft] = useState<number[] | null>(null);
  const [fanChannel, setFanChannel] = useState(2);
  const [fanDuty, setFanDuty] = useState(50);
  const [cpuFreq, setCpuFreq] = useState(3500);
  const [cpuVid, setCpuVid] = useState(1150);
  const [cpuManual, setCpuManual] = useState(false);
  const [cpuScale, setCpuScale] = useState(-30);
  const [cpuLive, setCpuLive] = useState<number | null>(null);
  const busyRef = useRef(false);
  const seeded = useRef(false);

  const refresh = useCallback(() => {
    call<[], CcResult>("cc_status").then(setSt).catch((e) => setSt({ ok: false, error: String(e) }));
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!busyRef.current) refresh(); }, 5000);
    return () => clearInterval(timer);
  }, [refresh]);

  // Curseurs pré-remplis UNE fois avec ce qui tourne réellement.
  useEffect(() => {
    if (!st || st.ok === false || seeded.current) return;
    seeded.current = true;
    const cpu = st.cpu_active_profile ?? st.cpu_saved_profile;
    if (cpu?.frequency) setCpuFreq(cpu.frequency);
    if (typeof cpu?.scale === "number") setCpuScale(cpu.scale);
    // Le canal où un ventilateur tourne vraiment, sinon celui par défaut du helper :
    // depuis la 1.23 le premier de la liste est une prise souvent vide.
    const usable = (st.fan_channel_options ?? []).filter((o: any) => o.available);
    const fan = usable.find((o: any) => o.rpm > 0)
      ?? usable.find((o: any) => o.channel === (st.fan_default_channel ?? 2)) ?? usable[0];
    if (fan) {
      setFanChannel(fan.channel);
      if (typeof fan.percent === "number") setFanDuty(Math.max(20, Math.min(100, Math.round(fan.percent / 5) * 5)));
    }
  }, [st]);

  const run = async (key: string, fn: () => Promise<CcResult>, pollCpu = false) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(key);
    setMsg(null);
    // Une détection CPU dure plusieurs minutes : on affiche l'horloge qui monte.
    const timer = pollCpu
      ? setInterval(() => {
          call<[], CcResult>("cc_cpu_telemetry")
            .then((r) => { if (typeof r.cpu_frequency_mhz === "number") setCpuLive(r.cpu_frequency_mhz); })
            .catch(() => {});
        }, 2000)
      : null;
    try {
      const r = await fn();
      const text = r.ok === false ? `✗ ${ccError(r)}` : `✓ ${r.message ?? t("cc_ok")}`;
      setMsg(text);
      notify({ title: "BC250 Toolkit", body: text });
    } catch (e) {
      setMsg(`✗ ${e}`);
    } finally {
      if (timer) clearInterval(timer);
      setCpuLive(null);
      if (key.startsWith("cu")) setCuDraft(null);
      busyRef.current = false;
      setBusy(null);
      refresh();
    }
  };

  if (!st) return <SteamSpinner background="transparent" />;

  if (st.available === false) {
    return (
      <PanelSection title={t("cc_title")} icon={<IcSliders />}>
        <PanelSectionRow><Note>{t("cc_missing")}</Note></PanelSectionRow>
        <CcInstall inst={st.install ?? {}} refresh={refresh} />
        <PanelSectionRow>
          <ActionCard onClick={() => openUrl(CC_URL)}><IcGithub /> {t("cc_open_project")}</ActionCard>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  if (st.ok === false) {
    return (
      <PanelSection title={t("cc_title")} icon={<IcSliders />}>
        <PanelSectionRow><Note color="#f44336">✗ {ccError(st)}</Note></PanelSectionRow>
        {st.installed_version && st.install && <CcInstall inst={st.install} installed={st.installed_version} refresh={refresh} />}
        <PanelSectionRow><ActionCard onClick={refresh}><IcRefresh /> {t("cc_retry")}</ActionCard></PanelSectionRow>
      </PanelSection>
    );
  }

  const locked = !!busy;
  const label = (key: string, text: string) => (busy === key ? t("cc_busy") : text);

  // GPU
  const range: number[] | null = Array.isArray(st.gpu_range) && st.gpu_range.length === 2 ? st.gpu_range : null;
  const profiles: any[] = st.gpu_profiles ?? [];
  const points: any[] = st.gpu_safe_point_ceilings ?? [];
  const gpuReady = !!st.gpu_governor_active;

  // CU
  const live = validMasks(st.cu_masks) ? st.cu_masks : null;
  const draft = cuDraft ?? live;
  const saved = validMasks(st.cu_saved_masks) ? st.cu_saved_masks : null;
  const cuPending = !!draft && !!live && draft.some((m, i) => m !== live[i]);
  const cuReady = !!st.cu_backend_ready;

  // CPU
  const cpuReady = !!st.cpu_tuning_ready;
  const detected = st.cpu_detected_profile;
  const activeCpu = st.cpu_active_profile ?? detected?.active_profile;
  const manualReady = !!(detected?.ready && detected?.same_boot && (st.cpu_manual_scale_ready ?? detected?.manual_scale_ready));
  const manualFreqOk = manualReady && detected?.frequency === cpuFreq;
  const cpuLimit = st.cpu_tuning_temperature ?? 90;
  // Plancher donné par le helper (3100 MHz depuis la 1.23) : un profil enregistré
  // plus bas que le curseur serait sinon remonté sans qu'on l'ait demandé.
  const cpuMinFreq = st.contract?.cpu?.frequency_range?.[0] ?? 3500;

  // Ventilos
  const fans: any[] = (st.fan_channel_options ?? []).filter((o: any) => o.available);
  const fan = fans.find((o) => o.channel === fanChannel);

  const confirmCpu = () =>
    showModal(
      <ConfirmModal
        strTitle={cpuManual ? t("cc_cpu_apply_manual") : t("cc_cpu_apply")}
        strDescription={cpuManual
          ? t("cc_cpu_confirm_manual", { freq: cpuFreq, scale: cpuScale, temp: cpuLimit })
          : t("cc_cpu_confirm", { freq: cpuFreq, vid: cpuVid, temp: cpuLimit })}
        strOKButtonText={t("cc_confirm")}
        onOK={() => run(
          "cpu",
          () => cpuManual
            ? call<[number, number], CcResult>("cc_cpu_scale", cpuFreq, cpuScale)
            : call<[number, number], CcResult>("cc_cpu_tuning", cpuFreq, cpuVid),
          true,
        )}
      />,
    );

  const listBtn = (key: string, active: boolean, color: string, text: string, onClick: () => void, disabled = false) => (
    <CardBtn
      key={key}
      active={active}
      focused={focus === key}
      color={color}
      disabled={locked || disabled}
      onClick={onClick}
      onFocus={() => setFocus(key)}
      onBlur={() => setFocus((f) => (f === key ? null : f))}
    >
      <span style={{ flex: 1, textAlign: "left" }}>{label(key, text)}</span>
      {active && <span style={{ fontSize: 10 }}>●</span>}
    </CardBtn>
  );

  return (
    <>
      <PanelSection title={t("cc_title")} icon={<IcSliders />}>
        <PanelSectionRow><Note color="#4caf50">{t("cc_synced")}</Note></PanelSectionRow>
        {st.installed_version && st.install && <CcInstall inst={st.install} installed={st.installed_version} refresh={refresh} />}
        {msg && (
          <PanelSectionRow>
            <div style={{ fontSize: "11px", lineHeight: "1.4", margin: "4px 0", color: msg.startsWith("✓") ? "#4caf50" : "#f44336" }}>{msg}</div>
          </PanelSectionRow>
        )}
      </PanelSection>

      <PanelSection title={t("cc_gpu")} icon={<IcGpu />}>
        <PanelSectionRow><Field label={t("cc_governor")}><span style={VAL}>{st.gpu_governor_label ?? "—"}</span></Field></PanelSectionRow>
        <PanelSectionRow>
          <Field label={t("cc_gpu_range")}><span style={VAL}>{range ? `${range[0]}–${range[1]} MHz` : "—"}</span></Field>
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label={t("cc_now")}>
            <span style={VAL}>{st.gpu_core_mhz ?? "—"} MHz · {st.gpu_voltage_mv ?? "—"} mV · {st.gpu_temperature_c != null ? `${Number(st.gpu_temperature_c).toFixed(0)} °C` : "—"}</span>
          </Field>
        </PanelSectionRow>
        {!gpuReady && <PanelSectionRow><Note>{t("cc_gpu_no_gov")}</Note></PanelSectionRow>}
        {gpuReady && profiles.length > 0 && (
          <PanelSectionRow>
            <Focusable style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {profiles.map((p) => listBtn(
                `gpu-${p.key}`, !!range && range[0] === p.min && range[1] === p.max, "#4caf50",
                `${p.name} · ${p.min}–${p.max} MHz`,
                () => run(`gpu-${p.key}`, () => call<[string], CcResult>("cc_gpu_profile", p.key)),
              ))}
            </Focusable>
          </PanelSectionRow>
        )}
        {gpuReady && points.length > 0 && (
          <>
            <PanelSectionRow><Field label={t("cc_gpu_safe_points")} /></PanelSectionRow>
            <PanelSectionRow>
              <Focusable style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {points.map((pt) => listBtn(
                  `gsp-${pt.frequency}`, !!range && range[1] === pt.frequency, "#ff9800",
                  `${pt.frequency} MHz · ${pt.voltage} mV`,
                  () => run(`gsp-${pt.frequency}`, () => call<[number], CcResult>("cc_gpu_safe_point", pt.frequency)),
                ))}
              </Focusable>
            </PanelSectionRow>
          </>
        )}
      </PanelSection>

      <PanelSection title={t("cc_cu")} icon={<IcLightning />}>
        <PanelSectionRow>
          <Field label={t("cc_cu_live")}>
            <span style={{ fontWeight: "bold", color: "#67a3ff", fontSize: "14px" }}>
              {st.cu_active_cus ?? "—"} / {st.cu_total_cus ?? 40} CU{draft && cuPending ? `  →  ${wgpCount(draft) * 2}` : ""}
            </span>
          </Field>
        </PanelSectionRow>
        {!cuReady && <PanelSectionRow><Note>{t("cc_cu_backend")}</Note></PanelSectionRow>}
        {draft && (
          <PanelSectionRow>
            <Focusable
              flow-children="grid"
              style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 4, width: "100%" }}
            >
              {CU_ROWS.flatMap((r) => CU_WGPS.map((w) => {
                const on = !!(draft[r] & (1 << w));
                const routed = !!live && !!(live[r] & (1 << w));
                return (
                  <CuCell
                    key={`${r}-${w}`}
                    sub={`${r}.${w}`}
                    on={on}
                    pending={on !== routed}
                    disabled={locked || !cuReady}
                    onClick={() => {
                      if (on && wgpCount(draft) <= 12) { setMsg(`✗ ${t("cc_cu_min")}`); return; }
                      const next = draft.slice();
                      next[r] = on ? next[r] & ~(1 << w) : next[r] | (1 << w);
                      setCuDraft(next);
                    }}
                  />
                );
              }))}
            </Focusable>
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ActionCard active color="#67a3ff" disabled={locked || !cuReady || !cuPending}
            onClick={() => draft && run("cu-apply", () => call<[number[]], CcResult>("cc_cu_table", draft))}>
            {label("cu-apply", t("cc_cu_apply"))}
          </ActionCard>
        </PanelSectionRow>
        <PanelSectionRow>
          <ActionCard disabled={locked || !cuReady || !draft}
            onClick={() => draft && run("cu-save", () => call<[number[]], CcResult>("cc_cu_save", draft))}>
            {label("cu-save", t("cc_cu_save"))}
          </ActionCard>
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label={t("cc_boot_service")}>
            <span style={VAL}>
              {st.cu_service_enabled ? t("cc_on") : t("cc_off")}{saved ? ` · ${wgpCount(saved) * 2} CU` : ""}
            </span>
          </Field>
        </PanelSectionRow>
        <PanelSectionRow>
          {st.cu_service_installed ? (
            <ActionCard disabled={locked} onClick={() => run("cu-svc", () => call<[string], CcResult>("cc_cu_service", "remove"))}>
              {label("cu-svc", t("cc_remove"))}
            </ActionCard>
          ) : (
            <ActionCard disabled={locked || !saved} onClick={() => run("cu-svc", () => call<[string], CcResult>("cc_cu_service", "install"))}>
              {label("cu-svc", t("cc_install"))}
            </ActionCard>
          )}
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t("cc_cpu")} icon={<IcCpu />}>
        <PanelSectionRow>
          <Field label={t("cc_now")}>
            <span style={VAL}>
              {cpuLive ?? st.cpu_frequency_mhz ?? "—"} MHz · {st.cpu_temperature_c != null ? `${Number(st.cpu_temperature_c).toFixed(1)} °C` : "—"}
            </span>
          </Field>
        </PanelSectionRow>
        {activeCpu && (
          <PanelSectionRow>
            <Field label={t("cc_cpu_active")}>
              <span style={VAL}>{activeCpu.frequency} MHz · scale {activeCpu.scale} · ~{activeCpu.estimated_vid} mV</span>
            </Field>
          </PanelSectionRow>
        )}
        {!cpuReady && (
          <PanelSectionRow>
            <Note>{t("cc_cpu_not_ready", { reason: st.cpu_tuning_error ?? st.cpu_tuning_source ?? "?" })}</Note>
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <SliderField label={`${t("cc_cpu_freq")} ${cpuFreq} MHz`} value={cpuFreq} min={cpuMinFreq} max={4200} step={50}
            disabled={locked || !cpuReady} onChange={(v: number) => setCpuFreq(v)} />
        </PanelSectionRow>
        {!cpuManual && (
          <PanelSectionRow>
            <SliderField label={`${t("cc_cpu_vid")} ${cpuVid} mV`} value={cpuVid} min={950} max={1325} step={5}
              disabled={locked || !cpuReady} onChange={(v: number) => setCpuVid(v)} />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ToggleField label={t("cc_cpu_manual")} description={manualReady ? t("cc_cpu_manual_desc") : t("cc_cpu_manual_first")}
            checked={cpuManual} disabled={locked || !manualReady} onChange={setCpuManual} />
        </PanelSectionRow>
        {cpuManual && (
          <PanelSectionRow>
            <SliderField label={`${t("cc_cpu_scale")} ${cpuScale}`} value={cpuScale} min={-50} max={0} step={1}
              disabled={locked || !manualFreqOk} onChange={(v: number) => setCpuScale(v)} />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ActionCard active color="#f44336" disabled={locked || !cpuReady || (cpuManual && !manualFreqOk)} onClick={confirmCpu}>
            {label("cpu", cpuManual ? t("cc_cpu_apply_manual") : t("cc_cpu_apply"))}
          </ActionCard>
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label={t("cc_boot_service")}><span style={VAL}>{st.cpu_service_enabled ? t("cc_on") : t("cc_off")}</span></Field>
        </PanelSectionRow>
        <PanelSectionRow>
          {st.cpu_service_installed || st.cpu_service_enabled ? (
            <ActionCard disabled={locked} onClick={() => run("cpu-svc", () => call<[string], CcResult>("cc_cpu_service", "remove"))}>
              {label("cpu-svc", t("cc_remove"))}
            </ActionCard>
          ) : (
            <ActionCard disabled={locked || !activeCpu?.persistable}
              onClick={() => run("cpu-svc", () => call<[string], CcResult>("cc_cpu_service", "install"))}>
              {label("cpu-svc", t("cc_install"))}
            </ActionCard>
          )}
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t("cc_fan")} icon={<IcFan />}>
        {fans.length === 0 ? (
          <PanelSectionRow><Note>{t("cc_fan_none")}</Note></PanelSectionRow>
        ) : (
          <>
            <PanelSectionRow>
              <Focusable style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {fans.map((o) => listBtn(
                  `fan-${o.channel}`, o.channel === fanChannel, "#67a3ff",
                  `${o.label ?? `PWM ${o.channel}`} · ${o.rpm ?? "—"} RPM · ${o.percent ?? "—"}%`,
                  () => setFanChannel(o.channel),
                ))}
              </Focusable>
            </PanelSectionRow>
            <PanelSectionRow>
              <SliderField label={`${t("cc_fan_speed")} ${fanDuty}%`} value={fanDuty} min={20} max={100} step={5}
                disabled={locked || !fan} onChange={(v: number) => setFanDuty(v)} />
            </PanelSectionRow>
            <PanelSectionRow>
              <ActionCard active color="#67a3ff" disabled={locked || !fan}
                onClick={() => run("fan", () => call<[number, number | string], CcResult>("cc_fan_channel", fanChannel, fanDuty))}>
                {label("fan", t("cc_apply"))}
              </ActionCard>
            </PanelSectionRow>
            <PanelSectionRow>
              <ActionCard disabled={locked || !fan}
                onClick={() => run("fan-auto", () => call<[number, number | string], CcResult>("cc_fan_channel", fanChannel, "automatic"))}>
                {label("fan-auto", t("cc_fan_auto"))}
              </ActionCard>
            </PanelSectionRow>
          </>
        )}
      </PanelSection>
    </>
  );
}

type TabDef = { id: TabId; tKey: string; icon: ReactNode };

const TAB_DEFS: TabDef[] = [
  { id: "games",    tKey: "tab_games",    icon: <IcController /> },
  { id: "cu",       tKey: "tab_cu",       icon: <IcLightning /> },
  { id: "tuning",   tKey: "tab_tuning",   icon: <IcSliders /> },
  { id: "system",   tKey: "tab_system",   icon: <IcThermometer /> },
  { id: "settings", tKey: "tab_settings", icon: <IcGear /> },
];

const Btn = DialogButton as any;

// Ligne de jeu façon « serveur Steamcord » : icône Steam du jeu (sinon pastille
// colorée + initiale), nom, surbrillance bleue si sélectionné.
function GameRow({ name, appid, selected, focused, onClick, onFocus, onBlur }: any) {
  const ov = (window as any).appStore?.GetAppOverviewByAppID?.(Number(appid));
  const iconHash = ov?.icon_hash || ov?.icon_data;
  const iconUrl = iconHash
    ? `https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/${appid}/${iconHash}.jpg`
    : null;
  return (
    <Btn
      onClick={onClick}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        display: "flex", alignItems: "center", gap: 8, width: "100%",
        padding: "7px 9px", margin: 0, minHeight: 0, height: "auto", boxSizing: "border-box", borderRadius: 8, color: "#fff",
        background: selected ? ACCENT + "40" : "rgba(255,255,255,0.05)",
        border: `1px solid ${selected ? ACCENT : "rgba(255,255,255,0.09)"}`,
        ...focusHalo(ACCENT, focused),
      }}
    >
      {iconUrl ? (
        <img src={iconUrl} alt="" width={28} height={28} style={{ borderRadius: 8, flexShrink: 0, display: "block" }} />
      ) : (
        <div style={{ width: 28, height: 28, borderRadius: 8, background: ACCENT, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff" }}>
          {(name || "?")[0].toUpperCase()}
        </div>
      )}
      <span style={{ flex: 1, textAlign: "left", fontSize: 13, lineHeight: 1.3, whiteSpace: "normal", fontWeight: selected ? 700 : 600 }}>
        {name}
      </span>
      <IcChevron style={{ fontSize: 12, opacity: 0.8, flexShrink: 0, transform: selected ? "rotate(180deg)" : "none" }} />
    </Btn>
  );
}

// Onglets : sélecteur dans une carte, comme dans BoneCast. Seul l'onglet ouvert
// affiche son nom, les cinq noms ne tiennent pas côte à côte.
function TabBtn({ active, focused, label, onClick, onFocus, onBlur, children }: any) {
  return (
    <Btn
      role="tab" aria-selected={!!active} aria-label={label} noFocusRing
      onClick={onClick} onFocus={onFocus} onBlur={onBlur} onGamepadFocus={onFocus} onGamepadBlur={onBlur}
      style={{
        flex: active ? "2.4 0 auto" : "1 1 0", maxWidth: active ? "60%" : undefined, minWidth: 0, margin: 0, padding: active ? "9px 8px" : "9px 2px", minHeight: 0, height: "auto",
        boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden",
        fontSize: 12, lineHeight: 1.2, whiteSpace: "nowrap", borderRadius: 9, fontWeight: active ? 700 : 500,
        color: active || focused ? "#fff" : MUTED, background: active ? ACCENT : "transparent",
        ...focusHalo(ACCENT, focused, 1),
      }}
    >
      {children}
    </Btn>
  );
}

function TabBar({ tab, setTab }: { tab: TabId; setTab: (t: TabId) => void }) {
  const [focused, setFocused] = useState<string | null>(null);
  return (
    <Focusable role="tablist" flow-children="row" navEntryPreferPosition={NavEntryPositionPreferences.MAINTAIN_X}
      style={{ ...CARD, display: "flex", gap: 3, padding: 3, marginTop: 10, width: "100%", boxSizing: "border-box" }}>
      {TAB_DEFS.map(({ id, tKey, icon }) => (
        <TabBtn key={id} label={t(tKey)} active={tab === id} focused={focused === id}
          onClick={() => setTab(id)} onFocus={() => setFocused(id)}
          onBlur={() => setFocused((f) => (f === id ? null : f))}>
          <span aria-hidden="true" style={{ display: "flex", fontSize: 14 }}>{icon}</span>
          {tab === id && <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{t(tKey)}</span>}
        </TabBtn>
      ))}
    </Focusable>
  );
}

// Carte d'état : mêmes données que l'onglet Système, relues seulement quand le
// menu est ouvert (Steam démonte le panneau à la fermeture).
function Header() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [cu, setCu] = useState<CuStatus | null>(null);
  useEffect(() => {
    const poll = () => {
      call<[], SystemStatus>("get_system_status").then(setStatus).catch(() => {});
      call<[], CuStatus>("get_cu_status").then(setCu).catch(() => {});
    };
    poll();
    const timer = setInterval(poll, 5000);
    return () => clearInterval(timer);
  }, []);
  const detail = [
    cu?.cu_count ? `${cu.cu_count} CU` : "",
    status?.cpu_cores != null && status?.cpu_threads != null ? `${status.cpu_cores}C / ${status.cpu_threads}T` : "",
    status?.fan_rpm ? `${status.fan_rpm} RPM` : "",
  ].filter(Boolean).join(" · ");
  return <StatusCard detail={detail || "…"} cpu={status?.cpu_temp} gpu={status?.gpu_temp} />;
}

// ── Plugin principal ──────────────────────────────────────────────────────────

function Content() {
  const [tab, setTab] = useState<TabId>("games");
  const [autoApply, setAutoApplyState] = useState(false);
  const [savedVariants, setSavedVariants] = useState<Record<string, number>>({});
  const [gamesDb, setGamesDb] = useState<GamesDB>({});
  const [dbLoaded, setDbLoaded] = useState(false);

  useEffect(() => {
    call<[], GamesDB>("get_games_db").then((db) => {
      setGamesDb(db);
      setDbLoaded(true);
    });
    call<[], boolean>("get_auto_apply").then((v) => setAutoApplyState(!!v)).catch(() => {});
    call<[], Record<string, number>>("get_game_variants").then((v) => setSavedVariants(v ?? {})).catch(() => {});
  }, []);

  // Toggle persistant + (dés)activation immédiate du pré-câblage des jeux installés.
  const setAutoApply = (v: boolean) => {
    setAutoApplyState(v);
    call<[boolean], boolean>("set_auto_apply", v).catch(() => {});
    if (v) {
      const games = getInstalledDbGames(gamesDb);
      Promise.all(
        games.map((g) => {
          const cfgs = g.game.configs;
          const idx = cfgs && cfgs.length > 0
            ? (savedVariants[String(g.appid)] ?? 0)
            : null;
          return applyGameConfig(g.appid, idx, true);
        })
      ).then((rs) => {
        const n = rs.filter((r) => r.ok).length;
        notify({ title: "BC250 Toolkit", body: t("toast_autoapply_on", { count: n }), duration: 4000 });
      }).catch(() => {});
    }
  };

  const refreshDb = async () => {
    const db = await call<[], GamesDB>("refresh_games_db");
    setGamesDb(db);
    notify({ title: "BC250 Toolkit", body: t("toast_db_ok"), duration: 2000 });
  };

  if (!dbLoaded) return <SteamSpinner background="transparent" />;

  return (
    <Kit>
      <Plain>
        <Header />
        <TabBar tab={tab} setTab={setTab} />
      </Plain>
      {tab === "games"    && <GamesTab gamesDb={gamesDb} savedVariants={savedVariants} />}
      {tab === "cu"       && <CuTab />}
      {tab === "tuning"   && <TuningTab />}
      {tab === "system"   && <SystemTab />}
      {tab === "settings" && (
        <SettingsTab
          autoApply={autoApply}
          setAutoApply={setAutoApply}
          gamesDb={gamesDb}
          onRefreshDb={refreshDb}
        />
      )}
    </Kit>
  );
}

// ── Auto-update: the frontend reloads or reports ─────────────────────────────
// The backend installs (it may: the plugin directory is root-owned, but the
// files inside belong to us). It can neither raise a notification nor reload
// itself without stopping every other plugin — hence this relay.
//
// ⛔ Do NOT call `DeckyBackend.call('utilities/install_plugin', …)`: that is the
// Decky Store route. It unpacks, then reports the install to
// plugins.deckbrew.xyz, which does not know our plugins → 404 → the rest never
// runs: files written, plugin never reloaded, and an "update in progress" modal
// frozen across the Steam UI. Measured on 2026-09-13 on BC250-Toolkit.
const UPDATE_POLL_MS = 5000;
const UPDATE_POLL_TRIES = 96; // 8 minutes: the backend retries a missing network for 5

async function finishAutoUpdate() {
  for (let i = 0; i < UPDATE_POLL_TRIES; i++) {
    let notice: any = null;
    try {
      notice = await call<[], any>("take_pending_update");
    } catch {
      // Backend not reachable yet — not a failure, we come back.
    }
    if (notice?.reload) {
      try {
        // This plugin alone: a live or a call in another plugin goes on.
        await (window as any).DeckyBackend.call("loader/reload_plugin", "BC250 Toolkit");
      } catch {
        notify({ title: "BC250 Toolkit", body: `Update ${notice.version} installed — it becomes active the next time Steam starts.` });
      }
      return;
    }
    if (notice?.version) {
      const body = `Update ${notice.version} could not be installed automatically. `
        + "Install it from Decky → Developer → Install plugin from URL.";
      notify({
        title: "BC250 Toolkit",
        body,
        clickKey: `update-failed:${notice.version}`,
        onClick: () => {
          Navigation.CloseSideMenus();
          showModal(<ConfirmModal
            strTitle="BC250 Toolkit update"
            strDescription={body}
            strOKButtonText="Open release"
            onOK={() => {
              const url = `https://github.com/Necrosiak/bc250-toolkit-decky/releases/tag/v${encodeURIComponent(notice.version)}`;
              openUrl(url);
            }}
          />);
        },
      });
      return;
    }
    await new Promise((r) => setTimeout(r, UPDATE_POLL_MS));
  }
}

export default definePlugin(() => {

  finishAutoUpdate();
  // Auto-apply persistant : enregistré au chargement du plugin (= démarrage Steam),
  // actif toute la session même panneau fermé. À chaque jeu lancé connu de la DB,
  // si l'auto-apply est activé, on (ré)applique sa config (variante sauvegardée).
  // Les fichiers étant persistants (config.vdf / ~/.drirc / launch options), l'effet
  // est garanti au lancement suivant.
  let unreg: (() => void) | undefined;
  try {
    const reg = (window as any).SteamClient?.GameSessions?.RegisterForAppLifetimeNotifications;
    if (typeof reg === "function") {
      unreg = reg(async (e: any) => {
        if (!e?.bRunning) return;
        try {
          const enabled = await call<[], boolean>("get_auto_apply");
          if (!enabled) return;
          const db = await call<[], GamesDB>("get_games_db");
          const entry = db[String(e.unAppID)];
          if (!entry || !("proton" in entry)) return;
          const g = entry as GameEntry;
          const variants = await call<[], Record<string, number>>("get_game_variants")
            .catch((): Record<string, number> => ({}));
          const hasConfigs = Array.isArray(g.configs) && g.configs.length > 0;
          const idx = hasConfigs ? (variants[String(e.unAppID)] ?? 0) : null;
          const r = await applyGameConfig(e.unAppID, idx, true);
          notify({
            title: "BC250 Toolkit",
            body: r.launch_new ? t("toast_launch_new", { name: g.name }) : r.ok ? t("toast_applied", { name: g.name }) : t("toast_error", { detail: r.error ?? "?" }),
            duration: 3000,
            clickKey: `autoapply:${e.unAppID}`,
            onClick: () => {
              Navigation.CloseSideMenus();
              Navigation.Navigate(`/library/app/${e.unAppID}`);
            },
          });
        } catch (_) {}
      });
    }
  } catch (_) {}

  return {
    name: "BC250 Toolkit",
    title: <div className={staticClasses.Title}>BC250 Toolkit</div>,
    icon: <FaMicrochip />,
    content: <Content />,
    onDismount() {
      try { unreg?.(); } catch (_) {}
      clearClickableNotifications("bc250-toolkit");
    },
  };
});
