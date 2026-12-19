// Habillage commun du plugin, dans le style de BoneCast et Steamcord : cartes
// arrondies, pastilles d'icône, textes pleine largeur. Les noms et les props sont
// ceux de @decky/ui : index.tsx n'a qu'à importer d'ici. Le curseur reste celui
// de Steam (manette), seul son aspect change.
import { useState, type ReactNode } from "react";
import {
  DialogButton, PanelSection as SteamSection, SliderField as SteamSlider,
  gamepadDialogClasses, gamepadSliderClasses, quickAccessControlsClasses,
} from "@decky/ui";
import { ACCENT, focusHalo } from "./Styled";
import { IcChevron } from "./Icons";

const Btn = DialogButton as any;
export const CARD = { background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 12 } as const;
export const FIELD = { background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 } as const;
export const MUTED = "var(--bt-muted, rgba(255,255,255,0.65))";

// Les classes de Steam changent à chaque mise à jour : on les lit, et une classe
// absente ne fait que laisser l'aspect d'origine.
function css(): string {
  // Steam donne parfois deux noms (« A- B- ») : un seul suffit, les deux ensemble
  // faisaient un sélecteur faux, ignoré sans erreur.
  const cls = (map: any, key: string) => (map?.[key] ? "." + String(map[key]).trim().split(/\s+/)[0] : ".bt-absent");
  const field = cls(gamepadDialogClasses, "Field"), track = cls(gamepadSliderClasses, "SliderTrack");
  const section = cls(quickAccessControlsClasses, "PanelSection"), handle = cls(gamepadSliderClasses, "SliderHandle");
  const row = cls(gamepadDialogClasses, "FieldChildrenWithIcon"), inner = cls(gamepadDialogClasses, "FieldChildrenInner");
  const labelRow = cls(gamepadDialogClasses, "FieldLabelRow"), label = cls(gamepadDialogClasses, "FieldLabel");
  return `
.bt-ui ${section}${section} { margin-top: 0; margin-bottom: 10px; padding-top: 0; padding-bottom: 0; }
.bt-slider ${handle}${handle} { background: #fff; }
.bt-slider .DialogSlider_Grabber { background: #fff; }
.bt-slider ${field}${field}${field} { padding: 6px 4px; margin: 0; background: transparent; border-radius: 8px; }
.bt-slider ${field}${field}${field}::after { display: none; }
/* Steam impose 270 px au contrôle : plus que l'intérieur de nos cartes (~244 px),
   la barre sortait de la carte et du panneau (#32). Sa règle passe par
   #QuickAccess-Menu : sans !important, la nôtre ne gagne jamais. */
.bt-slider { --slider-min-width: 0px; --gamepad-field-control-min-width: 0px; }
.bt-slider ${field}${field}${field} ${row} { min-width: 0 !important; max-width: 100%; width: 100%; flex: 1 1 auto; }
.bt-slider ${field}${field}${field} ${labelRow} { width: 100%; margin: 0; }
.bt-slider ${field}${field}${field} ${label} { display: none; }
.bt-slider ${field}${field}${field} ${inner} { min-width: 0 !important; max-width: 100%; flex: 1 1 auto; }
.bt-slider ${track}${track}, .bt-slider .SliderTrack.SliderTrack { --left-track-color: ${ACCENT}; }
.bt-slider .DialogSlider_Container { padding: 4px 0; margin: 0; background: transparent; }
.bt-slider .DialogSlider_Value { background: ${ACCENT}; }
/* Réglages d'accessibilité de Steam, transmis par ces deux requêtes. */
@media (prefers-contrast: more) {
  .bt-ui { --bt-muted: #fff; }
  .bt-ui .bt-card { background: #000 !important; border-color: #fff !important; }
  .bt-ui button.DialogButton,   .bt-ui button.DialogButton { border-color: #fff !important; }
  .bt-ui [role=switch] rect { stroke: #fff; stroke-width: 1.5; }
}
@media (prefers-reduced-motion: reduce) { .bt-ui, .bt-ui * { transition: none !important; } }`;
}
export const Kit = ({ children }: { children: ReactNode }) => <div className="bt-ui"><style>{css()}</style>{children}</div>;

// Bloc sans carte (carte d'état, onglets).
export const Plain = ({ children }: { children: ReactNode }) => <SteamSection>{children}</SteamSection>;

const Tile = ({ children }: { children: ReactNode }) => (
  <div aria-hidden="true" style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 8, display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: 13, color: "#aab4ff", background: ACCENT + "40" }}>{children}</div>
);
// Une seule distance entre les blocs, au lieu de la marge variable de Steam.
const Card = ({ children }: { children: ReactNode }) => (
  <div className="bt-card" style={{ ...CARD, width: "100%", boxSizing: "border-box", padding: 11, color: "#fff",
    display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>
);

export function PanelSection({ title, icon, children }: { title?: string; icon?: ReactNode; children?: ReactNode }) {
  return (
    <SteamSection><Card>
      {title && (
        <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 14, fontWeight: 700 }}>
          {icon && <Tile>{icon}</Tile>}<span style={{ minWidth: 0 }}>{title}</span>
        </div>
      )}
      {children}
    </Card></SteamSection>
  );
}
export const PanelSectionRow = ({ children }: { children?: ReactNode }) => (
  <div style={{ width: "100%", minWidth: 0 }}>{children}</div>
);

