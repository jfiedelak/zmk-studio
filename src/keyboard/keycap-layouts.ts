export type KeycapLayoutId =
  | "us"
  | "us-mac"
  | "de"
  | "de-mac"
  | "uk"
  | "fr"
  | "es"
  | "nordic";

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
  physicalForm: "ansi" | "iso";
  description: string;
  /** Visual-only overrides keyed by HID usage page (7 = Keyboard) -> usage ID. */
  overrides: Record<number, Record<number, KeycapLayoutLabelOverride>>;
}

export const KEYCAP_LAYOUT_IDS: KeycapLayoutId[] = [
  "us",
  "us-mac",
  "de",
  "de-mac",
  "uk",
  "fr",
  "es",
  "nordic",
];

export function isKeycapLayoutId(value: string): value is KeycapLayoutId {
  return (KEYCAP_LAYOUT_IDS as string[]).includes(value);
}

export function deserializeKeycapLayout(value: string): KeycapLayoutId {
  return isKeycapLayoutId(value) ? value : "us";
}

const MAC_COMMON_MODIFIERS: Record<number, KeycapLayoutLabelOverride> = {
  40: { short: "↵", med: "Return", long: "Return" },
  42: { short: "⌫", med: "Delete", long: "Delete" },
  76: { short: "⌦", med: "Fwd Del", long: "Forward Delete" },
  224: { short: "⌃", med: "Ctrl", long: "Control" },
  226: { short: "⌥", med: "Opt", long: "Option" },
  227: { short: "⌘", med: "Cmd", long: "Command" },
  228: { short: "⌃", med: "R Ctrl", long: "Right Control" },
  230: { short: "⌥", med: "R Opt", long: "Right Option" },
  231: { short: "⌘", med: "R Cmd", long: "Right Command" },
};

const WIN_ISO_MODIFIERS: Record<number, KeycapLayoutLabelOverride> = {
  227: { short: "Win", med: "L Win", long: "Left Win" },
  230: { short: "AltGr", med: "AltGr", long: "AltGr" },
  231: { short: "Win", med: "R Win", long: "Right Win" },
};

const US_MAC_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...MAC_COMMON_MODIFIERS,
    30: { short: "1", shift: "!" },
    31: { short: "2", shift: "@" },
    32: { short: "3", shift: "#" },
    33: { short: "4", shift: "$" },
    34: { short: "5", shift: "%" },
    35: { short: "6", shift: "^" },
    36: { short: "7", shift: "&" },
    37: { short: "8", shift: "*" },
    38: { short: "9", shift: "(" },
    39: { short: "0", shift: ")" },
    45: { short: "-", shift: "_" },
    46: { short: "=", shift: "+" },
    47: { short: "[", shift: "{" },
    48: { short: "]", shift: "}" },
    49: { short: "\\", shift: "|" },
    51: { short: ";", shift: ":" },
    52: { short: "'", shift: '"' },
    53: { short: "`", shift: "~" },
    54: { short: ",", shift: "<" },
    55: { short: ".", shift: ">" },
    56: { short: "/", shift: "?" },
  },
};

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
    ...WIN_ISO_MODIFIERS,
  },
};

const DE_MAC_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...DE_COMMON_KEYBOARD,
    ...MAC_COMMON_MODIFIERS,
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
  },
};

