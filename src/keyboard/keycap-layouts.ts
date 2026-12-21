export type KeycapLayoutId = "us" | "de" | "de-mac";

export interface KeycapLayoutLabelOverride {
  short: string;
  shift?: string;
  alt?: string;
  med?: string;
  long?: string;
}

export interface KeycapLayoutDefinition {
  id: KeycapLayoutId;
  label: string;
  shortLabel: string;
  description: string;
  /** Visual-only overrides keyed by HID usage page (7 = Keyboard) -> usage ID. */
  overrides: Record<number, Record<number, KeycapLayoutLabelOverride>>;
}

export const KEYCAP_LAYOUT_IDS: KeycapLayoutId[] = ["us", "de", "de-mac"];

export function isKeycapLayoutId(value: string): value is KeycapLayoutId {
  return (KEYCAP_LAYOUT_IDS as string[]).includes(value);
}

export function deserializeKeycapLayout(value: string): KeycapLayoutId {
  return isKeycapLayoutId(value) ? value : "us";
}

const DE_COMMON_KEYBOARD: Record<number, KeycapLayoutLabelOverride> = {
  // Y <-> Z swap
  28: { short: "Z", long: "Z (DE)" },
  29: { short: "Y", long: "Y (DE)" },
  // Number row with German shift legends
  30: { short: "1", shift: "!" },
  31: { short: "2", shift: '"', alt: "²" },
  32: { short: "3", shift: "§", alt: "³" },
  33: { short: "4", shift: "$" },
  34: { short: "5", shift: "%" },
  35: { short: "6", shift: "&" },
  36: { short: "7", shift: "/", alt: "{" },
  37: { short: "8", shift: "(", alt: "[" },
  38: { short: "9", shift: ")", alt: "]" },
  39: { short: "0", shift: "=", alt: "}" },
  // German punctuation & umlauts
  45: { short: "ß", shift: "?", alt: "\\", med: "ß ?", long: "ß ? \\" },
  46: { short: "´", shift: "`", med: "´ `", long: "Acute / Grave" },
  47: { short: "Ü", med: "Ü", long: "Ü (Umlaut U)" },
  48: { short: "+", shift: "*", alt: "~", med: "+ *", long: "+ * ~" },
  49: { short: "#", shift: "'", med: "# '", long: "Hash / Single Quote" },
  50: { short: "#", shift: "'", med: "# '", long: "Non-US # '" },
  51: { short: "Ö", med: "Ö", long: "Ö (Umlaut O)" },
  52: { short: "Ä", med: "Ä", long: "Ä (Umlaut A)" },
  53: { short: "^", shift: "°", med: "^ °", long: "Caret / Degree" },
  54: { short: ",", shift: ";", med: ", ;", long: "Comma / Semicolon" },
  55: { short: ".", shift: ":", med: ". :", long: "Period / Colon" },
  56: { short: "-", shift: "_", med: "- _", long: "Hyphen / Underscore" },
  100: { short: "<", shift: ">", alt: "|", med: "< > |", long: "Non-US < > |" },
  // AltGr legends on letters
  8: { short: "E", alt: "€" },
  16: { short: "M", alt: "µ" },
  20: { short: "Q", alt: "@" },
};

const DE_WIN_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...DE_COMMON_KEYBOARD,
    227: { short: "Win", med: "L Win", long: "Left Win" },
    230: { short: "AltGr", med: "AltGr", long: "AltGr" },
    231: { short: "Win", med: "R Win", long: "Right Win" },
  },
};

const DE_MAC_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...DE_COMMON_KEYBOARD,
    // macOS German differences
    20: { short: "Q" },
    15: { short: "L", alt: "@" },
    10: { short: "G", alt: "©" },
    31: { short: "2", shift: '"', alt: "“" },
    32: { short: "3", shift: "§", alt: "¶" },
    34: { short: "5", shift: "%", alt: "[" },
    35: { short: "6", shift: "&", alt: "]" },
    36: { short: "7", shift: "/", alt: "|" },
    37: { short: "8", shift: "(", alt: "{" },
    38: { short: "9", shift: ")", alt: "}" },
    39: { short: "0", shift: "=", alt: "≠" },
    45: { short: "ß", shift: "?", alt: "¿", med: "ß ?", long: "ß ? ¿" },
    48: { short: "+", shift: "*", alt: "±", med: "+ *", long: "+ * ±" },
    53: { short: "<", shift: ">", med: "< >", long: "< > (ISO macOS)" },
    100: { short: "^", shift: "°", med: "^ °", long: "Caret / Degree (macOS)" },
    // macOS symbols / modifier names
    40: { short: "↵", med: "Return", long: "Return" },
    42: { short: "⌫", med: "Delete", long: "Delete" },
    76: { short: "⌦", med: "Fwd Del", long: "Forward Delete" },
    224: { short: "⌃", med: "Ctrl", long: "Control" },
    226: { short: "⌥", med: "Opt", long: "Option" },
    227: { short: "⌘", med: "Cmd", long: "Command" },
    228: { short: "⌃", med: "R Ctrl", long: "Right Control" },
    230: { short: "⌥", med: "R Opt", long: "Right Option" },
    231: { short: "⌘", med: "R Cmd", long: "Right Command" },
  },
};

export const KEYCAP_LAYOUTS: Record<KeycapLayoutId, KeycapLayoutDefinition> = {
  us: {
    id: "us",
    label: "US (ANSI)",
    shortLabel: "US",
    description: "Unmodified HID usage labels (US ANSI)",
    overrides: {},
  },
  de: {
    id: "de",
    label: "Deutsch (ISO-DE)",
    shortLabel: "DE",
    description: "German ISO-DE visual keycap overlay (Windows / Linux)",
    overrides: DE_WIN_OVERRIDES,
  },
  "de-mac": {
    id: "de-mac",
    label: "Deutsch (macOS)",
    shortLabel: "DE Mac",
    description: "German macOS visual keycap overlay (Option / Command)",
    overrides: DE_MAC_OVERRIDES,
  },
};

export function getKeycapLayoutOverride(
  layoutId: KeycapLayoutId,
  page: number,
  id: number
): KeycapLayoutLabelOverride | undefined {
  return KEYCAP_LAYOUTS[layoutId]?.overrides[page]?.[id];
}