// Bouton nu avec l'anneau de focus du plugin ; base des contrôles ci-dessous.
function Press({ style, children, color = ACCENT, ...rest }: any) {
  const [focused, setFocused] = useState(false);
  const on = () => setFocused(true), off = () => setFocused(false);
  return (
    <Btn noFocusRing {...rest} onFocus={on} onBlur={off} onGamepadFocus={on} onGamepadBlur={off}
      style={{ display: "block", width: "100%", minWidth: 0, minHeight: 0, height: "auto", margin: 0, padding: 0,
        boxSizing: "border-box", color: "#fff", background: "transparent", borderRadius: 8, textAlign: "left",
        lineHeight: 1.3, whiteSpace: "normal", ...style, ...focusHalo(color, focused, 1) }}>
      {children}
    </Btn>
  );
}

const Switch = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 38 22" width="38" height="22" aria-hidden="true" style={{ flexShrink: 0 }}>
    <rect width="38" height="22" rx="11" fill={on ? ACCENT : "rgba(255,255,255,0.18)"} />
    <circle cx={on ? 27 : 11} cy="11" r="8" fill={on ? "#fff" : "#c3cad1"} />
  </svg>
);

export function ToggleField({ label, description, checked, disabled, onChange }: {
  label: ReactNode; description?: ReactNode; checked: boolean; disabled?: boolean;
  onChange: (value: boolean) => void; bottomSeparator?: string;
}) {
  return (
    <Press role="switch" aria-checked={!!checked} disabled={disabled} onClick={() => onChange(!checked)}
      style={{ padding: "5px 2px", opacity: disabled ? 0.5 : 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600 }}>{label}</div>
        <Switch on={!!checked} />
      </div>
      {description && <div style={{ fontSize: 11, color: MUTED, marginTop: 4, fontWeight: 400, lineHeight: 1.4 }}>{description}</div>}
    </Press>
  );
}

// Réglages repliés : toute la ligne s'ouvre et se referme, le contenu reste dans la carte.
export function Fold({ title, icon, open, onToggle, children }: {
  title: string; icon?: ReactNode; open: boolean; onToggle: (value: boolean) => void; children?: ReactNode;
}) {
  return (
    <SteamSection><Card>
      <Press aria-expanded={open} onClick={() => onToggle(!open)} style={{ padding: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 14, fontWeight: 700 }}>
          {icon && <Tile>{icon}</Tile>}<span style={{ flex: 1, minWidth: 0 }}>{title}</span>
          <IcChevron style={{ fontSize: 13, opacity: 0.8, marginRight: 4, transform: open ? "rotate(180deg)" : "none" }} />
        </div>
      </Press>
      {open && children}
    </Card></SteamSection>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 12, color: MUTED, margin: "0 2px 5px" }}>{children}</div>
);

// « Débit vidéo 4500 kbps » → nom à gauche, valeur à droite. Sans chiffre à la
// fin (ou sans espace, en japonais par exemple), le texte reste entier.
export function splitValue(label: string): [string, string] {
  const m = /^(.*\S)[\s:：]+(-?\d[\d.,]*\s?[^\s\d]{0,5})$/.exec(label);
  return m ? [m[1].replace(/\s*[:：]$/, ""), m[2]] : [label, ""];
}
export function SliderField({ label, ...rest }: any) {
  const [name, value] = typeof label === "string" ? splitValue(label) : [label, ""];
  return (
    <div className="bt-slider">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, margin: "0 2px" }}>
        <span style={{ minWidth: 0, fontSize: 12, color: value ? MUTED : "#fff" }}>{name}</span>
        {value && <span style={{ flexShrink: 0, fontSize: 13, fontWeight: 700 }}>{value}</span>}
      </div>
      <SteamSlider {...rest} aria-label={typeof label === "string" ? label : undefined} bottomSeparator="none" />
    </div>
  );
}

// Ligne « libellé … valeur ». Le texte passe à la ligne au lieu de déborder.
export function Field({ label, description, children }: { label?: ReactNode; description?: ReactNode; children?: ReactNode; bottomSeparator?: string }) {
  if (!label) return <div style={{ width: "100%", minWidth: 0 }}>{children}</div>;
  return (
    <div style={{ padding: "3px 2px" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, fontSize: 13 }}>
        <span style={{ flexShrink: 0, maxWidth: "60%", color: MUTED }}>{label}</span>
        <span style={{ minWidth: 0, textAlign: "right", fontWeight: 600, overflowWrap: "anywhere" }}>{children}</span>
      </div>
      {description && <div style={{ fontSize: 11, color: MUTED, marginTop: 3, lineHeight: 1.4 }}>{description}</div>}
    </div>
  );
}
