import { NextRequest, NextResponse } from "next/server";

function escapeXml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function trunc(input: string, max: number) {
  if (input.length <= max) {
    return input;
  }
  return `${input.slice(0, max - 1)}…`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = trunc(searchParams.get("name") ?? "Project", 42);
  const description = trunc(searchParams.get("description") ?? "No description provided.", 68);
  const language = trunc(searchParams.get("language") ?? "TypeScript", 20);
  const stars = trunc(searchParams.get("stars") ?? "0", 8);
  const forks = trunc(searchParams.get("forks") ?? "0", 8);
  const accent = searchParams.get("accent") ?? "#16a34a";

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="560" height="160" viewBox="0 0 560 160" role="img" aria-label="${escapeXml(name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#111827" />
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="560" height="160" fill="url(#bg)" rx="16" />
  <rect x="0" y="0" width="560" height="5" fill="${escapeXml(accent)}" rx="16" />
  <text x="24" y="42" fill="#f8fafc" font-size="24" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-weight="700">${escapeXml(name)}</text>
  <text x="24" y="74" fill="#cbd5e1" font-size="15" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI">${escapeXml(description)}</text>
  <rect x="24" y="102" width="145" height="34" rx="10" fill="#1f2937" />
  <text x="38" y="124" fill="#93c5fd" font-size="14" font-family="ui-sans-serif, system-ui">Lang: ${escapeXml(language)}</text>
  <rect x="186" y="102" width="95" height="34" rx="10" fill="#1f2937" />
  <text x="205" y="124" fill="#fcd34d" font-size="14" font-family="ui-sans-serif, system-ui">★ ${escapeXml(stars)}</text>
  <rect x="298" y="102" width="95" height="34" rx="10" fill="#1f2937" />
  <text x="317" y="124" fill="#86efac" font-size="14" font-family="ui-sans-serif, system-ui">⑂ ${escapeXml(forks)}</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
