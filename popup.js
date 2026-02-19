// ─── Color Conversion Utilities ───────────────────────────────────────────────

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function rgbToHsb(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max, v = max;
  if (max !== min) {
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    b: Math.round(v * 100)
  };
}

function rgbToOklch(r, g, b) {
  // sRGB -> linear
  const toLinear = c => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b);

  // Linear sRGB -> OKLab
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;

  const C = Math.sqrt(a * a + bk * bk);
  let H = Math.atan2(bk, a) * 180 / Math.PI;
  if (H < 0) H += 360;

  return {
    l: (L * 100).toFixed(1),
    c: C.toFixed(4),
    h: H.toFixed(1)
  };
}

function getLuminance(r, g, b) {
  const toLinear = c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(lum1, lum2) {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function rgbToHwb(r, g, b) {
  const { h } = rgbToHsl(r, g, b);
  const w = Math.min(r, g, b) / 255 * 100;
  const bl = (1 - Math.max(r, g, b) / 255) * 100;
  return { h, w: Math.round(w), b: Math.round(bl) };
}

function rgbToCmyk(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100)
  };
}

function generateShades(hex, count = 11) {
  const { r, g, b } = hexToRgb(hex);
  const { h, s } = rgbToHsl(r, g, b);
  const shades = [];
  for (let i = 0; i < count; i++) {
    const l = Math.round((i / (count - 1)) * 100);
    // hsl to hex
    const shadeHex = hslToHex(h, s, l);
    shades.push({ l, hex: shadeHex });
  }
  return shades;
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

function getColorName(r, g, b) {
  // Basic named color approximation
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s < 8) {
    if (l < 5) return 'Black';
    if (l < 20) return 'Very Dark Gray';
    if (l < 40) return 'Dark Gray';
    if (l < 60) return 'Gray';
    if (l < 80) return 'Light Gray';
    if (l < 95) return 'Very Light Gray';
    return 'White';
  }
  const names = ['Red','Orange','Yellow','Yellow-Green','Green','Teal','Cyan','Sky Blue','Blue','Purple','Magenta','Pink'];
  const idx = Math.round(h / 30) % 12;
  const prefix = l < 25 ? 'Dark ' : l > 75 ? 'Light ' : s < 40 ? 'Muted ' : '';
  return prefix + names[idx];
}

// ─── UI Rendering ────────────────────────────────────────────────────────────

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

function copyText(text, label) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(`${label} copied!`);
  });
}

