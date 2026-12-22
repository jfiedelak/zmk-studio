import {
  Button,
  Checkbox,
  CheckboxGroup,
  Collection,
  ComboBox,
  Header,
  Input,
  Key,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Section,
} from "react-aria-components";
import {
  hid_usage_from_page_and_id,
  hid_usage_page_get_ids,
} from "../hid-usages";
import { useCallback, useMemo, useState } from "react";
import { ChevronDown, Grid2X2, List, Search } from "lucide-react";
import { useKeycapLayout } from "../keyboard/KeycapLayoutContext";
import {
  KEYCAP_LAYOUTS,
  getKeycapLayoutOverride,
} from "../keyboard/keycap-layouts";
import { HidUsageLabel } from "../keyboard/HidUsageLabel";

export interface HidUsagePage {
  id: number;
  min?: number;
  max?: number;
}

export interface HidUsagePickerProps {
  label?: string;
  value?: number;
  usagePages: HidUsagePage[];
  onValueChanged: (value?: number) => void;
}

type CategoryId = "basic" | "numpad" | "media" | "contact" | "extra";

const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: "basic", label: "Basic" },
  { id: "numpad", label: "Numpad" },
  { id: "media", label: "Media & Apps" },
  { id: "contact", label: "Contact" },
  { id: "extra", label: "F13+ / Other" },
];

function classifyUsage(pageId: number, usageId: number): CategoryId {
  if (pageId === 7) {
    if (
      (usageId >= 83 && usageId <= 99) ||
      usageId === 103 ||
      usageId === 133 ||
      usageId === 134 ||
      usageId === 176 ||
      usageId === 177
    ) {
      return "numpad";
    }
    if (
      (usageId >= 4 && usageId <= 82) ||
      usageId === 100 ||
      (usageId >= 224 && usageId <= 231)
    ) {
      return "basic";
    }
    return "extra";
  }
  if (pageId === 12) {
    if (usageId >= 1280 && usageId <= 1300) {
      return "contact";
    }
    return "media";
  }
  return "extra";
}

type UsageSectionProps = HidUsagePage;

const UsageSection = ({ id, min, max }: UsageSectionProps) => {
  const info = useMemo(() => hid_usage_page_get_ids(id), [id]);
  const keycapLayout = useKeycapLayout();

  const usages = useMemo(() => {
    let items = info?.UsageIds || [];
    if (max || min) {
      items = items.filter(
        (i) =>
          (i.Id <= (max || Number.MAX_SAFE_INTEGER) && i.Id >= (min || 0)) ||
          (id === 7 && i.Id >= 0xe0 && i.Id <= 0xe7)
      );
    }
    return items;
  }, [id, min, max, info]);

  return (
    <Section id={id}>
      <Header className="text-base-content/50">{info?.Name}</Header>
      <Collection items={usages}>
        {(i) => {
          const override = getKeycapLayoutOverride(keycapLayout, id, i.Id);
          const displayLabel = override
            ? [
                override.short,
                override.shift ? override.shift : null,
                override.alt ? override.alt : null,
              ]
                .filter(Boolean)
                .join(" / ")
            : null;
          const textValue = displayLabel
            ? `${displayLabel} (${i.Name})`
            : i.Name;

          return (
            <ListBoxItem
              className="rac-hover:bg-base-300 pl-3 relative rac-focus:bg-base-300 cursor-default select-none rac-selected:before:content-['✔'] before:absolute before:left-[0] before:top-[0]"
              id={hid_usage_from_page_and_id(id, i.Id)}
              textValue={textValue}
            >
              {displayLabel ? (
                <span>
                  <span className="font-medium">{displayLabel}</span>{" "}
                  <span className="opacity-60">
                    ({KEYCAP_LAYOUTS[keycapLayout].shortLabel}: {i.Name})
                  </span>
                </span>
              ) : (
                i.Name
              )}
            </ListBoxItem>
          );
        }}
      </Collection>
    </Section>
  );
};

