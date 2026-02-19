<div align="center">

```
 ██████╗██╗  ██╗██████╗  ██████╗ ███╗   ███╗ █████╗ ██████╗ ██╗ ██████╗██╗  ██╗
██╔════╝██║  ██║██╔══██╗██╔═══██╗████╗ ████║██╔══██╗██╔══██╗██║██╔════╝██║ ██╔╝
██║     ███████║██████╔╝██║   ██║██╔████╔██║███████║██████╔╝██║██║     █████╔╝ 
██║     ██╔══██║██╔══██╗██║   ██║██║╚██╔╝██║██╔══██║██╔═══╝ ██║██║     ██╔═██╗ 
╚██████╗██║  ██║██║  ██║╚██████╔╝██║ ╚═╝ ██║██║  ██║██║     ██║╚██████╗██║  ██╗
 ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝ ╚═════╝╚═╝  ╚═╝
```

**A zero-dependency Chrome extension for professional color picking.**  
Pick any pixel on your screen. Get every color format you'll ever need. Copy. Ship.

![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-22c55e)
![Size](https://img.shields.io/badge/size-%3C%2015kb-a855f7)
![EyeDropper API](https://img.shields.io/badge/EyeDropper-API-f59e0b)
![No Dependencies](https://img.shields.io/badge/dependencies-0-64748b)

</div>

---

## Why

Every other color tool is either a bloated Electron app, a Chrome extension phoning home to some server, or a webapp that only reads colors from images you upload.

**ChromaPick** uses the native [`EyeDropper API`](https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper) — built into Chrome — to sample any pixel on your screen. No screen recording. No permissions creep. No external requests. Pure browser API.

Open it. Click. Done.

---

## Features

```
COLOR FORMATS          ANALYSIS               UTILITIES
──────────────         ─────────────          ──────────────
HEX / HEX 8-bit        WCAG AA / AAA          11-step shade scale
RGB / RGB %            Contrast vs white       Tailwind-like palette
HSL                    Contrast vs black       20-color history
HSB / HSV              Relative luminance      One-click copy (any format)
HWB                    Named color label
OKLCH                  
CMYK
Decimal
CSS Variable
CSS Filter
```

---

## Install

### From source (takes 30 seconds)

```bash
git clone https://github.com/YOUR_USERNAME/chromapick.git
```

1. Open `chrome://extensions/`
2. Toggle **Developer mode** → on
3. Click **Load unpacked**
4. Select the cloned folder

> Chrome Web Store release coming soon.

---

## Usage

```
click the extension icon
  → click "Pick Color"
    → click anywhere on screen   ← even outside Chrome
      → every format auto-populated
        → click any field to copy
```

The magnifier lens zooms 10× around your cursor so you can hit exact pixel targets. The inline HEX badge updates in real-time as you move.

Press `Esc` to cancel without picking.

---

## Color Formats Reference

| Format | Example output |
|---|---|
| HEX | `#7C6EFF` |
| HEX 8-bit | `#7C6EFFFF` |
| RGB | `rgb(124, 110, 255)` |
| RGB % | `rgb(48.6% 43.1% 100%)` |
| HSL | `hsl(246, 100%, 71%)` |
| HSB / HSV | `hsb(246, 57%, 100%)` |
| HWB | `hwb(246 43% 0%)` |
| OKLCH | `oklch(68.2% 0.1823 264.1)` |
| CMYK | `cmyk(51%, 57%, 0%, 0%)` |
| Decimal | `8155903` |
| CSS Variable | `--color: #7C6EFF;` |
| CSS Filter | `filter: hue-rotate(246deg) saturate(100%) brightness(71%);` |
| Tailwind scale | `50: #F5F4FF  100: #EDEAFF  500: #7C6EFF  900: #110D3D` |

---

## Accessibility

WCAG contrast ratios are calculated against both `#FFFFFF` and `#000000` with AA (4.5:1) and AAA (7:1) pass/fail indicators. Relative luminance is displayed for manual calculations.

---

## How it works

```
click "Pick Color"
  → EyeDropper.open()        // native browser API, no permissions needed
    → user clicks pixel
      → sRGBHex returned
        → all conversions run client-side in popup.js
          → results stored in chrome.storage.local
            → history persists across sessions
```

All math runs locally. Nothing leaves your browser.

---

## Browser Support

| Browser | Status |
|---|---|
| Chrome 95+ | ✅ Full support (EyeDropper API) |
| Edge 95+ | ✅ Full support |
| Chrome < 95 | ⚠️ Falls back to screen capture |
| Firefox | ❌ Not supported (no EyeDropper API) |

---

## Contributing

```bash
git clone https://github.com/YOUR_USERNAME/chromapick.git
cd chromapick

# No build step. No bundler. No node_modules.
# Edit files → reload extension in chrome://extensions/ → done.
```

PRs welcome. Keep it zero-dependency. Keep it under 20kb.

---

## License

This project and its source code are the exclusive property of the author.
No part of this repository may be copied, modified, distributed, sublicensed, sold, or used in any form without explicit prior written permission from the author.

Unauthorized use, reproduction, or distribution of this software, in whole or in part, is strictly prohibited.

© 2026 Milen Stanchev. All rights reserved.

---

<div align="center">
  <sub>Built with the <a href="https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper">EyeDropper API</a> · No telemetry · No ads · No BS</sub>
</div>
