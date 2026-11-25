import qrcode from "qrcode-generator";

/** Builds the QR locally (no network) and draws it as one SVG path. */
export function qrPath(text: string): { size: number; d: string } {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (qr.isDark(r, c)) {
        const start = c;
        while (c < n && qr.isDark(r, c)) c++;
        d += `M${start + 4} ${r + 4}h${c - start}v1h-${c - start}z`;
      } else c++;
    }
  }
  return { size: n + 8, d };
}

export function QrCode({ value, label, size = 176 }: { value: string; label: string; size?: number }) {
  const { size: n, d } = qrPath(value);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#222a35" />
    </svg>
  );
}
