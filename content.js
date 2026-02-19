let isPickerActive = false;
let overlay = null;
let magnifier = null;
let canvas = null;
let ctx = null;
let videoStream = null;
let video = null;

function createMagnifier() {
  const mag = document.createElement('div');
  mag.id = '__chromapick_magnifier__';
  mag.style.cssText = `
    position: fixed;
    width: 160px;
    height: 160px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 0 0 2px #000, 0 8px 32px rgba(0,0,0,0.5);
    pointer-events: none;
    z-index: 2147483647;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #000;
    transition: opacity 0.1s;
  `;

  const canvasEl = document.createElement('canvas');
  canvasEl.width = 160;
  canvasEl.height = 160;
  canvasEl.style.cssText = `
    position: absolute;
    top: 0; left: 0;
    border-radius: 50%;
    image-rendering: pixelated;
  `;
  mag.appendChild(canvasEl);

  // Crosshair
  const crossH = document.createElement('div');
  crossH.style.cssText = `
    position: absolute;
    width: 100%;
    height: 1px;
    background: rgba(255,255,255,0.8);
    top: 50%;
    left: 0;
    pointer-events: none;
    z-index: 2;
  `;
  const crossV = document.createElement('div');
  crossV.style.cssText = `
    position: absolute;
    height: 100%;
    width: 1px;
    background: rgba(255,255,255,0.8);
    left: 50%;
    top: 0;
    pointer-events: none;
    z-index: 2;
  `;
  mag.appendChild(crossH);
  mag.appendChild(crossV);

  // Color info badge
  const badge = document.createElement('div');
  badge.id = '__chromapick_badge__';
  badge.style.cssText = `
    position: absolute;
    bottom: -40px;
    left: 50%;
    transform: translateX(-50%);
    background: #0a0a0a;
    color: #fff;
    font-family: 'SF Mono', 'Fira Code', monospace;
    font-size: 12px;
    padding: 4px 10px;
    border-radius: 6px;
    white-space: nowrap;
    border: 1px solid rgba(255,255,255,0.15);
    pointer-events: none;
  `;
  mag.appendChild(badge);

  return { mag, canvasEl, badge };
}

async function startPicker() {
  if (isPickerActive) return;
  isPickerActive = true;

  // Use EyeDropper API if available (Chrome 95+)
  if (window.EyeDropper) {
    try {
      const eyeDropper = new window.EyeDropper();
      const result = await eyeDropper.open();
      const hex = result.sRGBHex.toUpperCase();
      chrome.runtime.sendMessage({ type: 'COLOR_PICKED', hex });
      isPickerActive = false;
      return;
    } catch (e) {
      isPickerActive = false;
      return;
    }
  }

  // Fallback: screenshot-based picker
  try {
    videoStream = await navigator.mediaDevices.getDisplayMedia({
      video: { cursor: 'never' },
      audio: false
    });
  } catch(e) {
    isPickerActive = false;
    alert('ChromaPick: Screen capture permission denied.');
    return;
  }

  video = document.createElement('video');
  video.srcObject = videoStream;
  video.style.display = 'none';
  document.body.appendChild(video);
  await new Promise(resolve => { video.onloadedmetadata = resolve; });
  video.play();

  canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx = canvas.getContext('2d');

  // Overlay
  overlay = document.createElement('div');
  overlay.id = '__chromapick_overlay__';
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 2147483646;
    cursor: crosshair;
  `;

  const { mag, canvasEl: magCanvas, badge } = createMagnifier();
  magnifier = mag;
  const magCtx = magCanvas.getContext('2d');

  document.body.appendChild(overlay);
  document.body.appendChild(magnifier);

  // ESC hint
  const hint = document.createElement('div');
  hint.style.cssText = `
    position: fixed;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(10,10,10,0.9);
    color: #fff;
    font-family: 'SF Mono', monospace;
    font-size: 13px;
    padding: 8px 16px;
    border-radius: 8px;
    z-index: 2147483647;
    pointer-events: none;
    border: 1px solid rgba(255,255,255,0.1);
  `;
  hint.textContent = '🎯 Click to pick a color  ·  ESC to cancel';
  document.body.appendChild(hint);

  function getPixelColor(x, y) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const scaleX = canvas.width / window.innerWidth;
    const scaleY = canvas.height / window.innerHeight;
    const px = Math.round(x * scaleX);
    const py = Math.round(y * scaleY);
    const pixel = ctx.getImageData(px, py, 1, 1).data;
    return { r: pixel[0], g: pixel[1], b: pixel[2] };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function updateMagnifier(x, y) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const scaleX = canvas.width / window.innerWidth;
    const scaleY = canvas.height / window.innerHeight;
    const px = Math.round(x * scaleX);
    const py = Math.round(y * scaleY);

    const zoom = 10;
    const size = 16;
    const sx = px - size / 2;
    const sy = py - size / 2;

    magCtx.clearRect(0, 0, 160, 160);
    magCtx.imageSmoothingEnabled = false;
    magCtx.drawImage(canvas, sx, sy, size, size, 0, 0, 160, 160);

    const pixel = ctx.getImageData(px, py, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    badge.textContent = hex;
    badge.style.background = hex;
    badge.style.color = getLuminance(pixel[0], pixel[1], pixel[2]) > 128 ? '#000' : '#fff';

    // Position magnifier
    const offsetX = x + 90 > window.innerWidth ? -180 : 20;
    const offsetY = y + 90 > window.innerHeight ? -200 : 20;
    magnifier.style.left = (x + offsetX) + 'px';
    magnifier.style.top = (y + offsetY) + 'px';
  }

  function getLuminance(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  overlay.addEventListener('mousemove', (e) => {
    updateMagnifier(e.clientX, e.clientY);
  });

  overlay.addEventListener('click', (e) => {
    const { r, g, b } = getPixelColor(e.clientX, e.clientY);
    const hex = rgbToHex(r, g, b);
    cleanup();
    chrome.runtime.sendMessage({ type: 'COLOR_PICKED', hex });
  });

  document.addEventListener('keydown', onKeyDown);

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      cleanup();
    }
  }

  function cleanup() {
    isPickerActive = false;
    overlay?.remove();
    magnifier?.remove();
    hint?.remove();
    video?.remove();
    videoStream?.getTracks().forEach(t => t.stop());
    document.removeEventListener('keydown', onKeyDown);
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'START_PICKER') {
    startPicker();
  }
});
