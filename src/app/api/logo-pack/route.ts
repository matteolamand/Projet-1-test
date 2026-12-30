// Proxy même origine pour les badges clubs TheSportsDB dessinés dans la
// texture canvas/WebGL du sachet d'ouverture (sans CORS, le canvas serait
// contaminé et la texture refusée). Liste blanche stricte : uniquement
// les badges d'équipes TheSportsDB déjà utilisés dans l'app.
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url") ?? "";
  let cible: URL;
  try { cible = new URL(url); } catch { return new Response("URL invalide", { status: 400 }); }
  if (cible.protocol !== "https:" || cible.hostname !== "r2.thesportsdb.com"
    || !cible.pathname.startsWith("/images/media/team/badge/"))
    return new Response("Source non autorisée", { status: 403 });
  const rep = await fetch(cible, { next: { revalidate: 86400 } }).catch(() => null);
  if (!rep?.ok) return new Response("Badge introuvable", { status: 502 });
  return new Response(rep.body, { headers: {
    "content-type": rep.headers.get("content-type") ?? "image/png",
    "cache-control": "public, max-age=86400, immutable",
  } });
}