enum Mods {
  LeftControl = 0x01,
  LeftShift = 0x02,
  LeftAlt = 0x04,
  LeftGUI = 0x08,
  RightControl = 0x10,
  RightShift = 0x20,
  RightAlt = 0x40,
  RightGUI = 0x80,
}

const mod_labels: Record<Mods, string> = {
  [Mods.LeftControl]: "L Ctrl",
  [Mods.LeftShift]: "L Shift",
  [Mods.LeftAlt]: "L Alt",
  [Mods.LeftGUI]: "L GUI",
  [Mods.RightControl]: "R Ctrl",
  [Mods.RightShift]: "R Shift",
  [Mods.RightAlt]: "R Alt",
  [Mods.RightGUI]: "R GUI",
};

const all_mods = [
  Mods.LeftControl,
  Mods.LeftShift,
  Mods.LeftAlt,
  Mods.LeftGUI,
  Mods.RightControl,
  Mods.RightShift,
  Mods.RightAlt,
  Mods.RightGUI,
];

function mods_to_flags(mods: Mods[]): number {
  return mods.reduce((a, v) => a + v, 0);
}

function mask_mods(value: number) {
  return value & ~(mods_to_flags(all_mods) << 24);
}

export const HidUsagePicker = ({
  label,
  value,
  usagePages,
  onValueChanged,
}: HidUsagePickerProps) => {
  const keycapLayout = useKeycapLayout();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [category, setCategory] = useState<CategoryId>("basic");
  const [search, setSearch] = useState("");

  const mods = useMemo(() => {
    const flags = value ? value >> 24 : 0;
    return all_mods.filter((m) => m & flags).map((m) => m.toLocaleString());
  }, [value]);

  const selectedBaseUsage = value ? mask_mods(value) : undefined;

  const selectionChanged = useCallback(
    (e: Key | null) => {
      let next = typeof e == "number" ? e : undefined;
      if (next !== undefined) {
        const modFlags = mods_to_flags(mods.map((m) => parseInt(m)));
        next = next | (modFlags << 24);
      }
      onValueChanged(next);
    },
    [onValueChanged, mods]
  );

  const modifiersChanged = useCallback(
    (m: string[]) => {
      if (!value) {
        return;
      }
      const modFlags = mods_to_flags(m.map((mod) => parseInt(mod)));
      onValueChanged(mask_mods(value) | (modFlags << 24));
    },
    [value, onValueChanged]
  );

  const allUsages = useMemo(() => {
    const list: Array<{
      usage: number;
      pageId: number;
      id: number;
      name: string;
      category: CategoryId;
    }> = [];
    for (const p of usagePages) {
      const info = hid_usage_page_get_ids(p.id);
      if (!info) continue;
      for (const u of info.UsageIds) {
        const inRange =
          (!p.max && !p.min) ||
          (u.Id <= (p.max || Number.MAX_SAFE_INTEGER) &&
            u.Id >= (p.min || 0)) ||
          (p.id === 7 && u.Id >= 0xe0 && u.Id <= 0xe7);
        if (!inRange) continue;
        list.push({
          usage: hid_usage_from_page_and_id(p.id, u.Id),
          pageId: p.id,
          id: u.Id,
          name: u.Name,
          category: classifyUsage(p.id, u.Id),
        });
      }
    }
    return list;
  }, [usagePages]);

  const filteredGridUsages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsages.filter((u) => {
      if (!q && u.category !== category) return false;
      if (!q) return true;
      const override = getKeycapLayoutOverride(keycapLayout, u.pageId, u.id);
      return (
        u.name.toLowerCase().includes(q) ||
        (override?.short && override.short.toLowerCase().includes(q)) ||
        (override?.long && override.long.toLowerCase().includes(q))
      );
    });
  }, [allUsages, category, search, keycapLayout]);

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex flex-wrap items-center gap-2 relative">
        {label && <Label id="hid-usage-picker">{label}:</Label>}

        <div className="inline-flex rounded overflow-hidden border border-base-300">
          <button
            type="button"
            title="Grid Picker"
            onClick={() => setViewMode("grid")}
            className={`px-2 py-1 inline-flex items-center gap-1 text-[11px] ${
              viewMode === "grid"
                ? "bg-primary text-primary-content"
                : "bg-base-100 hover:bg-base-300"
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" aria-hidden="true" />
            Grid
          </button>
          <button
            type="button"
            title="List Picker"
            onClick={() => setViewMode("list")}
            className={`px-2 py-1 inline-flex items-center gap-1 text-[11px] ${
              viewMode === "list"
                ? "bg-primary text-primary-content"
                : "bg-base-100 hover:bg-base-300"
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            List
          </button>
        </div>

        {viewMode === "list" && (
          <ComboBox
            selectedKey={selectedBaseUsage ?? null}
            onSelectionChange={selectionChanged}
            aria-labelledby="hid-usage-picker"
          >
            <div className="flex">
              <Input className="p-1 rounded-l text-[12px]" />
              <Button className="rounded-r bg-primary text-primary-content w-8 h-8 flex justify-center items-center">
                <ChevronDown className="size-4" />
              </Button>
            </div>
            <Popover className="w-[var(--trigger-width)] max-h-4 shadow-md text-base-content rounded border-base-content bg-base-100">
              <ListBox
                items={usagePages}
                className="block max-h-[30vh] min-h-[unset] overflow-auto p-2"
                selectionMode="single"
              >
                {({ id, min, max }) => (
                  <UsageSection id={id} min={min} max={max} />
                )}
              </ListBox>
            </Popover>
          </ComboBox>
        )}

        <CheckboxGroup
          aria-label="Implicit Modifiers"
          className="grid grid-flow-col gap-x-px auto-cols-[minmax(min-content,1fr)] content-stretch divide-x rounded-md text-[11px]"
          value={mods}
          onChange={modifiersChanged}
        >
          {all_mods.map((m) => (
            <Checkbox
              key={m}
              value={m.toLocaleString()}
              className="text-nowrap cursor-pointer grid px-2 py-1 content-center justify-center rac-selected:bg-primary border-base-100 bg-base-300 hover:bg-base-100 first:rounded-s-md last:rounded-e-md rac-selected:text-primary-content"
            >
              {mod_labels[m]}
            </Checkbox>
          ))}
        </CheckboxGroup>
      </div>

      {viewMode === "grid" && (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex flex-wrap gap-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.id);
                    setSearch("");
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    !search.trim() && category === c.id
                      ? "bg-primary text-primary-content"
                      : "bg-base-100 hover:bg-base-300"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <label className="relative flex items-center ml-auto">
              <Search
                className="w-3.5 h-3.5 absolute left-2 opacity-50 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search key…"
                className="pl-7 pr-2 py-0.5 rounded bg-base-100 text-[11px] outline-none ring-1 ring-base-300 focus:ring-primary w-40"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-1 max-h-[168px] overflow-y-auto p-1 bg-base-300/60 rounded">
            {filteredGridUsages.length === 0 ? (
              <span className="text-[11px] opacity-60 px-2 py-3">
                No matching keys found.
              </span>
            ) : (
              filteredGridUsages.map((u) => {
                const isSelected = selectedBaseUsage === u.usage;
                return (
                  <button
                    key={u.usage}
                    type="button"
                    title={u.name}
                    onClick={() => selectionChanged(u.usage)}
                    className={`w-[44px] h-[38px] rounded flex items-center justify-center text-[11px] overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary text-primary-content ring-1 ring-primary"
                        : "bg-base-100 text-base-content hover:ring-1 hover:ring-gray-300"
                    }`}
                  >
                    <HidUsageLabel hid_usage={u.usage} />
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
