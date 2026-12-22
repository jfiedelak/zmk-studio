import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Key } from "./Key";
import { BehaviorKeyContent } from "./BehaviorIcons";
import { KeycapLayoutContext } from "./KeycapLayoutContext";
import {
  KEYCAP_LAYOUTS,
  KEYCAP_LAYOUT_IDS,
  KeycapLayoutId,
} from "./keycap-layouts";
import { hid_usage_from_page_and_id } from "../hid-usages";

const DEMO_KEYS = [
  { header: "Studio Unlock", name: "Studio Unlock", p1: 0, p2: 0 },
  { header: "BLE Profile + Output", name: "BLE Profile + Output", p1: 0, p2: 0 },
  { header: "BLE Profile + Output", name: "BLE Profile + Output", p1: 1, p2: 0 },
  { header: "BLE Profile + Output", name: "BLE Profile + Output", p1: 2, p2: 0 },
  { header: "2.4 GHz Dongle / Pair", name: "2.4 GHz Dongle / Pair", p1: 0, p2: 0 },
  { header: "Bluetooth", name: "Bluetooth", p1: 0, p2: 0 },
  { header: "Output Selection", name: "Output Selection", p1: 0, p2: 0 },
  { header: "Output Selection", name: "Output Selection", p1: 1, p2: 0 },
  { header: "Output Selection", name: "Output Selection", p1: 2, p2: 0 },
  { header: "Output Selection", name: "Output Selection", p1: 3, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 0, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 1, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 2, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 4, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 5, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 6, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 7, p2: 0 },
  { header: "RGB & Battery", name: "RGB & Battery", p1: 8, p2: 0 },
  { header: "Matter Switch", name: "Matter Switch", p1: 0, p2: 0 },
  { header: "Matter Switch", name: "Matter Switch", p1: 1, p2: 0 },
  { header: "Matter Switch", name: "Matter Switch", p1: 12, p2: 0 },
  { header: "Transparent", name: "Transparent", p1: 0, p2: 0 },
  { header: "Momentary Layer", name: "Momentary Layer", p1: 1, p2: 0 },
];

const DEMO_HID_KEYS = [
  hid_usage_from_page_and_id(7, 28), // Y / Z
  hid_usage_from_page_and_id(7, 29), // Z / Y
  hid_usage_from_page_and_id(7, 45), // - / ß
  hid_usage_from_page_and_id(7, 46), // = / ´
  hid_usage_from_page_and_id(7, 47), // [ / Ü
  hid_usage_from_page_and_id(7, 48), // ] / +
  hid_usage_from_page_and_id(7, 50), // NUHS / #
  hid_usage_from_page_and_id(7, 51), // ; / Ö
  hid_usage_from_page_and_id(7, 52), // ' / Ä
  hid_usage_from_page_and_id(7, 53), // ` / ^
  hid_usage_from_page_and_id(7, 100), // NUBS / < >
  hid_usage_from_page_and_id(7, 227), // LGUI
  hid_usage_from_page_and_id(7, 230), // RAlt / AltGr
  hid_usage_from_page_and_id(7, 82), // Up
  hid_usage_from_page_and_id(7, 80), // Left
  hid_usage_from_page_and_id(7, 81), // Down
  hid_usage_from_page_and_id(7, 79), // Right
  hid_usage_from_page_and_id(12, 182), // Prev
  hid_usage_from_page_and_id(12, 205), // Play
  hid_usage_from_page_and_id(12, 181), // Next
  hid_usage_from_page_and_id(12, 226), // Mute
  hid_usage_from_page_and_id(12, 234), // Vol-
  hid_usage_from_page_and_id(12, 233), // Vol+
];

