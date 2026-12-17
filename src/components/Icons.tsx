// Icônes SVG monochromes : remplacent les emojis couleur pour coller à l'UI
// SteamOS (même passe que Steamcord v1.16.1 / BoneCast). Bootstrap Icons via
// react-icons (déjà en dép, tree-shaké) : 1em / currentColor → hérite taille et couleur.
import {
  BsActivity, BsArrowRepeat, BsChevronDown, BsCloudDownload, BsController, BsCpu, BsDeviceSsd,
  BsExclamationTriangleFill, BsFan, BsGearFill, BsGithub, BsGpuCard, BsInfoCircle,
  BsLightningCharge, BsMemory, BsMotherboard, BsSliders, BsThermometerHalf, BsUsbSymbol,
} from "react-icons/bs";

type IcProps = { size?: number | string; color?: string; style?: any };

const mk = (C: any) => (p: IcProps = {}) => (
  <C aria-hidden="true" focusable="false" size={p.size} color={p.color}
     style={{ verticalAlign: "-0.125em", flexShrink: 0, ...(p.style || {}) }} />
);

export const IcController = mk(BsController);
export const IcDownload = mk(BsCloudDownload);
export const IcGear = mk(BsGearFill);
export const IcGithub = mk(BsGithub);
export const IcLightning = mk(BsLightningCharge);
export const IcRefresh = mk(BsArrowRepeat);
export const IcThermometer = mk(BsThermometerHalf);
export const IcWarn = mk(BsExclamationTriangleFill);
export const IcActivity = mk(BsActivity);
export const IcChevron = mk(BsChevronDown);
export const IcCpu = mk(BsCpu);
export const IcFan = mk(BsFan);
export const IcGpu = mk(BsGpuCard);
export const IcInfo = mk(BsInfoCircle);
export const IcMemory = mk(BsMemory);
export const IcBoard = mk(BsMotherboard);
export const IcSliders = mk(BsSliders);
export const IcStorage = mk(BsDeviceSsd);
export const IcUsb = mk(BsUsbSymbol);
