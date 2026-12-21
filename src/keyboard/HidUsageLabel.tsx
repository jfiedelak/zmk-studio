import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Play,
  SkipBack,
  SkipForward,
  Sun,
  SunDim,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  hid_usage_get_labels,
  hid_usage_page_and_id_from_usage,
} from "../hid-usages";
import { useKeycapLayout } from "./KeycapLayoutContext";
import { getKeycapLayoutOverride } from "./keycap-layouts";

export interface HidUsageLabelProps {
  hid_usage: number;
}

function remove_prefix(s?: string) {
  return s?.replace(/^Keyboard /, "");
}

function renderUsageIcon(page: number, id: number) {
  const cls = "w-4 h-4 stroke-[2] shrink-0";
  if (page === 7) {
    switch (id) {
      case 79:
        return <ArrowRight className={cls} aria-label="Right Arrow" />;
      case 80:
        return <ArrowLeft className={cls} aria-label="Left Arrow" />;
      case 81:
        return <ArrowDown className={cls} aria-label="Down Arrow" />;
      case 82:
        return <ArrowUp className={cls} aria-label="Up Arrow" />;
      default:
        return null;
    }
  }
  if (page === 12) {
    switch (id) {
      case 111:
        return <Sun className={cls} aria-label="Brightness Up" />;
      case 112:
        return <SunDim className={cls} aria-label="Brightness Down" />;
      case 181:
        return <SkipForward className={cls} aria-label="Next Track" />;
      case 182:
        return <SkipBack className={cls} aria-label="Previous Track" />;
      case 205:
        return <Play className={cls} aria-label="Play / Pause" />;
      case 226:
        return <VolumeX className={cls} aria-label="Mute" />;
      case 233:
        return <Volume2 className={cls} aria-label="Volume Up" />;
      case 234:
        return <Volume1 className={cls} aria-label="Volume Down" />;
      default:
        return null;
    }
  }
  return null;
}

export const HidUsageLabel = ({ hid_usage }: HidUsageLabelProps) => {
  const keycapLayout = useKeycapLayout();
  const [rawPage, id] = hid_usage_page_and_id_from_usage(hid_usage);

  // TODO: Do something with implicit mods!
  const page = rawPage & 0xff;

  const icon = renderUsageIcon(page, id);
  if (icon) {
    return icon;
  }

  const override = getKeycapLayoutOverride(keycapLayout, page, id);
  if (override) {
    if (override.shift || override.alt) {
      return (
        <span
          key={keycapLayout}
          className="relative flex flex-col items-center justify-center w-full h-full px-1 leading-none select-none"
          aria-label={override.long || override.med || override.short}
          title={override.long || override.med || override.short}
        >
          {override.shift && (
            <span className="text-[8px] opacity-55 self-start leading-none mt-1">
              {override.shift}
            </span>
          )}
          <span className="text-[12px] font-medium leading-none my-auto">
            {override.short}
          </span>
          {override.alt && (
            <span className="text-[7px] opacity-55 self-end leading-none mb-0.5">
              {override.alt}
            </span>
          )}
        </span>
      );
    }

    return (
      <span
        key={keycapLayout}
        className="text-[12px] font-medium leading-none select-none"
        aria-label={override.long || override.med || override.short}
        title={override.long || override.med || override.short}
      >
        {override.short}
      </span>
    );
  }

  const labels = hid_usage_get_labels(page, id);

  return (
    <span
      key={keycapLayout}
      className="@[10em]:before:content-[attr(data-long-content)] @[6em]:before:content-[attr(data-med-content)] before:content-[attr(aria-label)]"
      aria-label={remove_prefix(labels.short)}
      data-med-content={remove_prefix(labels.med || labels.short)}
      data-long-content={remove_prefix(
        labels.long || labels.med || labels.short
      )}
    />
  );
};
