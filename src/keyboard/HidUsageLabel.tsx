import {
  hid_usage_get_labels,
  hid_usage_page_and_id_from_usage,
} from "../hid-usages";
import { useKeycapLayout } from "./KeycapLayoutContext";
import { getKeycapLayoutOverride } from "./keycap-layouts";
import { renderHidUsageVisual } from "./hid-usage-icons";

export interface HidUsageLabelProps {
  hid_usage: number;
}

function clean_label(s?: string): string {
  if (!s) return "";
  return s
    .replace(/^Keyboard /, "")
    .replace(/^Application Launch /, "")
    .replace(/^Application Control /, "")
    .replace(/^Media Select /, "")
    .replace(/^AL /, "")
    .replace(/^AC /, "")
    .replace(/^Consumer /, "");
}

export const HidUsageLabel = ({ hid_usage }: HidUsageLabelProps) => {
  const keycapLayout = useKeycapLayout();
  const [rawPage, id] = hid_usage_page_and_id_from_usage(hid_usage);

  // TODO: Do something with implicit mods!
  const page = rawPage & 0xff;

  const labels = hid_usage_get_labels(page, id);
  const fullName = labels.long || labels.med || labels.short || "";

  const visual = renderHidUsageVisual(page, id, fullName);
  if (visual) {
    return visual;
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
        className="text-[12px] font-medium leading-none select-none max-w-full px-0.5 truncate"
        aria-label={override.long || override.med || override.short}
        title={override.long || override.med || override.short}
      >
        {override.short}
      </span>
    );
  }

  const shortText = clean_label(labels.short);
  // Prevent long unmapped HID names from overflowing 1u keycap borders.
  if (shortText.length > 5) {
    return (
      <span
        key={keycapLayout}
        className="text-[8px] leading-[1.08] font-medium text-center max-w-full px-0.5 overflow-hidden break-words line-clamp-2 select-none"
        title={fullName}
        aria-label={fullName}
      >
        {shortText}
      </span>
    );
  }

  return (
    <span
      key={keycapLayout}
      className="max-w-full px-0.5 truncate @[10em]:before:content-[attr(data-long-content)] @[6em]:before:content-[attr(data-med-content)] before:content-[attr(aria-label)]"
      title={fullName}
      aria-label={shortText}
      data-med-content={clean_label(labels.med || labels.short)}
      data-long-content={clean_label(labels.long || labels.med || labels.short)}
    />
  );
};