const DEMO_CONTACT_KEYS = [
  hid_usage_from_page_and_id(12, 394), // AL Email Reader
  hid_usage_from_page_and_id(12, 397), // AL Contacts/Address Book
  hid_usage_from_page_and_id(12, 398), // AL Calendar/Schedule
  hid_usage_from_page_and_id(12, 402), // AL Calculator
  hid_usage_from_page_and_id(12, 406), // AL Internet Browser
  hid_usage_from_page_and_id(12, 547), // AC Home
  hid_usage_from_page_and_id(12, 548), // AC Back
  hid_usage_from_page_and_id(12, 549), // AC Forward
  hid_usage_from_page_and_id(12, 551), // AC Refresh
  hid_usage_from_page_and_id(12, 1280), // Contact Edited
  hid_usage_from_page_and_id(12, 1281), // Contact Added
  hid_usage_from_page_and_id(12, 1285), // Contact First Name
  hid_usage_from_page_and_id(12, 1286), // Contact Last Name
  hid_usage_from_page_and_id(12, 1288), // Contact Phone Personal
  hid_usage_from_page_and_id(12, 1289), // Contact Phone Business
  hid_usage_from_page_and_id(12, 1290), // Contact Phone Mobile
  hid_usage_from_page_and_id(12, 1292), // Contact Phone Fax
  hid_usage_from_page_and_id(12, 1294), // Contact Email Personal
  hid_usage_from_page_and_id(12, 1295), // Contact Email Business
  hid_usage_from_page_and_id(12, 1297), // Contact Email Main
  hid_usage_from_page_and_id(12, 1298), // Contact Speed Dial
];

const Showcase = () => {
  const [layout, setLayout] = useState<KeycapLayoutId>("de");
  return (
    <KeycapLayoutContext.Provider value={layout}>
      <div className="p-4 bg-base-300 text-base-content flex flex-col gap-4 min-w-[600px]">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium">Keycap Layout:</span>
          {KEYCAP_LAYOUT_IDS.map((id) => (
            <button
              key={id}
              className={`px-2 py-1 rounded text-[12px] ${
                layout === id
                  ? "bg-primary text-primary-content"
                  : "bg-base-100 hover:bg-base-200"
              }`}
              onClick={() => setLayout(id)}
            >
              {KEYCAP_LAYOUTS[id].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {DEMO_KEYS.map((k, i) => (
            <Key
              key={i}
              width={1}
              height={1}
              oneU={48}
              header={k.header}
              selected={i === 4}
            >
              <BehaviorKeyContent
                behaviorDisplayName={k.name}
                param1={k.p1}
                param2={k.p2}
              />
            </Key>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {DEMO_HID_KEYS.map((u, i) => (
            <Key key={i} width={1} height={1} oneU={48} header="Key Press">
              <BehaviorKeyContent
                behaviorDisplayName="Key Press"
                param1={u}
                param2={0}
              />
            </Key>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {DEMO_CONTACT_KEYS.map((u, i) => (
            <Key key={i} width={1} height={1} oneU={48} header="Key Press">
              <BehaviorKeyContent
                behaviorDisplayName="Key Press"
                param1={u}
                param2={0}
              />
            </Key>
          ))}
        </div>
        <div className="relative h-[96px] w-[140px]">
          <div className="absolute left-0 top-0">
            <Key width={1} height={1} oneU={48} header="Key Press">
              <BehaviorKeyContent
                behaviorDisplayName="Key Press"
                param1={hid_usage_from_page_and_id(7, 48)}
                param2={0}
              />
            </Key>
          </div>
          <div className="absolute left-[10px] top-[48px]">
            <Key width={1} height={1} oneU={48} header="Key Press">
              <BehaviorKeyContent
                behaviorDisplayName="Key Press"
                param1={hid_usage_from_page_and_id(7, 50)}
                param2={0}
              />
            </Key>
          </div>
          <div className="absolute left-[58px] top-0">
            <Key
              width={1.4}
              height={2}
              oneU={48}
              header="Key Press"
              isoNotchLeft={0.2}
            >
              <BehaviorKeyContent
                behaviorDisplayName="Key Press"
                param1={hid_usage_from_page_and_id(7, 40)}
                param2={0}
              />
            </Key>
          </div>
        </div>
      </div>
    </KeycapLayoutContext.Provider>
  );
};

const meta = {
  title: "Keyboard/CustomIconsAndLayouts",
  component: Showcase,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Showcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
