// Shared visual kit — same design language as the SkullKey / BC250-Toolkit
// plugins: focusable controls with a white halo + colored glow + a slight
// scale on gamepad focus, one accent color per section. Keeping every
// control on this kit makes our plugins read as one family.
import { DialogButton } from "@decky/ui";
import { useState } from "react";

const Btn = DialogButton as any;

// Accent principal du Toolkit.
export const ACCENT = "#5865f2";

// The Steam DialogButton's native focus paints a light background + dark text
// → our forced-white text becomes unreadable. Every control drives its own
// focus instead: white ring + colored glow + a slight pop. `focusHalo` is the
// single source of truth for that look, spread into a control's style.
export function focusHalo(color: string, focused: boolean, scale = 1.02) {
  const c = color || ACCENT;
  return {
    boxShadow: focused ? `0 0 0 2px #fff, 0 0 8px 1px ${c}` : "none",
    transform: focused ? `scale(${scale})` : "scale(1)",
    transition: "box-shadow .08s ease, transform .08s ease",
    // position:relative makes zIndex effective so a focused control (and its
    // glow) lifts above tightly-packed flex siblings instead of being overpainted.
    position: "relative" as const,
    zIndex: focused ? 1 : 0,
  };
}

// Fonds pleins assez foncés pour un texte blanc lisible (contraste ≥ 4,5:1).
const FILL: Record<string, string> = {
  "#67a3ff": "#2f6fd6", "#4caf50": "#2b7f30", "#23a55a": "#1b7f45", "#ff9800": "#a85f00", "#f44336": "#c9302c",
};
export const fill = (c: string) => FILL[c] || c;

// Clickable card: colored background when active, white halo + colored glow on
// gamepad focus. Mirrors SkullKey's CardBtn.
export function CardBtn({ active, focused, color, disabled, center, big, onClick, onFocus, onBlur, children }: any) {
  const c = fill(color || ACCENT);
  return (
    <Btn
      disabled={disabled}
      onClick={onClick}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        display: "flex", alignItems: "center", justifyContent: center ? "center" : "flex-start",
        gap: 8, width: "100%", minWidth: 0,
        padding: big ? "12px 14px" : "9px 11px", margin: 0, minHeight: 0, boxSizing: "border-box",
        borderRadius: 8, color: "#fff", fontSize: big ? 14 : 12.5, fontWeight: active ? 700 : 600, height: "auto", lineHeight: 1.3,
        background: active ? c : "rgba(255,255,255,0.08)",
        border: active ? "1px solid " + c : "1px solid rgba(255,255,255,0.1)",
        opacity: disabled ? 0.5 : 1,
        ...focusHalo(c, focused),
      }}
    >
      {children}
    </Btn>
  );
}

// Self-focused CardBtn for isolated actions (owns its focus state).
export function ActionCard({ color, active, disabled, center, big, onClick, children }: any) {
  const [focused, setFocused] = useState(false);
  return (
    <CardBtn
      color={color}
      active={active}
      disabled={disabled}
      focused={focused}
      center={center !== false}
      big={big}
      onClick={onClick}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {children}
    </CardBtn>
  );
}
