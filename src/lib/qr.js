import QRCode from 'qrcode';
import jsQR from 'jsqr';

const QUIET = 4;

/** Create a QR code as module data + metadata */
export function createQR(text, level = 'M') {
  const q = QRCode.create(text, { errorCorrectionLevel: level });
  return { modules: q.modules, version: q.version, size: q.modules.size };
}

/** Render QR modules onto a canvas context at given pixel-per-module scale */
export function drawQR(ctx, modules, px, ox = 0, oy = 0, fg = '#111', bg = '#fff') {
  const n = modules.size;
  ctx.fillStyle = bg;
  ctx.fillRect(ox, oy, (n + QUIET * 2) * px, (n + QUIET * 2) * px);
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (modules.data[r * n + c])
        ctx.fillRect(ox + (c + QUIET) * px, oy + (r + QUIET) * px, px, px);
}

/** Decode from canvas ImageData. Returns string or null. */
export function decodeCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const res = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
  return res ? res.data : null;
}

/** Count how many modules are damaged (pixel differs from original) */
export function damagePercent(canvas, originalData, modules, px) {
  const n = modules.size;
  const ctx = canvas.getContext('2d');
  const cur = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let damaged = 0;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const cx = (c + QUIET) * px + Math.floor(px / 2);
      const cy = (r + QUIET) * px + Math.floor(px / 2);
      const i = (cy * canvas.width + cx) * 4;
      const origR = originalData[i], origG = originalData[i + 1], origB = originalData[i + 2];
      const curR = cur[i], curG = cur[i + 1], curB = cur[i + 2];
      const diff = Math.abs(origR - curR) + Math.abs(origG - curG) + Math.abs(origB - curB);
      if (diff > 80) damaged++;
    }
  return damaged / (n * n);
}

/** Get the pixel size constant */
export { QUIET };

/** Generate QR as a data URL for img tags */
export async function toDataURL(text, level = 'M', opts = {}) {
  return QRCode.toDataURL(text, { errorCorrectionLevel: level, margin: QUIET, ...opts });
}
