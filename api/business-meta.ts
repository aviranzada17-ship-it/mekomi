// Vercel serverless function: serves the same SPA shell as every other route,
// but with <title>/description/Open Graph tags swapped in for the requested
// business before the HTML reaches the client. This lets crawlers that don't
// execute JS (Google snippets, WhatsApp/Facebook/Twitter link previews) see
// per-business content instead of the generic site title - the React app
// then boots normally from the same markup for real visitors.

const SUPABASE_URL = "https://blmhyukpyysgdvvwwjsk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_R6SSwZDjga07XwVvmS7Ung_O636MVQl";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
}

export default async function handler(req: any, res: any) {
  const rawId = req.query?.id;
  const id = typeof rawId === "string" ? rawId : Array.isArray(rawId) ? rawId[0] : "";
  const origin = `https://${req.headers.host}`;

  let html = await fetch(`${origin}/index.html`).then((r) => r.text());

  try {
    const apiRes = await fetch(
      `${SUPABASE_URL}/rest/v1/businesses?id=eq.${encodeURIComponent(id)}&select=name,short_description,photo_urls`,
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } },
    );
    const rows = await apiRes.json();
    const business = Array.isArray(rows) ? rows[0] : null;

    if (business) {
      const title = `${business.name} | מקומי`;
      const description = String(business.short_description || "").slice(0, 160);
      const photo = ((business.photo_urls as string[] | null) ?? []).find((u) => !isVideoUrl(u));
      const pageUrl = `${origin}/business/${encodeURIComponent(id)}`;

      html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
      html = html.replace(
        /<meta name="description" content=".*?" \/>/,
        `<meta name="description" content="${escapeHtml(description)}" />`,
      );

      const ogTags = [
        `<meta property="og:type" content="business.business" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        `<meta property="og:description" content="${escapeHtml(description)}" />`,
        `<meta property="og:url" content="${pageUrl}" />`,
        photo ? `<meta property="og:image" content="${escapeHtml(photo)}" />` : "",
        `<meta name="twitter:card" content="${photo ? "summary_large_image" : "summary"}" />`,
      ]
        .filter(Boolean)
        .join("\n    ");
      html = html.replace("</head>", `    ${ogTags}\n  </head>`);
    }
  } catch {
    // Supabase hiccup or malformed id - fall back to the unmodified shell below.
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600, stale-while-revalidate=86400");
  res.status(200).send(html);
}
