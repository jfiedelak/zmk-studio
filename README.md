# ZMK Studio (Custom Fork)

Live Web App: **[https://jfiedelak.github.io/zmk-studio/](https://jfiedelak.github.io/zmk-studio/)**

Extended fork of **[`zmkfirmware/zmk-studio`](https://github.com/zmkfirmware/zmk-studio)** (Apache-2.0), tailored for **Womier SK75 / Rainy 75 Pro** and multi-layout keyboards while remaining 100% compatible with standard ZMK Studio RPC devices.

## Enhancements

- **VIA-style Keycap Layout Overlay (visual only, persisted in `localStorage`):**
  - `US (ANSI)`, `US (macOS)`
  - `Deutsch (ISO-DE)`, `Deutsch (macOS)`
  - `UK (ISO-GB)`, `Français (AZERTY)`, `Español (ISO-ES)`, `Nordic (ISO)`
  - HID usage codes read/written over ZMK Studio RPC remain completely unchanged.
  - The Key Usage Picker displays and searches both the localized label and the original HID name.
- **Built-in Key Tester (`Key Test`):**
  - Works with any USB, Bluetooth, or 2.4 GHz keyboard — no ZMK Studio connection required (**Open Key Tester** button in the connect modal or **Keymap | Key Test** switch in the header).
  - Automatically follows the selected **Keycap Layout** including **ANSI vs. ISO physical shape** (horizontal Enter + wide Left Shift vs. L-shaped ISO Enter + `NUBS`).
  - Highlights currently held keys and tracks tested switches (`X / Y`), reset, last event details (`code`, `key`, `loc`, `keyCode`), and recent key history.
  - *Note:* `Fn` (firmware-local momentary layer key) sends no HID event; on Windows, `AltGr` reports `LCtrl` + `RAlt`.
- **Realistic L-shaped ISO Enter Key:**
  - Dynamically detected from neighboring keys (e.g. `0.20u` notch on Womier SK75 / Rainy 75, `0.25u` on standard ISO), with matching `clip-path`, light/dark fill, and crisp hover border.
- **Offline Icons & Overflow Protection (`lucide-react` + inline SVG, no external CDNs):**
  - Custom inline **`2.4G`** SVG badge (`&rf_24g`, `OUT_24G`)
  - Bluetooth profiles (`&bt`, `&bt_sel_ble`, `OUT_BLE`), USB (`OUT_USB`), Studio Unlock (`&studio_unlock`)
  - `RGB & Battery` (`&rgb`), `Matter/Thread Switch` (`&matter_btn` with trademark-free `Waypoints` icon), arrows & media keys
  - Category icons for **Consumer / App Launch / App Control / Contact** usages (`Mail`, `Phone`, `Smartphone`, `Printer`, `Calculator`, `Calendar`, `Home`, `Search`, etc.) with prefix stripping, 2-line clamping inside 1u keys, and full HID names in hover tooltips.

## Local Development

```bash
npm ci
npm run dev       # Vite dev server
npm run storybook # Component & icon showcase on port 6006
npm run build     # TypeScript check + production build in dist/
```

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE) from upstream `zmkfirmware/zmk-studio`.
