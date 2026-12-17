// Carte d'état en haut du menu, comme dans BoneCast : affichage seul.
import type { ReactNode } from "react";
import { CARD, MUTED } from "./Kit";
import { IcBoard, IcCpu, IcGpu } from "./Icons";

const GREY = "#8b98a5";
export const tempColor = (v?: number | null) => (v == null ? GREY : v > 85 ? "#ff6b61" : v > 70 ? "#ff9800" : "#4ade80");

const Tile = ({ size, color, children }: { size: number; color: string; children: ReactNode }) => (
  <div aria-hidden="true" style={{ width: size, height: size, flexShrink: 0, borderRadius: size / 3.4, display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: Math.round(size * 0.5), color, background: color + "26" }}>{children}</div>
);

function Source({ label, temp, icon }: { label: string; temp?: number | null; icon: ReactNode }) {
  const color = tempColor(temp);
  return (
    <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", boxSizing: "border-box",
      borderRadius: 8, background: "rgba(255,255,255,0.05)" }}>
      <Tile size={28} color={color}>{icon}</Tile>
      <div style={{ minWidth: 0, lineHeight: 1.25 }}>
        <div style={{ fontSize: 10, color: MUTED }}>{label}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color }}>{temp == null ? "—" : `${Math.round(temp)} °C`}</div>
      </div>
    </div>
  );
}

export const StatusCard = ({ detail, cpu, gpu }: { detail: string; cpu?: number | null; gpu?: number | null }) => (
  <div className="bt-card" style={{ ...CARD, width: "100%", boxSizing: "border-box", padding: 10, color: "#fff" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Tile size={38} color="#8b96ff"><IcBoard /></Tile>
      <div style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>ASRock BC-250</div>
        <div style={{ fontSize: 11, color: MUTED, overflowWrap: "anywhere" }}>{detail}</div>
      </div>
    </div>
    <div style={{ display: "flex", gap: 6, marginTop: 9 }}>
      <Source label="CPU" temp={cpu} icon={<IcCpu />} />
      <Source label="GPU" temp={gpu} icon={<IcGpu />} />
    </div>
  </div>
);