const UK_ISO_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...WIN_ISO_MODIFIERS,
    30: { short: "1", shift: "!" },
    31: { short: "2", shift: '"' },
    32: { short: "3", shift: "£" },
    33: { short: "4", shift: "$", alt: "€" },
    34: { short: "5", shift: "%" },
    35: { short: "6", shift: "^" },
    36: { short: "7", shift: "&" },
    37: { short: "8", shift: "*" },
    38: { short: "9", shift: "(" },
    39: { short: "0", shift: ")" },
    45: { short: "-", shift: "_" },
    46: { short: "=", shift: "+" },
    47: { short: "[", shift: "{" },
    48: { short: "]", shift: "}" },
    49: { short: "#", shift: "~", med: "# ~", long: "Hash / Tilde (UK)" },
    50: { short: "#", shift: "~", med: "# ~", long: "Non-US # ~ (UK)" },
    51: { short: ";", shift: ":" },
    52: { short: "'", shift: "@", med: "' @", long: "Apostrophe / @ (UK)" },
    53: { short: "`", shift: "¬", alt: "¦", med: "` ¬", long: "Grave / Not (UK)" },
    54: { short: ",", shift: "<" },
    55: { short: ".", shift: ">" },
    56: { short: "/", shift: "?" },
    100: { short: "\\", shift: "|", med: "\\ |", long: "Non-US \\ | (UK)" },
  },
};

const FR_AZERTY_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...WIN_ISO_MODIFIERS,
    // AZERTY letter swaps
    4: { short: "Q", long: "Q (FR)" },
    20: { short: "A", long: "A (FR)" },
    26: { short: "Z", long: "Z (FR)" },
    29: { short: "W", long: "W (FR)" },
    51: { short: "M", long: "M (FR)" },
    16: { short: ",", shift: "?", med: ", ?", long: "Comma / ? (FR)" },
    8: { short: "E", alt: "€" },
    // Number row
    30: { short: "&", shift: "1" },
    31: { short: "é", shift: "2", alt: "~" },
    32: { short: '"', shift: "3", alt: "#" },
    33: { short: "'", shift: "4", alt: "{" },
    34: { short: "(", shift: "5", alt: "[" },
    35: { short: "-", shift: "6", alt: "|" },
    36: { short: "è", shift: "7", alt: "`" },
    37: { short: "_", shift: "8", alt: "\\" },
    38: { short: "ç", shift: "9", alt: "^" },
    39: { short: "à", shift: "0", alt: "@" },
    // Punctuation
    45: { short: ")", shift: "°", alt: "]" },
    46: { short: "=", shift: "+", alt: "}" },
    47: { short: "^", shift: "¨" },
    48: { short: "$", shift: "£", alt: "¤" },
    49: { short: "*", shift: "µ" },
    50: { short: "*", shift: "µ" },
    52: { short: "ù", shift: "%" },
    53: { short: "²" },
    54: { short: ";", shift: "." },
    55: { short: ":", shift: "/" },
    56: { short: "!", shift: "§" },
    100: { short: "<", shift: ">" },
  },
};

const ES_ISO_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...WIN_ISO_MODIFIERS,
    30: { short: "1", shift: "!", alt: "|" },
    31: { short: "2", shift: '"', alt: "@" },
    32: { short: "3", shift: "·", alt: "#" },
    33: { short: "4", shift: "$", alt: "~" },
    34: { short: "5", shift: "%", alt: "€" },
    35: { short: "6", shift: "&", alt: "¬" },
    36: { short: "7", shift: "/" },
    37: { short: "8", shift: "(" },
    38: { short: "9", shift: ")" },
    39: { short: "0", shift: "=" },
    45: { short: "'", shift: "?" },
    46: { short: "¡", shift: "¿" },
    47: { short: "`", shift: "^", alt: "[" },
    48: { short: "+", shift: "*", alt: "]" },
    49: { short: "ç", shift: "Ç", alt: "}" },
    50: { short: "ç", shift: "Ç", alt: "}" },
    51: { short: "Ñ", long: "Ñ (ES)" },
    52: { short: "´", shift: "¨", alt: "{" },
    53: { short: "º", shift: "ª", alt: "\\" },
    54: { short: ",", shift: ";" },
    55: { short: ".", shift: ":" },
    56: { short: "-", shift: "_" },
    100: { short: "<", shift: ">" },
    8: { short: "E", alt: "€" },
  },
};

