import {
  Battery,
  Bluetooth,
  Gauge,
  Layers,
  Lightbulb,
  LockOpen,
  Palette,
  RefreshCw,
  Sun,
  Usb,
  Waypoints,
} from "lucide-react";
import { HidUsageLabel } from "./HidUsageLabel";

/** Crisp, license-free inline SVG badge for 2.4 GHz RF dongle mode. */
export const Rf24gBadge = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 36 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-[32px] h-[20px] shrink-0 ${className}`}
    role="img"
    aria-label="2.4G"
  >
    <rect
      x="1"
      y="1"
      width="34"
      height="20"
      rx="5"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <text
      x="18"
      y="14.5"
      textAnchor="middle"
      fill="currentColor"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="Inter, system-ui, sans-serif"
      letterSpacing="-0.3"
    >
      2.4G
    </text>
  </svg>
);

const IconStack = ({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label?: string;
}) => (
  <span className="flex flex-col items-center justify-center leading-none gap-0.5 pt-1">
    {icon}
    {label && (
      <span className="text-[8px] font-semibold tracking-tight opacity-90 leading-none">
        {label}
      </span>
    )}
  </span>
);

export interface BehaviorKeyContentProps {
  behaviorDisplayName?: string;
  param1: number;
  param2: number;
}

export const BehaviorKeyContent = ({
  behaviorDisplayName,
  param1,
  param2,
}: BehaviorKeyContentProps) => {
  const iconClass = "w-3.5 h-3.5 stroke-[2] shrink-0";
  const singleIconClass = "w-4 h-4 stroke-[2] shrink-0";

  switch (behaviorDisplayName) {
    case "2.4 GHz Dongle / Pair":
      return (
        <span className="flex items-center justify-center pt-1">
          <Rf24gBadge />
        </span>
      );

    case "BLE Profile + Output":
      return (
        <IconStack
          icon={<Bluetooth className={iconClass} aria-hidden="true" />}
          label={`${param1 + 1}`}
        />
      );

    case "Bluetooth": {
      let label = `${param1}`;
      if (param1 === 0) label = "CLR";
      else if (param1 === 1) label = "NXT";
      else if (param1 === 2) label = "PRV";
      else if (param1 === 3) label = `${param2 + 1}`;
      else if (param1 === 4) label = "CLR*";
      return (
        <IconStack
          icon={<Bluetooth className={iconClass} aria-hidden="true" />}
          label={label}
        />
      );
    }

    case "Output Selection": {
      if (param1 === 1) {
        return (
          <IconStack
            icon={<Usb className={iconClass} aria-hidden="true" />}
            label="USB"
          />
        );
      }
      if (param1 === 2) {
        return (
          <IconStack
            icon={<Bluetooth className={iconClass} aria-hidden="true" />}
            label="BLE"
          />
        );
      }
      if (param1 === 3) {
        return (
          <span className="flex items-center justify-center pt-1">
            <Rf24gBadge />
          </span>
        );
      }
      return (
        <IconStack
          icon={<RefreshCw className={iconClass} aria-hidden="true" />}
          label="OUT"
        />
      );
    }

    case "RGB & Battery": {
      switch (param1) {
        case 0:
          return (
            <IconStack
              icon={<Lightbulb className={iconClass} aria-hidden="true" />}
              label="TOG"
            />
          );
        case 1:
          return (
            <IconStack
              icon={<Palette className={iconClass} aria-hidden="true" />}
              label="EFF"
            />
          );
        case 2:
          return (
            <IconStack
              icon={<Palette className={iconClass} aria-hidden="true" />}
              label="H+"
            />
          );
        case 3:
          return (
            <IconStack
              icon={<Palette className={iconClass} aria-hidden="true" />}
              label="H-"
            />
          );
        case 4:
          return (
            <IconStack
              icon={<Sun className={iconClass} aria-hidden="true" />}
              label="B+"
            />
          );
        case 5:
          return (
            <IconStack
              icon={<Sun className={iconClass} aria-hidden="true" />}
              label="B-"
            />
          );
        case 6:
          return (
            <IconStack
              icon={<Gauge className={iconClass} aria-hidden="true" />}
              label="S+"
            />
          );
        case 7:
          return (
            <IconStack
              icon={<Gauge className={iconClass} aria-hidden="true" />}
              label="S-"
            />
          );
        case 8:
          return (
            <IconStack
              icon={<Battery className={iconClass} aria-hidden="true" />}
              label="BAT"
            />
          );
        default:
          return (
            <IconStack
              icon={<Lightbulb className={iconClass} aria-hidden="true" />}
              label={`${param1}`}
            />
          );
      }
    }

    case "Matter Switch":
      return (
        <IconStack
          icon={<Waypoints className={iconClass} aria-hidden="true" />}
          label={param1 === 0 ? "TOG" : `${param1}`}
        />
      );

    case "Studio Unlock":
      return (
        <span className="flex items-center justify-center pt-1">
          <LockOpen className={singleIconClass} aria-label="Studio Unlock" />
        </span>
      );

    case "Transparent":
      return <span className="text-[14px] opacity-40 leading-none">▽</span>;

    case "None":
      return <span className="text-[11px] opacity-30 leading-none">—</span>;

    case "Momentary Layer":
    case "Toggle Layer":
    case "To Layer":
    case "Sticky Layer":
      return (
        <IconStack
          icon={<Layers className={iconClass} aria-hidden="true" />}
          label={`L${param1}`}
        />
      );

    case "Layer-Tap":
      return (
        <span className="flex flex-col items-center justify-center leading-none gap-0.5 w-full h-full px-0.5 py-1 select-none">
          <span className="inline-flex items-center gap-0.5 text-[7.5px] font-semibold opacity-70 leading-none">
            <Layers className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
            <span>L{param1}</span>
          </span>
          <span className="w-5 border-t border-current opacity-20" />
          <span className="text-[10px] font-medium leading-none flex items-center justify-center max-w-full overflow-hidden">
            <HidUsageLabel hid_usage={param2} />
          </span>
        </span>
      );

    case "Mod-Tap":
      return (
        <span className="flex flex-col items-center justify-center leading-none gap-0.5 w-full h-full px-0.5 py-1 select-none">
          <span className="text-[7.5px] font-semibold opacity-70 leading-none flex items-center justify-center max-w-full overflow-hidden">
            <HidUsageLabel hid_usage={param1} />
          </span>
          <span className="w-5 border-t border-current opacity-20" />
          <span className="text-[10px] font-medium leading-none flex items-center justify-center max-w-full overflow-hidden">
            <HidUsageLabel hid_usage={param2} />
          </span>
        </span>
      );

    case "OS Key":
      return <HidUsageLabel hid_usage={param1} />;

    default:
      return <HidUsageLabel hid_usage={param1} />;
  }
};