function renderColorUI(hex, history) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const hsb = rgbToHsb(r, g, b);
  const oklch = rgbToOklch(r, g, b);
  const hwb = rgbToHwb(r, g, b);
  const cmyk = rgbToCmyk(r, g, b);
  const lum = getLuminance(r, g, b);
  const lumWhite = getLuminance(255, 255, 255);
  const lumBlack = 0;
  const crWhite = getContrastRatio(lum, lumWhite).toFixed(2);
  const crBlack = getContrastRatio(lum, lumBlack).toFixed(2);
  const colorName = getColorName(r, g, b);
  const shades = generateShades(hex, 11);
  const textColor = lum > 0.3 ? '#000' : '#fff';

  // CSS variables for Tailwind-like scales
  const tw50 = hslToHex(hsl.h, Math.max(hsl.s, 20), 97);
  const tw100 = hslToHex(hsl.h, Math.max(hsl.s, 25), 93);
  const tw500 = hex;
  const tw900 = hslToHex(hsl.h, Math.min(hsl.s, 80), 15);

  const values = [
    { label: 'HEX', text: hex, wide: false },
    { label: 'HEX 8-bit', text: `${hex}FF`, wide: false },
    { label: 'RGB', text: `rgb(${r}, ${g}, ${b})`, wide: false },
    { label: 'RGB %', text: `rgb(${(r/255*100).toFixed(1)}% ${(g/255*100).toFixed(1)}% ${(b/255*100).toFixed(1)}%)`, wide: false },
    { label: 'HSL', text: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, wide: false },
    { label: 'HSB / HSV', text: `hsb(${hsb.h}, ${hsb.s}%, ${hsb.b}%)`, wide: false },
    { label: 'HWB', text: `hwb(${hwb.h} ${hwb.w}% ${hwb.b}%)`, wide: false },
    { label: 'OKLCH', text: `oklch(${oklch.l}% ${oklch.c} ${oklch.h})`, wide: false },
    { label: 'CMYK', text: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, wide: false },
    { label: 'Decimal', text: `${(r << 16) | (g << 8) | b}`, wide: false },
    { label: 'CSS Variable', text: `--color: ${hex};`, wide: true },
    { label: 'CSS Filter (approximate)', text: `filter: hue-rotate(${hsl.h}deg) saturate(${hsl.s}%) brightness(${hsl.l}%);`, wide: true },
    { label: 'Tailwind-like Scale', text: `50: ${tw50}  100: ${tw100}  500: ${tw500}  900: ${tw900}`, wide: true },
  ];

  const html = `
    <div class="color-stage">
      <div class="swatch" id="mainSwatch" style="background: ${hex};">
        <div class="swatch-overlay">
          <div class="hex-display" id="hexDisplay" title="Click to copy">${hex}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
            <div style="font-family:var(--mono);font-size:10px;color:rgba(255,255,255,0.6);">${colorName}</div>
            <div class="copy-badge" id="copyHex">Copy HEX</div>
          </div>
        </div>
      </div>
    </div>

    <div class="values-grid">
      ${values.map(v => `
        <div class="value-card${v.wide ? ' wide' : ''}" data-copy="${v.text}">
          <div class="value-label">${v.label}</div>
          <div class="value-text">${v.text}</div>
        </div>
      `).join('')}
    </div>

    <div class="divider"></div>

    <div class="contrast-bar">
      <div class="section-label" style="margin-bottom:8px;">WCAG Contrast Ratios</div>
      <div class="contrast-row">
        <span class="contrast-label">vs White (${crWhite}:1)</span>
        <div style="display:flex;gap:4px;">
          <span class="contrast-badge ${parseFloat(crWhite) >= 4.5 ? 'pass' : 'fail'}">${parseFloat(crWhite) >= 4.5 ? '✓' : '✗'} AA</span>
          <span class="contrast-badge ${parseFloat(crWhite) >= 7 ? 'pass' : 'fail'}">${parseFloat(crWhite) >= 7 ? '✓' : '✗'} AAA</span>
        </div>
      </div>
      <div class="contrast-row">
        <span class="contrast-label">vs Black (${crBlack}:1)</span>
        <div style="display:flex;gap:4px;">
          <span class="contrast-badge ${parseFloat(crBlack) >= 4.5 ? 'pass' : 'fail'}">${parseFloat(crBlack) >= 4.5 ? '✓' : '✗'} AA</span>
          <span class="contrast-badge ${parseFloat(crBlack) >= 7 ? 'pass' : 'fail'}">${parseFloat(crBlack) >= 7 ? '✓' : '✗'} AAA</span>
        </div>
      </div>
      <div class="contrast-row" style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border);">
        <span class="contrast-label">Relative Luminance</span>
        <span class="contrast-value">${lum.toFixed(4)}</span>
      </div>
    </div>

    <div class="shades-section">
      <div class="section-label">Lightness Scale (HSL)</div>
      <div class="shades-row">
        ${shades.map((s, i) => `
          <div class="shade" style="background:${s.hex};" data-copy="${s.hex}" title="${s.hex}">
            <div class="shade-tooltip">${s.hex}</div>
          </div>
        `).join('')}
      </div>
    </div>

    ${history && history.length > 1 ? `
      <div class="divider"></div>
      <div class="history-section">
        <div class="section-label">History</div>
        <div class="history-row">
          ${history.map(c => `
            <div class="history-chip ${c.hex === hex ? 'active' : ''}" 
                 style="background:${c.hex};" 
                 data-hex="${c.hex}" 
                 title="${c.hex}">
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;

  document.getElementById('mainContent').innerHTML = html;

  // Events
  document.getElementById('copyHex').addEventListener('click', () => {
    copyText(hex, 'HEX');
    document.getElementById('copyHex').classList.add('copied');
    document.getElementById('copyHex').textContent = 'Copied!';
    setTimeout(() => {
      document.getElementById('copyHex').classList.remove('copied');
      document.getElementById('copyHex').textContent = 'Copy HEX';
    }, 1500);
  });

  document.getElementById('hexDisplay').addEventListener('click', () => copyText(hex, 'HEX'));

  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', () => {
      copyText(el.dataset.copy, el.querySelector('.value-label')?.textContent || 'Value');
    });
  });

  document.querySelectorAll('.history-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      renderColorUI(chip.dataset.hex, history);
    });
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

document.getElementById('pickBtn').addEventListener('click', async () => {
  // Use EyeDropper directly if available
  if (window.EyeDropper) {
    try {
      const eyeDropper = new EyeDropper();
      const result = await eyeDropper.open();
      const hex = result.sRGBHex.toUpperCase();

      chrome.storage.local.get(['colorHistory'], (res) => {
        const history = res.colorHistory || [];
        const filtered = history.filter(c => c.hex !== hex);
        const updated = [{ hex, timestamp: Date.now() }, ...filtered].slice(0, 20);
        chrome.storage.local.set({ colorHistory: updated, lastColor: hex }, () => {
          renderColorUI(hex, updated);
        });
      });
    } catch(e) {
      // User cancelled
    }
    return;
  }

  // Fallback: inject content script picker
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { type: 'START_PICKER' });
  window.close();
});

// Load last color on popup open
chrome.storage.local.get(['lastColor', 'colorHistory'], (result) => {
  if (result.lastColor) {
    renderColorUI(result.lastColor, result.colorHistory || []);
  }
});

// Listen for new picked colors (when using fallback method)
chrome.storage.onChanged.addListener((changes) => {
  if (changes.lastColor) {
    chrome.storage.local.get(['colorHistory'], (res) => {
      renderColorUI(changes.lastColor.newValue, res.colorHistory || []);
    });
  }
});