const NORDIC_ISO_OVERRIDES: Record<number, Record<number, KeycapLayoutLabelOverride>> = {
  7: {
    ...WIN_ISO_MODIFIERS,
    30: { short: "1", shift: "!" },
    31: { short: "2", shift: '"', alt: "@" },
    32: { short: "3", shift: "#", alt: "£" },
    33: { short: "4", shift: "¤", alt: "$" },
    34: { short: "5", shift: "%", alt: "€" },
    35: { short: "6", shift: "&" },
    36: { short: "7", shift: "/", alt: "{" },
    37: { short: "8", shift: "(", alt: "[" },
    38: { short: "9", shift: ")", alt: "]" },
    39: { short: "0", shift: "=", alt: "}" },
    45: { short: "+", shift: "?", alt: "\\" },
    46: { short: "´", shift: "`" },
    47: { short: "Å", long: "Å (Nordic)" },
    48: { short: "¨", shift: "^", alt: "~" },
    49: { short: "'", shift: "*" },
    50: { short: "'", shift: "*" },
    51: { short: "Ö", alt: "Ø", med: "Ö/Ø", long: "Ö / Ø (Nordic)" },
    52: { short: "Ä", alt: "Æ", med: "Ä/Æ", long: "Ä / Æ (Nordic)" },
    53: { short: "§", shift: "½" },
    54: { short: ",", shift: ";" },
    55: { short: ".", shift: ":" },
    56: { short: "-", shift: "_" },
    100: { short: "<", shift: ">", alt: "|" },
    8: { short: "E", alt: "€" },
    16: { short: "M", alt: "µ" },
  },
};

export const KEYCAP_LAYOUTS: Record<KeycapLayoutId, KeycapLayoutDefinition> = {
  us: {
    id: "us",
    label: "US (ANSI)",
    shortLabel: "US",
    physicalForm: "ansi",
    description: "Unmodified HID usage labels (US ANSI)",
    overrides: {},
  },
  "us-mac": {
    id: "us-mac",
    label: "US (macOS)",
    shortLabel: "US Mac",
    physicalForm: "ansi",
    description: "US ANSI with macOS modifiers (⌃ ⌥ ⌘ ↵ ⌫)",
    overrides: US_MAC_OVERRIDES,
  },
  de: {
    id: "de",
    label: "Deutsch (ISO-DE)",
    shortLabel: "DE",
    physicalForm: "iso",
    description: "German ISO-DE visual keycap overlay (Windows / Linux)",
    overrides: DE_WIN_OVERRIDES,
  },
  "de-mac": {
    id: "de-mac",
    label: "Deutsch (macOS)",
    shortLabel: "DE Mac",
    physicalForm: "iso",
    description: "German macOS visual keycap overlay (Option / Command)",
    overrides: DE_MAC_OVERRIDES,
  },
  uk: {
    id: "uk",
    label: "UK (ISO-GB)",
    shortLabel: "UK",
    physicalForm: "iso",
    description: "British ISO-GB visual keycap overlay (£, #, ~, @)",
    overrides: UK_ISO_OVERRIDES,
  },
  fr: {
    id: "fr",
    label: "Français (AZERTY)",
    shortLabel: "FR",
    physicalForm: "iso",
    description: "French ISO AZERTY visual keycap overlay",
    overrides: FR_AZERTY_OVERRIDES,
  },
  es: {
    id: "es",
    label: "Español (ISO-ES)",
    shortLabel: "ES",
    physicalForm: "iso",
    description: "Spanish ISO visual keycap overlay (Ñ, ¿, ¡, Ç)",
    overrides: ES_ISO_OVERRIDES,
  },
  nordic: {
    id: "nordic",
    label: "Nordic (ISO)",
    shortLabel: "NO/SE",
    physicalForm: "iso",
    description: "Nordic ISO visual keycap overlay (Å, Ö/Ø, Ä/Æ)",
    overrides: NORDIC_ISO_OVERRIDES,
  },
};

export function getKeycapLayoutOverride(
  layoutId: KeycapLayoutId,
  page: number,
  id: number
): KeycapLayoutLabelOverride | undefined {
  return KEYCAP_LAYOUTS[layoutId]?.overrides[page]?.[id];
}
