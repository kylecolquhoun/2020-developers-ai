function initialsFromName(name: string): string {
  const parts = name
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return "LB";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function safeHexColor(color: string, fallback: string): string {
  const trimmed = color.trim();
  return HEX_COLOR.test(trimmed) ? trimmed : fallback;
}

export function generateLogoDataUrl(
  businessName: string,
  primaryColor: string,
  accentColor: string,
): string {
  const initials = initialsFromName(businessName);
  const safeName = businessName.slice(0, 24).replace(/[<>&'"]/g, "");
  const safePrimary = safeHexColor(primaryColor, "#22d3ee");
  const safeAccent = safeHexColor(accentColor, "#a78bfa");

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${safePrimary}"/>
      <stop offset="100%" stop-color="${safeAccent}"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="128" height="128" rx="28" fill="#0a0b10"/>
  <rect x="8" y="8" width="112" height="112" rx="24" fill="url(#g)" filter="url(#glow)" opacity="0.95"/>
  <text x="64" y="74" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="36" font-weight="700" fill="#05060a">${initials}</text>
  <title>${safeName}</title>
</svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
