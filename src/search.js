const SEARCH_HTML = `<!DOCTYPE html>
<html><head><style>body{background:#000;color:#fff}</style></head><body><form action="/search" method="get">
  <input name="q" autofocus placeholder="Search...">
  <button type="submit">Go</button>
</form></body></html>`;

export async function handleSearch(request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();

  if (!query) return new Response(SEARCH_HTML, { headers: { "Content-Type": "text/html" } });

  const bang = query.match(/[@!](\S+)/i)?.[1];
  const cleanQuery = bang ? query.replace(/[@!]\S+/i, "").trim() : query;
  const slash = query.match(/^(\w+)\/(.*)/i);

  const filter = [query, bang, slash?.[1]]
    .filter(Boolean)
    .map((s) => {
      const l = s.toLowerCase();
      return `name:lower='${l}'||shortcuts:lower~'"${l}"'`;
    })
    .join("||");

  const pb = new URL("/api/collections/bookmarks/records", "https://start.roly.sh");
  pb.searchParams.set("filter", filter);
  pb.searchParams.set("perPage", "1");

  try {
    const { items } = await fetch(pb).then((r) => r.json());
    const record = items?.[0];
    if (!record) throw new Error();

    if (slash) return Response.redirect(`${record.url.replace(/\/$/, "")}/${slash[2]}`, 303);
    if (bang) return Response.redirect(record.search_url.replace("{{{s}}}", encodeURIComponent(cleanQuery)), 303);
    return Response.redirect(record.url, 303);
  } catch {
    return Response.redirect(`https://google.com/search?q=${encodeURIComponent(query)}`, 303);
  }
}